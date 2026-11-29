const languagesSeed = [
  {
    slug: 'javascript',
    name: 'JavaScript',
    tagline: 'Ubiquitous event-driven language for modern web & Node.js APIs',
    category: 'Web & Full-Stack',
    paradigms: ['Multi-paradigm', 'Event-Driven', 'Functional'],
    accentColor: '#facc15',
    badge: 'JS',
    executionMode: 'live-sandbox',
    description:
      'Master clean ES2024+ patterns, predictable async/await error handling, immutability, and safe type coercion in both browser and Node.js runtimes.',
    commonPitfalls: [
      'Using == instead of === causing unexpected type coercion (e.g., "" == 0 is true).',
      'Forgetting to handle rejected promises or mixing await inside Array.prototype.forEach.',
      'Mutating shared objects/arrays directly in state updates.',
    ],
    practices: [
      {
        id: 'js-1',
        title: 'Prefer Promise.all for Independent Async Work',
        category: 'Async & Performance',
        level: 'Intermediate',
        summary: 'Avoid sequential await waterfalls when independent network or DB calls can run concurrently.',
        badCode: `async function loadDashboard(userId) {
  const user = await fetchUser(userId);
  const stats = await fetchStats(userId);
  const badges = await fetchBadges(userId);
  return { user, stats, badges };
}`,
        goodCode: `async function loadDashboard(userId) {
  const [user, stats, badges] = await Promise.all([
    fetchUser(userId),
    fetchStats(userId),
    fetchBadges(userId),
  ]);
  return { user, stats, badges };
}`,
        whyItMatters:
          'Reduces total latency from the sum of all I/O requests to the duration of the slowest single request.',
      },
      {
        id: 'js-2',
        title: 'Use Optional Chaining & Nullish Coalescing',
        category: 'Null Safety',
        level: 'Beginner',
        summary: 'Use ?? instead of || when 0, false, or empty string are valid values.',
        badCode: `const timeout = config && config.api && config.api.timeout || 5000;
// Bug: if config.api.timeout is 0, timeout becomes 5000!`,
        goodCode: `const timeout = config?.api?.timeout ?? 5000;
// Preserves 0 and false while safely defaulting null/undefined`,
        whyItMatters:
          'Prevents subtle falsy-value bugs and eliminates verbose nested null checks.',
      },
      {
        id: 'js-3',
        title: 'Use Map/Set for O(1) Lookups Instead of Nested Loops',
        category: 'Data Structures',
        level: 'Intermediate',
        summary: 'Replace O(n^2) array.includes scans with Set or Map indexing.',
        badCode: `function findCommon(a, b) {
  return a.filter(item => b.includes(item));
}`,
        goodCode: `function findCommon(a, b) {
  const lookup = new Set(b);
  return a.filter(item => lookup.has(item));
}`,
        whyItMatters:
          'Drops time complexity from O(n * m) to O(n + m), making large datasets orders of magnitude faster.',
      },
    ],
  },
  {
    slug: 'python',
    name: 'Python',
    tagline: 'Readable, expressive powerhouse for backend, data, and AI',
    category: 'Backend & AI',
    paradigms: ['Object-Oriented', 'Functional', 'Scripting'],
    accentColor: '#38bdf8',
    badge: 'PY',
    executionMode: 'live-sandbox',
    description:
      'Write idiomatic PEP 8 Python using context managers, comprehensions, type hints, generators, and safe default arguments.',
    commonPitfalls: [
      'Using mutable default arguments like def add_item(x, items=[]).',
      'Catching bare except: clauses that swallow KeyboardInterrupt and SystemExit.',
      'Concatenating strings in a loop with += instead of "".join().',
    ],
    practices: [
      {
        id: 'py-1',
        title: 'Never Use Mutable Default Arguments',
        category: 'Correctness',
        level: 'Beginner',
        summary: 'Default parameter values are evaluated once at function definition time, not per call.',
        badCode: `def append_log(entry, logs=[]):
    logs.append(entry)
    return logs
# Calling append_log("a") then append_log("b") returns ["a", "b"]!`,
        goodCode: `def append_log(entry: str, logs: list[str] | None = None) -> list[str]:
    if logs is None:
        logs = []
    logs.append(entry)
    return logs`,
        whyItMatters:
          'Eliminates shared-state bugs across independent function invocations.',
      },
      {
        id: 'py-2',
        title: 'Use Context Managers for External Resources',
        category: 'Resource Safety',
        level: 'Beginner',
        summary: 'Always use with blocks for files, locks, and database connections.',
        badCode: `f = open("report.csv", "r")
data = f.read()
process(data) # If this raises, file handle leaks!
f.close()`,
        goodCode: `with open("report.csv", "r", encoding="utf-8") as f:
    data = f.read()
process(data)`,
        whyItMatters:
          'Guarantees deterministic cleanup even when exceptions occur mid-execution.',
      },
      {
        id: 'py-3',
        title: 'Prefer Generators for Large Data Pipelines',
        category: 'Memory Efficiency',
        level: 'Advanced',
        summary: 'Stream items lazily with generator expressions instead of materializing giant lists.',
        badCode: `total = sum([parse_line(line) for line in open("huge.log")])`,
        goodCode: `with open("huge.log", encoding="utf-8") as f:
    total = sum(parse_line(line) for line in f)`,
        whyItMatters:
          'Keeps memory usage O(1) instead of O(n) when processing gigabyte-scale files.',
      },
    ],
  },
  {
    slug: 'typescript',
    name: 'TypeScript',
    tagline: 'Strongly typed JavaScript at scale with zero runtime overhead',
    category: 'Web & Full-Stack',
    paradigms: ['Static Typing', 'Functional', 'Object-Oriented'],
    accentColor: '#60a5fa',
    badge: 'TS',
    executionMode: 'live-sandbox',
    description:
      'Leverage discriminated unions, strict null checks, unknown over any, and generics to catch entire classes of bugs at compile time.',
    commonPitfalls: [
      'Overusing any or unsafe type assertions (as Foo) that bypass type safety.',
      'Modelling mutually exclusive states with loose optional booleans instead of discriminated unions.',
      'Forgetting strict: true in tsconfig.json.',
    ],
    practices: [
      {
        id: 'ts-1',
        title: 'Model States with Discriminated Unions',
        category: 'Type Design',
        level: 'Intermediate',
        summary: 'Make impossible states unrepresentable using tagged union types.',
        badCode: `interface ApiState<T> {
  loading: boolean;
  data?: T;
  error?: string;
}`,
        goodCode: `type ApiState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string };`,
        whyItMatters:
          'TypeScript automatically narrows properties inside switch/if branches and prevents impossible combinations like loading + error.',
      },
      {
        id: 'ts-2',
        title: 'Use unknown Instead of any for Untrusted Input',
        category: 'Type Safety',
        level: 'Beginner',
        summary: 'Force runtime validation before touching external JSON payloads.',
        badCode: `function parseUser(payload: any) {
  return payload.name.toUpperCase(); // Runtime crash waiting to happen
}`,
        goodCode: `function parseUser(payload: unknown): string {
  if (typeof payload === 'object' && payload !== null && 'name' in payload) {
    const name = (payload as { name: unknown }).name;
    if (typeof name === 'string') return name.toUpperCase();
  }
  throw new Error('Invalid user payload');
}`,
        whyItMatters:
          'Preserves compile-time guarantees at system boundaries like REST APIs and localStorage.',
      },
      {
        id: 'ts-3',
        title: 'Use Exhaustive Never Checks in Switch Statements',
        category: 'Maintainability',
        level: 'Advanced',
        summary: 'Ensure adding a new union member causes a compile error until handled everywhere.',
        badCode: `function getFee(tier: 'free' | 'pro' | 'enterprise') {
  if (tier === 'free') return 0;
  if (tier === 'pro') return 29;
  return 99;
}`,
        goodCode: `function assertNever(x: never): never {
  throw new Error('Unhandled case: ' + x);
}
function getFee(tier: 'free' | 'pro' | 'enterprise'): number {
  switch (tier) {
    case 'free': return 0;
    case 'pro': return 29;
    case 'enterprise': return 99;
    default: return assertNever(tier);
  }
}`,
        whyItMatters:
          'Turns silent logic omissions during future feature additions into immediate compiler errors.',
      },
    ],
  },
  {
    slug: 'java',
    name: 'Java',
    tagline: 'Battle-tested JVM ecosystem for enterprise microservices',
    category: 'Enterprise & Backend',
    paradigms: ['Object-Oriented', 'Concurrent', 'Static Typing'],
    accentColor: '#fb923c',
    badge: 'JV',
    executionMode: 'structured-eval',
    description:
      'Apply modern Java 21+ records, Optional, streams, try-with-resources, and immutability to write concise, thread-safe enterprise code.',
    commonPitfalls: [
      'Comparing Strings with == instead of .equals().',
      'Returning null instead of Optional<T> or empty collections.',
      'Swallowing checked exceptions in empty catch blocks.',
    ],
    practices: [
      {
        id: 'java-1',
        title: 'Use Records for Immutable Data Carriers',
        category: 'Modern Java',
        level: 'Beginner',
        summary: 'Replace verbose POJO boilerplate with Java records for DTOs and value objects.',
        badCode: `public class Point {
  private final int x;
  private final int y;
  // + constructor, getters, equals, hashCode, toString (50 lines)
}`,
        goodCode: `public record Point(int x, int y) {}`,
        whyItMatters:
          'Generates thread-safe immutable fields, equals, hashCode, and toString with zero boilerplate.',
      },
      {
        id: 'java-2',
        title: 'Return Empty Collections Instead of Null',
        category: 'Null Safety',
        level: 'Beginner',
        summary: 'Eliminate NullPointerException cascades by returning List.of() when no items exist.',
        badCode: `public List<Order> findOrders(String userId) {
  List<Order> res = repo.find(userId);
  return res.isEmpty() ? null : res;
}`,
        goodCode: `public List<Order> findOrders(String userId) {
  List<Order> res = repo.find(userId);
  return res == null ? List.of() : List.copyOf(res);
}`,
        whyItMatters:
          'Callers can safely iterate or stream results without defensive null checks everywhere.',
      },
      {
        id: 'java-3',
        title: 'Use StringBuilder Inside Loops',
        category: 'Performance',
        level: 'Intermediate',
        summary: 'Avoid quadratic allocations caused by String += concatenation in loops.',
        badCode: `String out = "";
for (String token : tokens) {
  out += token + ",";
}`,
        goodCode: `String out = String.join(",", tokens);`,
        whyItMatters:
          'Reduces memory churn and prevents O(n^2) copying on large string collections.',
      },
    ],
  },
  {
    slug: 'cpp',
    name: 'C++',
    tagline: 'Zero-cost abstractions for high-frequency & systems software',
    category: 'Systems & Performance',
    paradigms: ['Systems', 'Object-Oriented', 'Generic'],
    accentColor: '#818cf8',
    badge: 'C++',
    executionMode: 'structured-eval',
    description:
      'Adopt modern C++20 RAII, smart pointers, const-correctness, and STL algorithms to achieve C-like speed without manual memory leaks.',
    commonPitfalls: [
      'Using raw new/delete instead of std::unique_ptr or stack allocation.',
      'Passing large containers by value instead of const reference.',
      'Ignoring undefined behavior from out-of-bounds access or dangling references.',
    ],
    practices: [
      {
        id: 'cpp-1',
        title: 'Use RAII & Smart Pointers Instead of Raw new/delete',
        category: 'Memory Safety',
        level: 'Beginner',
        summary: 'Express ownership explicitly with std::unique_ptr and std::make_unique.',
        badCode: `void run() {
  Widget* w = new Widget();
  w->process(); // Leaks if process() throws!
  delete w;
}`,
        goodCode: `void run() {
  auto w = std::make_unique<Widget>();
  w->process(); // Automatically freed on scope exit
}`,
        whyItMatters:
          'Makes memory leaks virtually impossible even in the presence of exceptions and early returns.',
      },
      {
        id: 'cpp-2',
        title: 'Pass Non-Trivial Read-Only Parameters by const Reference',
        category: 'Performance',
        level: 'Beginner',
        summary: 'Avoid deep-copying vectors and strings on every function call.',
        badCode: `int sumAll(std::vector<int> nums) {
  int s = 0;
  for (int x : nums) s += x;
  return s;
}`,
        goodCode: `int sumAll(const std::vector<int>& nums) {
  int s = 0;
  for (int x : nums) s += x;
  return s;
}`,
        whyItMatters:
          'Avoids O(n) heap allocations while enforcing immutability at compile time.',
      },
      {
        id: 'cpp-3',
        title: 'Reserve Vector Capacity When Size Is Known',
        category: 'Performance',
        level: 'Intermediate',
        summary: 'Pre-allocate contiguous storage to prevent repeated reallocations.',
        badCode: `std::vector<int> squares;
for (int i = 0; i < n; ++i) squares.push_back(i * i);`,
        goodCode: `std::vector<int> squares;
squares.reserve(n);
for (int i = 0; i < n; ++i) squares.push_back(i * i);`,
        whyItMatters:
          'Eliminates log(n) heap reallocations and element copies during growth.',
      },
    ],
  },
  {
    slug: 'go',
    name: 'Go',
    tagline: 'Simple, fast compiled language built for cloud concurrency',
    category: 'Cloud & Backend',
    paradigms: ['Concurrent', 'Procedural', 'Static Typing'],
    accentColor: '#22d3ee',
    badge: 'GO',
    executionMode: 'structured-eval',
    description:
      'Build resilient Go services using context propagation, explicit error wrapping, small interfaces, and leak-free goroutines.',
    commonPitfalls: [
      'Spawning goroutines without a cancellation mechanism (goroutine leaks).',
      'Ignoring returned errors with _.',
      'Deferring Close() inside tight loops instead of wrapping per iteration.',
    ],
    practices: [
      {
        id: 'go-1',
        title: 'Wrap Errors with Context Using %w',
        category: 'Error Handling',
        level: 'Beginner',
        summary: 'Preserve error chains so callers can inspect root causes with errors.Is / errors.As.',
        badCode: `if err != nil {
  return fmt.Errorf("failed loading user: %v", err)
}`,
        goodCode: `if err != nil {
  return fmt.Errorf("load user %s: %w", userID, err)
}`,
        whyItMatters:
          'Gives operators actionable trace context while preserving programmatic error matching.',
      },
      {
        id: 'go-2',
        title: 'Propagate context.Context for Timeouts & Cancellation',
        category: 'Concurrency',
        level: 'Intermediate',
        summary: 'Always accept ctx context.Context as the first parameter in I/O functions.',
        badCode: `func FetchProfile(id string) (*Profile, error) {
  return http.Get("https://api.example.com/u/" + id)
}`,
        goodCode: `func FetchProfile(ctx context.Context, id string) (*Profile, error) {
  req, err := http.NewRequestWithContext(ctx, http.MethodGet, "https://api.example.com/u/"+id, nil)
  if err != nil { return nil, err }
  return http.DefaultClient.Do(req)
}`,
        whyItMatters:
          'Prevents hanging requests and resource exhaustion when clients disconnect.',
      },
      {
        id: 'go-3',
        title: 'Accept Interfaces, Return Concrete Structs',
        category: 'Architecture',
        level: 'Intermediate',
        summary: 'Keep interfaces tiny and defined by the consumer for easy unit testing.',
        badCode: `func SaveReport(db *sql.DB, r Report) error { /* tightly coupled */ }`,
        goodCode: `type ReportStore interface {
  Insert(ctx context.Context, r Report) error
}
func SaveReport(ctx context.Context, store ReportStore, r Report) error {
  return store.Insert(ctx, r)
}`,
        whyItMatters:
          'Decouples business logic from infrastructure and makes mocking effortless.',
      },
    ],
  },
  {
    slug: 'rust',
    name: 'Rust',
    tagline: 'Fearless concurrency & memory safety without a garbage collector',
    category: 'Systems & Performance',
    paradigms: ['Systems', 'Functional', 'Ownership'],
    accentColor: '#f97316',
    badge: 'RS',
    executionMode: 'structured-eval',
    description:
      'Harness Rust ownership, borrowing, Result/Option combinators, and zero-cost iterators to build crash-free systems.',
    commonPitfalls: [
      'Calling .unwrap() in production paths instead of propagating with ?.',
      'Cloning data everywhere to silence the borrow checker instead of borrowing slices (&str, &[T]).',
      'Ignoring clippy lints that catch subtle inefficiencies.',
    ],
    practices: [
      {
        id: 'rs-1',
        title: 'Propagate Errors with ? Instead of .unwrap()',
        category: 'Reliability',
        level: 'Beginner',
        summary: 'Return Result<T, E> cleanly instead of panicking on bad input or I/O failure.',
        badCode: `fn read_port(path: &str) -> u16 {
    let text = std::fs::read_to_string(path).unwrap();
    text.trim().parse().unwrap()
}`,
        goodCode: `fn read_port(path: &str) -> Result<u16, Box<dyn std::error::Error>> {
    let text = std::fs::read_to_string(path)?;
    Ok(text.trim().parse()?)
}`,
        whyItMatters:
          'Prevents abrupt process panics and makes failure paths explicit in the type signature.',
      },
      {
        id: 'rs-2',
        title: 'Accept Borrowed Slices (&str / &[T]) Over Owned Types',
        category: 'Ergonomics & Speed',
        level: 'Intermediate',
        summary: 'Accepting &str lets callers pass both String references and string literals without allocating.',
        badCode: `fn is_valid_slug(slug: &String) -> bool {
    !slug.is_empty() && slug.is_ascii()
}`,
        goodCode: `fn is_valid_slug(slug: &str) -> bool {
    !slug.is_empty() && slug.is_ascii()
}`,
        whyItMatters:
          'More flexible API with zero unnecessary heap allocations.',
      },
      {
        id: 'rs-3',
        title: 'Chain Iterators Instead of Indexed Loops',
        category: 'Idiomatic Rust',
        level: 'Intermediate',
        summary: 'Iterator pipelines eliminate bounds-check overhead and express intent clearly.',
        badCode: `let mut evens = Vec::new();
for i in 0..nums.len() {
    if nums[i] % 2 == 0 { evens.push(nums[i] * 2); }
}`,
        goodCode: `let evens: Vec<i32> = nums.iter()
    .copied()
    .filter(|n| n % 2 == 0)
    .map(|n| n * 2)
    .collect();`,
        whyItMatters:
          'Allows LLVM to auto-vectorize loops while removing runtime index bounds checks.',
      },
    ],
  },
  {
    slug: 'csharp',
    name: 'C#',
    tagline: 'Modern .NET language for web APIs, cloud, and game dev',
    category: 'Enterprise & Backend',
    paradigms: ['Object-Oriented', 'Functional', 'Async'],
    accentColor: '#a855f7',
    badge: 'C#',
    executionMode: 'structured-eval',
    description:
      'Write clean C# 12 with async/await best practices, LINQ, pattern matching, nullable reference types, and dependency injection.',
    commonPitfalls: [
      'Blocking async code with .Result or .Wait() causing deadlocks.',
      'Using async void outside event handlers (unobserved exceptions crash the process).',
      'Materializing entire DB tables with .ToList() before applying .Where() filters.',
    ],
    practices: [
      {
        id: 'cs-1',
        title: 'Never Block on Async Tasks (.Result / .Wait())',
        category: 'Async Safety',
        level: 'Intermediate',
        summary: 'Use async all the way up the call stack to avoid thread-pool starvation and deadlocks.',
        badCode: `public User GetUser(int id) {
    return _service.FetchUserAsync(id).Result; // Deadlock risk!
}`,
        goodCode: `public async Task<User> GetUserAsync(int id, CancellationToken ct) {
    return await _service.FetchUserAsync(id, ct);
}`,
        whyItMatters:
          'Preserves scalability under load and eliminates synchronization context deadlocks.',
      },
      {
        id: 'cs-2',
        title: 'Filter Before Materializing in LINQ / EF Core',
        category: 'Performance',
        level: 'Beginner',
        summary: 'Keep queries as IQueryable until filtering and projection are applied.',
        badCode: `var active = db.Users.ToList().Where(u => u.IsActive);`,
        goodCode: `var active = await db.Users
    .Where(u => u.IsActive)
    .Select(u => new { u.Id, u.Name })
    .ToListAsync();`,
        whyItMatters:
          'Executes filtering inside the database engine instead of transferring the entire table over the network.',
      },
      {
        id: 'cs-3',
        title: 'Use Switch Expressions & Pattern Matching',
        category: 'Readability',
        level: 'Beginner',
        summary: 'Replace deeply nested if/else chains with concise pattern matching.',
        badCode: `decimal discount = 0;
if (role == "VIP" && total > 100) discount = 0.2m;
else if (role == "Member") discount = 0.1m;`,
        goodCode: `decimal discount = (role, total) switch {
    ("VIP", > 100m) => 0.2m,
    ("Member", _)   => 0.1m,
    _               => 0m
};`,
        whyItMatters:
          'Improves clarity and enables compiler exhaustiveness warnings.',
      },
    ],
  },
  {
    slug: 'sql',
    name: 'SQL',
    tagline: 'Declarative foundation of relational analytics & transactional data',
    category: 'Data & Databases',
    paradigms: ['Declarative', 'Set-Based'],
    accentColor: '#34d399',
    badge: 'SQL',
    executionMode: 'live-sandbox',
    description:
      'Master sargable predicates, parameterized queries, window functions, proper indexing, and explicit column selection.',
    commonPitfalls: [
      'Interpolating user input directly into SQL strings (SQL Injection vulnerability).',
      'Wrapping indexed columns in functions inside WHERE clauses (breaks index usage).',
      'Using SELECT * in production API queries.',
    ],
    practices: [
      {
        id: 'sql-1',
        title: 'Keep WHERE Predicates SARGable for Index Usage',
        category: 'Query Optimization',
        level: 'Intermediate',
        summary: 'Avoid applying functions to indexed columns in WHERE clauses; use range bounds instead.',
        badCode: `SELECT id, total FROM orders
WHERE YEAR(created_at) = 2026;
-- Forces full table scan even if created_at is indexed!`,
        goodCode: `SELECT id, total FROM orders
WHERE created_at >= '2026-01-01'
  AND created_at <  '2027-01-01';`,
        whyItMatters:
          'Lets the query planner perform a fast B-tree index range scan instead of scanning millions of rows.',
      },
      {
        id: 'sql-2',
        title: 'Always Use Parameterized Queries',
        category: 'Security',
        level: 'Beginner',
        summary: 'Never concatenate user input into SQL strings; bind parameters via the driver.',
        badCode: `-- Vulnerable to SQL Injection:
"SELECT * FROM users WHERE email = '" + req.body.email + "'"`,
        goodCode: `-- Parameterized query:
SELECT id, username, email FROM users WHERE email = $1;`,
        whyItMatters:
          'Completely neutralizes SQL injection attacks and improves query plan caching.',
      },
      {
        id: 'sql-3',
        title: 'Use Window Functions Instead of Correlated Subqueries',
        category: 'Analytics',
        level: 'Advanced',
        summary: 'Rank and aggregate over partitions in a single pass with OVER().',
        badCode: `SELECT e.name, e.salary,
  (SELECT AVG(salary) FROM employees e2 WHERE e2.dept = e.dept)
FROM employees e;`,
        goodCode: `SELECT name, salary,
  AVG(salary) OVER (PARTITION BY dept) AS dept_avg
FROM employees;`,
        whyItMatters:
          'Avoids executing a subquery per row and expresses analytical logic cleanly.',
      },
    ],
  },
  {
    slug: 'ruby',
    name: 'Ruby',
    tagline: 'Developer-happiness-first language powering expressive web apps',
    category: 'Web & Scripting',
    paradigms: ['Object-Oriented', 'Functional', 'Scripting'],
    accentColor: '#f43f5e',
    badge: 'RB',
    executionMode: 'structured-eval',
    description:
      'Write crisp, idiomatic Ruby using Enumerable methods, frozen string literals, keyword arguments, and safe navigation.',
    commonPitfalls: [
      'N+1 queries in ActiveRecord loops without eager loading (.includes).',
      'Using positional arguments for methods with 4+ parameters.',
      'Rescuing Exception instead of StandardError.',
    ],
    practices: [
      {
        id: 'rb-1',
        title: 'Use Keyword Arguments for Multi-Parameter Methods',
        category: 'API Clarity',
        level: 'Beginner',
        summary: 'Make call sites self-documenting and immune to argument-order bugs.',
        badCode: `def create_invoice(amount, currency, tax_rate, send_email)
  # Easy to swap booleans or numbers accidentally
end`,
        goodCode: `def create_invoice(amount:, currency: "USD", tax_rate: 0.0, send_email: true)
  # Self-documenting and order-independent
end`,
        whyItMatters:
          'Prevents silent parameter-swapping bugs and improves maintainability.',
      },
      {
        id: 'rb-2',
        title: 'Rescue StandardError, Never Bare Exception',
        category: 'Error Handling',
        level: 'Beginner',
        summary: 'Rescuing Exception catches Interrupt, NoMemoryError, and SyntaxError.',
        badCode: `begin
  sync_remote_data
rescue Exception => e
  logger.error(e.message)
end`,
        goodCode: `begin
  sync_remote_data
rescue StandardError => e
  logger.error(e.message)
end`,
        whyItMatters:
          'Allows system signals like Ctrl+C and fatal VM errors to terminate cleanly.',
      },
      {
        id: 'rb-3',
        title: 'Leverage Expressive Enumerable Methods',
        category: 'Idiomatic Ruby',
        level: 'Beginner',
        summary: 'Use select, map, tally, and each_with_object instead of manual mutation loops.',
        badCode: `counts = {}
words.each do |w|
  counts[w] = (counts[w] || 0) + 1
end`,
        goodCode: `counts = words.tally`,
        whyItMatters:
          'Shorter, faster in C-backed MRI Ruby, and immediately clear to any Rubyist.',
      },
    ],
  },
];

const learningSeed = require('./learningSeed');

module.exports = languagesSeed.map((lang) => ({
  ...lang,
  learningPath: learningSeed[lang.slug] || [],
}));
