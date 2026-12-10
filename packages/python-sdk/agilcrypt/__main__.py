import argparse
import json
from dataclasses import asdict
from pathlib import Path
from . import scan_project


def main() -> None:
    parser = argparse.ArgumentParser(
        prog="agilcrypt-cli",
        description="AGILCRYPT: Scan local source code to generate a CycloneDX 1.6 CBOM & Crypto-Agility report.",
    )
    parser.add_argument("target_path", help="Directory to scan")
    parser.add_argument("--out", help="Write CycloneDX 1.6 CBOM JSON to this file")
    parser.add_argument(
        "--format",
        choices=["summary", "json"],
        default="summary",
        help="Console output format",
    )
    args = parser.parse_args()

    result = scan_project(args.target_path)

    if args.out:
        out_path = Path(args.out).resolve()
        out_path.write_text(json.dumps(result.cbom, indent=2), encoding="utf-8")
        print(f"CycloneDX 1.6 CBOM written to {out_path}")

    if args.format == "json":
        print(json.dumps(asdict(result), indent=2))
        return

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


if __name__ == "__main__":
    main()
