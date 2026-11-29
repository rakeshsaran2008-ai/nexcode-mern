import React from 'react';

function splitTopLevelCommas(str) {
  const parts = [];
  let cur = '';
  let inSingle = false;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === "'" && str[i - 1] !== '\\') {
      inSingle = !inSingle;
      cur += ch;
    } else if (ch === ',' && !inSingle) {
      parts.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

function cleanSqlLiteral(val) {
  const s = val.trim();
  if ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) {
    return s.slice(1, -1);
  }
  return s;
}

export function parseSqlSeed(setupSql) {
  if (!setupSql || typeof setupSql !== 'string') return [];
  const tables = new Map();

  const createRegex = /CREATE\s+TABLE\s+(\w+)\s*\(([^;]+?)\)\s*;/gi;
  let match;
  while ((match = createRegex.exec(setupSql)) !== null) {
    const tableName = match[1];
    const cols = splitTopLevelCommas(match[2]).map((c) => {
      const [name, ...typeParts] = c.trim().split(/\s+/);
      return { name, type: typeParts.join(' ') };
    });
    tables.set(tableName.toLowerCase(), { tableName, columns: cols, rows: [] });
  }

  const insertRegex = /INSERT\s+INTO\s+(\w+)\s+VALUES\s*([\s\S]+?)\s*;/gi;
  while ((match = insertRegex.exec(setupSql)) !== null) {
    const tableKey = match[1].toLowerCase();
    const target = tables.get(tableKey);
    if (!target) continue;
    const tuplesRegex = /\(([^)]+)\)/g;
    let tup;
    while ((tup = tuplesRegex.exec(match[2])) !== null) {
      const row = splitTopLevelCommas(tup[1]).map(cleanSqlLiteral);
      target.rows.push(row);
    }
  }

  return Array.from(tables.values());
}

export function DataTable({ title, columns, rows, accent }) {
  const safeRows = Array.isArray(rows) ? rows : [];
  const colCount = columns?.length || (safeRows[0]?.length ?? 0);
  const headers =
    columns && columns.length > 0
      ? columns
      : Array.from({ length: colCount }, (_, i) => `col_${i + 1}`);

  return (
    <div className="sql-table-card" style={accent ? { borderColor: accent } : undefined}>
      {title && <div className="sql-table-title">{title}</div>}
      <div className="sql-table-wrap">
        <table className="sql-table">
          {headers.length > 0 && (
            <thead>
              <tr>
                {headers.map((col, idx) => (
                  <th key={idx}>
                    {typeof col === 'string' ? (
                      col
                    ) : (
                      <>
                        {col.name}{' '}
                        {col.type && <span className="sql-col-type">{col.type}</span>}
                      </>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {safeRows.length === 0 ? (
              <tr>
                <td colSpan={Math.max(1, headers.length)} className="muted" style={{ textAlign: 'center' }}>
                  (0 rows)
                </td>
              </tr>
            ) : (
              safeRows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {(Array.isArray(row) ? row : [row]).map((cell, cIdx) => (
                    <td key={cIdx}>{cell === null ? 'NULL' : String(cell)}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SqlCasePreview({ setupSql, expectedOutput }) {
  const tables = parseSqlSeed(setupSql);

  return (
    <div style={{ display: 'grid', gap: '0.65rem' }}>
      {tables.map((t) => (
        <DataTable
          key={t.tableName}
          title={`Input Table: ${t.tableName}`}
          columns={t.columns}
          rows={t.rows}
        />
      ))}
      <DataTable
        title="Expected Output Table"
        columns={[]}
        rows={expectedOutput}
        accent="rgba(16, 185, 129, 0.38)"
      />
    </div>
  );
}

export function SqlResultComparison({ expectedOutput, actualOutput, actualColumns }) {
  return (
    <div className="grid grid-2" style={{ gap: '0.65rem', marginTop: '0.45rem' }}>
      <DataTable
        title="Expected Output"
        columns={[]}
        rows={expectedOutput}
        accent="rgba(56, 189, 248, 0.35)"
      />
      <DataTable
        title="Your Query Output"
        columns={actualColumns || []}
        rows={Array.isArray(actualOutput) ? actualOutput : []}
        accent="rgba(16, 185, 129, 0.35)"
      />
    </div>
  );
}
