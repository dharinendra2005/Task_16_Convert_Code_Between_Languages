# Test Execution Results

All tests were executed using the shared dataset [`tests/test_cases.json`](../tests/test_cases.json) against both [`python/student_calculator.py`](../python/student_calculator.py) and [`javascript/student_calculator.js`](../javascript/student_calculator.js).

## Execution Summary

| Suite | Command | Environment | Total | Passed | Failed |
| --- | --- | --- | --- | --- | --- |
| Python | `python tests/test_python.py` | Python 3.14.3 | 15 | 15 | 0 |
| JavaScript | `node tests/test_javascript.js` | Node.js v26.13.0 | 15 | 15 | 0 |

---

## Side-by-Side Test Case Comparison

| ID | Category | Input Summary | Python Output | JavaScript Output | Comparison | Status | Notes / Behaviour Difference |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `TC01` | Normal valid student marks | `Alice Johnson`: Math `85`, Physics `90`, Chem `78`, Eng `88`, CS `92` | `total=433.0`, `avg=86.6`, `pct=86.6`, `grade=A`, `status=PASS` | `total=433`, `avg=86.6`, `pct=86.6`, `grade=A`, `status=PASS` | Mathematically & structurally identical | **PASS** | Python JSON prints `.0` on whole-valued floats; JS JSON omits `.0`. CLI `.2f` / `.toFixed(2)` output is identical. |
| `TC02` | All subjects with full marks | `Rohan Verma`: 5 subjects all `100` | `total=500.0`, `avg=100.0`, `pct=100.0`, `grade=A+`, `status=PASS` | `total=500`, `avg=100`, `pct=100`, `grade=A+`, `status=PASS` | Mathematically & structurally identical | **PASS** | Both break `highest_subject` / `lowest_subject` ties using the first subject (`Mathematics`). |
| `TC03` | Minimum passing marks | `Maya Patel`: 5 subjects all `40` | `total=200.0`, `avg=40.0`, `pct=40.0`, `grade=E`, `status=PASS` | `total=200`, `avg=40`, `pct=40`, `grade=E`, `status=PASS` | Mathematically & structurally identical | **PASS** | Identical boundary handling at `PASS_MARK = 40`. |
| `TC04` | Below passing threshold (all subjects) | `Liam Chen`: `35, 38, 39, 32, 36` | `total=180.0`, `avg=36.0`, `pct=36.0`, `grade=F`, `status=FAIL`, all 5 failed | `total=180`, `avg=36`, `pct=36`, `grade=F`, `status=FAIL`, all 5 failed | Identical | **PASS** | Identical `failed_subjects` list order. |
| `TC05` | Below passing threshold (single subject) | `Sophia Lee`: `85, 90, 35, 80, 75` | `total=365.0`, `avg=73.0`, `pct=73.0`, `grade=F`, `status=FAIL`, `failed=['Chemistry']` | `total=365`, `avg=73`, `pct=73`, `grade=F`, `status=FAIL`, `failed=['Chemistry']` | Identical | **PASS** | Even with 73% average, failing one subject triggers `FAIL` in both implementations. |
| `TC06` | Zero marks | `Noah Kim`: 4 subjects all `0` | `total=0.0`, `avg=0.0`, `pct=0.0`, `grade=F`, `status=FAIL` | `total=0`, `avg=0`, `pct=0`, `grade=F`, `status=FAIL` | Identical | **PASS** | Zero handled properly without falsy-value bugs in JS (`!0 === true`). |
| `TC07` | Invalid negative marks | `Ethan Brooks`: Math `-5`, Physics `80` | `ValidationError [MARK_BELOW_MIN]`: `Invalid mark for 'Mathematics': -5 is below minimum (0).` | `ValidationError [MARK_BELOW_MIN]`: `Invalid mark for 'Mathematics': -5 is below minimum (0).` | Exact string match | **PASS** | Python `format_number()` ensures `-5` matches JS instead of printing `-5.0`. |
| `TC08` | Marks greater than maximum | `Olivia Davis`: Math `85`, Science `105` | `ValidationError [MARK_ABOVE_MAX]`: `Invalid mark for 'Science': 105 exceeds maximum (100).` | `ValidationError [MARK_ABOVE_MAX]`: `Invalid mark for 'Science': 105 exceeds maximum (100).` | Exact string match | **PASS** | Identical validation error and code. |
| `TC09` | Missing/empty student name | Name `"   "`, Math `75` | `ValidationError [INVALID_STUDENT_NAME]`: `Student name must be a non-empty string.` | `ValidationError [INVALID_STUDENT_NAME]`: `Student name must be a non-empty string.` | Exact string match | **PASS** | Both trim whitespace before checking length. |
| `TC10` | Empty subjects mapping | `Emma Wilson`, `{}` | `ValidationError [INVALID_SUBJECTS]`: `Subjects must be a non-empty mapping of subject names to marks.` | `ValidationError [INVALID_SUBJECTS]`: `Subjects must be a non-empty mapping of subject names to marks.` | Exact string match | **PASS** | Identical rejection of empty collections. |
| `TC11` | Non-numeric string mark | `Lucas Wright`: Math `"abc"`, Eng `82` | `ValidationError [INVALID_MARK_TYPE]`: `Invalid mark for 'Mathematics': must be a finite number.` | `ValidationError [INVALID_MARK_TYPE]`: `Invalid mark for 'Mathematics': must be a finite number.` | Exact string match | **PASS** | Identical rejection of non-numeric text. |
| `TC12` | Boolean mark rejected | `Ava Martinez`: Math `true`, Eng `82` | `ValidationError [INVALID_MARK_TYPE]`: `Invalid mark for 'Mathematics': must be a finite number.` | `ValidationError [INVALID_MARK_TYPE]`: `Invalid mark for 'Mathematics': must be a finite number.` | Exact string match | **PASS** | Guards against Python's `bool`-as-`int` inheritance and JS `Number(true)` coercion. |
| `TC13` | Null/None mark rejected | `Mason Taylor`: Math `null`, Eng `82` | `ValidationError [INVALID_MARK_TYPE]`: `Invalid mark for 'Mathematics': must be a finite number.` | `ValidationError [INVALID_MARK_TYPE]`: `Invalid mark for 'Mathematics': must be a finite number.` | Exact string match | **PASS** | Guards against JS `Number(null) === 0` coercion. |
| `TC14` | Decimal marks | `Priya Nair`: `82.5, 91.25, 76.75, 88.5, 94.0` | `total=433.0`, `avg=86.6`, `pct=86.6`, `lowest=76.75`, `grade=A`, `status=PASS` | `total=433`, `avg=86.6`, `pct=86.6`, `lowest=76.75`, `grade=A`, `status=PASS` | Identical | **PASS** | Exact decimal sum and average match. |
| `TC15` | Decimal half-up rounding | `Daniel Park`: `85.125, 90.005, 75.5` | `subjects={85.13, 90.01, 75.5}`, `total=250.64`, `avg=83.55`, `grade=A`, `status=PASS` | `subjects={85.13, 90.01, 75.5}`, `total=250.64`, `avg=83.55`, `grade=A`, `status=PASS` | Identical | **PASS** | Both `round_half_up` and `roundHalfUp` produce `85.13` and `90.01`, avoiding Python banker's rounding and JS binary drift. |

---

## Automated Cross-Language Equality Verification

Command executed:
```powershell
python -c "import json, subprocess; py = json.loads(subprocess.check_output(['python', 'tests/test_python.py', '--json'])); js = json.loads(subprocess.check_output(['node', 'tests/test_javascript.js', '--json'])); diffs = [(p['id'], p['actual'] == j['actual']) for p, j in zip(py, js)]; print('All exact match:', all(m for _, m in diffs))"
```
Observed output:
```text
All exact match: True
```

## Raw Test Runner Output

```text
Python Test Suite: 15/15 passed
------------------------------------------------------------
[PASS] TC01 - OK
...
[PASS] TC15 - OK

JavaScript Test Suite: 15/15 passed
------------------------------------------------------------
[PASS] TC01 - OK
...
[PASS] TC15 - OK
```
