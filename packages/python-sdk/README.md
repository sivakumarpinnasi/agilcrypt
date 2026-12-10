# agilcrypt (Python SDK)

**Know Your Cryptography. Prepare for Quantum.**
Cryptographic discovery. Crypto-agility intelligence. Post-quantum readiness.

Pure-Python (zero external dependencies) SDK and CLI for generating **CycloneDX 1.6 CBOMs** and assessing **Crypto-Agility** and **PQC readiness** on local source code.

## Installation

```bash
pip install -e ./packages/python-sdk
```

## Usage

```python
from agilcrypt import scan_project
import json

result = scan_project("./examples/sample-app", project_name="my-app")
print(result.agility_report.score, result.agility_report.grade)

with open("cbom.cdx.json", "w", encoding="utf-8") as f:
    json.dump(result.cbom, f, indent=2)
```

## CLI

```bash
python -m agilcrypt ./examples/sample-app --out sample.cbom.cdx.json
```
