const BRACKET_PAIRS = {
  '{': '}',
  '[': ']',
  '(': ')',
};

/**
 * Return standard indentation string for the active editor language.
 * Python uses PEP 8 4-space indentation; other languages use 2 spaces.
 */
export function getIndentUnit(language = 'javascript') {
  return String(language || 'javascript').toLowerCase() === 'python' ? '    ' : '  ';
}

function stripTrailingComment(line, language) {
  const commentChar = language === 'python' || language === 'ruby' ? '#' : null;
  let quote = null;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quote) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch;
      continue;
    }
    if (commentChar && ch === commentChar) {
      return line.slice(0, i);
    }
    if (!commentChar && language !== 'sql' && ch === '/' && line[i + 1] === '/') {
      return line.slice(0, i);
    }
    if (language === 'sql' && ch === '-' && line[i + 1] === '-') {
      return line.slice(0, i);
    }
  }
  return line;
}

function shouldIncreaseIndent(codeBefore, language) {
  const trimmed = codeBefore.trimEnd();
  if (!trimmed) return false;
  if (language === 'python') {
    return trimmed.endsWith(':') || /[(\[{]$/.test(trimmed);
  }
  if (language === 'ruby') {
    return (
      /[{(\[]$/.test(trimmed) ||
      /\bdo(\s*\|[^|]*\|)?$/.test(trimmed) ||
      /^(def|class|module|if|elsif|else|unless|while|until|for|begin|rescue|ensure)\b/.test(trimmed.trim())
    );
  }
  return /[{(\[]$/.test(trimmed);
}

/**
 * Compute updated editor value and cursor positions when pressing Enter.
 */
export function computeEnterEdit(code = '', selectionStart = 0, selectionEnd = 0, language = 'javascript') {
  const lang = String(language || 'javascript').toLowerCase();
  const indentUnit = getIndentUnit(lang);
  const lineStart = code.lastIndexOf('\n', selectionStart - 1) + 1;
  const lineBefore = code.slice(lineStart, selectionStart);
  const baseIndent = (lineBefore.match(/^[ \t]*/) || [''])[0];
  const codeBefore = stripTrailingComment(lineBefore, lang).trimEnd();
  const increases = shouldIncreaseIndent(codeBefore, lang);
  const lastChar = codeBefore[codeBefore.length - 1];
  const charAfter = code[selectionEnd];

  if (increases && lastChar && BRACKET_PAIRS[lastChar] && BRACKET_PAIRS[lastChar] === charAfter) {
    const innerIndent = baseIndent + indentUnit;
    const insertion = `\n${innerIndent}\n${baseIndent}`;
    const caret = selectionStart + 1 + innerIndent.length;
    return {
      value: code.slice(0, selectionStart) + insertion + code.slice(selectionEnd),
      selectionStart: caret,
      selectionEnd: caret,
    };
  }

  const nextIndent = increases ? baseIndent + indentUnit : baseIndent;
  const insertion = `\n${nextIndent}`;
  const caret = selectionStart + insertion.length;
  return {
    value: code.slice(0, selectionStart) + insertion + code.slice(selectionEnd),
    selectionStart: caret,
    selectionEnd: caret,
  };
}

/**
 * Compute updated editor value and selection when pressing Tab or Shift+Tab.
 */
export function computeTabEdit(code = '', selectionStart = 0, selectionEnd = 0, language = 'javascript', isShift = false) {
  const indentUnit = getIndentUnit(language);
  const step = indentUnit.length;
  const selectedText = code.slice(selectionStart, selectionEnd);

  if (!isShift && !selectedText.includes('\n')) {
    const caret = selectionStart + step;
    return {
      value: code.slice(0, selectionStart) + indentUnit + code.slice(selectionEnd),
      selectionStart: caret,
      selectionEnd: caret,
    };
  }

  const blockStart = code.lastIndexOf('\n', selectionStart - 1) + 1;
  const endAnchor = selectionEnd > selectionStart && code[selectionEnd - 1] === '\n' ? selectionEnd - 1 : selectionEnd;
  const nextNl = code.indexOf('\n', endAnchor);
  const blockEnd = nextNl === -1 ? code.length : nextNl;
  const lines = code.slice(blockStart, blockEnd).split('\n');

  let firstDelta = 0;
  let totalDelta = 0;
  const updatedLines = lines.map((line, idx) => {
    if (!isShift) {
      if (idx === 0) firstDelta = step;
      totalDelta += step;
      return indentUnit + line;
    }
    let removed = 0;
    if (line.startsWith('\t')) {
      removed = 1;
    } else {
      while (removed < step && line[removed] === ' ') removed += 1;
    }
    if (idx === 0) firstDelta = -removed;
    totalDelta -= removed;
    return line.slice(removed);
  });

  const nextStart = Math.max(blockStart, selectionStart + firstDelta);
  const nextEnd = Math.max(nextStart, selectionEnd + totalDelta);
  return {
    value: code.slice(0, blockStart) + updatedLines.join('\n') + code.slice(blockEnd),
    selectionStart: nextStart,
    selectionEnd: nextEnd,
  };
}

/**
 * Snap backwards by Python/language tab stops when deleting leading indentation spaces.
 * Returns null if standard browser Backspace should run.
 */
export function computeBackspaceEdit(code = '', selectionStart = 0, selectionEnd = 0, language = 'javascript') {
  if (selectionStart !== selectionEnd || selectionStart <= 0) return null;
  const lineStart = code.lastIndexOf('\n', selectionStart - 1) + 1;
  const beforeOnLine = code.slice(lineStart, selectionStart);
  if (beforeOnLine.length === 0 || !/^[ ]+$/.test(beforeOnLine)) return null;

  const step = getIndentUnit(language).length;
  const removeCount = ((beforeOnLine.length - 1) % step) + 1;
  const nextCaret = selectionStart - removeCount;
  return {
    value: code.slice(0, nextCaret) + code.slice(selectionEnd),
    selectionStart: nextCaret,
    selectionEnd: nextCaret,
  };
}
