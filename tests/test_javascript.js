/**
 * Automated test runner for the JavaScript Student Performance and Grade Calculator.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const {
  ValidationError,
  calculateStudentPerformance,
} = require('../javascript/student_calculator');

/**
 * Deep equality check for plain JSON values.
 */
function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * Execute one shared test case against the JavaScript implementation.
 */
function executeTestCase(testCase) {
  const { id, input, expected } = testCase;

  try {
    const actual = calculateStudentPerformance(input.student_name, input.subjects);
    if (!expected.should_succeed) {
      return {
        id,
        passed: false,
        actual: { should_succeed: true, result: actual },
        reason: 'Expected ValidationError, but calculation succeeded.',
      };
    }

    const mismatches = [];
    for (const [key, expVal] of Object.entries(expected)) {
      if (key === 'should_succeed') {
        continue;
      }
      if (!deepEqual(actual[key], expVal)) {
        mismatches.push(
          `${key}: expected ${JSON.stringify(expVal)}, got ${JSON.stringify(actual[key])}`
        );
      }
    }

    return {
      id,
      passed: mismatches.length === 0,
      actual: { should_succeed: true, result: actual },
      reason: mismatches.length > 0 ? mismatches.join('; ') : 'OK',
    };
  } catch (err) {
    if (err instanceof ValidationError) {
      if (expected.should_succeed) {
        return {
          id,
          passed: false,
          actual: {
            should_succeed: false,
            error_code: err.code,
            error_message: err.message,
          },
          reason: `Unexpected ValidationError [${err.code}]: ${err.message}`,
        };
      }

      const mismatches = [];
      if (err.code !== expected.error_code) {
        mismatches.push(
          `error_code: expected ${JSON.stringify(expected.error_code)}, got ${JSON.stringify(err.code)}`
        );
      }
      if (err.message !== expected.error_message) {
        mismatches.push(
          `error_message: expected ${JSON.stringify(expected.error_message)}, got ${JSON.stringify(err.message)}`
        );
      }

      return {
        id,
        passed: mismatches.length === 0,
        actual: {
          should_succeed: false,
          error_code: err.code,
          error_message: err.message,
        },
        reason: mismatches.length > 0 ? mismatches.join('; ') : 'OK',
      };
    }

    return {
      id,
      passed: false,
      actual: { should_succeed: false, error_message: err.message },
      reason: `Unexpected Error: ${err.message}`,
    };
  }
}

function main() {
  const testFile = path.join(__dirname, 'test_cases.json');
  const testCases = JSON.parse(fs.readFileSync(testFile, 'utf8'));
  const results = testCases.map(executeTestCase);

  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(results, null, 2));
  } else {
    const passedCount = results.filter((item) => item.passed).length;
    console.log(`JavaScript Test Suite: ${passedCount}/${results.length} passed`);
    console.log('-'.repeat(60));
    for (const item of results) {
      const status = item.passed ? 'PASS' : 'FAIL';
      console.log(`[${status}] ${item.id} - ${item.reason}`);
    }
  }

  process.exitCode = results.every((item) => item.passed) ? 0 : 1;
}

main();
