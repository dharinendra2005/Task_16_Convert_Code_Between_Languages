Completing Internship Task 16 gave me a hands-on lesson in why converting code between languages is really about preserving behaviour—not just translating syntax.

For this task, I built a **Student Performance and Grade Calculator** in Python and converted it into JavaScript (Node.js) while keeping every calculation, validation rule, error code, and CLI report format identical.

Instead of relying on manual spot-checks, I created a shared 15-case JSON test dataset covering normal marks, full marks, minimum passing thresholds, single-subject failures, zero marks, negative and out-of-range values, missing/invalid inputs, boolean/null traps, and decimal rounding boundaries—then ran automated test suites in both Python and Node.js against the exact same inputs.

A few language differences stood out during testing:
- **Rounding behaviour**: Python's built-in `round()` uses banker's rounding (round-half-to-even), whereas JavaScript's `Math.round()` rounds half toward positive infinity and is prone to binary float scaling drift (like `1.005 * 100`). I aligned both using explicit half-up rounding (`Decimal` in Python and exponential decimal shifting in JS).
- **Type coercion traps**: In Python, `bool` is a subclass of `int` (`isinstance(True, int)` is `True`). In JavaScript, `Number("")`, `Number(null)`, and `Number(true)` coerce silently to `0` or `1`. Explicit type guards and regex checks were essential to keep validation strict in both languages.
- **CLI input handling**: Python's synchronous `input()` handles both terminal prompts and piped stdin effortlessly, while Node.js `readline/promises` requires careful handling for non-TTY piped streams.
- **JSON number representation**: Python serializes whole-valued floats with `.0` (e.g., `433.0`), while JavaScript prints `433`—even when formatted CLI reports match character for character.

All 15 shared test cases passed in both Python and JavaScript with identical outputs and error messages. This project reinforced how valuable shared test harnesses and careful edge-case analysis are whenever migrating or maintaining logic across multiple languages.

GitHub Repository: https://github.com/dharinendra2005/Task_16_Convert_Code_Between_Languages

#Python #JavaScript #NodeJS #SoftwareDevelopment #Internship #CodeConversion #SoftwareTesting #CleanCode
