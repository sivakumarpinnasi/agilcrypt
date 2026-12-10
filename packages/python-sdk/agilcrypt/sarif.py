from typing import Any, Dict, List
from .models import CryptoFinding


def _sarif_level(severity: str) -> str:
    if severity in ("critical", "high"):
        return "error"
    if severity == "medium":
        return "warning"
    return "note"


def generate_sarif_report(
    findings: List[CryptoFinding],
    tool_version: str = "0.2.0",
) -> Dict[str, Any]:
    rules_map: Dict[str, Dict[str, Any]] = {}
    for f in findings:
        if f.rule_id not in rules_map:
            help_text = (
                f"{f.recommendation} Recommended target: {f.pqc_replacement}."
                if f.pqc_replacement
                else f.recommendation
            )
            rules_map[f.rule_id] = {
                "id": f.rule_id,
                "name": f.name,
                "shortDescription": {"text": f"{f.name} ({f.quantum_safety}, {f.agility})"},
                "help": {"text": help_text},
            }

    results = []
    for f in findings:
        props: Dict[str, Any] = {
            "quantumSafety": f.quantum_safety,
            "agility": f.agility,
        }
        if f.pqc_replacement:
            props["pqcReplacement"] = f.pqc_replacement

        results.append(
            {
                "ruleId": f.rule_id,
                "level": _sarif_level(f.severity),
                "message": {
                    "text": f"{f.name} [{f.quantum_safety} / {f.agility}]: {f.recommendation}"
                },
                "locations": [
                    {
                        "physicalLocation": {
                            "artifactLocation": {"uri": f.relative_path},
                            "region": {"startLine": f.line, "startColumn": f.column},
                        }
                    }
                ],
                "properties": props,
            }
        )

    return {
        "$schema": "https://raw.githubusercontent.com/oasis-tcs/sarif-spec/master/Schemata/sarif-schema-2.1.0.json",
        "version": "2.1.0",
        "runs": [
            {
                "tool": {
                    "driver": {
                        "name": "AGILCRYPT",
                        "version": tool_version,
                        "informationUri": "https://github.com/sivakumarpinnasi/agilcrypt",
                        "rules": list(rules_map.values()),
                    }
                },
                "results": results,
            }
        ],
    }
