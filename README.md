# Task 16 – Convert Code Between Languages: Student Performance and Grade Calculator

## 1. Internship Task 16 Objective

Convert a complete, working Python application into JavaScript (Node.js) while preserving exact functionality, input validation, edge-case handling, and output formatting—then verify both implementations against an identical test dataset and document every language-specific behaviour difference.

---

## 2. Problem Statement

Academic evaluation workflows often need consistent grade calculation across backend services (e.g., Python) and web/Node.js services (JavaScript). A naive line-by-line port between Python and JavaScript frequently introduces subtle bugs due to differences in numeric types, coercion rules, rounding algorithms, and standard input handling. This project solves that by implementing a **Student Performance and Grade Calculator** in both Python and JavaScript with verified parity across 15 shared test cases.

---

## 3. Project Overview

The **Student Performance and Grade Calculator** accepts a student's name and marks across multiple subjects (`0` to `100` per subject) and produces a comprehensive report including:

- Validated student name and normalized subject-wise marks
- Total marks and maximum possible marks
- Average marks and overall percentage (rounded half-up to 2 decimal places)
- Highest-scoring and lowest-scoring subjects
- Failed subjects list (any subject `< 40`)
- Final `PASS` / `FAIL` status, letter grade (`A+`, `A`, `B`, `C`, `D`, `E`, `F`), and remark

### Grading Scale

| Percentage | Grade | Remark | Pass Condition |
| --- | --- | --- | --- |
| `>= 90%` | `A+` | Outstanding | All subjects `>= 40` |
| `80% – 89.99%` | `A` | Excellent | All subjects `>= 40` |
| `70% – 79.99%` | `B` | Very Good | All subjects `>= 40` |
| `60% – 69.99%` | `C` | Good | All subjects `>= 40` |
| `50% – 59.99%` | `D` | Average | All subjects `>= 40` |
| `40% – 49.99%` | `E` | Pass | All subjects `>= 40` |
| `< 40%` or any subject `< 40` | `F` | Fail | Fails if any subject `< 40` |

---

## 4. Technologies Used

- **Python 3** (tested on Python `3.14.3`) — Standard Library (`decimal`, `json`, `math`, `re`, `sys`, `typing`)
- **JavaScript / Node.js** (tested on Node.js `v26.13.0`) — Built-in modules (`fs`, `readline/promises`, `path`)
- **JSON** — Shared cross-language test dataset (`tests/test_cases.json`)

---

## 5. Folder Structure

```text
Task_16_Convert_Code_Between_Languages/
├── python/
│   └── student_calculator.py       # Python reference implementation
├── javascript/
│   └── student_calculator.js       # Converted Node.js implementation
├── tests/
│   ├── test_cases.json             # 15 shared test cases (valid + edge/error cases)
│   ├── test_python.py              # Python automated test runner
│   └── test_javascript.js          # JavaScript automated test runner
├── results/
│   └── test_results.md             # Detailed side-by-side test comparison
├── docs/
│   ├── conversion_explanation.md   # Syntax, types, I/O, exception, and math mapping
│   └── behaviour_differences.md    # Observed Python vs JavaScript differences table
├── screenshots/
│   └── README.md                   # Terminal capture notes
├── LINKEDIN_POST.md                # Internship completion LinkedIn post
├── requirements.txt                # Dependency note (standard library only)
├── .gitignore                      # Git ignore rules
└── README.md                       # Project documentation
```

---

## 6. Python Implementation Explanation

[`python/student_calculator.py`](python/student_calculator.py) serves as the reference implementation:

- **`ValidationError(ValueError)`**: Custom exception carrying both `code` and `message` for structured error reporting.
- **`parse_numeric_mark()` & `validate_mark()`**: Rejects `bool` (which subclasses `int` in Python), `None`, malformed strings, `NaN`/`Infinity`, and out-of-range marks (`< 0` or `> 100`).
- **`round_half_up()`**: Uses `decimal.Decimal` with `ROUND_HALF_UP` so `.xx5` values round predictably rather than using Python's default banker's rounding.
- **`calculate_student_performance()`**: Aggregates totals, average, percentage, highest/lowest subjects, failed subjects, and final grade/status.
- **Execution modes**: Interactive CLI (default), `--demo`, and `--json` (stdin JSON processing).

---

## 7. JavaScript Implementation Explanation

[`javascript/student_calculator.js`](javascript/student_calculator.js) converts the Python logic into idiomatic Node.js:

- **`ValidationError extends Error`**: Mirrors the Python exception with `.code` and `.message`.
- **`parseNumericMark()` & `validateMark()`**: Prevents JavaScript's permissive coercion (`Number("") === 0`, `Number(null) === 0`, `Number(true) === 1`, `parseFloat("85abc") === 85`) using strict type checks and regex matching before `Number()`.
- **`roundHalfUp()`**: Uses exponential decimal shifting before `Math.round()` to eliminate binary float drift on `.xx5` boundaries.
- **`createLineReader()`**: Uses `readline/promises` for interactive terminals and buffered stdin reading when piped, matching Python's `input()` behaviour in both modes.
- **Execution modes**: Interactive CLI (default), `--demo`, and `--json`.

---

## 8. Installation Requirements

No external packages or third-party dependencies are required.

- **Python**: Python 3.10 or higher (`python --version`)
- **Node.js**: Node.js 18 or higher (`node --version`, tested on `v26.13.0`)

---

## 9. How to Execute Python

From inside `Task_16_Convert_Code_Between_Languages/`:

```bash
# Run built-in demo
python python/student_calculator.py --demo

# Run interactive CLI
python python/student_calculator.py

# Run automated Python test suite
python tests/test_python.py
```

### Sample Python Demo Output

```text
======================================================
          STUDENT PERFORMANCE REPORT
======================================================
Student Name    : Aarav Sharma
Subjects Count  : 5
------------------------------------------------------
Subject-wise Marks:
  - Mathematics           :  88.50 / 100
  - Physics               :  82.00 / 100
  - Chemistry             :  79.50 / 100
  - English               :  91.00 / 100
  - Computer Science      :  95.00 / 100
------------------------------------------------------
Total Marks     : 436.00 / 500.00
Average Marks   : 87.20
Percentage      : 87.20%
Highest Subject : Computer Science (95.00)
Lowest Subject  : Chemistry (79.50)
Grade           : A (Excellent)
Result Status   : PASS
======================================================
```

---

## 10. How to Execute JavaScript

From inside `Task_16_Convert_Code_Between_Languages/`:

```bash
# Run built-in demo
node javascript/student_calculator.js --demo

# Run interactive CLI
node javascript/student_calculator.js

# Run automated JavaScript test suite
node tests/test_javascript.js
```

### Sample JavaScript Demo Output

```text
======================================================
          STUDENT PERFORMANCE REPORT
======================================================
Student Name    : Aarav Sharma
Subjects Count  : 5
------------------------------------------------------
Subject-wise Marks:
  - Mathematics           :  88.50 / 100
  - Physics               :  82.00 / 100
  - Chemistry             :  79.50 / 100
  - English               :  91.00 / 100
  - Computer Science      :  95.00 / 100
------------------------------------------------------
Total Marks     : 436.00 / 500.00
Average Marks   : 87.20
Percentage      : 87.20%
Highest Subject : Computer Science (95.00)
Lowest Subject  : Chemistry (79.50)
Grade           : A (Excellent)
Result Status   : PASS
======================================================
```

---

## 11. Test Cases and Results

All **15 test cases** in [`tests/test_cases.json`](tests/test_cases.json) passed in both Python and JavaScript:

- `TC01` Normal valid student marks (`PASS`, Grade `A`)
- `TC02` All subjects with full marks (`100` each -> `PASS`, Grade `A+`)
- `TC03` Minimum passing marks (`40` each -> `PASS`, Grade `E`)
- `TC04` All marks below passing threshold (`FAIL`, Grade `F`)
- `TC05` Average `>= 40%` with one subject below `40` (`FAIL`, Grade `F`)
- `TC06` Zero marks across all subjects (`0%`, `FAIL`, Grade `F`)
- `TC07` Negative mark `-5` (`MARK_BELOW_MIN`)
- `TC08` Mark above maximum `105` (`MARK_ABOVE_MAX`)
- `TC09` Empty/whitespace student name (`INVALID_STUDENT_NAME`)
- `TC10` Empty subjects mapping (`INVALID_SUBJECTS`)
- `TC11` Non-numeric string mark `"abc"` (`INVALID_MARK_TYPE`)
- `TC12` Boolean mark `true` / `True` rejected (`INVALID_MARK_TYPE`)
- `TC13` Null / `None` mark rejected (`INVALID_MARK_TYPE`)
- `TC14` Decimal marks across 5 subjects (`82.5, 91.25, 76.75, 88.5, 94.0`)
- `TC15` Half-up rounding boundary decimals (`85.125 -> 85.13`, `90.005 -> 90.01`)

Full outputs and comparisons are available in [`results/test_results.md`](results/test_results.md).

---

## 12. Python vs JavaScript Comparison

See [`docs/conversion_explanation.md`](docs/conversion_explanation.md) for a complete breakdown of syntax mapping, type systems, I/O, exception handling, control structures, and rounding mechanics.

---

## 13. Behaviour Differences

Key observed differences documented in [`docs/behaviour_differences.md`](docs/behaviour_differences.md):

1. **JSON integer-valued floats**: Python prints `433.0`, whereas JavaScript prints `433` (both are equal numerically and format identically as `433.00` in reports).
2. **Default rounding rules**: Python `round()` uses round-half-to-even while JS `Math.round()` uses round-half-towards-+infinity on binary floats; unified with `round_half_up` / `roundHalfUp`.
3. **Boolean and empty-string coercion**: Python `bool` subclasses `int` (`isinstance(True, int) == True`), while JS `Number("")`, `Number(null)`, and `Number(true)` silently coerce to `0`/`1`. Both require explicit guards.
4. **Synchronous vs asynchronous CLI stdin**: Node.js `readline/promises` behaves differently on piped stdin compared to Python's synchronous `input()`, handled via `createLineReader()`.

---

## 14. Challenges Faced

- Preventing silent type coercion in JavaScript (`""`, `null`, `true`, `"85abc"`) and Python (`True`/`False` as `int`).
- Aligning `.xx5` rounding behaviour between Python (`round_half_up` with `Decimal`) and JavaScript (`roundHalfUp` with exponential scaling).
- Making Node.js interactive CLI prompts work reliably both interactively in a terminal and when receiving piped multi-line stdin.

---

## 15. What I Learned

- Language conversion is about preserving **runtime semantics**, not just translating syntax.
- Shared JSON test suites are an effective way to catch subtle cross-language discrepancies in edge cases, error messages, and floating-point rounding.
- Explicit validation boundaries make dynamic languages like Python and JavaScript far safer and easier to keep in sync.

---

## 16. Conclusion

Both Python and JavaScript implementations of the **Student Performance and Grade Calculator** are complete, independently runnable, and verified across 15 identical test cases with 100% pass rate and matched outputs.
