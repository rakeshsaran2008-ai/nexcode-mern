import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBackspaceEdit,
  computeEnterEdit,
  computeTabEdit,
} from '../src/utils/codeIndent.js';

describe('CodeEditor smart auto-indentation', () => {
  it('indents 4 spaces after ":" in Python', () => {
    const src = 'def solve(nums):';
    const res = computeEnterEdit(src, src.length, src.length, 'python');
    assert.equal(res.value, 'def solve(nums):\n    ');
    assert.equal(res.selectionStart, res.value.length);
  });

  it('indents nested Python blocks after ":" and trailing # comments', () => {
    const src = 'def solve(nums):\n    for x in nums: # iterate';
    const res = computeEnterEdit(src, src.length, src.length, 'python');
    assert.equal(res.value, 'def solve(nums):\n    for x in nums: # iterate\n        ');
  });

  it('preserves existing indentation when line does not end with ":"', () => {
    const src = 'def solve(nums):\n    total = 0';
    const res = computeEnterEdit(src, src.length, src.length, 'python');
    assert.equal(res.value, 'def solve(nums):\n    total = 0\n    ');
  });

  it('does not falsely indent when ":" is inside a string literal', () => {
    const src = 'def solve():\n    msg = "status:"';
    const res = computeEnterEdit(src, src.length, src.length, 'python');
    assert.equal(res.value, 'def solve():\n    msg = "status:"\n    ');
  });

  it('supports Tab (4 spaces), Shift+Tab outdent, and Backspace tab-stop snap in Python', () => {
    const tab1 = computeTabEdit('    x = 1', 4, 4, 'python', false);
    assert.equal(tab1.value, '        x = 1');

    const unindent = computeTabEdit('        x = 1', 8, 8, 'python', true);
    assert.equal(unindent.value, '    x = 1');

    const bs = computeBackspaceEdit('        ', 8, 8, 'python');
    assert.equal(bs.value, '    ');
    assert.equal(bs.selectionStart, 4);
  });

  it('indents after "{" and splits "{}" cleanly for JavaScript / C++', () => {
    const js = computeEnterEdit('function f() {}', 14, 14, 'javascript');
    assert.equal(js.value, 'function f() {\n  \n}');
    assert.equal(js.selectionStart, 17);
  });
});
