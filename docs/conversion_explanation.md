# Python to JavaScript Conversion Explanation

This document explains how the reference implementation in [`python/student_calculator.py`](../python/student_calculator.py) was converted to Node.js JavaScript in [`javascript/student_calculator.js`](../javascript/student_calculator.js) while preserving identical validation rules, arithmetic behaviour, and CLI output.

---

## 1. Syntax Mapping Overview

| Concept | Python Syntax (`student_calculator.py`) | JavaScript Syntax (`student_calculator.js`) |
| --- | --- | --- |
| Strict / Typing preamble | `from __future__ import annotations` + type hints | `'use strict';` + JSDoc comments |
| Module imports | `from decimal import Decimal, ROUND_HALF_UP`, `import json, math, re, sys` | `const fs = require('fs'); const readline = require('readline/promises');` |
| Constants | `MIN_MARK: float = 0.0` | `const MIN_MARK = 0.0;` |
| Regular expressions | `re.compile(r"^[+-]?(?:\d+(?:\.\d+)?\|\.\d+)$")` with `.match()` | `/^[+-]?(?:\d+(?:\.\d+)?\|\.\d+)$/` with `.test()` |
| Custom exceptions | `class ValidationError(ValueError):` | `class ValidationError extends Error { ... }` |
| Functions | `def validate_student_name(name: Any) -> str:` | `function validateStudentName(name) { ... }` |
| String formatting | `f"Invalid mark for '{subject}': ..."` | `` `Invalid mark for '${subject}': ...` `` |
| Dictionary / Object iteration | `for raw_subject, raw_mark in subjects.items():` | `for (const [rawSubject, rawMark] of Object.entries(subjects)) {` |
| List comprehension / Filter | `[name for name, mark in subject_items if mark < pass_mark]` | `subjectEntries.filter(([, mark]) => mark < passMark).map(([name]) => name)` |
| Ternary operator | `"PASS" if passed else "FAIL"` | `passed ? 'PASS' : 'FAIL'` |
| Entrypoint guard | `if __name__ == "__main__":` | `if (require.main === module) {` |
| Module exports | Implicit module namespace | Explicit `module.exports = { ... };` |

---

## 2. Data Types & Validation Conversion

### 2.1 Numbers (`int` / `float` vs `number`)
- **Python** separates `int` and `float` (plus `decimal.Decimal` for exact decimal arithmetic). In Python, `bool` is a subclass of `int`, meaning `isinstance(True, (int, float))` evaluates to `True` (`True == 1`, `False == 0`). Therefore `parse_numeric_mark` explicitly rejects `isinstance(raw_mark, bool)` before checking `(int, float)`.
- **JavaScript** has a single IEEE-754 double-precision `number` type for both integers and floats. `typeof true` is `'boolean'`, not `'number'`, so `typeof rawMark === 'number'` does not match booleans; however, calling `Number(true)` returns `1`, `Number(null)` returns `0`, and `Number("")` returns `0`. To prevent silent coercion, `parseNumericMark` explicitly rejects `boolean`, `null`, `undefined`, and empty/non-matching strings before invoking `Number(trimmed)`.

### 2.2 Non-Finite Numbers (`NaN`, `Infinity`)
- In **Python**, `math.isfinite(numeric_value)` catches `nan`, `inf`, and `-inf`.
- In **JavaScript**, `typeof NaN === 'number'` and `typeof Infinity === 'number'`, so `Number.isFinite(numericValue)` is required.

### 2.3 Mappings (`dict` vs Plain `Object`)
- **Python** validates `isinstance(subjects, dict)`.
- **JavaScript** must check `subjects !== null && typeof subjects === 'object' && !Array.isArray(subjects)` because `typeof null === 'object'` and `typeof [] === 'object'` in JavaScript.
- Prototype-safe membership checking uses `Object.prototype.hasOwnProperty.call(validated, subjectName)` to avoid collisions with keys like `"toString"` or `"constructor"`.

---

## 3. Input / Output Handling Conversion

- **Python**: `input(prompt)` reads from `sys.stdin` synchronously line-by-line and raises `EOFError` when input ends prematurely.
- **JavaScript (Node.js)**: `readline/promises` (`rl.question(prompt)`) is asynchronous (`async`/`await`). When stdin is piped from a file or shell pipeline (non-TTY), `readline` can emit `close` before all sequential `await` prompts are consumed, so `createLineReader()` reads pre-buffered stdin lines cleanly when `!process.stdin.isTTY` and uses `readline/promises` when `process.stdin.isTTY`.
- **Standard Error & Exit Codes**: Python writes errors to `sys.stderr` and calls `sys.exit(1)`. Node.js uses `console.error(...)` and sets `process.exitCode = 1` so pending streams flush gracefully.

---

## 4. Exception Handling Conversion

- **Python**:
  ```python
  class ValidationError(ValueError):
      def __init__(self, message: str, code: str = "VALIDATION_ERROR") -> None:
          super().__init__(message)
          self.message = message
          self.code = code
  ```
  Caught with `except ValidationError as exc:`.
- **JavaScript**:
  ```js
  class ValidationError extends Error {
    constructor(message, code = 'VALIDATION_ERROR') {
      super(message);
      this.name = 'ValidationError';
      this.message = message;
      this.code = code;
    }
  }
  ```
  Caught with `catch (err)` and narrowed via `if (err instanceof ValidationError)`.

---

## 5. Functions & Control Structures

- **Multiple return values**: `determine_grade` in Python returns a tuple `("A+", "Outstanding")` unpacked via `grade, remark = determine_grade(...)`. In JavaScript, `determineGrade` returns an object `{ grade: 'A+', remark: 'Outstanding' }` destructured via `const { grade, remark } = determineGrade(...)`.
- **Highest / lowest subject**: Python uses `max(subject_items, key=lambda item: item[1])` and `min(subject_items, key=lambda item: item[1])`. Both preserve the **first** subject in insertion order on a tie. JavaScript replicates this with a single-pass loop using strict `>` and `<` comparisons so tie-breaking matches Python exactly.
- **Formatting padding**: Python uses f-string format specifiers (`f"{subject:<22}"`, `f"{mark:>6.2f}"`). JavaScript uses `subject.padEnd(22, ' ')` and `mark.toFixed(2).padStart(6, ' ')`.

---

## 6. Numerical Calculations & Rounding

- Both Python `float` and JavaScript `number` use IEEE-754 64-bit binary floating point, where binary representation artifacts occur (for example, `0.1 + 0.2 === 0.30000000000000004`).
- **Rounding strategy difference**:
  - Python's built-in `round(x, 2)` uses **round-half-to-even (banker's rounding)** on binary floats (e.g., `round(85.125, 2)` evaluates to `85.12`).
  - JavaScript's `Math.round(x * 100) / 100` uses **round-half-towards-+infinity**, and `(x * 100)` can suffer from binary multiplication drift (e.g., `1.005 * 100 === 100.49999999999999`, rounding down to `1.00`).
  - To guarantee identical deterministic results across both languages (verified in test case `TC15`), Python uses `Decimal(str(value)).quantize(..., rounding=ROUND_HALF_UP)` in `round_half_up()`, and JavaScript shifts decimal places via string exponential notation in `roundHalfUp()`.
