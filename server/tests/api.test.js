const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');
const { PassThrough } = require('node:stream');
const http = require('node:http');

process.env.FORCE_JSON_STORE = 'true';
process.env.GMAIL_USER = '';
process.env.GMAIL_APP_PASSWORD = '';
const { connectDatabase } = require('../src/config/db');
const { createApp } = require('../src/app');
const challengesSeed = require('../src/data/challengesSeed');
const { executeChallengeCode } = require('../src/services/codeRunner');

let app;

function dispatch(method, url, { body, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const reqStream = new PassThrough();
    const req = new http.IncomingMessage(reqStream);
    req.method = method;
    req.url = url;

    const payload = body !== undefined ? JSON.stringify(body) : null;
    const normalizedHeaders = {};
    for (const [k, v] of Object.entries(headers)) {
      normalizedHeaders[k.toLowerCase()] = v;
    }
    if (payload !== null) {
      normalizedHeaders['content-type'] = 'application/json';
      normalizedHeaders['content-length'] = String(Buffer.byteLength(payload));
    }
    req.headers = normalizedHeaders;

    const res = new http.ServerResponse(req);
    const chunks = [];
    res.write = (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      return true;
    };
    res.end = (chunk) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      const raw = Buffer.concat(chunks).toString('utf8');
      try {
        resolve({ status: res.statusCode, body: raw ? JSON.parse(raw) : {} });
      } catch {
        resolve({ status: res.statusCode, body: raw });
      }
    };

    app.handle(req, res, (err) => {
      if (err) reject(err);
    });

    process.nextTick(() => {
      if (payload !== null) req.push(payload);
      req.push(null);
    });
  });
}

describe('CodeCraft MERN REST API', () => {
  before(async () => {
    await connectDatabase();
    app = createApp();
  });

  it('GET /api/health returns ok', async () => {
    const { status, body } = await dispatch('GET', '/api/health');
    assert.equal(status, 200);
    assert.equal(body.ok, true);
  });

  it('provides >= 30 exclusive problems per language and 30 non-overlapping 5-question coding tests', async () => {
    const langs = (await dispatch('GET', '/api/languages')).body.languages;
    assert.equal(langs.length, 10);

    const seenProblemSlugs = new Set();
    const seenProblemTitles = new Set();

    for (const lang of langs) {
      assert.ok(
        Array.isArray(lang.learningPath) && lang.learningPath.length >= 20,
        `Expected >= 20 learningPath topics for ${lang.slug}, got ${lang.learningPath?.length}`
      );
      const chRes = await dispatch('GET', `/api/challenges?language=${lang.slug}`);
      assert.equal(chRes.status, 200);
      assert.ok(
        chRes.body.challenges.length >= 30,
        `Expected >= 30 challenges for ${lang.slug}, got ${chRes.body.challenges.length}`
      );
      for (const ch of chRes.body.challenges) {
        assert.equal(ch.supportedLanguages.length, 1, `Expected ${ch.slug} to belong exclusively to 1 language`);
        assert.ok(!seenProblemSlugs.has(ch.slug), `Duplicate problem slug across languages: ${ch.slug}`);
        assert.ok(!seenProblemTitles.has(ch.title), `Duplicate problem title across languages: ${ch.title}`);
        seenProblemSlugs.add(ch.slug);
        seenProblemTitles.add(ch.title);
      }
    }

    const quizAll = await dispatch('GET', '/api/quizzes');
    assert.equal(quizAll.status, 200);
    assert.equal(quizAll.body.quizzes.length, 30);
    const seenQuizTaskIds = new Set();
    const seenQuizTaskTitles = new Set();
    for (const q of quizAll.body.quizzes) {
      assert.equal(q.tasks.length, 5, `Expected 5 tasks in ${q.slug}`);
      assert.equal(q.questions, undefined);
      for (const t of q.tasks) {
        const refSlug = t.challengeSlug || t.title;
        assert.ok(!seenQuizTaskIds.has(refSlug), `Repeated test task ${refSlug} in ${q.slug}`);
        assert.ok(!seenQuizTaskTitles.has(t.title), `Repeated test task title ${t.title} in ${q.slug}`);
        seenQuizTaskIds.add(refSlug);
        seenQuizTaskTitles.add(t.title);
      }
    }
    assert.equal(seenQuizTaskIds.size, 150);
  });

  it('POST /api/challenges/sql-24-dept-top-earner/run executes live SQL queries on SQLite', async () => {
    const sqlQuery = `
      WITH r AS (SELECT dept, name, salary, DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS rk FROM employees)
      SELECT dept, name, salary FROM r WHERE rk = 1 ORDER BY dept ASC, name ASC;
    `;
    const res = await dispatch('POST', '/api/challenges/sql-24-dept-top-earner/run', {
      body: { code: sqlQuery, language: 'sql', saveSubmission: false },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.result.status, 'Passed');
    assert.equal(res.body.result.executionMode, 'live-sandbox');
  });

  it('POST /api/challenges/:slug/run executes JavaScript live and C# structurally', async () => {
    const jsCode = `function sumEvens(nums) {
      console.log("testing custom");
      return nums.filter(n => n % 2 === 0).reduce((a, b) => a + b, 0);
    }`;
    const customRes = await dispatch('POST', '/api/challenges/js-01-sum-evens/run', {
      body: {
        code: jsCode,
        language: 'javascript',
        saveSubmission: false,
        customCases: [{ id: 'c1', description: 'Custom', input: [[10, 15, 20]], expectedOutput: 30 }],
      },
    });
    assert.equal(customRes.status, 200);
    assert.equal(customRes.body.result.status, 'Passed');
    assert.equal(customRes.body.result.logs[0], '"testing custom"');

    const csCode = `using System.Linq;
    public class Solution {
      public static int SumDivisible(int[] nums) {
        int total = 0;
        foreach (int n in nums) { if (n % 3 == 0 || n % 5 == 0) total += n; }
        return total;
      }
    }`;
    const csRes = await dispatch('POST', '/api/challenges/cs-01-linq-divisible-sum/run', {
      body: { code: csCode, language: 'csharp', saveSubmission: false },
    });
    assert.equal(csRes.status, 200);
    assert.equal(csRes.body.result.status, 'Passed');
  });

  it('all 302 reference solutions pass executeChallengeCode validation across all 10 languages', async () => {
    assert.equal(challengesSeed.length, 302);
    for (const ch of challengesSeed) {
      const lang = ch.supportedLanguages[0];
      const code = ch.solutionCode[lang];
      const result = await executeChallengeCode({ code, language: lang, challenge: ch });
      assert.equal(result.status, 'Passed', `Reference solution failed for ${ch.slug} (${lang}): ${result.message || result.error || JSON.stringify(result.cases)}`);
    }
  });

  it('SQL Basic and Java Intermediate 5-question tests open directly and grade solutions', async () => {
    const sqlBasic = await dispatch('GET', '/api/quizzes/sql-basic-test');
    assert.equal(sqlBasic.status, 200);
    assert.equal(sqlBasic.body.quiz.tasks.length, 5);
    assert.equal(sqlBasic.body.quiz.tasks[0].solutionCode, undefined);

    const javaMid = await dispatch('GET', '/api/quizzes/java-intermediate-test');
    assert.equal(javaMid.status, 200);
    assert.equal(javaMid.body.quiz.tasks.length, 5);

    const dryRun = await dispatch('POST', '/api/quizzes/sql-basic-test/run-task', {
      body: {
        taskIndex: 0,
        code: 'SELECT name, dept FROM employees WHERE active = 1 ORDER BY name ASC;',
      },
    });
    assert.equal(dryRun.status, 200);
    assert.equal(dryRun.body.result.status, 'Passed');

    const submitRes = await dispatch('POST', '/api/quizzes/sql-basic-test/submit', {
      body: {
        solutions: [
          'SELECT name, dept FROM employees WHERE active = 1 ORDER BY name ASC;',
          'SELECT name, salary FROM employees WHERE salary > 100000 ORDER BY salary DESC;',
          '',
          '',
          '',
        ],
      },
    });
    assert.equal(submitRes.status, 200);
    assert.equal(submitRes.body.score, 2);
    assert.equal(submitRes.body.totalQuestions, 5);
    assert.equal(submitRes.body.percentage, 40);
  });

  it('POST /api/languages/playground runs Python, JavaScript, and SQL live', async () => {
    const pyPg = await dispatch('POST', '/api/languages/playground', {
      body: { language: 'python', code: 'print(6 * 7)' },
    });
    assert.equal(pyPg.status, 200);
    assert.equal(pyPg.body.result.ok, true);
    assert.equal(pyPg.body.result.output, '42');

    const sqlPg = await dispatch('POST', '/api/languages/playground', {
      body: { language: 'sql', code: 'SELECT name FROM employees WHERE active = 1 ORDER BY name ASC;' },
    });
    assert.equal(sqlPg.status, 200);
    assert.equal(sqlPg.body.result.ok, true);
    assert.equal(sqlPg.body.result.rows.length, 4);
  });

  it('POST /api/auth/send-otp -> verify-otp-register -> login & /api/auth/google work end-to-end', async () => {
    const unique = Date.now();
    const phone = `+9198${String(unique).slice(-8)}`;
    const email = `otp_${unique}@example.com`;

    // Mismatched passwords rejected
    const badPw = await dispatch('POST', '/api/auth/send-otp', {
      body: {
        fullName: 'Rakesh Dev',
        email,
        phone,
        password: 'password123',
        confirmPassword: 'different',
      },
    });
    assert.equal(badPw.status, 400);

    // Valid step 1 sends OTP
    const otpRes = await dispatch('POST', '/api/auth/send-otp', {
      body: {
        fullName: 'Rakesh Dev',
        email,
        phone,
        password: 'password123',
        confirmPassword: 'password123',
      },
    });
    assert.equal(otpRes.status, 200);
    assert.ok(otpRes.body.devOtp);

    // Step 2 verifies OTP and creates account
    const verifyRes = await dispatch('POST', '/api/auth/verify-otp-register', {
      body: { phone, otp: otpRes.body.devOtp },
    });
    assert.equal(verifyRes.status, 201);
    assert.equal(verifyRes.body.user.phoneVerified, true);
    assert.equal(verifyRes.body.user.fullName, 'Rakesh Dev');

    // Login with email & password
    const loginRes = await dispatch('POST', '/api/auth/login', {
      body: { email, password: 'password123' },
    });
    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.body.token);

    // Google Sign-In
    const gRes = await dispatch('POST', '/api/auth/google', {
      body: { email: `g_${unique}@gmail.com`, name: 'Google User' },
    });
    assert.equal(gRes.status, 200);
    assert.equal(gRes.body.user.authProvider, 'google');
  });

  it('POST /api/auth/register & GET /api/auth/me works end-to-end', async () => {
    const unique = Date.now();
    const reg = await dispatch('POST', '/api/auth/register', {
      body: {
        username: `tester_${unique}`,
        email: `tester_${unique}@example.com`,
        password: 'password123',
        preferredLanguage: 'sql',
      },
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.body.token);

    const me = await dispatch('GET', '/api/auth/me', {
      headers: { Authorization: `Bearer ${reg.body.token}` },
    });
    assert.equal(me.status, 200);
    assert.equal(me.body.user.username, `tester_${unique}`);

    const completeRes = await dispatch('POST', '/api/languages/sql/lessons/sql-lesson-1/complete', {
      headers: { Authorization: `Bearer ${reg.body.token}` },
    });
    assert.equal(completeRes.status, 200);
    assert.equal(completeRes.body.xpAwarded, 15);
    assert.ok(completeRes.body.completedLessons.includes('sql-lesson-1'));
  });
});
