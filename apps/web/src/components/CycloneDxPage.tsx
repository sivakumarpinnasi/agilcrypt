import React from 'react';
import { ArrowRight } from 'lucide-react';

interface CycloneDxPageProps {
  onOpenScanner: () => void;
  onOpenSdk: () => void;
}

export const CycloneDxPage: React.FC<CycloneDxPageProps> = ({
  onOpenScanner,
  onOpenSdk
}) => {
  const sampleCbom = `{
  "bomFormat": "CycloneDX",
  "specVersion": "1.6",
  "serialNumber": "urn:uuid:3e671687-395b-41f5-a30f-a58921a69b79",
  "version": 1,
  "metadata": {
    "timestamp": "2026-12-11T12:00:00.000Z",
    "tools": {
      "components": [{ "type": "application", "name": "@quantumizers/agilcrypt", "version": "0.2.0" }]
    },
    "component": { "type": "application", "name": "payments-api" }
  },
  "components": [
    {
      "type": "cryptographic-asset",
      "bom-ref": "crypto-1-rsa",
      "name": "RSA",
      "evidence": {
        "occurrences": [{ "location": "src/auth.ts", "line": 12, "additionalContext": "crypto.generateKeyPairSync('rsa', { modulusLength: 2048 })" }]
      },
      "cryptoProperties": {
        "assetType": "algorithm",
        "algorithmProperties": {
          "primitive": "pke",
          "nistQuantumSecurityLevel": 0
        }
      },
      "properties": [
        { "name": "cbom:quantumSafety", "value": "quantum-vulnerable" },
        { "name": "cbom:agility", "value": "hardcoded" },
        { "name": "cbom:pqcReplacement", "value": "ML-KEM (Kyber) / ML-DSA (Dilithium)" }
      ]
    }
  ]
}`;

  return (
    <div className="page-stack">
      {/* Header */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
          <span className="badge badge-info">OWASP Standard</span>
          <span className="badge badge-quantum-safe">CycloneDX 1.6 CBOM</span>
        </div>
        <h1 style={{ margin: '0 0 8px', fontSize: '1.6rem', fontFamily: 'var(--font-display)' }}>
          CycloneDX 1.6 &amp; Cryptography Bill of Materials (CBOM)
        </h1>
        <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.92rem', maxWidth: 820 }}>
          Everything you need to know about CycloneDX 1.6: what it is, why it matters for PQC
          readiness, what every JSON field means, and how to generate and use CBOMs in AGILCRYPT.
        </p>
      </div>

      {/* What & Why */}
      <div className="why-grid">
        <div className="card">
          <div className="metric-label" style={{ marginBottom: 8 }}>What Is CycloneDX?</div>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text)', lineHeight: 1.7 }}>
            <strong>CycloneDX</strong> is an OWASP flagship Bill of Materials (BOM) standard.
            Originally built for Software Bills of Materials (SBOMs), <strong>CycloneDX v1.6</strong>{' '}
            introduced native support for <strong>CBOMs (Cryptography Bills of Materials)</strong>{' '}
            via <code>cryptographic-asset</code> components and <code>cryptoProperties</code>.
          </p>
        </div>

        <div className="card">
          <div className="metric-label" style={{ marginBottom: 8 }}>Why Use CycloneDX 1.6 for CBOM?</div>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text)', lineHeight: 1.7 }}>
            You cannot migrate to Post-Quantum Cryptography if you don&apos;t know where
            cryptography lives in your apps. CycloneDX 1.6 unifies <strong>SBOM + CBOM</strong> in
            one machine-readable JSON schema so security tools, compliance audits, and CI/CD
            pipelines can track vulnerable libraries and quantum-vulnerable algorithms together.
          </p>
        </div>
      </div>

      {/* Field-by-Field Breakdown */}
      <div className="card">
        <h2 style={{ margin: '0 0 12px', fontSize: '1.25rem', fontFamily: 'var(--font-display)' }}>
          What Is What Inside a CycloneDX 1.6 CBOM
        </h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>JSON Field</th>
                <th>Purpose</th>
                <th>Example / Values</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>bomFormat</code> &amp; <code>specVersion</code></td>
                <td>Identifies the OWASP CycloneDX format and schema version.</td>
                <td><code>&quot;CycloneDX&quot;</code>, <code>&quot;1.6&quot;</code></td>
              </tr>
              <tr>
                <td><code>serialNumber</code></td>
                <td>Unique URN UUID identifying this specific CBOM document.</td>
                <td><code>&quot;urn:uuid:...&quot;</code></td>
              </tr>
              <tr>
                <td><code>metadata</code></td>
                <td>Timestamp, scanner tool info (<code>@quantumizers/agilcrypt</code>), and scanned app name.</td>
                <td><code>metadata.tools</code>, <code>metadata.component</code></td>
              </tr>
              <tr>
                <td><code>components[].type</code></td>
                <td>Distinguishes cryptographic primitives from software dependencies.</td>
                <td><code>&quot;cryptographic-asset&quot;</code> or <code>&quot;library&quot;</code></td>
              </tr>
              <tr>
                <td><code>cryptoProperties.assetType</code></td>
                <td>Classifies the cryptographic asset category.</td>
                <td><code>algorithm</code>, <code>certificate</code>, <code>protocol</code></td>
              </tr>
              <tr>
                <td><code>algorithmProperties</code></td>
                <td>Primitive type (<code>pke</code>, <code>hash</code>, <code>ae</code>), key size, mode, and NIST quantum level.</td>
                <td><code>nistQuantumSecurityLevel: 0</code> (vulnerable) or <code>1+</code></td>
              </tr>
              <tr>
                <td><code>evidence.occurrences</code></td>
                <td>Exact source file paths, line numbers, and code snippets where the asset appears.</td>
                <td><code>location: &quot;src/auth.ts&quot;</code>, <code>line: 12</code></td>
              </tr>
              <tr>
                <td><code>properties[]</code></td>
                <td>AGILCRYPT enrichment tags for quantum safety, agility, severity, and PQC target.</td>
                <td><code>cbom:quantumSafety</code>, <code>cbom:agility</code></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Annotated JSON Example */}
      <div className="card">
        <h2 style={{ margin: '0 0 8px', fontSize: '1.2rem', fontFamily: 'var(--font-display)' }}>
          Example CycloneDX 1.6 CBOM Output
        </h2>
        <p style={{ margin: '0 0 12px', fontSize: '0.86rem', color: 'var(--muted)' }}>
          Generated automatically by the Browser Scanner, Node.js CLI, and Python SDK.
        </p>
        <pre className="code-block" style={{ marginBottom: 16 }}>
          {sampleCbom}
        </pre>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={onOpenScanner}>
            Generate CBOM in Browser Scanner
            <ArrowRight size={14} />
          </button>
          <button type="button" className="btn" onClick={onOpenSdk}>
            Generate via Node.js / Python CLI
          </button>
        </div>
      </div>
    </div>
  );
};
