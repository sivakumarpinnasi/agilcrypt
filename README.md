# AGILCRYPT

**Know Your Cryptography. Prepare for Quantum.**  
*Cryptographic discovery. Crypto-agility intelligence. Post-quantum readiness.*

`Open Source` · `MIT License` · `Client-Side`

AGILCRYPT is an open-source, **100% client-side** **Cryptography Bill of Materials (CycloneDX 1.6)** generator, **Crypto-Agility** scorer, and **Post-Quantum Cryptography (PQC)** readiness analyzer—available as a browser-native Web App, a Node.js/Browser library + CLI, and a zero-dependency Python SDK.

---

## Packages & Tools

| Package / App | Name | Purpose |
| :--- | :--- | :--- |
| **Node.js & Browser Core** | `@quantumizers/agilcrypt` | Core scanner, CycloneDX 1.6 CBOM generator, and Crypto-Agility scorer (`./browser` export for zero-Node environments) |
| **Node.js CLI** | `agilcrypt-cli` | Terminal & CI/CD scanner (`npx agilcrypt-cli <path>`) |
| **Python SDK & CLI** | `agilcrypt` | Zero-dependency Python 3.9+ SDK and `agilcrypt-cli` (`python -m agilcrypt`) |
| **Web App** | `@agilcrypt/web` | 100% browser-native UI (`apps/web`) with zero server or code uploads |

---

## What Is What? (Repository Structure)

```text
agilcrypt/
├── apps/
│   └── web/                      # React + TypeScript + Vite Web Application (100% browser-native)
│       ├── public/hero.png       # Hero section background artwork
│       ├── index.html            # Entry HTML loading Newsreader, Inter & Roboto Mono
│       └── src/
│           ├── App.tsx           # Sticky navigation & routing (Home, Examples, Scanner, SDK & Steps)
│           ├── index.css         # Design system CSS variables, responsive layouts & badge styles
│           ├── browserScanner.ts # In-browser File System Access API & webkitdirectory scanner
│           └── components/
│               ├── LandingPage.tsx   # Main page: Hero, Why PQC Early, 4-Step Roadmap, Dev Features, CTA
│               ├── ExamplesPage.tsx  # Multi-language detection examples & expected output tables
│               ├── ScanInput.tsx     # Local folder/file picker & built-in sample app trigger
│               ├── SummaryCards.tsx  # Crypto-Agility score, grade, PQC readiness % & asset counts
│               ├── FindingsTable.tsx # Filterable table of detected crypto assets & PQC targets
│               ├── AgilityPanel.tsx  # Quantum safety breakdown & prioritized PQC migration plan
│               ├── CbomViewer.tsx    # CycloneDX 1.6 JSON viewer with Copy & .cdx.json download
│               └── SdkGuide.tsx      # Step-by-step Node.js, Browser & Python SDK walkthrough + CLI docs
│
├── packages/
│   ├── core/                     # @agilcrypt/core (Node.js library, Browser SDK & agilcrypt-cli)
│   │   ├── package.json
│   │   ├── LICENSE               # MIT License
│   │   └── src/
│   │       ├── engine.ts         # Pure scanner engine (scanVirtualFiles) usable in Node & Browsers
│   │       ├── browser.ts        # Browser-safe entrypoint (@agilcrypt/core/browser)
│   │       ├── index.ts          # Node.js entrypoint (scanProject using node:fs)
│   │       ├── scanner.ts        # Recursive directory walker for Node.js
│   │       ├── agility.ts        # Crypto-Agility & PQC readiness scorer (0–100, Grade A–F)
│   │       ├── cyclonedx.ts      # OWASP CycloneDX 1.6 CBOM JSON generator
│   │       ├── cli.ts            # CLI binary (agilcrypt-cli)
│   │       ├── types.ts          # Shared TypeScript interfaces
│   │       ├── scanner.test.ts   # Node.js unit tests (node --test)
│   │       └── rules/            # Language & artifact detection rules
│   │           ├── jsTsRules.ts          # Node crypto, WebCrypto, JWT, env-driven crypto
│   │           ├── pythonRules.ts        # hashlib, cryptography, PyCryptodome, ssl/TLS
│   │           ├── javaGoCsharpRules.ts  # Java JCA, Go crypto/*, C# System.Security.Cryptography
│   │           └── configCertRules.ts    # PEM certs/keys, TLS configs, package manifests
│   │
│   └── python-sdk/               # agilcrypt (Zero-dependency Python 3.9+ SDK & CLI)
│       ├── pyproject.toml        # PyPI packaging metadata (name = "agilcrypt")
│       ├── LICENSE               # MIT License
│       ├── agilcrypt/
│       │   ├── __init__.py       # Public API: scan_project, assess_crypto_agility, generate_cyclonedx_cbom
│       │   ├── __main__.py       # CLI entrypoint (python -m agilcrypt)
│       │   ├── scanner.py        # Directory walker & rule matcher
│       │   ├── rules.py          # Multi-language & config/cert detection rules
│       │   ├── agility.py        # Crypto-Agility & PQC readiness scorer
│       │   ├── cyclonedx.py      # CycloneDX 1.6 CBOM JSON generator
│       │   └── models.py         # Dataclasses (CryptoFinding, AgilityReport, ScanResult)
│       └── tests/
│           └── test_scanner.py   # Python unittest suite
│
├── examples/
│   └── sample-app/               # Sample multi-language project (TS, Python, nginx.conf, package.json)
│
├── hero.png                      # Source hero background artwork
├── package.json                  # npm workspaces root scripts (dev, build, preview, test)
├── tsconfig.base.json            # Shared TypeScript compiler settings
└── LICENSE                       # Root MIT License
```

---

## Quick Start

### 1. Run the Web App Locally

```bash
npm install
npm run build
npm run dev
```

Open `http://localhost:5173`. Everything runs in browser memory—no server or API required.

### 2. Run Tests

```bash
# Node.js core library tests
npm test

# Python SDK tests
python -m unittest discover -s packages/python-sdk/tests -t packages/python-sdk -v
```

---

## Using the Libraries & CLIs

### Node.js Library (`@quantumizers/agilcrypt`)

```ts
import { scanProject } from '@quantumizers/agilcrypt';
import fs from 'node:fs/promises';

const result = await scanProject({
  targetPath: './examples/sample-app',
  projectName: 'my-service'
});

console.log('Score:', result.agilityReport.score, result.agilityReport.grade);
console.log('PQC Readiness:', result.agilityReport.pqcReadinessPercent + '%');
await fs.writeFile('cbom.cdx.json', JSON.stringify(result.cbom, null, 2));
```

### Browser SDK (`@quantumizers/agilcrypt/browser`)

```ts
import { scanVirtualFiles } from '@quantumizers/agilcrypt/browser';

const result = scanVirtualFiles(
  [{ relativePath: 'auth.ts', content: 'crypto.createHash("md5")' }],
  { projectName: 'browser-scan' }
);
```

### Node.js CLI (`agilcrypt-cli`)

```bash
node packages/core/dist/cli.js ./examples/sample-app --out sample.cbom.cdx.json
```

### Python SDK (`agilcrypt`)

```bash
pip install -e ./packages/python-sdk
```

```python
from agilcrypt import scan_project
import json

result = scan_project("./examples/sample-app", project_name="my-service")
print("Score:", result.agility_report.score, result.agility_report.grade)

with open("cbom.cdx.json", "w", encoding="utf-8") as f:
    json.dump(result.cbom, f, indent=2)
```

### Python CLI

```bash
python -m agilcrypt ./examples/sample-app --out sample.cbom.cdx.json
```

---

## Publishing Open-Source Packages

```bash
# Publish Node.js & Browser library to npm
npm publish --workspace=@quantumizers/agilcrypt --access public

# Build & publish Python SDK to PyPI
cd packages/python-sdk
python -m build
twine upload dist/*
```

## License

[MIT](LICENSE)
