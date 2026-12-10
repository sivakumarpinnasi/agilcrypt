from typing import Dict, List
from .models import AgilityRecommendation, AgilityReport, CryptoFinding


def assess_crypto_agility(findings: List[CryptoFinding]) -> AgilityReport:
    quantum_breakdown: Dict[str, int] = {
        "quantum-safe": 0,
        "quantum-weak": 0,
        "quantum-vulnerable": 0,
        "unknown": 0,
    }
    agility_breakdown: Dict[str, int] = {
        "hardcoded": 0,
        "configurable": 0,
        "abstracted": 0,
        "unknown": 0,
    }
    severity_breakdown: Dict[str, int] = {
        "critical": 0,
        "high": 0,
        "medium": 0,
        "low": 0,
        "info": 0,
    }

    for f in findings:
        quantum_breakdown[f.quantum_safety] = quantum_breakdown.get(f.quantum_safety, 0) + 1
        agility_breakdown[f.agility] = agility_breakdown.get(f.agility, 0) + 1
        severity_breakdown[f.severity] = severity_breakdown.get(f.severity, 0) + 1

    total_assets = len(findings)
    if total_assets == 0:
        return AgilityReport(
            score=100,
            grade="A",
            total_assets=0,
            quantum_breakdown=quantum_breakdown,
            agility_breakdown=agility_breakdown,
            severity_breakdown=severity_breakdown,
            pqc_readiness_percent=100,
            hardcoded_percent=0,
            recommendations=[],
        )

    algo_findings = [f for f in findings if f.asset_type != "library"]
    algo_total = len(algo_findings) or 1

    safe_count = sum(1 for f in algo_findings if f.quantum_safety == "quantum-safe")
    hardcoded_count = sum(1 for f in algo_findings if f.agility == "hardcoded")

    pqc_readiness_percent = round((safe_count / algo_total) * 100)
    hardcoded_percent = round((hardcoded_count / algo_total) * 100)

    score = 100
    score -= min(45, round((quantum_breakdown["quantum-vulnerable"] / algo_total) * 45))
    score -= min(25, round((quantum_breakdown["quantum-weak"] / algo_total) * 35))
    score -= min(30, round((hardcoded_count / algo_total) * 30))
    score = max(0, min(100, score))

    grade = "F"
    if score >= 90:
        grade = "A"
    elif score >= 75:
        grade = "B"
    elif score >= 60:
        grade = "C"
    elif score >= 40:
        grade = "D"

    recommendations: List[AgilityRecommendation] = []
    q_vuln_files = {f.relative_path for f in findings if f.quantum_safety == "quantum-vulnerable"}
    if q_vuln_files:
        recommendations.append(
            AgilityRecommendation(
                priority="critical",
                title="Migrate Quantum-Vulnerable Asymmetric Cryptography (RSA / ECC)",
                description="Asymmetric primitives (RSA, ECDSA, ECDH, Ed25519) are vulnerable to Shor's algorithm. Abstract crypto providers for PQC migration.",
                affected_files=len(q_vuln_files),
                pqc_target="ML-KEM (FIPS 203) / ML-DSA (FIPS 204)",
            )
        )

    q_weak_files = {f.relative_path for f in findings if f.quantum_safety == "quantum-weak"}
    if q_weak_files:
        recommendations.append(
            AgilityRecommendation(
                priority="high",
                title="Eliminate Broken or Weak Primitives (MD5, SHA-1, DES, Legacy TLS)",
                description="Replace broken hashes and legacy TLS/ciphers with SHA-256/SHA-3, AES-256-GCM, and TLS 1.3.",
                affected_files=len(q_weak_files),
                pqc_target="SHA-256 / AES-256-GCM / TLS 1.3",
            )
        )

    hardcoded_files = {f.relative_path for f in findings if f.agility == "hardcoded"}
    if hardcoded_files:
        recommendations.append(
            AgilityRecommendation(
                priority="medium",
                title="Externalize Hardcoded Cryptographic Algorithms",
                description="Move hardcoded algorithm names and key sizes into configuration files or environment variables.",
                affected_files=len(hardcoded_files),
            )
        )

    return AgilityReport(
        score=score,
        grade=grade,
        total_assets=total_assets,
        quantum_breakdown=quantum_breakdown,
        agility_breakdown=agility_breakdown,
        severity_breakdown=severity_breakdown,
        pqc_readiness_percent=pqc_readiness_percent,
        hardcoded_percent=hardcoded_percent,
        recommendations=recommendations,
    )
