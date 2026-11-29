const pythonCurriculum = require('./curriculum/pythonCurriculum');
const sqlCurriculum = require('./curriculum/sqlCurriculum');
const { javascriptCurriculum, typescriptCurriculum } = require('./curriculum/jsTsCurriculum');
const {
  javaCurriculum,
  cppCurriculum,
  goCurriculum,
  rustCurriculum,
  csharpCurriculum,
  rubyCurriculum,
} = require('./curriculum/otherLangsCurriculum');

module.exports = {
  python: pythonCurriculum,
  sql: sqlCurriculum,
  javascript: javascriptCurriculum,
  typescript: typescriptCurriculum,
  java: javaCurriculum,
  cpp: cppCurriculum,
  go: goCurriculum,
  rust: rustCurriculum,
  csharp: csharpCurriculum,
  ruby: rubyCurriculum,
};
