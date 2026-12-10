# @quantumizers/agilcrypt

**Know Your Cryptography. Prepare for Quantum.**  
*Cryptographic discovery. Crypto-agility intelligence. Post-quantum readiness.*

Open-source (MIT) CycloneDX 1.6 CBOM generator, Crypto-Agility scorer, and Post-Quantum Cryptography (PQC) readiness library for **Node.js**, **Browsers** (`@quantumizers/agilcrypt/browser`), and **CLI** (`agilcrypt-cli`).

## Installation

```bash
npm install @quantumizers/agilcrypt
```

## Node.js Usage

```ts
import { scanProject } from '@quantumizers/agilcrypt';
import fs from 'node:fs/promises';

const result = await scanProject({
  targetPath: './my-project',
  projectName: 'payments-api'
});

console.log('Score:', result.agilityReport.score, result.agilityReport.grade);
console.log('PQC Readiness:', result.agilityReport.pqcReadinessPercent + '%');

await fs.writeFile('cbom.cdx.json', JSON.stringify(result.cbom, null, 2));
```

## Browser Usage (`@quantumizers/agilcrypt/browser`)

```ts
import { scanVirtualFiles } from '@quantumizers/agilcrypt/browser';

const result = scanVirtualFiles(
  [{ relativePath: 'auth.ts', content: 'crypto.createHash("md5")' }],
  { projectName: 'browser-audit' }
);
```

## CLI (`agilcrypt-cli`)

```bash
npx agilcrypt-cli ./my-project --out cbom.cdx.json
```

## Repository

https://github.com/sivakumarpinnasi/agilcrypt
