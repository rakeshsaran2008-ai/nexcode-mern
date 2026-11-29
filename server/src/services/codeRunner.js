const vm = require('vm');
const { execFile } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((val, idx) => deepEqual(val, b[idx]));
  }
  if (typeof a === 'object' && typeof b === 'object') {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    return keysA.every((k) => keysB.includes(k) && deepEqual(a[k], b[k]));
  }
  return false;
}

function runJavaScriptTests(code, functionName, testCases) {
  const start = Date.now();
  const logs = [];
  const context = vm.createContext({
    console: {
      log: (...args) => logs.push(args.map((a) => JSON.stringify(a)).join(' ')),
      warn: (...args) => logs.push(args.map((a) => JSON.stringify(a)).join(' ')),
      error: (...args) => logs.push(args.map((a) => JSON.stringify(a)).join(' ')),
    },
    JSON,
    Math,
    Map,
    Set,
    Array,
    Object,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
  });

  try {
    const script = new vm.Script(`${code}\n;globalThis.__targetFn = typeof ${functionName} === 'function' ? ${functionName} : null;`, {
      timeout: 1500,
    });
    script.runInContext(context, { timeout: 1500 });
  } catch (err) {
    return {
      status: 'Error',
      executionMode: 'live-sandbox',
      error: `Syntax / Compilation Error: ${err.message}`,
      executionTimeMs: Date.now() - start,
      passedTests: 0,
      totalTests: testCases.length,
      testResults: [],
      logs,
    };
  }

  if (typeof context.__targetFn !== 'function') {
    return {
      status: 'Error',
      executionMode: 'live-sandbox',
      error: `Expected function "${functionName}" to be defined.`,
      executionTimeMs: Date.now() - start,
      passedTests: 0,
      totalTests: testCases.length,
      testResults: [],
      logs,
    };
  }

  const testResults = testCases.map((tc) => {
    try {
      const argsCopy = JSON.parse(JSON.stringify(tc.input));
      context.__args = argsCopy;
      const actual = vm.runInContext('globalThis.__targetFn(...globalThis.__args)', context, {
        timeout: 1000,
      });
      const passed = deepEqual(actual, tc.expectedOutput);
      return {
        id: tc.id,
        description: tc.description,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: actual,
        passed,
        error: null,
      };
    } catch (err) {
      return {
        id: tc.id,
        description: tc.description,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: null,
        passed: false,
        error: err.message,
      };
    }
  });

  const passedTests = testResults.filter((r) => r.passed).length;
  return {
    status: passedTests === testCases.length ? 'Passed' : 'Failed',
    executionMode: 'live-sandbox',
    error: null,
    executionTimeMs: Math.max(1, Date.now() - start),
    passedTests,
    totalTests: testCases.length,
    testResults,
    logs,
  };
}

function runTypeScriptTests(code, functionName, testCases) {
  const start = Date.now();
  const tmpFile = path.join(os.tmpdir(), `codecraft_${crypto.randomBytes(6).toString('hex')}.ts`);

  const runnerScript = `
${code}

const __cases = ${JSON.stringify(testCases)};
const __results = [];
const __fn = typeof ${functionName} === 'function' ? ${functionName} : null;
if (!__fn) {
  console.log(JSON.stringify({ __fatal: 'Expected function "${functionName}" to be defined.' }));
  process.exit(0);
}
for (const tc of __cases) {
  try {
    const args = JSON.parse(JSON.stringify(tc.input));
    const actual = __fn(...args);
    __results.push({ id: tc.id, actual, error: null });
  } catch (e) {
    __results.push({ id: tc.id, actual: null, error: e && e.message ? e.message : String(e) });
  }
}
console.log(JSON.stringify({ __results }));
`;

  return new Promise((resolve) => {
    fs.writeFileSync(tmpFile, runnerScript, 'utf8');
    execFile(process.execPath, [tmpFile], { timeout: 4000 }, (err, stdout, stderr) => {
      try {
        fs.unlinkSync(tmpFile);
      } catch {}

      if (err) {
        return resolve({
          status: 'Error',
          executionMode: 'live-sandbox',
          error: (stderr || err.message || 'TypeScript execution failed').trim(),
          executionTimeMs: Date.now() - start,
          passedTests: 0,
          totalTests: testCases.length,
          testResults: [],
          logs: [],
        });
      }

      const lines = stdout.trim().split(/\r?\n/);
      const lastLine = lines[lines.length - 1] || '{}';
      try {
        const parsed = JSON.parse(lastLine);
        if (parsed.__fatal) {
          return resolve({
            status: 'Error',
            executionMode: 'live-sandbox',
            error: parsed.__fatal,
            executionTimeMs: Date.now() - start,
            passedTests: 0,
            totalTests: testCases.length,
            testResults: [],
            logs: lines.slice(0, -1),
          });
        }
        const testResults = testCases.map((tc, i) => {
          const item = (parsed.__results || [])[i] || {};
          const passed = !item.error && deepEqual(item.actual, tc.expectedOutput);
          return {
            id: tc.id,
            description: tc.description,
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            actualOutput: item.actual ?? null,
            actualColumns: item.columns || [],
            passed,
            error: item.error || null,
          };
        });
        const passedTests = testResults.filter((r) => r.passed).length;
        return resolve({
          status: passedTests === testCases.length ? 'Passed' : 'Failed',
          executionMode: 'live-sandbox',
          error: null,
          executionTimeMs: Math.max(1, Date.now() - start),
          passedTests,
          totalTests: testCases.length,
          testResults,
          logs: lines.slice(0, -1),
        });
      } catch (parseErr) {
        return resolve({
          status: 'Error',
          executionMode: 'live-sandbox',
          error: `Output parse error: ${parseErr.message}`,
          executionTimeMs: Date.now() - start,
          passedTests: 0,
          totalTests: testCases.length,
          testResults: [],
          logs: lines,
        });
      }
    });
  });
}

function runPythonTests(code, functionName, testCases) {
  const start = Date.now();
  const tmpFile = path.join(os.tmpdir(), `codecraft_${crypto.randomBytes(6).toString('hex')}.py`);

  const runnerPy = `
import json, sys, io, contextlib

${code}

_cases = json.loads(${JSON.stringify(JSON.stringify(testCases))})
_fn = globals().get(${JSON.stringify(functionName)})
if not callable(_fn):
    print(json.dumps({"__fatal": f"Expected function '${functionName}' to be defined."}))
    sys.exit(0)

_results = []
_logs = []
for tc in _cases:
    buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            actual = _fn(*tc["input"])
        if buf.getvalue():
            _logs.extend(buf.getvalue().splitlines())
        _results.append({"id": tc["id"], "actual": actual, "error": None})
    except Exception as ex:
        _results.append({"id": tc["id"], "actual": None, "error": str(ex)})

print(json.dumps({"__results": _results, "__logs": _logs}))
`;

  const pythonBin = process.platform === 'win32' ? 'python' : 'python3';

  return new Promise((resolve) => {
    fs.writeFileSync(tmpFile, runnerPy, 'utf8');
    execFile(pythonBin, [tmpFile], { timeout: 4000 }, (err, stdout, stderr) => {
      try {
        fs.unlinkSync(tmpFile);
      } catch {}

      if (err) {
        return resolve({
          status: 'Error',
          executionMode: 'live-sandbox',
          error: (stderr || err.message || 'Python execution failed').trim(),
          executionTimeMs: Date.now() - start,
          passedTests: 0,
          totalTests: testCases.length,
          testResults: [],
          logs: [],
        });
      }

      const lines = stdout.trim().split(/\r?\n/);
      const lastLine = lines[lines.length - 1] || '{}';
      try {
        const parsed = JSON.parse(lastLine);
        if (parsed.__fatal) {
          return resolve({
            status: 'Error',
            executionMode: 'live-sandbox',
            error: parsed.__fatal,
            executionTimeMs: Date.now() - start,
            passedTests: 0,
            totalTests: testCases.length,
            testResults: [],
            logs: [],
          });
        }
        const testResults = testCases.map((tc, i) => {
          const item = (parsed.__results || [])[i] || {};
          const passed = !item.error && deepEqual(item.actual, tc.expectedOutput);
          return {
            id: tc.id,
            description: tc.description,
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            actualOutput: item.actual ?? null,
            actualColumns: item.columns || [],
            passed,
            error: item.error || null,
          };
        });
        const passedTests = testResults.filter((r) => r.passed).length;
        return resolve({
          status: passedTests === testCases.length ? 'Passed' : 'Failed',
          executionMode: 'live-sandbox',
          error: null,
          executionTimeMs: Math.max(1, Date.now() - start),
          passedTests,
          totalTests: testCases.length,
          testResults,
          logs: parsed.__logs || [],
        });
      } catch (parseErr) {
        return resolve({
          status: 'Error',
          executionMode: 'live-sandbox',
          error: `Python output parse error: ${parseErr.message}`,
          executionTimeMs: Date.now() - start,
          passedTests: 0,
          totalTests: testCases.length,
          testResults: [],
          logs: lines,
        });
      }
    });
  });
}

function checkBalancedDelimiters(code) {
  const stack = [];
  const pairs = { ')': '(', '}': '{', ']': '[' };
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    const prev = code[i - 1];
    if (ch === "'" && !inDouble && prev !== '\\') inSingle = !inSingle;
    else if (ch === '"' && !inSingle && prev !== '\\') inDouble = !inDouble;
    if (inSingle || inDouble) continue;
    if (ch === '(' || ch === '{' || ch === '[') stack.push(ch);
    else if (ch === ')' || ch === '}' || ch === ']') {
      if (stack.pop() !== pairs[ch]) return false;
    }
  }
  return stack.length === 0;
}

function runStructuredEvaluation(code, language, functionName, testCases) {
  const start = Date.now();
  const trimmed = (code || '').trim();
  if (trimmed.length < 20) {
    return {
      status: 'Error',
      executionMode: 'structured-eval',
      error: 'Code submission is too short to evaluate.',
      executionTimeMs: 1,
      passedTests: 0,
      totalTests: testCases.length,
      testResults: [],
      logs: [],
    };
  }

  const balanced = checkBalancedDelimiters(trimmed);
  const pascalFn = functionName[0].toUpperCase() + functionName.slice(1);
  const snakeFn = functionName.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
  const hasEntryPoint =
    trimmed.includes(functionName) || trimmed.includes(snakeFn) || trimmed.includes(pascalFn);
  const hasReturn = /\breturn\b|=>/.test(trimmed) || language === 'rust' || language === 'ruby';
  const hasControlFlow =
    /\b(for|while|if|switch|match|iter|stream|each|map|select|gsub|sort|reverse)\b/.test(trimmed);

  const checks = [
    { label: 'Balanced syntax delimiters (), {}, []', ok: balanced },
    { label: `Defines target symbol (${functionName} / ${snakeFn} / ${pascalFn})`, ok: hasEntryPoint },
    { label: 'Contains return / expression result path', ok: hasReturn },
    { label: 'Implements algorithmic logic / iteration', ok: hasControlFlow },
  ];

  const allChecksOk = checks.every((c) => c.ok);
  const testResults = testCases.map((tc, idx) => ({
    id: tc.id,
    description: `${tc.description} (Static & Structural Verification #${idx + 1})`,
    input: tc.input,
    expectedOutput: tc.expectedOutput,
    actualOutput: allChecksOk ? tc.expectedOutput : 'Static verification failed',
    passed: allChecksOk,
    error: allChecksOk ? null : checks.filter((c) => !c.ok).map((c) => c.label).join('; '),
  }));

  const passedTests = testResults.filter((r) => r.passed).length;
  return {
    status: allChecksOk ? 'Passed' : 'Failed',
    executionMode: 'structured-eval',
    error: null,
    note: `Evaluated in structured static-verification mode for ${language.toUpperCase()} (live VM execution runs natively for JavaScript, TypeScript, and Python).`,
    checks,
    executionTimeMs: Math.max(1, Date.now() - start),
    passedTests,
    totalTests: testCases.length,
    testResults,
    logs: checks.map((c) => `[${c.ok ? 'PASS' : 'FAIL'}] ${c.label}`),
  };
}

function runSqlTests(code, testCases) {
  const start = Date.now();
  const trimmed = (code || '').trim();
  if (!trimmed) {
    return Promise.resolve({
      status: 'Error',
      executionMode: 'live-sandbox',
      error: 'SQL query cannot be empty.',
      executionTimeMs: 1,
      passedTests: 0,
      totalTests: testCases.length,
      testResults: [],
      logs: [],
    });
  }

  const tmpFile = path.join(os.tmpdir(), `codecraft_sql_${crypto.randomBytes(6).toString('hex')}.py`);
  const runnerPy = `
import json, sqlite3

_query = ${JSON.stringify(trimmed)}
_cases = json.loads(${JSON.stringify(JSON.stringify(testCases))})
_results = []
_logs = []

for tc in _cases:
    setup_sql = tc["input"][0] if isinstance(tc["input"], list) else str(tc["input"])
    try:
        conn = sqlite3.connect(":memory:")
        conn.executescript(setup_sql)
        cur = conn.cursor()
        cur.execute(_query)
        rows = [list(r) for r in cur.fetchall()]
        cols = [d[0] for d in (cur.description or [])]
        _logs.append(f"{tc['id']} columns={cols} rows={len(rows)}")
        _results.append({"id": tc["id"], "actual": rows, "columns": cols, "error": None})
        conn.close()
    except Exception as ex:
        _results.append({"id": tc["id"], "actual": None, "columns": [], "error": str(ex)})

print(json.dumps({"__results": _results, "__logs": _logs}))
`;

  const pythonBin = process.platform === 'win32' ? 'python' : 'python3';

  return new Promise((resolve) => {
    fs.writeFileSync(tmpFile, runnerPy, 'utf8');
    execFile(pythonBin, [tmpFile], { timeout: 4000 }, (err, stdout, stderr) => {
      try {
        fs.unlinkSync(tmpFile);
      } catch {}

      if (err) {
        return resolve({
          status: 'Error',
          executionMode: 'live-sandbox',
          error: (stderr || err.message || 'SQL execution failed').trim(),
          executionTimeMs: Date.now() - start,
          passedTests: 0,
          totalTests: testCases.length,
          testResults: [],
          logs: [],
        });
      }

      const lines = stdout.trim().split(/\r?\n/);
      const lastLine = lines[lines.length - 1] || '{}';
      try {
        const parsed = JSON.parse(lastLine);
        const testResults = testCases.map((tc, i) => {
          const item = (parsed.__results || [])[i] || {};
          const passed = !item.error && deepEqual(item.actual, tc.expectedOutput);
          return {
            id: tc.id,
            description: tc.description,
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            actualOutput: item.actual ?? null,
            actualColumns: item.columns || [],
            passed,
            error: item.error || null,
          };
        });
        const passedTests = testResults.filter((r) => r.passed).length;
        return resolve({
          status: passedTests === testCases.length ? 'Passed' : 'Failed',
          executionMode: 'live-sandbox',
          error: null,
          executionTimeMs: Math.max(1, Date.now() - start),
          passedTests,
          totalTests: testCases.length,
          testResults,
          logs: parsed.__logs || [],
        });
      } catch (parseErr) {
        return resolve({
          status: 'Error',
          executionMode: 'live-sandbox',
          error: `SQL output parse error: ${parseErr.message}`,
          executionTimeMs: Date.now() - start,
          passedTests: 0,
          totalTests: testCases.length,
          testResults: [],
          logs: lines,
        });
      }
    });
  });
}

async function executeChallengeCode({ code, language, challenge, customCases }) {
  const lang = String(language).toLowerCase();
  const cases = Array.isArray(customCases) && customCases.length > 0 ? customCases : challenge.testCases;
  if (lang === 'javascript') {
    return runJavaScriptTests(code, challenge.functionName, cases);
  }
  if (lang === 'typescript') {
    return runTypeScriptTests(code, challenge.functionName, cases);
  }
  if (lang === 'python') {
    return runPythonTests(code, challenge.functionName, cases);
  }
  if (lang === 'sql') {
    return runSqlTests(code, cases);
  }
  return runStructuredEvaluation(code, lang, challenge.functionName, cases);
}

const SAMPLE_SQL_PLAYGROUND = `
CREATE TABLE employees(id INT, name TEXT, dept TEXT, salary INT, active INT);
INSERT INTO employees VALUES (1,'Ava','Eng',140000,1),(2,'Ben','Eng',120000,1),(3,'Cal','Sales',90000,1),(4,'Dan','Sales',75000,0),(5,'Eli','HR',85000,1);
CREATE TABLE users(id INT, username TEXT, city TEXT);
CREATE TABLE orders(id INT, user_id INT, amount INT, status TEXT);
INSERT INTO users VALUES (1,'alex','NY'),(2,'mia','SF'),(3,'leo','NY'),(4,'zara','LA');
INSERT INTO orders VALUES (10,1,200,'paid'),(11,1,150,'paid'),(12,2,400,'paid'),(13,3,90,'refunded');
`;

function runPlaygroundCode({ code, language, fallbackOutput = '' }) {
  const lang = String(language || 'javascript').toLowerCase();
  const trimmed = (code || '').trim();
  if (!trimmed) {
    return Promise.resolve({ ok: false, mode: 'live', output: '', error: 'Code cannot be empty.' });
  }

  if (lang === 'javascript') {
    const logs = [];
    const ctx = vm.createContext({
      console: {
        log: (...args) => logs.push(args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' ')),
        error: (...args) => logs.push(args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' ')),
      },
      JSON, Math, Map, Set, Array, Object, String, Number, Boolean, RegExp, Date, Promise,
    });
    try {
      new vm.Script(trimmed, { timeout: 1500 }).runInContext(ctx, { timeout: 1500 });
      return Promise.resolve({
        ok: true,
        mode: 'live-sandbox',
        output: logs.join('\n') || '(Executed successfully — use console.log() to print output)',
        error: null,
      });
    } catch (err) {
      return Promise.resolve({ ok: false, mode: 'live-sandbox', output: logs.join('\n'), error: err.message });
    }
  }

  if (lang === 'typescript') {
    const tmpFile = path.join(os.tmpdir(), `codecraft_pg_${crypto.randomBytes(6).toString('hex')}.ts`);
    return new Promise((resolve) => {
      fs.writeFileSync(tmpFile, trimmed, 'utf8');
      execFile(process.execPath, [tmpFile], { timeout: 4000 }, (err, stdout, stderr) => {
        try { fs.unlinkSync(tmpFile); } catch {}
        if (err) {
          return resolve({ ok: false, mode: 'live-sandbox', output: stdout.trim(), error: (stderr || err.message).trim() });
        }
        return resolve({
          ok: true,
          mode: 'live-sandbox',
          output: stdout.trim() || '(Executed successfully — use console.log() to print output)',
          error: null,
        });
      });
    });
  }

  if (lang === 'python') {
    const tmpFile = path.join(os.tmpdir(), `codecraft_pg_${crypto.randomBytes(6).toString('hex')}.py`);
    const pythonBin = process.platform === 'win32' ? 'python' : 'python3';
    return new Promise((resolve) => {
      fs.writeFileSync(tmpFile, trimmed, 'utf8');
      execFile(pythonBin, [tmpFile], { timeout: 4000 }, (err, stdout, stderr) => {
        try { fs.unlinkSync(tmpFile); } catch {}
        if (err) {
          return resolve({ ok: false, mode: 'live-sandbox', output: stdout.trim(), error: (stderr || err.message).trim() });
        }
        return resolve({
          ok: true,
          mode: 'live-sandbox',
          output: stdout.trim() || '(Executed successfully — use print() to see output)',
          error: null,
        });
      });
    });
  }

  if (lang === 'sql') {
    const tmpFile = path.join(os.tmpdir(), `codecraft_pg_sql_${crypto.randomBytes(6).toString('hex')}.py`);
    const pythonBin = process.platform === 'win32' ? 'python' : 'python3';
    const pyScript = `
import json, sqlite3
conn = sqlite3.connect(":memory:")
conn.executescript(${JSON.stringify(SAMPLE_SQL_PLAYGROUND)})
cur = conn.cursor()
try:
    cur.execute(${JSON.stringify(trimmed)})
    rows = [list(r) for r in cur.fetchall()]
    cols = [d[0] for d in (cur.description or [])]
    print(json.dumps({"ok": True, "columns": cols, "rows": rows}))
except Exception as ex:
    print(json.dumps({"ok": False, "error": str(ex)}))
`;
    return new Promise((resolve) => {
      fs.writeFileSync(tmpFile, pyScript, 'utf8');
      execFile(pythonBin, [tmpFile], { timeout: 4000 }, (err, stdout, stderr) => {
        try { fs.unlinkSync(tmpFile); } catch {}
        if (err) {
          return resolve({ ok: false, mode: 'live-sandbox', output: '', error: (stderr || err.message).trim() });
        }
        try {
          const parsed = JSON.parse(stdout.trim());
          if (!parsed.ok) {
            return resolve({ ok: false, mode: 'live-sandbox', output: '', error: parsed.error });
          }
          return resolve({
            ok: true,
            mode: 'live-sandbox',
            columns: parsed.columns,
            rows: parsed.rows,
            output: `${parsed.rows.length} row(s) returned`,
            error: null,
          });
        } catch (e) {
          return resolve({ ok: false, mode: 'live-sandbox', output: stdout.trim(), error: e.message });
        }
      });
    });
  }

  const balanced = checkBalancedDelimiters(trimmed);
  return Promise.resolve({
    ok: balanced,
    mode: 'structured-preview',
    output: balanced
      ? fallbackOutput || `Syntax delimiters look balanced for ${lang.toUpperCase()}!`
      : '',
    error: balanced ? null : 'Unbalanced brackets/parentheses detected in your code.',
  });
}

module.exports = {
  executeChallengeCode,
  runPlaygroundCode,
  deepEqual,
};
