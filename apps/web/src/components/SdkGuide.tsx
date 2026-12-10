import React, { useState } from 'react';
import { Check, Copy, Play } from 'lucide-react';

interface SdkGuideProps {
  onRunSampleScan?: () => void;
}

type SdkMode = 'node' | 'browser' | 'python';

interface WalkthroughStep {
  step: number;
  title: string;
  whatHappens: string;
  code: Record<SdkMode, string>;
}

const WALKTHROUGH_STEPS: WalkthroughStep[] = [
  {
    step: 1,
    title: 'Install & Import the Library / SDK',
    whatHappens:
      'Load the open-source AGILCRYPT scanner in your Node.js service, browser app, or Python environment. Zero external runtime dependencies are required.',
    code: {
      node: `npm install @quantumizers/agilcrypt

import { scanProject } from '@quantumizers/agilcrypt';`,
      browser: `npm install @quantumizers/agilcrypt

import { scanVirtualFiles } from '@quantumizers/agilcrypt/browser';`,
      python: `pip install -e ./packages/python-sdk

from agilcrypt import scan_project`
    }
  },
  {
    step: 2,
    title: 'Scan Your Project Source Code',
    whatHappens:
      'The scanner walks your files (skipping node_modules, .git, dist, venv, and binaries >1MB) and runs multi-language rules to detect algorithms, key sizes, TLS configs, certificates, and crypto dependencies.',
    code: {
      node: `const result = await scanProject({
  targetPath: './my-project',
  projectName: 'payments-api'
});
console.log('Scanned files:', result.scannedFiles);`,
      browser: `const result = scanVirtualFiles(
  [{ relativePath: 'auth.ts', content: sourceText }],
  { projectName: 'payments-api' }
);
console.log('Scanned files:', result.scannedFiles);`,
      python: `result = scan_project("./my-project", project_name="payments-api")
print("Scanned files:", result.scanned_files)`
    }
  },
  {
    step: 3,
    title: 'Inspect Crypto-Agility Score & PQC Readiness',
    whatHappens:
      'Each finding is classified by Quantum Safety (quantum-safe, quantum-weak, quantum-vulnerable) and Agility (hardcoded, configurable, abstracted) to compute a 0–100 score, grade (A–F), and NIST PQC migration plan.',
    code: {
      node: `const { score, grade, pqcReadinessPercent, recommendations } = result.agilityReport;
console.log(\`Score: \${score}/100 (Grade \${grade}) | PQC: \${pqcReadinessPercent}%\`);
console.log(recommendations);`,
      browser: `const { score, grade, pqcReadinessPercent, recommendations } = result.agilityReport;
console.log(\`Score: \${score}/100 (Grade \${grade}) | PQC: \${pqcReadinessPercent}%\`);
console.log(recommendations);`,
      python: `report = result.agility_report
print(f"Score: {report.score}/100 (Grade {report.grade}) | PQC: {report.pqc_readiness_percent}%")
for rec in report.recommendations:
    print(rec.priority, rec.title)`
    }
  },
  {
    step: 4,
    title: 'Export CycloneDX 1.6 CBOM JSON',
    whatHappens:
      'Findings are deduplicated into CycloneDX 1.6 cryptographic-asset and library components with cryptoProperties and file:line evidence, ready for compliance tools or CI artifacts.',
    code: {
      node: `import fs from 'node:fs/promises';

await fs.writeFile('cbom.cdx.json', JSON.stringify(result.cbom, null, 2));`,
      browser: `const blob = new Blob([JSON.stringify(result.cbom, null, 2)], {
  type: 'application/json'
});
// Download or inspect result.cbom directly in browser`,
      python: `import json

with open("cbom.cdx.json", "w", encoding="utf-8") as f:
    json.dump(result.cbom, f, indent=2)`
    }
  }
];

interface CodeCardProps {
  title: string;
  subtitle: string;
  badge?: string;
  code: string;
}

const CodeCard: React.FC<CodeCardProps> = ({ title, subtitle, badge, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 12,
          marginBottom: 12
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h3 style={{ margin: 0 }}>{title}</h3>
            {badge && <span className="badge badge-info">{badge}</span>}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--muted)', marginTop: 3 }}>{subtitle}</div>
        </div>
        <button type="button" className="btn" onClick={handleCopy}>
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="code-block">{code}</pre>
    </div>
  );
};

export const SdkGuide: React.FC<SdkGuideProps> = ({ onRunSampleScan }) => {
  const [sdkMode, setSdkMode] = useState<SdkMode>('node');
  const [copiedStep, setCopiedStep] = useState<number | null>(null);

  const handleCopyStep = async (stepNum: number, code: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedStep(stepNum);
    setTimeout(() => setCopiedStep(null), 1600);
  };

  const nodeCliCode = `# Run CLI directly via npx (no global install needed)
npx -p @quantumizers/agilcrypt agilcrypt-cli ./path/to/project

# Export CycloneDX 1.6 CBOM to file
npx -p @quantumizers/agilcrypt agilcrypt-cli ./path/to/project --out project.cbom.cdx.json

# Export SARIF 2.1.0 & enforce CI/CD policy gates
npx -p @quantumizers/agilcrypt agilcrypt-cli ./path/to/project --format sarif --out results.sarif.json --min-score 70 --fail-on critical`;

  const pythonCliCode = `# Install from PyPI: pip install agilcrypt
python -m agilcrypt ./my-project --out cbom.cdx.json

# Export SARIF 2.1.0 & enforce CI/CD policy gates
python -m agilcrypt ./my-project --format sarif --out results.sarif.json --min-score 70 --fail-on critical`;

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      {/* Step-by-Step SDK Walkthrough in Vertical List View */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12
          }}
        >
          <div>
            <h2 style={{ margin: '0 0 4px', fontSize: '1.25rem' }}>
              How to Use the Library &amp; SDKs (Step-by-Step)
            </h2>
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.88rem' }}>
              Switch between Node.js, Browser, and Python to see how to run each step and what
              happens internally.
            </p>
          </div>
          {onRunSampleScan && (
            <button type="button" className="btn btn-primary" onClick={onRunSampleScan}>
              <Play size={14} />
              Run Live Sample Scan
            </button>
          )}
        </div>

        <div className="tabs" style={{ marginBottom: 18 }}>
          <button
            type="button"
            className={`tab ${sdkMode === 'node' ? 'active' : ''}`}
            onClick={() => setSdkMode('node')}
          >
            Node.js Library (@quantumizers/agilcrypt)
          </button>
          <button
            type="button"
            className={`tab ${sdkMode === 'browser' ? 'active' : ''}`}
            onClick={() => setSdkMode('browser')}
          >
            Browser SDK (@quantumizers/agilcrypt/browser)
          </button>
          <button
            type="button"
            className={`tab ${sdkMode === 'python' ? 'active' : ''}`}
            onClick={() => setSdkMode('python')}
          >
            Python SDK (agilcrypt)
          </button>
        </div>

        <div className="step-list">
          {WALKTHROUGH_STEPS.map((s) => (
            <div key={s.step} className="step-list-item">
              <span className="step-num" style={{ marginRight: 0, marginTop: 2 }}>
                {s.step}
              </span>
              <div className="step-list-content">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    flexWrap: 'wrap'
                  }}
                >
                  <strong style={{ fontSize: '0.98rem' }}>{s.title}</strong>
                  <button
                    type="button"
                    className="btn"
                    style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                    onClick={() => handleCopyStep(s.step, s.code[sdkMode])}
                  >
                    {copiedStep === s.step ? <Check size={13} /> : <Copy size={13} />}
                    {copiedStep === s.step ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--muted)' }}>
                  {s.whatHappens}
                </p>
                <pre className="code-block">{s.code[sdkMode]}</pre>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CLI Reference */}
      <CodeCard
        title="Node.js CLI"
        badge="agilcrypt-cli"
        subtitle="Run zero-config scans from your terminal or CI/CD workflows."
        code={nodeCliCode}
      />

      <CodeCard
        title="Python CLI"
        badge="python -m agilcrypt"
        subtitle="Pure-Python stdlib CLI located in packages/python-sdk."
        code={pythonCliCode}
      />
    </div>
  );
};
