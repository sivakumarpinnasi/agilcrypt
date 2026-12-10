import argparse
import json
import sys
from dataclasses import asdict
from pathlib import Path
from . import generate_sarif_report, scan_project

SEVERITY_RANK = {
    "info": 0,
    "low": 1,
    "medium": 2,
    "high": 3,
    "critical": 4,
}


def main() -> None:
    parser = argparse.ArgumentParser(
        prog="agilcrypt-cli",
        description="AGILCRYPT: Scan local source code to generate CycloneDX 1.6 CBOM, SARIF 2.1.0 & Crypto-Agility reports.",
    )
    parser.add_argument("target_path", help="Directory to scan")
    parser.add_argument("--out", help="Write CycloneDX 1.6 CBOM or SARIF JSON to this file")
    parser.add_argument(
        "--format",
        choices=["summary", "json", "sarif"],
        default="summary",
        help="Console output format",
    )
    parser.add_argument(
        "--min-score",
        type=int,
        default=None,
        help="Fail with exit code 2 if Crypto-Agility score is below this threshold",
    )
    parser.add_argument(
        "--fail-on",
        choices=["critical", "high", "medium"],
        default=None,
        help="Fail with exit code 2 if any finding meets or exceeds this severity",
    )
    args = parser.parse_args()

    result = scan_project(args.target_path)

    if args.out:
        out_path = Path(args.out).resolve()
        payload = generate_sarif_report(result.findings) if args.format == "sarif" else result.cbom
        out_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
        label = "SARIF 2.1.0" if args.format == "sarif" else "CycloneDX 1.6 CBOM"
        print(f"{label} written to {out_path}")

    if args.format == "json":
        print(json.dumps(asdict(result), indent=2))
    elif args.format == "sarif":
        print(json.dumps(generate_sarif_report(result.findings), indent=2))
    else:
        report = result.agility_report
        print(f"\nAGILCRYPT Scan: {result.project_name}")
        print(f"Path: {result.target_path}")
        print(
            f"Scanned Files: {result.scanned_files} | Findings: {len(result.findings)} | Duration: {result.duration_ms}ms"
        )
        print(f"Crypto-Agility Score: {report.score}/100 (Grade {report.grade})")
        print(
            f"PQC Readiness: {report.pqc_readiness_percent}% | Hardcoded Crypto: {report.hardcoded_percent}%"
        )
        print("Quantum Breakdown:", report.quantum_breakdown)

    if args.min_score is not None and result.agility_report.score < args.min_score:
        print(
            f"Policy gate failed: score {result.agility_report.score} < --min-score {args.min_score}",
            file=sys.stderr,
        )
        sys.exit(2)

    if args.fail_on is not None:
        threshold = SEVERITY_RANK[args.fail_on]
        violations = [f for f in result.findings if SEVERITY_RANK.get(f.severity, 0) >= threshold]
        if violations:
            print(
                f"Policy gate failed: {len(violations)} finding(s) >= severity '{args.fail_on}'",
                file=sys.stderr,
            )
            sys.exit(2)


if __name__ == "__main__":
    main()
