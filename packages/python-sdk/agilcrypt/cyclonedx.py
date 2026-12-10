import re
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List
from .models import CryptoFinding


def generate_cyclonedx_cbom(
    findings: List[CryptoFinding],
    project_name: str,
    tool_version: str = "0.2.0",
) -> Dict[str, Any]:
    grouped: Dict[str, List[CryptoFinding]] = {}
    for f in findings:
        key = f"{f.asset_type}:{f.name}:{f.primitive}"
        grouped.setdefault(key, []).append(f)

    components: List[Dict[str, Any]] = []
    for idx, group in enumerate(grouped.values(), start=1):
        first = group[0]
        slug = re.sub(r"[^a-z0-9]+", "-", first.name.lower()).strip("-")
        bom_ref = f"crypto-{idx}-{slug}"

        occurrences = [
            {
                "location": item.relative_path,
                "line": item.line,
                "additionalContext": item.snippet,
            }
            for item in group
        ]

        if first.asset_type == "library":
            components.append(
                {
                    "type": "library",
                    "bom-ref": bom_ref,
                    "name": first.name,
                    "evidence": {"occurrences": occurrences},
                    "properties": [
                        {"name": "cbom:ecosystem", "value": first.ecosystem},
                        {"name": "cbom:agility", "value": first.agility},
                    ],
                }
            )
            continue

        props = [
            {"name": "cbom:quantumSafety", "value": first.quantum_safety},
            {"name": "cbom:agility", "value": first.agility},
            {"name": "cbom:severity", "value": first.severity},
        ]
        if first.pqc_replacement:
            props.append({"name": "cbom:pqcReplacement", "value": first.pqc_replacement})

        crypto_props: Dict[str, Any] = {"assetType": first.asset_type}
        if first.asset_type == "algorithm":
            algo_props: Dict[str, Any] = {
                "primitive": first.primitive,
                "nistQuantumSecurityLevel": 1 if first.quantum_safety == "quantum-safe" else 0,
            }
            if first.key_size:
                algo_props["parameterSetIdentifier"] = str(first.key_size)
            crypto_props["algorithmProperties"] = algo_props
        elif first.asset_type == "protocol":
            crypto_props["protocolProperties"] = {"type": "tls", "version": first.name}
        elif first.asset_type == "certificate":
            crypto_props["certificateProperties"] = {"subjectName": first.name}

        components.append(
            {
                "type": "cryptographic-asset",
                "bom-ref": bom_ref,
                "name": first.name,
                "evidence": {"occurrences": occurrences},
                "cryptoProperties": crypto_props,
                "properties": props,
            }
        )

    return {
        "bomFormat": "CycloneDX",
        "specVersion": "1.6",
        "serialNumber": f"urn:uuid:{uuid.uuid4()}",
        "version": 1,
        "metadata": {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "tools": {
                "components": [
                    {
                        "type": "application",
                        "name": "agilcrypt",
                        "version": tool_version,
                    }
                ]
            },
            "component": {
                "type": "application",
                "name": project_name,
            },
        },
        "components": components,
    }
