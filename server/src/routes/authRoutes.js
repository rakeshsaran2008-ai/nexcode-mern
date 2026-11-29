const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const repository = require('../services/repository');
const { signToken, requireAuth } = require('../middleware/auth');

const router = express.Router();

// In-memory 5-minute OTP store keyed by normalized email
const pendingOtps = new Map();

function normalizePhone(raw) {
  const cleaned = String(raw || '').replace(/[\s\-()]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+')) return cleaned;
  if (/^[6-9]\d{9}$/.test(cleaned)) return `+91${cleaned}`;
  return `+${cleaned}`;
}

function sanitizeUser(user) {
  return {
    id: String(user._id),
    username: user.username,
    fullName: user.fullName || user.username,
    email: user.email,
    phone: user.phone || '',
    phoneVerified: Boolean(user.phoneVerified),
    authProvider: user.authProvider || 'local',
    preferredLanguage: user.preferredLanguage,
    xp: user.xp,
    streak: user.streak,
    solvedChallenges: user.solvedChallenges || [],
    completedQuizzes: user.completedQuizzes || [],
    completedLessons: user.completedLessons || [],
  };
}

function hasEmailOtpConfig() {
  return Boolean(
    (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) ||
      (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
  );
}

async function sendOtpEmail(toEmail, fullName, otpCode) {
  const transporter = process.env.GMAIL_USER
    ? nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_APP_PASSWORD.replace(/\s+/g, ''),
        },
      })
    : nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

  const fromAddress = process.env.SMTP_FROM || process.env.GMAIL_USER || process.env.SMTP_USER;
  await transporter.sendMail({
    from: `"NexCode Verification" <${fromAddress}>`,
    to: toEmail,
    subject: `${otpCode} is your NexCode verification OTP`,
    text: `Hi ${fullName},\n\nYour NexCode account verification OTP is: ${otpCode}\nThis code expires in 5 minutes.\n\nHappy coding!\nNexCode`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:auto;padding:24px;background:#0b1220;color:#f1f5f9;border-radius:12px;">
        <h2 style="margin:0 0 12px;color:#38bdf8;">NexCode Account Verification</h2>
        <p style="margin:0 0 16px;color:#cbd5e1;">Hi <strong>${fullName}</strong>, use the 6-digit OTP below to complete creating your NexCode account:</p>
        <div style="font-size:28px;font-weight:800;letter-spacing:6px;text-align:center;padding:14px;background:#050811;border:1px solid #38bdf8;border-radius:10px;color:#34d399;">
          ${otpCode}
        </div>
        <p style="margin:16px 0 0;font-size:13px;color:#94a3b8;">This OTP expires in 5 minutes. If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
  });
}

async function sendSmsViaTwilio(toPhone, otpCode) {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;
  if (!sid || !token || !from) {
    return false;
  }

  const body = new URLSearchParams({
    To: toPhone,
    From: from,
    Body: `Your NexCode verification OTP is ${otpCode}. Valid for 5 minutes.`,
  });
  const auth = Buffer.from(`${sid}:${token}`).toString('base64');
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`SMS provider error: ${errText}`);
  }
  return true;
}

router.get('/config', (_req, res) => {
  const otpMode = hasEmailOtpConfig()
    ? 'email'
    : process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_FROM_NUMBER
      ? 'twilio'
      : 'demo-local';
  res.json({
    googleClientId: process.env.GOOGLE_CLIENT_ID || '',
    otpMode,
  });
});

// Step 1 of Sign-Up: validate profile + passwords, generate 6-digit OTP and send via Email (free) or Twilio SMS
router.post('/send-otp', async (req, res, next) => {
  try {
    const { fullName, email, phone, password, confirmPassword, preferredLanguage } = req.body || {};
    const cleanName = String(fullName || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPhone = normalizePhone(phone);

    if (cleanName.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!cleanPhone || cleanPhone.replace(/^\+/, '').length < 8) {
      return res.status(400).json({ error: 'Please enter a valid phone number.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'New password and confirm password do not match.' });
    }

    const existingEmail = await repository.findUserByEmailOrUsername(cleanEmail, cleanName);
    if (existingEmail && existingEmail.email.toLowerCase() === cleanEmail) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    const existingPhone = await repository.findUserByPhone(cleanPhone);
    if (existingPhone) {
      return res.status(409).json({ error: 'This phone number is already registered.' });
    }

    const otpCode = String(crypto.randomInt(100000, 999999));
    const passwordHash = await bcrypt.hash(password, 10);

    pendingOtps.set(cleanEmail, {
      otpCode,
      expiresAt: Date.now() + 5 * 60 * 1000,
      attempts: 0,
      profile: {
        fullName: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        passwordHash,
        preferredLanguage: preferredLanguage || 'javascript',
      },
    });

    let otpMode = 'demo-local';
    if (hasEmailOtpConfig()) {
      await sendOtpEmail(cleanEmail, cleanName, otpCode);
      otpMode = 'email';
    } else if (await sendSmsViaTwilio(cleanPhone, otpCode)) {
      otpMode = 'twilio';
    } else {
      console.log(`[OTP Demo] Email ${cleanEmail} / Phone ${cleanPhone} -> OTP: ${otpCode}`);
    }

    return res.json({
      ok: true,
      email: cleanEmail,
      phone: cleanPhone,
      otpMode,
      ...(otpMode === 'demo-local' ? { devOtp: otpCode } : {}),
      message:
        otpMode === 'email'
          ? `Verification OTP sent to your email (${cleanEmail}). Check your inbox!`
          : otpMode === 'twilio'
            ? `Verification OTP sent via SMS to ${cleanPhone}.`
            : `Demo OTP generated (add GMAIL_USER & GMAIL_APP_PASSWORD in server/.env for free real Email OTP).`,
    });
  } catch (err) {
    return next(err);
  }
});

// Step 2 of Sign-Up: verify OTP and create verified user account
router.post('/verify-otp-register', async (req, res, next) => {
  try {
    const { email, phone, otp } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPhone = normalizePhone(phone);

    let key = cleanEmail;
    let record = cleanEmail ? pendingOtps.get(cleanEmail) : null;
    if (!record && cleanPhone) {
      for (const [k, val] of pendingOtps.entries()) {
        if (val.profile.phone === cleanPhone) {
          key = k;
          record = val;
          break;
        }
      }
    }

    if (!record) {
      return res.status(400).json({ error: 'No pending OTP found. Please request a new OTP.' });
    }
    if (Date.now() > record.expiresAt) {
      pendingOtps.delete(key);
      return res.status(400).json({ error: 'OTP expired. Please request a new OTP.' });
    }
    record.attempts += 1;
    if (record.attempts > 5) {
      pendingOtps.delete(key);
      return res.status(429).json({ error: 'Too many incorrect OTP attempts. Please request a new OTP.' });
    }
    if (String(otp || '').trim() !== record.otpCode) {
      return res.status(400).json({ error: 'Incorrect OTP code. Please check and try again.' });
    }

    pendingOtps.delete(key);
    const { fullName, email: userEmail, phone: userPhone, passwordHash, preferredLanguage } = record.profile;
    const baseUsername = userEmail.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 24) || 'nex_user';
    const existingUsername = await repository.findUserByEmailOrUsername('', baseUsername);
    const username = existingUsername ? `${baseUsername}_${crypto.randomInt(100, 999)}` : baseUsername;

    const user = await repository.createUser({
      username,
      fullName,
      email: userEmail,
      phone: userPhone,
      phoneVerified: true,
      passwordHash,
      authProvider: 'local',
      preferredLanguage,
    });

    const token = signToken(user);
    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
});

router.post('/register', async (req, res, next) => {
  try {
    const { username, fullName, email, phone, password, preferredLanguage } = req.body || {};
    if (!username || !email || !password || password.length < 6) {
      return res.status(400).json({
        error: 'Username, valid email, and password (min 6 characters) are required.',
      });
    }

    const existing = await repository.findUserByEmailOrUsername(email, username);
    if (existing) {
      return res.status(409).json({ error: 'Username or email is already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await repository.createUser({
      username: username.trim(),
      fullName: (fullName || username).trim(),
      email: email.trim().toLowerCase(),
      phone: normalizePhone(phone),
      phoneVerified: false,
      passwordHash,
      authProvider: 'local',
      preferredLanguage: preferredLanguage || 'javascript',
    });

    const token = signToken(user);
    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await repository.findUserByEmailOrUsername(email, email);
    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
});

router.post('/google', async (req, res, next) => {
  try {
    const { idToken, email, name } = req.body || {};
    let googleEmail = String(email || '').trim().toLowerCase();
    let googleName = String(name || '').trim();
    let googleId = '';

    if (process.env.GOOGLE_CLIENT_ID) {
      if (!idToken) {
        return res.status(400).json({ error: 'Google ID token is required.' });
      }
      const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
      if (!verifyRes.ok) {
        return res.status(401).json({ error: 'Invalid Google sign-in token.' });
      }
      const info = await verifyRes.json();
      if (info.aud !== process.env.GOOGLE_CLIENT_ID) {
        return res.status(401).json({ error: 'Google token audience mismatch.' });
      }
      if (info.email_verified !== 'true' && info.email_verified !== true) {
        return res.status(401).json({ error: 'Google email is not verified.' });
      }
      googleEmail = String(info.email || '').toLowerCase();
      googleName = info.name || googleEmail.split('@')[0];
      googleId = info.sub || '';
    } else {
      if (!googleEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(googleEmail)) {
        return res.status(400).json({ error: 'Valid Google email is required.' });
      }
      googleName = googleName || googleEmail.split('@')[0];
      googleId = `demo-google-${googleEmail}`;
    }

    let user = await repository.findUserByEmailOrUsername(googleEmail, '');
    if (!user) {
      const base = googleEmail.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 24) || 'google_dev';
      const dup = await repository.findUserByEmailOrUsername('', base);
      const username = dup ? `${base}_${crypto.randomInt(100, 999)}` : base;
      user = await repository.createUser({
        username,
        fullName: googleName,
        email: googleEmail,
        phone: '',
        phoneVerified: false,
        passwordHash: '',
        authProvider: 'google',
        googleId,
        preferredLanguage: 'javascript',
      });
    }

    const token = signToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await repository.findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
