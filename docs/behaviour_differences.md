# Observed Behaviour Differences: Python vs JavaScript

This document records the actual behaviour differences observed while implementing, running, and testing [`python/student_calculator.py`](../python/student_calculator.py) and [`javascript/student_calculator.js`](../javascript/student_calculator.js) against [`tests/test_cases.json`](../tests/test_cases.json).

---

## 1. Detailed Behaviour Comparison Table

| Feature | Python Behaviour | JavaScript Behaviour | Observed Difference | How the Difference Was Handled |
| --- | --- | --- | --- | --- |
| **JSON number representation** (`TC01`–`TC06`, `TC14`, `TC15`) | Whole-valued floats serialize with `.0` in JSON (e.g., `433.0`, `500.0`, `85.0`) because `round_half_up` returns `float`. | Single `number` type serializes whole values without `.0` (e.g., `433`, `500`, `85`). | Numerical values are mathematically equal (`433.0 == 433`), but raw JSON text differs on integer-valued floats. | Formatted CLI reports always use 2 decimal places (`:.2f` / `.toFixed(2)`), producing byte-for-byte identical report output (`433.00 / 500.00`). |
| **Error message number formatting** (`TC07`, `TC08`) | `str(float(-5))` natively produces `"-5.0"`, whereas `str(int(-5))` produces `"-5"`. | `String(-5)` and `String(-5.0)` both produce `"-5"`. | Native stringification of `float` `-5.0` in Python would emit `"-5.0"` instead of `"-5"`. | Added `format_number()` in Python to strip `.0` on integer-valued floats so error messages match JavaScript identically (`-5`, `0`, `105`, `100`). |
| **Decimal `.xx5` rounding** (`TC15`) | Native `round(85.125, 2)` returns `85.12` (banker's rounding + binary representation). | Native `Math.round(90.005 * 100) / 100` or `(1.005).toFixed(2)` can drift on binary multiplication. | Native rounding produces different results on `.xx5` boundaries (`85.12` vs `85.13`). | Implemented `round_half_up()` using `Decimal(..., ROUND_HALF_UP)` in Python and exponential-shift rounding in JavaScript; both return `85.13` and `90.01` in `TC15`. |
| **Boolean passed as mark** (`TC12`) | `bool` subclasses `int`, so `isinstance(True, (int, float))` is `True` (`True == 1`). | `typeof true === 'boolean'`, though `Number(true)` coerces to `1`. | Without explicit guards, Python `isinstance` accepts `True`, and JS `Number()` coerces `true` to `1`. | Both `parse_numeric_mark` and `parseNumericMark` explicitly reject booleans first, raising `INVALID_MARK_TYPE`. |
| **Empty / whitespace string mark & `null`** (`TC13` & CLI input) | `float("")` raises `ValueError`; `float(None)` raises `TypeError`. | `Number("") === 0`, `Number("   ") === 0`, `Number(null) === 0`, `parseFloat("85abc") === 85`. | JavaScript's built-in numeric coercions silently convert empty strings, `null`, and trailing-character strings instead of throwing. | Both implementations enforce strict regex validation (`/^[+-]?(?:\d+(?:\.\d+)?\|\.\d+)$/`) and reject `null`/`None`/`undefined` before parsing. |
| **CLI Standard Input (TTY vs Piped)** | `input()` is synchronous and works identically for interactive terminals and piped stdin. | `readline/promises` is asynchronous and can close early on multi-line piped stdin if awaited sequentially. | Direct conversion of `input()` to `rl.question()` risks dropping buffered piped lines in Node.js. | `createLineReader()` detects `!process.stdin.isTTY` to read buffered stdin lines reliably while using `readline/promises` for interactive terminals. |
| **Mapping type check (`dict` vs `Object`)** | `isinstance(subjects, dict)` matches only dicts (`list` and `None` return `False`). | `typeof [] === 'object'` and `typeof null === 'object'`. | A naive `typeof subjects === 'object'` in JS would accept arrays and `null`. | JavaScript checks `subjects !== null && typeof subjects === 'object' && !Array.isArray(subjects)`. |
| **Grade & Pass/Fail calculation** (`TC01`–`TC06`, `TC14`, `TC15`) | Evaluates per-subject pass threshold (`>= 40`) and overall percentage (`>= 40%`), assigning grades `A+` through `F`. | Evaluates identical thresholds and grading logic. | **Identical behaviour** across all valid test cases (`TC01`–`TC06`, `TC14`, `TC15`). | No divergence; shared `test_cases.json` verified identical `status`, `grade`, `remark`, `failed_subjects`, `highest_subject`, and `lowest_subject`. |
| **Validation error handling** (`TC07`–`TC13`) | Raises `ValidationError(ValueError)` with `code` and `message`. | Throws `ValidationError extends Error` with `code` and `message`. | **Identical behaviour** in test outcomes (`error_code` and `error_message` match 100%). | Standardized error codes and messages across both implementations. |

---

## 2. Summary of Identical Test Cases

Across all **15 shared test cases** in [`tests/test_cases.json`](../tests/test_cases.json):
- **Valid calculation cases (`TC01`–`TC06`, `TC14`, `TC15`)**: Both implementations produced identical `student_name`, `subject_count`, `total_marks`, `max_total_marks`, `average_marks`, `percentage`, `highest_subject`, `lowest_subject`, `failed_subjects`, `status`, `grade`, and `remark`.
- **Invalid input / error cases (`TC07`–`TC13`)**: Both implementations rejected every invalid input with the exact same `error_code` and `error_message`.
- **CLI report output**: Running `--demo` and interactive piped CLI produced byte-for-byte identical formatted reports (except for the header language label `(Python)` vs `(JavaScript)`).
