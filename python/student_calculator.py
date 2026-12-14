"""Student Performance and Grade Calculator (Python Reference Implementation).

Calculates total marks, average, percentage, subject extremes, pass/fail status,
grade, and remarks for a student across multiple subjects, with strict input
validation and error handling.
"""

from __future__ import annotations

from decimal import Decimal, ROUND_HALF_UP
import json
import math
import re
import sys
from typing import Any, Dict, List, Tuple

MIN_MARK: float = 0.0
MAX_MARK: float = 100.0
PASS_MARK: float = 40.0

NUMERIC_PATTERN = re.compile(r"^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$")


class ValidationError(ValueError):
    """Raised when student details or subject marks fail validation."""

    def __init__(self, message: str, code: str = "VALIDATION_ERROR") -> None:
        super().__init__(message)
        self.message = message
        self.code = code


def round_half_up(value: float, decimals: int = 2) -> float:
    """Round a finite float using standard half-up rounding to avoid banker's rounding drift."""
    if not math.isfinite(value):
        raise ValidationError("Cannot round a non-finite number.", code="INVALID_NUMBER")
    quantizer = Decimal("1") if decimals == 0 else Decimal(f"1e-{decimals}")
    rounded = Decimal(str(value)).quantize(quantizer, rounding=ROUND_HALF_UP)
    return float(rounded)


def format_number(value: float) -> str:
    """Format an integer-valued float without '.0' to match JavaScript number stringification."""
    if value.is_integer():
        return str(int(value))
    return f"{value:g}" if abs(value) >= 1e15 else str(value)


def validate_student_name(name: Any) -> str:
    """Validate and normalize the student name."""
    if not isinstance(name, str) or not name.strip():
        raise ValidationError(
            "Student name must be a non-empty string.",
            code="INVALID_STUDENT_NAME",
        )
    return name.strip()


def parse_numeric_mark(subject: str, raw_mark: Any) -> float:
    """Convert a raw mark into a finite float, rejecting booleans and malformed strings."""
    # In Python, bool is a subclass of int (isinstance(True, int) is True), so reject explicitly.
    if isinstance(raw_mark, bool) or raw_mark is None:
        raise ValidationError(
            f"Invalid mark for '{subject}': must be a finite number.",
            code="INVALID_MARK_TYPE",
        )

    if isinstance(raw_mark, (int, float)):
        numeric_value = float(raw_mark)
    elif isinstance(raw_mark, str):
        trimmed = raw_mark.strip()
        if not trimmed or not NUMERIC_PATTERN.match(trimmed):
            raise ValidationError(
                f"Invalid mark for '{subject}': must be a finite number.",
                code="INVALID_MARK_TYPE",
            )
        numeric_value = float(trimmed)
    else:
        raise ValidationError(
            f"Invalid mark for '{subject}': must be a finite number.",
            code="INVALID_MARK_TYPE",
        )

    if not math.isfinite(numeric_value):
        raise ValidationError(
            f"Invalid mark for '{subject}': must be a finite number.",
            code="NON_FINITE_MARK",
        )

    return numeric_value


def validate_mark(
    subject: str,
    raw_mark: Any,
    min_mark: float = MIN_MARK,
    max_mark: float = MAX_MARK,
) -> float:
    """Validate that a single subject mark is a finite number within [min_mark, max_mark]."""
    numeric_value = parse_numeric_mark(subject, raw_mark)

    if numeric_value < min_mark:
        raise ValidationError(
            f"Invalid mark for '{subject}': {format_number(numeric_value)} is below minimum ({format_number(min_mark)}).",
            code="MARK_BELOW_MIN",
        )
    if numeric_value > max_mark:
        raise ValidationError(
            f"Invalid mark for '{subject}': {format_number(numeric_value)} exceeds maximum ({format_number(max_mark)}).",
            code="MARK_ABOVE_MAX",
        )

    return round_half_up(numeric_value, 2)


def validate_subjects(
    subjects: Any,
    min_mark: float = MIN_MARK,
    max_mark: float = MAX_MARK,
) -> Dict[str, float]:
    """Validate the subjects mapping and normalize every subject name and mark."""
    if not isinstance(subjects, dict) or len(subjects) == 0:
        raise ValidationError(
            "Subjects must be a non-empty mapping of subject names to marks.",
            code="INVALID_SUBJECTS",
        )

    validated: Dict[str, float] = {}
    for raw_subject, raw_mark in subjects.items():
        if not isinstance(raw_subject, str) or not raw_subject.strip():
            raise ValidationError(
                "Subject name must be a non-empty string.",
                code="INVALID_SUBJECT_NAME",
            )
        subject_name = raw_subject.strip()
        if subject_name in validated:
            raise ValidationError(
                f"Duplicate subject name: '{subject_name}'.",
                code="DUPLICATE_SUBJECT",
            )
        validated[subject_name] = validate_mark(subject_name, raw_mark, min_mark, max_mark)

    return validated


def determine_grade(percentage: float, passed: bool) -> Tuple[str, str]:
    """Return (grade, remark) based on pass status and percentage."""
    if not passed:
        return ("F", "Fail")
    if percentage >= 90.0:
        return ("A+", "Outstanding")
    if percentage >= 80.0:
        return ("A", "Excellent")
    if percentage >= 70.0:
        return ("B", "Very Good")
    if percentage >= 60.0:
        return ("C", "Good")
    if percentage >= 50.0:
        return ("D", "Average")
    if percentage >= 40.0:
        return ("E", "Pass")
    return ("F", "Fail")


def calculate_student_performance(
    student_name: Any,
    subjects: Any,
    max_mark: float = MAX_MARK,
    pass_mark: float = PASS_MARK,
) -> Dict[str, Any]:
    """Compute a complete student performance summary from validated inputs."""
    clean_name = validate_student_name(student_name)
    clean_subjects = validate_subjects(subjects, MIN_MARK, max_mark)

    subject_items: List[Tuple[str, float]] = list(clean_subjects.items())
    subject_count = len(subject_items)

    total_marks = round_half_up(sum(mark for _, mark in subject_items), 2)
    max_total_marks = round_half_up(subject_count * max_mark, 2)
    average_marks = round_half_up(total_marks / subject_count, 2)
    percentage = round_half_up((total_marks / max_total_marks) * 100.0, 2)

    highest_subject_name, highest_mark = max(subject_items, key=lambda item: item[1])
    lowest_subject_name, lowest_mark = min(subject_items, key=lambda item: item[1])

    failed_subjects = [name for name, mark in subject_items if mark < pass_mark]
    passed = len(failed_subjects) == 0 and percentage >= pass_mark
    status = "PASS" if passed else "FAIL"
    grade, remark = determine_grade(percentage, passed)

    return {
        "student_name": clean_name,
        "subject_count": subject_count,
        "subjects": clean_subjects,
        "total_marks": total_marks,
        "max_total_marks": max_total_marks,
        "average_marks": average_marks,
        "percentage": percentage,
        "highest_subject": {"subject": highest_subject_name, "mark": highest_mark},
        "lowest_subject": {"subject": lowest_subject_name, "mark": lowest_mark},
        "failed_subjects": failed_subjects,
        "status": status,
        "grade": grade,
        "remark": remark,
    }


def format_report(result: Dict[str, Any]) -> str:
    """Format the calculated performance dictionary into a readable CLI summary."""
    lines = [
        "=" * 54,
        "          STUDENT PERFORMANCE REPORT",
        "=" * 54,
        f"Student Name    : {result['student_name']}",
        f"Subjects Count  : {result['subject_count']}",
        "-" * 54,
        "Subject-wise Marks:",
    ]
    for subject, mark in result["subjects"].items():
        lines.append(f"  - {subject:<22}: {mark:>6.2f} / {MAX_MARK:.0f}")

    lines.extend(
        [
            "-" * 54,
            f"Total Marks     : {result['total_marks']:.2f} / {result['max_total_marks']:.2f}",
            f"Average Marks   : {result['average_marks']:.2f}",
            f"Percentage      : {result['percentage']:.2f}%",
            f"Highest Subject : {result['highest_subject']['subject']} ({result['highest_subject']['mark']:.2f})",
            f"Lowest Subject  : {result['lowest_subject']['subject']} ({result['lowest_subject']['mark']:.2f})",
            f"Grade           : {result['grade']} ({result['remark']})",
            f"Result Status   : {result['status']}",
        ]
    )

    if result["failed_subjects"]:
        lines.append(f"Failed Subjects : {', '.join(result['failed_subjects'])}")

    lines.append("=" * 54)
    return "\n".join(lines)


def run_demo() -> None:
    """Run a non-interactive demonstration with sample student marks."""
    sample_subjects = {
        "Mathematics": 88.5,
        "Physics": 82.0,
        "Chemistry": 79.5,
        "English": 91.0,
        "Computer Science": 95.0,
    }
    result = calculate_student_performance("Aarav Sharma", sample_subjects)
    print(format_report(result))


def run_interactive_cli() -> None:
    """Prompt the user via standard input for student details and print the report."""
    print("Student Performance and Grade Calculator (Python)")
    print("-" * 49)

    try:
        student_name = input("Enter student name: ")
        validate_student_name(student_name)

        count_raw = input("Enter number of subjects: ").strip()
        if not count_raw.isdigit() or int(count_raw) <= 0:
            raise ValidationError(
                "Number of subjects must be a positive whole number.",
                code="INVALID_SUBJECT_COUNT",
            )
        subject_count = int(count_raw)

        subjects: Dict[str, Any] = {}
        for index in range(1, subject_count + 1):
            subject_name = input(f"Enter name for subject {index}: ")
            if not subject_name.strip():
                raise ValidationError(
                    "Subject name must be a non-empty string.",
                    code="INVALID_SUBJECT_NAME",
                )
            mark_raw = input(f"Enter marks for {subject_name.strip()} (0-100): ")
            subjects[subject_name.strip()] = mark_raw

        result = calculate_student_performance(student_name, subjects)
        print()
        print(format_report(result))
    except ValidationError as exc:
        print(f"\nError [{exc.code}]: {exc.message}", file=sys.stderr)
        sys.exit(1)
    except EOFError:
        print("\nError [EOF]: Input ended unexpectedly.", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    if "--demo" in sys.argv:
        run_demo()
    elif "--json" in sys.argv:
        payload = json.load(sys.stdin)
        output = calculate_student_performance(payload.get("student_name"), payload.get("subjects"))
        print(json.dumps(output, indent=2))
    else:
        run_interactive_cli()
