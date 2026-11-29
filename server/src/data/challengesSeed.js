const jsProblems = require('./problems/jsProblems');
const pyProblems = require('./problems/pyProblems');
const tsProblems = require('./problems/tsProblems');
const sqlProblems = require('./problems/sqlProblems');
const javaProblems = require('./problems/javaProblems');
const cppProblems = require('./problems/cppProblems');
const goProblems = require('./problems/goProblems');
const rustProblems = require('./problems/rustProblems');
const csharpProblems = require('./problems/csharpProblems');
const rubyProblems = require('./problems/rubyProblems');

module.exports = [
  ...jsProblems,
  ...pyProblems,
  ...tsProblems,
  ...sqlProblems,
  ...javaProblems,
  ...cppProblems,
  ...goProblems,
  ...rustProblems,
  ...csharpProblems,
  ...rubyProblems,
];
