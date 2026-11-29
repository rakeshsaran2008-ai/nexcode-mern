const { topic } = require('./lessonHelper');

const pythonCurriculum = [
  topic('python', 1, '1. Python Intro', 'Beginner', 'Python Introduction & Get Started',
    'What Python is, where it is used, and how to write your first Python file.',
    'Python is a popular programming language created by Guido van Rossum in 1991. It is used for web backends, automation, data analysis, and AI because its syntax reads almost like English.',
    {
      note: 'Python works on Windows, Mac, and Linux, and runs code line by line through an interpreter.',
      examples: [{ title: 'Your First Python Program', code: 'print("Hello, World!")', output: 'Hello, World!' }],
      steps: ['Step 1: Open any Python editor or NexCode playground.', 'Step 2: Call `print("Hello, World!")`.', 'Step 3: Run it and inspect the output immediately.'],
      keyTakeaways: ['Python emphasizes clean readability and fewer lines of code.', 'You do not need semicolons at the end of lines.'],
    }),
  topic('python', 2, '1. Python Intro', 'Beginner', 'Python Syntax & Indentation',
    'How Python uses indentation instead of curly braces to define code blocks.',
    'Where other languages use `{ }` braces, Python uses indentation (spaces at the beginning of a line) to indicate a block of code.',
    {
      note: 'Always use 4 spaces per indentation level. Mixing tabs and spaces causes an IndentationError.',
      examples: [
        { title: 'Correct Indentation', code: 'if 5 > 2:\n    print("Five is greater than two!")', output: 'Five is greater than two!' },
        { title: 'Multiple Statements in Block', code: 'if 10 > 3:\n    print("10 is larger")\n    print("Inside the same block")', output: '10 is larger\nInside the same block' },
      ],
      keyTakeaways: ['Every line inside the same block must share the exact same indentation.'],
    }),
  topic('python', 3, '1. Python Intro', 'Beginner', 'Python Output (print Text & Numbers)',
    'Display text, numbers, and multiple values with `print()`.',
    'You can use `print()` as many times as you want. Text must go inside single or double quotes, while numbers can be printed directly or combined with math.',
    {
      examples: [
        { title: 'Print Text & Numbers', code: 'print("Python is fun!")\nprint(3 + 4)\nprint("Score:", 95)', output: 'Python is fun!\n7\nScore: 95' },
        { title: 'Print on Same Line', code: 'print("Hello", end=" ")\nprint("World!")', output: 'Hello World!' },
      ],
      keyTakeaways: ['Text requires quotes; numbers do not.', 'Pass end=" " to keep the next print on the same line.'],
    }),
  topic('python', 4, '1. Python Intro', 'Beginner', 'Python Comments',
    'Explain code, improve readability, and prevent execution while testing.',
    'Comments start with `#`, and Python ignores everything after `#` on that line. Comments can appear on their own line or at the end of a line of code.',
    {
      note: 'Python does not have a dedicated multiline comment keyword, so use `#` on each line or a triple-quoted docstring `"""..."""`.',
      examples: [
        { title: 'Creating a Comment', code: '# This is a comment\nprint("Hello, World!")', output: 'Hello, World!' },
        { title: 'Inline Comment', code: 'print("Cheers, Mate!") # Prints a greeting', output: 'Cheers, Mate!' },
      ],
      keyTakeaways: ['Comments explain why code exists, not just what it says.', 'Comment out lines temporarily while debugging.'],
    }),
  topic('python', 5, '2. Variables & Types', 'Beginner', 'Python Variables & Variable Names',
    'Create variables without type declarations and follow PEP 8 naming rules.',
    'A variable is created the moment you first assign a value to it with `=`. Variable names must start with a letter or `_` (never a number) and are case-sensitive (`age` and `Age` are different).',
    {
      examples: [
        { title: 'Creating Variables', code: 'x = 5\ny = "John"\nprint(x)\nprint(y)', output: '5\nJohn' },
        { title: 'Assign Multiple Values', code: 'a, b, c = "Orange", "Banana", "Cherry"\nprint(a, b, c)', output: 'Orange Banana Cherry' },
      ],
      keyTakeaways: ['Use snake_case like `my_var = 10` in Python.', 'You can unpack multiple values in one line.'],
    }),
  topic('python', 6, '2. Variables & Types', 'Beginner', 'Python Data Types',
    'Explore built-in types: str, int, float, bool, list, tuple, set, dict, None.',
    'Variables can hold different kinds of data. Use `type(x)` anytime to inspect the exact type of any value.',
    {
      examples: [
        { title: 'Inspecting Types', code: 'x = "Hello"\ny = 20\nz = 3.14\nflag = True\nprint(type(x), type(y), type(z), type(flag))', output: "<class 'str'> <class 'int'> <class 'float'> <class 'bool'>" },
      ],
      keyTakeaways: ['Text is str; whole numbers are int; decimals are float; True/False are bool.'],
    }),
  topic('python', 7, '2. Variables & Types', 'Beginner', 'Python Numbers & Type Casting',
    'Work with int, float, and convert between types with int(), float(), str().',
    'Sometimes you receive numbers as text strings (like `"42"` from user input) and need to convert them before doing math.',
    {
      examples: [
        { title: 'Casting Examples', code: 'a = int("42")\nb = float(5)\nc = str(100)\nprint(a + 8, b, c + "%")', output: '50 5.0 100%' },
      ],
      keyTakeaways: ['int("42") converts string to integer; str(42) converts integer to string.'],
    }),
  topic('python', 8, '3. Strings & Operators', 'Beginner', 'Python Strings & Slicing',
    'Access characters by index and slice substrings cleanly with `[start:end]`.',
    'Strings in Python are arrays of characters. Index `0` is the first character, `-1` is the last, and `s[start:end]` grabs a slice (excluding `end`).',
    {
      examples: [
        { title: 'Slicing Strings', code: 'b = "Hello, World!"\nprint(b[2:5])\nprint(b[:5])\nprint(b[-6:])', output: 'llo\nHello\nWorld!' },
        { title: 'Modify Strings', code: 's = "  Python  "\nprint(s.strip().upper())', output: 'PYTHON' },
      ],
      keyTakeaways: ['s[::-1] reverses a string.', '.strip(), .lower(), .upper(), .replace(), and .split() are essential string tools.'],
    }),
  topic('python', 9, '3. Strings & Operators', 'Beginner', 'String Formatting (f-Strings)',
    'Combine strings and numbers cleanly using f-strings.',
    'Put `f` in front of the string literal and place variables or math inside `{ }` placeholders.',
    {
      examples: [
        { title: 'f-String Placeholders', code: 'price = 59\ntxt = f"The price is {price:.2f} dollars"\nprint(txt)', output: 'The price is 59.00 dollars' },
      ],
      keyTakeaways: ['You cannot do `"Age: " + 20` directly in Python—always use f-strings like `f"Age: {20}"`.'],
    }),
  topic('python', 10, '3. Strings & Operators', 'Beginner', 'Booleans & Operators',
    'Evaluate True/False conditions and use arithmetic, comparison, and logical operators.',
    'Booleans represent one of two values: `True` or `False`. Arithmetic operators include `+`, `-`, `*`, `/`, `//` (floor division), `%` (modulo), and `**` (exponent).',
    {
      examples: [
        { title: 'Operators Demo', code: 'print(10 // 3, 10 % 3, 2 ** 4)\nprint(10 > 9 and 5 < 8)\nprint(bool(""), bool("hi"))', output: '3 1 16\nTrue\nFalse True' },
      ],
      keyTakeaways: ['// divides and rounds down; % gives the remainder.', 'Empty strings, 0, and empty lists evaluate to False.'],
    }),
  topic('python', 11, '4. Collections', 'Intermediate', 'Python Lists (Create, Access, Add, Remove)',
    'Store ordered, changeable collections that allow duplicates.',
    'Lists are created with square brackets `[ ]`. You can access items by index, add items with `.append()` / `.insert()`, and remove items with `.remove()` / `.pop()`.',
    {
      examples: [
        { title: 'List Basics', code: 'fruits = ["apple", "banana", "cherry"]\nfruits.append("orange")\nfruits.remove("banana")\nprint(fruits, len(fruits))', output: "['apple', 'cherry', 'orange'] 3" },
      ],
      keyTakeaways: ['Lists preserve insertion order and allow duplicates.', 'Use len(my_list) to get item count.'],
    }),
  topic('python', 12, '4. Collections', 'Intermediate', 'List Comprehension & Sorting',
    'Build transformed lists concisely and sort in ascending or descending order.',
    'List comprehension offers a short, readable syntax when you want to create a new list based on an existing list.',
    {
      examples: [
        { title: 'List Comprehension', code: 'fruits = ["apple", "banana", "cherry", "kiwi"]\nwith_a = [x for x in fruits if "a" in x]\nprint(sorted(with_a, reverse=True))', output: "['banana', 'apple']" },
      ],
      keyTakeaways: ['sorted(list) returns a new sorted list without mutating the original.'],
    }),
  topic('python', 13, '4. Collections', 'Intermediate', 'Python Tuples',
    'Store ordered, unchangeable (immutable) sequences with `( )`.',
    'A tuple is like a list that cannot be modified after creation. Tuples are ideal for fixed coordinates `(x, y)` or unpacking.',
    {
      note: 'To create a tuple with only ONE item, add a trailing comma: `("apple",)`, otherwise Python treats it as a string!',
      examples: [
        { title: 'Tuple Unpacking', code: 'point = (10, 20)\nx, y = point\nprint(x, y)', output: '10 20' },
      ],
      keyTakeaways: ['Tuples are ordered and immutable.', 'Unpack tuple values directly into variables.'],
    }),
  topic('python', 14, '4. Collections', 'Intermediate', 'Python Sets (Create, Add, Remove, Frozenset)',
    'Store unordered unique items with `{ }` and check membership in O(1) time.',
    'A set is a collection which is unordered, unindexed, and automatically removes duplicates.',
    {
      note: 'Set items cannot be changed in place, but you can add new items with `.add()` and remove items with `.discard()`.',
      examples: [
        { title: 'Create & Modify a Set', code: 'thisset = {"apple", "banana", "cherry", "apple"}\nthisset.add("orange")\nthisset.discard("banana")\nprint("apple" in thisset, len(thisset))', output: 'True 3' },
      ],
      keyTakeaways: ['Use set() to create an empty set ({} creates an empty dict!).', 'Sets give instant O(1) `in` lookups.'],
    }),
  topic('python', 15, '4. Collections', 'Intermediate', 'Join Sets (Union, Intersection, Difference)',
    'Combine or compare sets using union(), intersection(), and difference().',
    'Python sets support mathematical set operations: `union()`/`|` joins both sets, `intersection()`/`&` keeps only common items, and `difference()`/`-` keeps items only in the first set.',
    {
      examples: [
        { title: 'Union & Intersection', code: 's1 = {"a", "b", "c"}\ns2 = {"b", "c", "d"}\nprint(sorted(s1.union(s2)))\nprint(sorted(s1.intersection(s2)))\nprint(sorted(s1.difference(s2)))', output: "['a', 'b', 'c', 'd']\n['b', 'c']\n['a']" },
      ],
      keyTakeaways: ['Use | for union, & for intersection, and - for difference.'],
    }),
  topic('python', 16, '4. Collections', 'Intermediate', 'Python Dictionaries',
    'Store key-value pairs cleanly and iterate `.items()`.',
    'Dictionaries store data in `key: value` pairs. Keys must be unique, and `.get(key, default)` reads values safely without crashing if the key is missing.',
    {
      examples: [
        { title: 'Dictionary Operations', code: 'car = {"brand": "Ford", "year": 1964}\ncar["color"] = "red"\nprint(car.get("brand"), car.get("owner", "Unknown"))', output: 'Ford Unknown' },
      ],
      keyTakeaways: ['Always use .get() when a key might not exist.', 'Loop over keys and values with `for k, v in d.items():`.'],
    }),
  topic('python', 17, '5. Control Flow', 'Beginner', 'Python If ... Elif ... Else',
    'Branch logic cleanly using `if`, `elif`, `else`, `and`, `or`, `not`.',
    'Python evaluates boolean conditions top-to-bottom and runs the first indented block that evaluates to `True`.',
    {
      examples: [
        { title: 'If / Elif / Else', code: 'a, b = 200, 33\nif b > a:\n    print("b is greater")\nelif a == b:\n    print("equal")\nelse:\n    print("a is greater")', output: 'a is greater' },
      ],
      keyTakeaways: ['You can write short one-line ternary expressions: `"Yes" if a > b else "No"`.'],
    }),
  topic('python', 18, '5. Control Flow', 'Intermediate', 'Python Match Statement (3.10+)',
    'Match a value cleanly against multiple patterns using `match` and `case`.',
    'Introduced in Python 3.10, `match` replaces long `if/elif` chains when dispatching on specific values, with `case _:` as the default fallback.',
    {
      examples: [
        { title: 'Match / Case', code: 'day = 4\nmatch day:\n    case 6 | 7:\n        print("Weekend!")\n    case 4:\n        print("Thursday")\n    case _:\n        print("Weekday")', output: 'Thursday' },
      ],
      keyTakeaways: ['Use `|` to combine multiple options in one `case`.', '`case _:` is the default catch-all.'],
    }),
  topic('python', 19, '5. Control Flow', 'Beginner', 'Python While Loops (break & continue)',
    'Repeat a block as long as a condition remains True.',
    'A `while` loop runs while its condition is true. `break` exits the loop early, and `continue` skips to the next iteration.',
    {
      examples: [
        { title: 'While With break', code: 'i = 1\nwhile i < 6:\n    if i == 3:\n        break\n    print(i)\n    i += 1', output: '1\n2' },
      ],
      keyTakeaways: ['Always increment your loop variable inside a while loop to avoid infinite loops.'],
    }),
  topic('python', 20, '5. Control Flow', 'Beginner', 'Python For Loops, range() & enumerate()',
    'Iterate cleanly over sequences and numeric ranges.',
    'A `for` loop iterates over any sequence (list, tuple, dict, set, or string). Use `range(start, stop, step)` for counting and `enumerate()` for `(index, value)` pairs.',
    {
      examples: [
        { title: 'For Loop & Range', code: 'for x in range(2, 8, 2):\n    print(x)', output: '2\n4\n6' },
      ],
      keyTakeaways: ['range(n) produces 0 to n-1.', 'Use enumerate(items) when you need both index and item.'],
    }),
  topic('python', 21, '6. Functions & OOP', 'Intermediate', 'Python Functions & Safe Default Args',
    'Define reusable functions with `def`, `*args`, `**kwargs`, and safe defaults.',
    'Functions are defined with `def`. Always use `None` instead of `[]` or `{}` for default arguments so calls never share mutable state.',
    {
      examples: [
        { title: 'Safe Function Pattern', code: 'def append_item(x, items=None):\n    if items is None:\n        items = []\n    items.append(x)\n    return items\n\nprint(append_item("a"), append_item("b"))', output: "['a'] ['b']" },
      ],
      keyTakeaways: ['Never use mutable defaults like items=[].', 'Use return to send values back to the caller.'],
    }),
  topic('python', 22, '6. Functions & OOP', 'Intermediate', 'Python Lambda Functions',
    'Create small anonymous one-expression functions on the fly.',
    'A lambda function can take any number of arguments, but can only have one expression: `lambda arguments : expression`. They shine inside `sorted(..., key=...)`.',
    {
      examples: [
        { title: 'Lambda With sorted()', code: 'pairs = [("b", 2), ("a", 5), ("c", 1)]\nprint(sorted(pairs, key=lambda p: p[1]))', output: "[('c', 1), ('b', 2), ('a', 5)]" },
      ],
      keyTakeaways: ['Use def for named reusable functions; use lambda for short inline sort keys.'],
    }),
  topic('python', 23, '6. Functions & OOP', 'Intermediate', 'Python Classes, Objects & Dataclasses',
    'Bundle data and behavior using classes (`__init__`) or `@dataclass`.',
    'A class is a blueprint for creating objects. Every method takes `self` as its first parameter. For pure data models, `@dataclass` saves boilerplate.',
    {
      examples: [
        { title: 'Class & Object', code: 'class Person:\n    def __init__(self, name, age):\n        self.name = name\n        self.age = age\n    def greet(self):\n        return f"Hi, I am {self.name}"\n\np = Person("John", 36)\nprint(p.greet())', output: 'Hi, I am John' },
      ],
      keyTakeaways: ['__init__ runs automatically when a new object is created.', 'Use @dataclass for clean value objects.'],
    }),
  topic('python', 24, '7. Errors & Mastery', 'Advanced', 'Try...Except, Context Managers & Generators',
    'Handle errors safely, auto-close files with `with`, and stream data with `yield`.',
    'Wrap risky operations in `try ... except Exception:`, open files inside `with open(...)`, and use generators (`yield`) for O(1) memory efficiency.',
    {
      examples: [
        { title: 'Try/Except + Generator', code: 'def evens_gen(n):\n    for i in range(0, n + 1, 2):\n        yield i\n\ntry:\n    print(list(evens_gen(6)))\nexcept Exception as e:\n    print("Error:", e)', output: '[0, 2, 4, 6]' },
      ],
      keyTakeaways: ['Never write bare `except:`—always catch Exception or specific error types.', 'Use `with` for files and `yield` for large streams.'],
    }),
];

module.exports = pythonCurriculum;
