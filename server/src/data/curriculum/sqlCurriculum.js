const { topic } = require('./lessonHelper');

const sqlCurriculum = [
  topic('sql', 1, '1. SQL Intro', 'Beginner', 'SQL Intro & Relational Tables',
    'Understand databases, tables, rows, columns, and primary keys.',
    'SQL (Structured Query Language) is the standard language for accessing and manipulating relational databases. Data is stored in tables made of columns (fields) and rows (records).',
    {
      note: 'Our live SQL sandbox comes pre-loaded with `employees`, `users`, and `orders` tables—click Try it Yourself on any query!',
      examples: [{ title: 'Your First Query', code: 'SELECT name, dept FROM employees;', output: '5 employee rows returned' }],
      keyTakeaways: ['SQL keywords like SELECT and FROM are not case-sensitive, though UPPERCASE is standard convention.'],
    }),
  topic('sql', 2, '1. SQL Intro', 'Beginner', 'SQL SELECT & SELECT DISTINCT',
    'Pick exact columns and eliminate duplicate values with DISTINCT.',
    'Use `SELECT col1, col2 FROM table` to choose specific columns. Add `DISTINCT` to return only unique values.',
    {
      examples: [
        { title: 'Select Distinct Departments', code: 'SELECT DISTINCT dept FROM employees ORDER BY dept ASC;', output: 'Eng | HR | Sales' },
      ],
      keyTakeaways: ['Avoid SELECT * in production APIs—list only the columns you need.'],
    }),
  topic('sql', 3, '2. Filtering & Sorting', 'Beginner', 'SQL WHERE Clause',
    'Filter rows that match specific text, numeric, or boolean conditions.',
    'The `WHERE` clause filters records before any sorting or grouping occurs.',
    {
      note: 'SQL requires single quotes around text values like `\'Eng\'`, whereas numbers are written bare (`100000`).',
      examples: [
        { title: 'Filter High Salaries', code: 'SELECT name, salary FROM employees WHERE salary > 100000;', output: 'Ava (140000), Ben (120000)' },
      ],
      keyTakeaways: ['Comparison operators: =, != (or <>), >, <, >=, <=.'],
    }),
  topic('sql', 4, '2. Filtering & Sorting', 'Beginner', 'SQL AND, OR & NOT',
    'Combine multiple filter conditions accurately with parentheses.',
    'Use `AND` when all conditions must be true, `OR` when any condition can be true, and `NOT` to negate a condition.',
    {
      examples: [
        { title: 'Combined Filter', code: "SELECT name, dept, salary FROM employees WHERE active = 1 AND (dept = 'Eng' OR salary >= 90000);", output: 'Ava, Ben, Cal' },
      ],
      keyTakeaways: ['Always group OR conditions inside parentheses when mixing with AND.'],
    }),
  topic('sql', 5, '2. Filtering & Sorting', 'Beginner', 'SQL ORDER BY',
    'Sort query results ascending (ASC) or descending (DESC).',
    '`ORDER BY` sorts rows by one or more columns. `ASC` is the default; use `DESC` for highest-first sorting.',
    {
      examples: [
        { title: 'Multi-Column Sort', code: 'SELECT name, dept, salary FROM employees ORDER BY dept ASC, salary DESC;', output: 'Sorted by dept A-Z, then salary high-to-low' },
      ],
      keyTakeaways: ['Secondary sort columns act as tie-breakers.'],
    }),
  topic('sql', 6, '2. Filtering & Sorting', 'Beginner', 'SQL LIMIT (Top-N Queries)',
    'Cap how many rows a query returns.',
    'Use `LIMIT n` at the end of a query (after `ORDER BY`) to fetch only the top N rows—essential for pagination and leaderboards.',
    {
      examples: [
        { title: 'Top 2 Earners', code: 'SELECT name, salary FROM employees ORDER BY salary DESC LIMIT 2;', output: 'Ava (140000), Ben (120000)' },
      ],
      keyTakeaways: ['Always pair LIMIT with ORDER BY so results are predictable.'],
    }),
  topic('sql', 7, '2. Filtering & Sorting', 'Beginner', 'SQL NULL Values & COALESCE',
    'Check missing values safely with IS NULL / IS NOT NULL.',
    'A `NULL` value represents missing or unknown data. You CANNOT test for NULL with `= NULL`—you must use `IS NULL` or `IS NOT NULL`.',
    {
      examples: [
        { title: 'Replace NULL With 0', code: 'SELECT u.username, COALESCE(SUM(o.amount), 0) AS spend FROM users u LEFT JOIN orders o ON o.user_id = u.id GROUP BY u.id;', output: 'zara shows 0 instead of NULL' },
      ],
      keyTakeaways: ['Always use IS NULL / IS NOT NULL, never = NULL.', 'COALESCE(val, 0) turns NULL into 0.'],
    }),
  topic('sql', 8, '3. Aggregates & Wildcards', 'Beginner', 'SQL MIN() and MAX()',
    'Find the smallest and largest values in a column.',
    '`MIN()` returns the lowest value and `MAX()` returns the highest value of the selected column.',
    {
      examples: [
        { title: 'Salary Range', code: 'SELECT MIN(salary) AS lowest, MAX(salary) AS highest FROM employees;', output: '75000 | 140000' },
      ],
      keyTakeaways: ['Aggregates ignore NULL values automatically.'],
    }),
  topic('sql', 9, '3. Aggregates & Wildcards', 'Beginner', 'SQL COUNT(), SUM() and AVG()',
    'Compute totals, counts, and averages across rows.',
    '`COUNT(*)` counts rows, `SUM()` adds numeric values, and `AVG()` calculates the arithmetic mean.',
    {
      examples: [
        { title: 'Company Summary', code: 'SELECT COUNT(*) AS staff, SUM(salary) AS payroll, ROUND(AVG(salary), 2) AS avg_sal FROM employees WHERE active = 1;', output: '4 | 435000 | 108750.0' },
      ],
      keyTakeaways: ['Use ROUND(AVG(col), 2) to format decimal averages cleanly.'],
    }),
  topic('sql', 10, '3. Aggregates & Wildcards', 'Beginner', 'SQL LIKE & Wildcards',
    'Search text patterns using `%` (zero or more chars) and `_` (single char).',
    'Use `LIKE` inside `WHERE` for partial text matching (`\'A%\'` starts with A, `\'%a%\'` contains a).',
    {
      examples: [
        { title: 'Starts With A or B', code: "SELECT name FROM employees WHERE name LIKE 'A%' OR name LIKE 'B%';", output: 'Ava, Ben' },
      ],
      keyTakeaways: ['% matches any sequence of characters; _ matches exactly one character.'],
    }),
  topic('sql', 11, '3. Aggregates & Wildcards', 'Beginner', 'SQL IN, BETWEEN & Aliases (AS)',
    'Match lists of values, ranges, and rename columns cleanly.',
    '`IN (a, b, c)` is shorthand for multiple `OR` checks; `BETWEEN x AND y` is inclusive; `AS` gives columns or tables readable aliases.',
    {
      examples: [
        { title: 'IN & BETWEEN', code: "SELECT name AS employee, salary FROM employees WHERE dept IN ('Eng', 'HR') AND salary BETWEEN 80000 AND 130000;", output: 'Ben (120000), Eli (85000)' },
      ],
      keyTakeaways: ['BETWEEN is inclusive of both endpoints.'],
    }),
  topic('sql', 12, '4. Relational Joins', 'Intermediate', 'SQL INNER JOIN',
    'Combine rows from two tables where matching keys exist in both.',
    '`INNER JOIN` links rows across tables using a shared key (like `orders.user_id = users.id`). Rows without a match on both sides are excluded.',
    {
      examples: [
        { title: 'Orders With Customer Names', code: "SELECT u.username, o.amount, o.status FROM users u INNER JOIN orders o ON o.user_id = u.id WHERE o.status = 'paid';", output: 'alex (200), alex (150), mia (400)' },
      ],
      keyTakeaways: ['Always qualify ambiguous columns using table aliases (u.id, o.user_id).'],
    }),
  topic('sql', 13, '4. Relational Joins', 'Intermediate', 'SQL LEFT JOIN (Finding Unmatched Rows)',
    'Keep every row from the left table even when no right match exists.',
    '`LEFT JOIN` returns all records from the left table (`users`) and matching records from the right table (`orders`). Unmatched right columns appear as `NULL`.',
    {
      examples: [
        { title: 'Users With Zero Orders', code: 'SELECT u.username FROM users u LEFT JOIN orders o ON o.user_id = u.id WHERE o.id IS NULL;', output: 'zara' },
      ],
      keyTakeaways: ['LEFT JOIN + WHERE right.id IS NULL is the classic pattern to find missing relationships.'],
    }),
  topic('sql', 14, '4. Relational Joins', 'Intermediate', 'SQL Self Join & UNION',
    'Compare rows inside the same table or stack results from two queries.',
    'A self join joins a table to itself using two different aliases (`a` and `b`). `UNION ALL` stacks rows from two SELECTs vertically (`UNION` also deduplicates).',
    {
      examples: [
        { title: 'Same-Dept Higher Earner Pairs', code: 'SELECT a.name AS higher, b.name AS lower FROM employees a JOIN employees b ON a.dept = b.dept AND a.salary > b.salary;', output: 'Ava > Ben, Cal > Dan' },
      ],
      keyTakeaways: ['Prefer UNION ALL when duplicates are impossible or acceptable—it skips an expensive sort.'],
    }),
  topic('sql', 15, '5. Grouping & Logic', 'Intermediate', 'SQL GROUP BY',
    'Aggregate metrics per category or group.',
    '`GROUP BY` groups rows that share the same values into summary rows (e.g., total salary or count per department).',
    {
      examples: [
        { title: 'Headcount Per Department', code: 'SELECT dept, COUNT(*) AS headcount, MAX(salary) AS top_pay FROM employees GROUP BY dept ORDER BY top_pay DESC;', output: 'Eng (2, 140000), Sales (2, 90000), HR (1, 85000)' },
      ],
      keyTakeaways: ['Every non-aggregated column in SELECT must be listed in GROUP BY.'],
    }),
  topic('sql', 16, '5. Grouping & Logic', 'Intermediate', 'SQL HAVING Clause',
    'Filter aggregated groups after GROUP BY runs.',
    'Because `WHERE` cannot filter aggregate functions like `AVG(salary) > 100000`, SQL provides `HAVING` to filter groups *after* `GROUP BY`.',
    {
      examples: [
        { title: 'Departments With Avg > 100k', code: 'SELECT dept, ROUND(AVG(salary), 1) AS avg_sal FROM employees GROUP BY dept HAVING AVG(salary) > 100000;', output: 'Eng (130000.0)' },
      ],
      keyTakeaways: ['Execution order: FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT.'],
    }),
  topic('sql', 17, '5. Grouping & Logic', 'Intermediate', 'SQL CASE Expression',
    'Write conditional if/else logic inside SQL queries.',
    '`CASE` evaluates conditions top-to-bottom and returns the first matching `THEN` value (or `ELSE` if none match).',
    {
      examples: [
        { title: 'Salary Bands + Conditional Count', code: "SELECT name, CASE WHEN salary >= 120000 THEN 'Senior' ELSE 'Standard' END AS band FROM employees;", output: 'Ava/Ben -> Senior; others -> Standard' },
      ],
      keyTakeaways: ['Use SUM(CASE WHEN cond THEN 1 ELSE 0 END) to count multiple buckets in one pass.'],
    }),
  topic('sql', 18, '6. Advanced SQL', 'Advanced', 'Subqueries & EXISTS',
    'Nest queries cleanly and check row existence safely.',
    'Subqueries let you compare rows against computed values (like company average salary). `EXISTS (SELECT 1 ...)` short-circuits as soon as one matching row is found.',
    {
      examples: [
        { title: 'Users With Paid Orders', code: "SELECT u.username FROM users u WHERE EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id AND o.status = 'paid');", output: 'alex, mia' },
      ],
      keyTakeaways: ['EXISTS handles NULLs safely and stops scanning after the first match.'],
    }),
  topic('sql', 19, '6. Advanced SQL', 'Advanced', 'CTEs (WITH) & Window Functions',
    'Rank rows per partition and compute running totals without collapsing rows.',
    'CTEs (`WITH name AS (...)`) structure multi-step queries cleanly. Window functions (`OVER (PARTITION BY ... ORDER BY ...)`) calculate ranks (`DENSE_RANK`), running totals, and `LAG` across related rows.',
    {
      examples: [
        { title: 'Top Earner Per Dept', code: 'WITH ranked AS (\n  SELECT dept, name, salary, DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS rk\n  FROM employees\n)\nSELECT dept, name, salary FROM ranked WHERE rk = 1 ORDER BY dept ASC;', output: 'Eng: Ava | HR: Eli | Sales: Cal' },
      ],
      keyTakeaways: ['DENSE_RANK() has no gaps on ties; RANK() skips numbers.', 'Use OVER (ORDER BY id) for running totals.'],
    }),
  topic('sql', 20, '6. Advanced SQL', 'Advanced', 'Sargable Queries & SQL Injection Safety',
    'Keep B-tree indexes fast and protect APIs with parameterized queries.',
    'Never wrap indexed columns in functions inside `WHERE` (e.g., use date ranges instead of `YEAR(created_at) = 2026`), and always bind user input as query parameters (`$1` / `?`).',
    {
      note: 'Parameterized queries separate SQL code from data at the database protocol level, completely preventing SQL injection.',
      examples: [
        { title: 'Sargable Range Filter', code: "SELECT name, salary FROM employees WHERE salary >= 90000 AND salary < 150000;", output: 'Uses index range scan cleanly' },
      ],
      keyTakeaways: ['Keep indexed columns bare on one side of WHERE comparisons.', 'Never concatenate user strings into SQL queries.'],
    }),
];

module.exports = sqlCurriculum;
