import React, { useMemo, useRef } from 'react';
import {
  computeBackspaceEdit,
  computeEnterEdit,
  computeTabEdit,
} from '../utils/codeIndent';

const KEYWORDS_BY_LANG = {
  javascript: new Set([
    'function', 'const', 'let', 'var', 'return', 'if', 'else', 'for', 'while', 'do', 'switch',
    'case', 'default', 'break', 'continue', 'try', 'catch', 'finally', 'throw', 'new', 'class',
    'extends', 'import', 'export', 'from', 'async', 'await', 'of', 'in', 'typeof', 'instanceof',
    'true', 'false', 'null', 'undefined', 'this', 'super',
  ]),
  typescript: new Set([
    'function', 'const', 'let', 'var', 'return', 'if', 'else', 'for', 'while', 'do', 'switch',
    'case', 'default', 'break', 'continue', 'try', 'catch', 'finally', 'throw', 'new', 'class',
    'extends', 'implements', 'interface', 'type', 'enum', 'import', 'export', 'from', 'async',
    'await', 'of', 'in', 'as', 'keyof', 'readonly', 'typeof', 'instanceof', 'true', 'false',
    'null', 'undefined', 'this',
  ]),
  python: new Set([
    'def', 'class', 'return', 'if', 'elif', 'else', 'for', 'while', 'break', 'continue', 'pass',
    'import', 'from', 'as', 'with', 'try', 'except', 'finally', 'raise', 'in', 'not', 'and',
    'or', 'is', 'lambda', 'yield', 'async', 'await', 'True', 'False', 'None', 'global', 'nonlocal',
  ]),
  java: new Set([
    'public', 'private', 'protected', 'static', 'final', 'void', 'class', 'interface', 'extends',
    'implements', 'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'default',
    'break', 'continue', 'new', 'import', 'package', 'try', 'catch', 'finally', 'throw', 'throws',
    'this', 'super', 'record', 'true', 'false', 'null',
  ]),
  cpp: new Set([
    'public', 'private', 'protected', 'class', 'struct', 'return', 'if', 'else', 'for', 'while',
    'do', 'switch', 'case', 'default', 'break', 'continue', 'const', 'constexpr', 'auto', 'using',
    'namespace', 'template', 'typename', 'virtual', 'override', 'new', 'delete', 'sizeof', 'true',
    'false', 'nullptr', 'include',
  ]),
  go: new Set([
    'func', 'package', 'import', 'return', 'if', 'else', 'for', 'range', 'switch', 'case',
    'default', 'break', 'continue', 'type', 'struct', 'interface', 'map', 'chan', 'go', 'defer',
    'select', 'var', 'const', 'make', 'len', 'append', 'true', 'false', 'nil',
  ]),
  rust: new Set([
    'pub', 'fn', 'let', 'mut', 'const', 'struct', 'enum', 'impl', 'trait', 'for', 'in', 'while',
    'loop', 'if', 'else', 'match', 'return', 'use', 'mod', 'crate', 'where', 'as', 'ref', 'move',
    'async', 'await', 'true', 'false', 'Some', 'None', 'Ok', 'Err',
  ]),
  csharp: new Set([
    'public', 'private', 'protected', 'internal', 'static', 'readonly', 'void', 'class', 'struct',
    'interface', 'record', 'return', 'if', 'else', 'foreach', 'for', 'while', 'switch', 'case',
    'default', 'break', 'continue', 'new', 'using', 'namespace', 'var', 'out', 'ref', 'async',
    'await', 'true', 'false', 'null',
  ]),
  ruby: new Set([
    'def', 'end', 'class', 'module', 'if', 'elsif', 'else', 'unless', 'while', 'until', 'for',
    'do', 'in', 'return', 'yield', 'begin', 'rescue', 'ensure', 'raise', 'require', 'include',
    'true', 'false', 'nil', 'self',
  ]),
  sql: new Set([
    'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL', 'LIKE', 'BETWEEN', 'EXISTS',
    'JOIN', 'INNER', 'LEFT', 'RIGHT', 'OUTER', 'ON', 'AS', 'GROUP', 'BY', 'HAVING', 'ORDER', 'ASC',
    'DESC', 'LIMIT', 'OFFSET', 'DISTINCT', 'UNION', 'ALL', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
    'WITH', 'OVER', 'PARTITION', 'CREATE', 'TABLE', 'INSERT', 'INTO', 'VALUES',
  ]),
};

const TYPES_AND_BUILTINS = new Set([
  'int', 'long', 'short', 'byte', 'char', 'float', 'double', 'bool', 'boolean', 'string', 'String',
  'number', 'any', 'unknown', 'never', 'object', 'Object', 'void', 'size_t', 'i32', 'i64', 'u32',
  'u64', 'usize', 'str', 'Vec', 'HashMap', 'HashSet', 'Map', 'Set', 'Array', 'List', 'IList',
  'ArrayList', 'Deque', 'ArrayDeque', 'Dictionary', 'std', 'vector', 'unordered_map', 'stack',
  'Math', 'JSON', 'Promise', 'Console', 'System', 'Arrays', 'Collections', 'Comparator',
  'INT', 'INTEGER', 'TEXT', 'VARCHAR', 'DECIMAL', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'ROUND',
  'COALESCE', 'DENSE_RANK', 'RANK', 'ROW_NUMBER', 'LAG', 'LEAD', 'len', 'range', 'enumerate',
  'sorted', 'print', 'console',
]);

function getCommentPrefix(lang) {
  if (lang === 'python' || lang === 'ruby') return '#';
  if (lang === 'sql') return '--';
  return '//';
}

export function tokenizeCode(code, language = 'javascript') {
  const lang = String(language || 'javascript').toLowerCase();
  const kwSet = KEYWORDS_BY_LANG[lang] || KEYWORDS_BY_LANG.javascript;
  const lineComment = getCommentPrefix(lang);
  const tokens = [];
  let i = 0;

  while (i < code.length) {
    // Line comments (//, #, --)
    if (code.startsWith(lineComment, i) || (lang === 'cpp' && code[i] === '#')) {
      const end = code.indexOf('\n', i);
      const slice = end === -1 ? code.slice(i) : code.slice(i, end);
      tokens.push({ type: lang === 'cpp' && code[i] === '#' ? 'keyword' : 'comment', value: slice });
      i += slice.length;
      continue;
    }

    // Block comments /* ... */
    if (code.startsWith('/*', i)) {
      const end = code.indexOf('*/', i + 2);
      const slice = end === -1 ? code.slice(i) : code.slice(i, end + 2);
      tokens.push({ type: 'comment', value: slice });
      i += slice.length;
      continue;
    }

    // Strings ('...', "...", `...`)
    if (code[i] === '"' || code[i] === "'" || code[i] === '`') {
      const quote = code[i];
      let j = i + 1;
      while (j < code.length) {
        if (code[j] === '\\') {
          j += 2;
          continue;
        }
        if (code[j] === quote) {
          j += 1;
          break;
        }
        if (code[j] === '\n' && quote !== '`') break;
        j += 1;
      }
      tokens.push({ type: 'string', value: code.slice(i, j) });
      i = j;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(code[i]) && (i === 0 || !/[A-Za-z0-9_]/.test(code[i - 1]))) {
      let j = i;
      while (j < code.length && /[0-9._xXa-fA-F]/.test(code[j])) j += 1;
      tokens.push({ type: 'number', value: code.slice(i, j) });
      i = j;
      continue;
    }

    // Identifiers / Keywords / Types / Functions
    if (/[A-Za-z_]/.test(code[i])) {
      let j = i;
      while (j < code.length && /[A-Za-z0-9_]/.test(code[j])) j += 1;
      const word = code.slice(i, j);
      const checkWord = lang === 'sql' ? word.toUpperCase() : word;

      let type = 'plain';
      if (kwSet.has(checkWord)) {
        type = 'keyword';
      } else if (TYPES_AND_BUILTINS.has(word) || TYPES_AND_BUILTINS.has(checkWord)) {
        type = 'type';
      } else if (code[j] === '(') {
        type = 'function';
      }
      tokens.push({ type, value: word });
      i = j;
      continue;
    }

    // Operators / Punctuation
    if (/[=+\-*/<>!&|%^~?:{}()[\].,;]/.test(code[i])) {
      tokens.push({ type: 'operator', value: code[i] });
      i += 1;
      continue;
    }

    // Whitespace run
    let j = i;
    while (j < code.length && !/[A-Za-z0-9_"'`/#\-=+<>&|!%^~?:{}()[\].,;]/.test(code[j])) {
      j += 1;
    }
    if (j === i) j = i + 1;
    tokens.push({ type: 'plain', value: code.slice(i, j) });
    i = j;
  }

  return tokens;
}

export function HighlightedTokens({ code, language }) {
  const tokens = useMemo(() => tokenizeCode(code || '', language), [code, language]);
  return (
    <>
      {tokens.map((t, idx) =>
        t.type === 'plain' ? (
          t.value
        ) : (
          <span key={idx} className={`tok-${t.type}`}>
            {t.value}
          </span>
        )
      )}
    </>
  );
}

export function HighlightedCodeBlock({ code, language, className = '' }) {
  return (
    <pre className={`code-block ${className}`}>
      <HighlightedTokens code={code} language={language} />
    </pre>
  );
}

export default function CodeEditor({
  value,
  onChange,
  language = 'javascript',
  onRunShortcut,
  disabled = false,
  minHeight = 360,
  ariaLabel = 'Code editor',
}) {
  const gutterRef = useRef(null);
  const preRef = useRef(null);

  const lineNumbers = useMemo(() => {
    const count = Math.max(12, (value || '').split('\n').length);
    return Array.from({ length: count }, (_, i) => i + 1);
  }, [value]);

  const handleScroll = (e) => {
    const { scrollTop, scrollLeft } = e.target;
    if (gutterRef.current) gutterRef.current.scrollTop = scrollTop;
    if (preRef.current) {
      preRef.current.scrollTop = scrollTop;
      preRef.current.scrollLeft = scrollLeft;
    }
  };

  const applyTextEdit = (target, edit) => {
    if (!edit) return;
    onChange(edit.value);
    requestAnimationFrame(() => {
      target.selectionStart = edit.selectionStart;
      target.selectionEnd = edit.selectionEnd;
      if (preRef.current) {
        preRef.current.scrollTop = target.scrollTop;
        preRef.current.scrollLeft = target.scrollLeft;
      }
      if (gutterRef.current) {
        gutterRef.current.scrollTop = target.scrollTop;
      }
    });
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && onRunShortcut) {
      e.preventDefault();
      onRunShortcut();
      return;
    }

    const target = e.target;
    const { selectionStart, selectionEnd } = target;
    const current = value || '';

    if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      applyTextEdit(target, computeEnterEdit(current, selectionStart, selectionEnd, language));
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      applyTextEdit(target, computeTabEdit(current, selectionStart, selectionEnd, language, e.shiftKey));
      return;
    }

    if (e.key === 'Backspace' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const edit = computeBackspaceEdit(current, selectionStart, selectionEnd, language);
      if (edit) {
        e.preventDefault();
        applyTextEdit(target, edit);
      }
    }
  };

  return (
    <div className="editor-shell" style={{ minHeight: `${minHeight}px` }}>
      <div ref={gutterRef} className="editor-gutter" aria-hidden="true">
        {lineNumbers.map((n) => (
          <div key={n}>{n}</div>
        ))}
      </div>

      <div className="editor-stage" style={{ minHeight: `${minHeight}px` }}>
        <pre ref={preRef} className="editor-highlight" aria-hidden="true">
          <HighlightedTokens code={(value || '') + (value?.endsWith('\n') ? ' ' : '')} language={language} />
        </pre>
        <textarea
          className="code-editor editor-textarea"
          style={{ minHeight: `${minHeight}px` }}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          disabled={disabled}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onScroll={handleScroll}
          aria-label={ariaLabel}
        />
      </div>
    </div>
  );
}
