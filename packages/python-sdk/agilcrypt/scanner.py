import os
import re
from pathlib import Path
from typing import List, Optional, Set, Tuple
from .models import CryptoFinding
from .rules import ALL_RULES

DEFAULT_IGNORE_DIRS: Set[str] = {
    "node_modules", ".git", ".hg", ".svn", "dist", "build", "out",
    ".next", ".nuxt", "coverage", "__pycache__", ".venv", "venv",
    "target", "bin", "obj"
}

DEFAULT_MAX_FILE_BYTES = 1024 * 1024


def _infer_quantum_safety(name: str, fallback: str) -> str:
    if fallback != "unknown":
        return fallback
    upper = name.upper()
    if re.search(r"(ML-KEM|ML-DSA|SLH-DSA|KYBER|DILITHIUM|SPHINCS|SHA-?256|SHA-?384|SHA-?512|SHA3|AES-?256|CHACHA20)", upper):
        return "quantum-safe"
    if re.search(r"(MD5|SHA-?1|DES|3DES|RC4|AES-?128|TLS_1_0|TLS_1_1|TLSV1\.0|TLSV1\.1)", upper):
        return "quantum-weak"
    if re.search(r"(RSA|ECDSA|ECDH|ECC|ED25519|X25519|DIFFIEHELLMAN|DSA)", upper):
        return "quantum-vulnerable"
    return "unknown"


def _is_comment_only_line(line_text: str, in_block: bool) -> Tuple[bool, bool]:
    trimmed = line_text.strip()
    if not trimmed:
        return True, in_block

    if in_block:
        end_idx = trimmed.find("*/")
        if end_idx >= 0:
            rem = trimmed[end_idx + 2 :].strip()
            return len(rem) == 0, False
        return True, True

    if trimmed.startswith("//") or trimmed.startswith("#"):
        return True, False

    if trimmed.startswith("/*"):
        end_idx = trimmed.find("*/", 2)
        if end_idx < 0:
            return True, True
        rem = trimmed[end_idx + 2 :].strip()
        return len(rem) == 0, False

    return False, False


def scan_files(
    target_path: str,
    ignore_dirs: Optional[Set[str]] = None,
    max_file_bytes: int = DEFAULT_MAX_FILE_BYTES,
) -> Tuple[List[CryptoFinding], int, int]:
    root = Path(target_path).resolve()
    ignores = DEFAULT_IGNORE_DIRS | (ignore_dirs or set())
    findings: List[CryptoFinding] = []
    scanned_files = 0
    skipped_files = 0
    counter = 1

    for current_root, dirs, files in os.walk(root):
        dirs[:] = [d for d in dirs if d not in ignores]
        for filename in files:
            file_path = Path(current_root) / filename
            try:
                if file_path.stat().st_size > max_file_bytes:
                    skipped_files += 1
                    continue
            except OSError:
                skipped_files += 1
                continue

            ext = file_path.suffix.lower()
            matching_rules = [
                r for r in ALL_RULES
                if (filename in r.file_names if r.file_names else ext in r.extensions)
            ]
            if not matching_rules:
                skipped_files += 1
                continue

            try:
                content = file_path.read_text(encoding="utf-8", errors="ignore")
            except OSError:
                skipped_files += 1
                continue

            scanned_files += 1
            rel_path = file_path.relative_to(root).as_posix()

            in_block = False
            for line_idx, line_text in enumerate(content.splitlines(), start=1):
                skip_line, in_block = _is_comment_only_line(line_text, in_block)
                if skip_line:
                    continue
                for rule in matching_rules:
                    for match in rule.pattern.finditer(line_text):
                        algo_name = (
                            rule.algorithm_name(match)
                            if callable(rule.algorithm_name)
                            else rule.algorithm_name
                        )
                        key_size = rule.key_size(match) if rule.key_size else None
                        findings.append(
                            CryptoFinding(
                                id=f"finding-{counter}",
                                rule_id=rule.id,
                                file_path=str(file_path),
                                relative_path=rel_path,
                                line=line_idx,
                                column=match.start() + 1,
                                snippet=line_text.strip()[:180],
                                ecosystem=rule.ecosystem,
                                asset_type=rule.asset_type,
                                primitive=rule.primitive,
                                name=algo_name,
                                key_size=key_size,
                                quantum_safety=_infer_quantum_safety(algo_name, rule.quantum_safety),
                                agility=rule.agility,
                                severity=rule.severity,
                                pqc_replacement=rule.pqc_replacement,
                                recommendation=rule.recommendation,
                            )
                        )
                        counter += 1

    return findings, scanned_files, skipped_files
