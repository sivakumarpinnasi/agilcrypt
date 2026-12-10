import time
from pathlib import Path
from typing import Optional, Set
from .agility import assess_crypto_agility
from .cyclonedx import generate_cyclonedx_cbom
from .models import AgilityRecommendation, AgilityReport, CryptoFinding, ScanResult
from .sarif import generate_sarif_report
from .scanner import scan_files

__all__ = [
    "scan_project",
    "scan_files",
    "assess_crypto_agility",
    "generate_cyclonedx_cbom",
    "generate_sarif_report",
    "CryptoFinding",
    "AgilityReport",
    "AgilityRecommendation",
    "ScanResult",
]


def scan_project(
    target_path: str,
    project_name: Optional[str] = None,
    ignore_dirs: Optional[Set[str]] = None,
) -> ScanResult:
    start = time.perf_counter()
    resolved = Path(target_path).resolve()
    name = project_name or resolved.name

    findings, scanned_files, skipped_files = scan_files(
        str(resolved),
        ignore_dirs=ignore_dirs,
    )
    agility_report = assess_crypto_agility(findings)
    cbom = generate_cyclonedx_cbom(findings, name)
    duration_ms = round((time.perf_counter() - start) * 1000)

    return ScanResult(
        target_path=str(resolved),
        project_name=name,
        scanned_files=scanned_files,
        skipped_files=skipped_files,
        duration_ms=duration_ms,
        findings=findings,
        agility_report=agility_report,
        cbom=cbom,
    )
