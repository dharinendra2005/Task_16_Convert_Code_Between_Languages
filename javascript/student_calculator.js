/**
 * Student Performance and Grade Calculator (JavaScript / Node.js Implementation).
 *
 * Converted from python/student_calculator.py while preserving identical
 * validation rules, arithmetic behaviour, grading thresholds, and output format.
 */

'use strict';

const fs = require('fs');
const readline = require('readline/promises');

const MIN_MARK = 0.0;
const MAX_MARK = 100.0;
const PASS_MARK = 40.0;

const NUMERIC_PATTERN = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/;

/**
 * Custom error thrown when student metadata or subject marks fail validation.
 */
class ValidationError extends Error {
  constructor(message, code = 'VALIDATION_ERROR') {
    super(message);
    this.name = 'ValidationError';
    this.message = message;
    this.code = code;
  }
}

/**
 * Round a finite number using standard half-up rounding to match Python's Decimal ROUND_HALF_UP.
 */
function roundHalfUp(value, decimals = 2) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new ValidationError('Cannot round a non-finite number.', 'INVALID_NUMBER');
  }
  if (value === 0) {
    return 0;
  }
  const sign = value < 0 ? -1 : 1;
  const absValue = Math.abs(value);
  if (absValue < Math.pow(10, -(decimals + 1))) {
    return 0;
  }
  const str = absValue.toString();
  let shifted;
  if (str.includes('e') || str.includes('E')) {
    shifted = absValue * Math.pow(10, decimals);
  } else {
    shifted = Number(`${str}e${decimals}`);
  }
  const roundedAbs = Number(`${Math.round(shifted)}e-${decimals}`);
  const result = sign * roundedAbs;
  return Object.is(result, -0) ? 0 : result;
}

/**
 * Format a number cleanly without trailing '.0'.
 */
function formatNumber(value) {
  return String(value);
}

/**
 * Validate and normalize the student name.
 */
function validateStudentName(name) {
  if (typeof name !== 'string' || name.trim().length === 0) {
    throw new ValidationError(
      'Student name must be a non-empty string.',
      'INVALID_STUDENT_NAME'
    );
  }
  return name.trim();
}

/**
 * Parse a raw mark into a finite number while rejecting booleans, null, and invalid strings.
 */
function parseNumericMark(subject, rawMark) {
  if (typeof rawMark === 'boolean' || rawMark === null || rawMark === undefined) {
    throw new ValidationError(
      `Invalid mark for '${subject}': must be a finite number.`,
      'INVALID_MARK_TYPE'
    );
  }

  let numericValue;
  if (typeof rawMark === 'number') {
    numericValue = rawMark;
  } else if (typeof rawMark === 'string') {
    const trimmed = rawMark.trim();
    if (!trimmed || !NUMERIC_PATTERN.test(trimmed)) {
      throw new ValidationError(
        `Invalid mark for '${subject}': must be a finite number.`,
        'INVALID_MARK_TYPE'
      );
    }
    numericValue = Number(trimmed);
  } else {
    throw new ValidationError(
      `Invalid mark for '${subject}': must be a finite number.`,
      'INVALID_MARK_TYPE'
    );
  }

  if (!Number.isFinite(numericValue)) {
    throw new ValidationError(
      `Invalid mark for '${subject}': must be a finite number.`,
      'NON_FINITE_MARK'
    );
  }

  return numericValue;
}

/**
 * Validate that a single subject mark is a finite number within [minMark, maxMark].
 */
function validateMark(subject, rawMark, minMark = MIN_MARK, maxMark = MAX_MARK) {
  const numericValue = parseNumericMark(subject, rawMark);

  if (numericValue < minMark) {
    throw new ValidationError(
      `Invalid mark for '${subject}': ${formatNumber(numericValue)} is below minimum (${formatNumber(minMark)}).`,
      'MARK_BELOW_MIN'
    );
  }
  if (numericValue > maxMark) {
    throw new ValidationError(
      `Invalid mark for '${subject}': ${formatNumber(numericValue)} exceeds maximum (${formatNumber(maxMark)}).`,
      'MARK_ABOVE_MAX'
    );
  }

  return roundHalfUp(numericValue, 2);
}

/**
 * Validate the subjects object and normalize every subject name and mark.
 */
function validateSubjects(subjects, minMark = MIN_MARK, maxMark = MAX_MARK) {
  const isPlainObject =
    subjects !== null &&
    typeof subjects === 'object' &&
    !Array.isArray(subjects);

  if (!isPlainObject || Object.keys(subjects).length === 0) {
    throw new ValidationError(
      'Subjects must be a non-empty mapping of subject names to marks.',
      'INVALID_SUBJECTS'
    );
  }

  const validated = {};
  for (const [rawSubject, rawMark] of Object.entries(subjects)) {
    if (typeof rawSubject !== 'string' || rawSubject.trim().length === 0) {
      throw new ValidationError(
        'Subject name must be a non-empty string.',
        'INVALID_SUBJECT_NAME'
      );
    }
    const subjectName = rawSubject.trim();
    if (Object.prototype.hasOwnProperty.call(validated, subjectName)) {
      throw new ValidationError(
        `Duplicate subject name: '${subjectName}'.`,
        'DUPLICATE_SUBJECT'
      );
    }
    validated[subjectName] = validateMark(subjectName, rawMark, minMark, maxMark);
  }

  return validated;
}

/**
 * Return { grade, remark } based on pass status and percentage.
 */
function determineGrade(percentage, passed) {
  if (!passed) {
    return { grade: 'F', remark: 'Fail' };
  }
  if (percentage >= 90.0) {
    return { grade: 'A+', remark: 'Outstanding' };
  }
  if (percentage >= 80.0) {
    return { grade: 'A', remark: 'Excellent' };
  }
  if (percentage >= 70.0) {
    return { grade: 'B', remark: 'Very Good' };
  }
  if (percentage >= 60.0) {
    return { grade: 'C', remark: 'Good' };
  }
  if (percentage >= 50.0) {
    return { grade: 'D', remark: 'Average' };
  }
  if (percentage >= 40.0) {
    return { grade: 'E', remark: 'Pass' };
  }
  return { grade: 'F', remark: 'Fail' };
}

/**
 * Compute a complete student performance summary from validated inputs.
 */
function calculateStudentPerformance(
  studentName,
  subjects,
  maxMark = MAX_MARK,
  passMark = PASS_MARK
) {
  const cleanName = validateStudentName(studentName);
  const cleanSubjects = validateSubjects(subjects, MIN_MARK, maxMark);

  const subjectEntries = Object.entries(cleanSubjects);
  const subjectCount = subjectEntries.length;

  const rawTotal = subjectEntries.reduce((acc, [, mark]) => acc + mark, 0);
  const totalMarks = roundHalfUp(rawTotal, 2);
  const maxTotalMarks = roundHalfUp(subjectCount * maxMark, 2);
  const averageMarks = roundHalfUp(totalMarks / subjectCount, 2);
  const percentage = roundHalfUp((totalMarks / maxTotalMarks) * 100.0, 2);

  let highestSubject = { subject: subjectEntries[0][0], mark: subjectEntries[0][1] };
  let lowestSubject = { subject: subjectEntries[0][0], mark: subjectEntries[0][1] };

  for (const [subject, mark] of subjectEntries.slice(1)) {
    if (mark > highestSubject.mark) {
      highestSubject = { subject, mark };
    }
    if (mark < lowestSubject.mark) {
      lowestSubject = { subject, mark };
    }
  }

  const failedSubjects = subjectEntries
    .filter(([, mark]) => mark < passMark)
    .map(([name]) => name);

  const passed = failedSubjects.length === 0 && percentage >= passMark;
  const status = passed ? 'PASS' : 'FAIL';
  const { grade, remark } = determineGrade(percentage, passed);

  return {
    student_name: cleanName,
    subject_count: subjectCount,
    subjects: cleanSubjects,
    total_marks: totalMarks,
    max_total_marks: maxTotalMarks,
    average_marks: averageMarks,
    percentage,
    highest_subject: highestSubject,
    lowest_subject: lowestSubject,
    failed_subjects: failedSubjects,
    status,
    grade,
    remark,
  };
}

/**
 * Format the calculated performance object into a readable CLI summary.
 */
function formatReport(result) {
  const lines = [
    '='.repeat(54),
    '          STUDENT PERFORMANCE REPORT',
    '='.repeat(54),
    `Student Name    : ${result.student_name}`,
    `Subjects Count  : ${result.subject_count}`,
    '-'.repeat(54),
    'Subject-wise Marks:',
  ];

  for (const [subject, mark] of Object.entries(result.subjects)) {
    const paddedSubject = subject.padEnd(22, ' ');
    const formattedMark = mark.toFixed(2).padStart(6, ' ');
    lines.push(`  - ${paddedSubject}: ${formattedMark} / ${MAX_MARK.toFixed(0)}`);
  }

  lines.push(
    '-'.repeat(54),
    `Total Marks     : ${result.total_marks.toFixed(2)} / ${result.max_total_marks.toFixed(2)}`,
    `Average Marks   : ${result.average_marks.toFixed(2)}`,
    `Percentage      : ${result.percentage.toFixed(2)}%`,
    `Highest Subject : ${result.highest_subject.subject} (${result.highest_subject.mark.toFixed(2)})`,
    `Lowest Subject  : ${result.lowest_subject.subject} (${result.lowest_subject.mark.toFixed(2)})`,
    `Grade           : ${result.grade} (${result.remark})`,
    `Result Status   : ${result.status}`
  );

  if (result.failed_subjects.length > 0) {
    lines.push(`Failed Subjects : ${result.failed_subjects.join(', ')}`);
  }

  lines.push('='.repeat(54));
  return lines.join('\n');
}

/**
 * Run a non-interactive demonstration with sample student marks.
 */
function runDemo() {
  const sampleSubjects = {
    Mathematics: 88.5,
    Physics: 82.0,
    Chemistry: 79.5,
    English: 91.0,
    'Computer Science': 95.0,
  };
  const result = calculateStudentPerformance('Aarav Sharma', sampleSubjects);
  console.log(formatReport(result));
}

/**
 * Read a line from either an interactive readline interface or pre-buffered stdin lines.
 */
async function createLineReader() {
  if (!process.stdin.isTTY) {
    const raw = fs.readFileSync(0, 'utf8');
    const lines = raw.split(/\r?\n/);
    let idx = 0;
    return {
      async ask(promptText) {
        process.stdout.write(promptText);
        if (idx >= lines.length) {
          throw new ValidationError('Input ended unexpectedly.', 'EOF');
        }
        const value = lines[idx++];
        return value;
      },
      close() {},
    };
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return {
    async ask(promptText) {
      return rl.question(promptText);
    },
    close() {
      rl.close();
    },
  };
}

/**
 * Prompt the user via standard input for student details and print the report.
 */
async function runInteractiveCli() {
  console.log('Student Performance and Grade Calculator (JavaScript)');
  console.log('-'.repeat(53));

  const reader = await createLineReader();
  try {
    const studentName = await reader.ask('Enter student name: ');
    validateStudentName(studentName);

    const countRaw = (await reader.ask('Enter number of subjects: ')).trim();
    if (!/^\d+$/.test(countRaw) || Number(countRaw) <= 0) {
      throw new ValidationError(
        'Number of subjects must be a positive whole number.',
        'INVALID_SUBJECT_COUNT'
      );
    }
    const subjectCount = Number(countRaw);

    const subjects = {};
    for (let index = 1; index <= subjectCount; index += 1) {
      const subjectName = await reader.ask(`Enter name for subject ${index}: `);
      if (subjectName.trim().length === 0) {
        throw new ValidationError(
          'Subject name must be a non-empty string.',
          'INVALID_SUBJECT_NAME'
        );
      }
      const markRaw = await reader.ask(`Enter marks for ${subjectName.trim()} (0-100): `);
      subjects[subjectName.trim()] = markRaw;
    }

    const result = calculateStudentPerformance(studentName, subjects);
    console.log();
    console.log(formatReport(result));
  } catch (err) {
    if (err instanceof ValidationError) {
      console.error(`\nError [${err.code}]: ${err.message}`);
    } else {
      console.error(`\nUnexpected Error: ${err.message}`);
    }
    process.exitCode = 1;
  } finally {
    reader.close();
  }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--demo')) {
    runDemo();
  } else if (args.includes('--json')) {
    const rawInput = fs.readFileSync(0, 'utf8');
    const payload = JSON.parse(rawInput);
    const output = calculateStudentPerformance(payload.student_name, payload.subjects);
    console.log(JSON.stringify(output, null, 2));
  } else {
    runInteractiveCli();
  }
}

module.exports = {
  MIN_MARK,
  MAX_MARK,
  PASS_MARK,
  ValidationError,
  roundHalfUp,
  validateStudentName,
  parseNumericMark,
  validateMark,
  validateSubjects,
  determineGrade,
  calculateStudentPerformance,
  formatReport,
};
