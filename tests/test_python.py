"""Automated test runner for the Python Student Performance and Grade Calculator."""

from __future__ import annotations

import json
from pathlib import Path
import sys
from typing import Any, Dict, List

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR / "python"))

from student_calculator import ValidationError, calculate_student_performance  # noqa: E402


def execute_test_case(case: Dict[str, Any]) -> Dict[str, Any]:
    """Execute one shared test case against the Python implementation."""
    case_input = case["input"]
    expected = case["expected"]

    try:
        actual = calculate_student_performance(
            case_input.get("student_name"),
            case_input.get("subjects"),
        )
        if not expected["should_succeed"]:
            return {
                "id": case["id"],
                "passed": False,
                "actual": {"should_succeed": True, "result": actual},
                "reason": "Expected ValidationError, but calculation succeeded.",
            }

        mismatches: List[str] = []
        for key, exp_val in expected.items():
            if key == "should_succeed":
                continue
            if actual.get(key) != exp_val:
                mismatches.append(f"{key}: expected {exp_val!r}, got {actual.get(key)!r}")

        return {
            "id": case["id"],
            "passed": len(mismatches) == 0,
            "actual": {"should_succeed": True, "result": actual},
            "reason": "; ".join(mismatches) if mismatches else "OK",
        }
    except ValidationError as exc:
        if expected["should_succeed"]:
            return {
                "id": case["id"],
                "passed": False,
                "actual": {
                    "should_succeed": False,
                    "error_code": exc.code,
                    "error_message": exc.message,
                },
                "reason": f"Unexpected ValidationError [{exc.code}]: {exc.message}",
            }

        mismatches = []
        if exc.code != expected["error_code"]:
            mismatches.append(
                f"error_code: expected {expected['error_code']!r}, got {exc.code!r}"
            )
        if exc.message != expected["error_message"]:
            mismatches.append(
                f"error_message: expected {expected['error_message']!r}, got {exc.message!r}"
            )

        return {
            "id": case["id"],
            "passed": len(mismatches) == 0,
            "actual": {
                "should_succeed": False,
                "error_code": exc.code,
                "error_message": exc.message,
            },
            "reason": "; ".join(mismatches) if mismatches else "OK",
        }


def main() -> int:
    """Load shared test cases, run all checks, and report results."""
    test_file = Path(__file__).resolve().parent / "test_cases.json"
    with test_file.open("r", encoding="utf-8") as handle:
        test_cases: List[Dict[str, Any]] = json.load(handle)

    results = [execute_test_case(case) for case in test_cases]

    if "--json" in sys.argv:
        print(json.dumps(results, indent=2))
    else:
        passed_count = sum(1 for item in results if item["passed"])
        print(f"Python Test Suite: {passed_count}/{len(results)} passed")
        print("-" * 60)
        for item in results:
            status = "PASS" if item["passed"] else "FAIL"
            print(f"[{status}] {item['id']} - {item['reason']}")

    return 0 if all(item["passed"] for item in results) else 1


if __name__ == "__main__":
    sys.exit(main())
