import React from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';

interface AboutPqcPageProps {
  onOpenScanner: () => void;
  onOpenCycloneDx: () => void;
}

export const AboutPqcPage: React.FC<AboutPqcPageProps> = ({
  onOpenScanner,
  onOpenCycloneDx
}) => {
  return (
    <div className="page-stack">
      {/* Header */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
          <span className="badge badge-info">Basic → Advanced Guide</span>
          <span className="badge badge-online">NIST FIPS 203 / 204 / 205</span>
        </div>
        <h1 style={{ margin: '0 0 8px', fontSize: '1.6rem', fontFamily: 'var(--font-display)' }}>
          Classical Cryptography vs. Post-Quantum Cryptography (PQC)
        </h1>
        <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.92rem', maxWidth: 820 }}>
          A complete guide from fundamentals to production migration: how classical algorithms work,
          why quantum computers break them, what changes with NIST PQC standards, and how to build
          Crypto-Agility.
        </p>
      </div>

      {/* Level 1: Basics */}
      <div className="card">
        <div className="metric-label" style={{ marginBottom: 6 }}>Level 1 · Basics</div>
        <h2 style={{ margin: '0 0 12px', fontSize: '1.25rem', fontFamily: 'var(--font-display)' }}>
          How Classical Cryptography Works Today
        </h2>
        <div className="dev-grid">
          <div className="step-card">
            <h3 style={{ margin: '0 0 6px', fontSize: '0.96rem' }}>Symmetric Encryption</h3>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--muted)' }}>
              Uses the <strong>same secret key</strong> to encrypt and decrypt data fast (e.g.,{' '}
              <code>AES-256-GCM</code>, <code>ChaCha20-Poly1305</code>). Protects bulk data at rest
              and in transit.
            </p>
          </div>
          <div className="step-card">
            <h3 style={{ margin: '0 0 6px', fontSize: '0.96rem' }}>Asymmetric (Public-Key)</h3>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--muted)' }}>
              Uses a <strong>public/private key pair</strong> (<code>RSA</code>, <code>ECDSA</code>,{' '}
              <code>ECDH</code>, <code>Ed25519</code>) for key exchange, TLS handshakes, JWTs, and
              digital signatures.
            </p>
          </div>
          <div className="step-card">
            <h3 style={{ margin: '0 0 6px', fontSize: '0.96rem' }}>Cryptographic Hashing</h3>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--muted)' }}>
              Produces a fixed-length digest (<code>SHA-256</code>, <code>SHA-384</code>,{' '}
              <code>SHA-3</code>) to verify data integrity. Legacy <code>MD5</code> and{' '}
              <code>SHA-1</code> are already broken classically.
            </p>
          </div>
        </div>
      </div>

      {/* Level 2: Why Quantum Breaks Classical */}
      <div className="card">
        <div className="metric-label" style={{ marginBottom: 6 }}>Level 2 · The Quantum Threat</div>
        <h2 style={{ margin: '0 0 12px', fontSize: '1.25rem', fontFamily: 'var(--font-display)' }}>
          Why Classical Algorithms Break &amp; Why Migrate Early
        </h2>
        <div className="why-grid">
          <div className="step-card">
            <span className="badge badge-quantum-vulnerable" style={{ marginBottom: 8 }}>
              Shor&apos;s Algorithm
            </span>
            <h3 style={{ margin: '0 0 6px', fontSize: '0.98rem' }}>
              Breaks RSA, ECC &amp; Diffie-Hellman Completely
            </h3>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--muted)' }}>
              Shor&apos;s algorithm solves integer factorization and discrete logarithms in polynomial
              time—rendering RSA-2048/4096, ECDSA, ECDH, and Ed25519 completely insecure once a
              Cryptographically Relevant Quantum Computer (CRQC) exists.
            </p>
          </div>

          <div className="step-card">
            <span className="badge badge-quantum-weak" style={{ marginBottom: 8 }}>
              Grover&apos;s Algorithm
            </span>
            <h3 style={{ margin: '0 0 6px', fontSize: '0.98rem' }}>
              Halves Symmetric Key Security
            </h3>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--muted)' }}>
              Grover&apos;s algorithm provides a quadratic speedup for brute-force search:
              <code>AES-128</code> drops to ~64-bit effective security. Upgrading to{' '}
              <code>AES-256</code> and <code>SHA-256/384+</code> restores 128-bit+ quantum
              security.
            </p>
          </div>
        </div>
      </div>

      {/* Level 3: Classical vs PQC Comparison Table */}
      <div className="card">
        <div className="metric-label" style={{ marginBottom: 6 }}>Level 3 · NIST PQC Standards</div>
        <h2 style={{ margin: '0 0 12px', fontSize: '1.25rem', fontFamily: 'var(--font-display)' }}>
          What Changes: Classical vs. Post-Quantum Algorithms
        </h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Use Case</th>
                <th>Classical Algorithm</th>
                <th>NIST PQC Replacement</th>
                <th>Key / Signature Size Change</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Key Exchange / KEM</strong></td>
                <td><code>RSA-2048</code> / <code>ECDH P-256</code></td>
                <td><span className="badge badge-quantum-safe">ML-KEM-768 (FIPS 203)</span></td>
                <td>32–256 B → 1,184 B pub / 1,088 B ct</td>
              </tr>
              <tr>
                <td><strong>Digital Signatures</strong></td>
                <td><code>ECDSA P-256</code> / <code>RSA-PSS</code></td>
                <td><span className="badge badge-quantum-safe">ML-DSA-65 (FIPS 204)</span></td>
                <td>64 B sig → 3,309 B sig (~51× larger)</td>
              </tr>
              <tr>
                <td><strong>Stateless Hash Signatures</strong></td>
                <td><code>RSA</code> / <code>ECDSA</code> (Root CAs)</td>
                <td><span className="badge badge-quantum-safe">SLH-DSA (FIPS 205)</span></td>
                <td>64 B sig → 7,856 B+ sig (conservative fallback)</td>
              </tr>
              <tr>
                <td><strong>Symmetric Encryption</strong></td>
                <td><code>AES-128-GCM</code> / <code>3DES</code></td>
                <td><span className="badge badge-quantum-safe">AES-256-GCM</span></td>
                <td>16 B key → 32 B key (minimal overhead)</td>
              </tr>
              <tr>
                <td><strong>Hashing</strong></td>
                <td><code>MD5</code> / <code>SHA-1</code></td>
                <td><span className="badge badge-quantum-safe">SHA-256 / SHA-384 / SHA-3</span></td>
                <td>16–20 B → 32–48 B digest</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Level 4: Advanced Strategy */}
      <div className="card">
        <div className="metric-label" style={{ marginBottom: 6 }}>Level 4 · Advanced Architecture</div>
        <h2 style={{ margin: '0 0 10px', fontSize: '1.25rem', fontFamily: 'var(--font-display)' }}>
          Hybrid Cryptography &amp; Crypto-Agility in Production
        </h2>
        <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: 'var(--muted)' }}>
          Real-world migrations use <strong>Hybrid Schemes</strong> (e.g.,{' '}
          <code>X25519 + ML-KEM-768</code> in TLS 1.3) so security holds even if either the
          classical or PQC algorithm has a flaw—paired with <strong>Crypto-Agility</strong>{' '}
          (externalizing algorithms into config/KMS) and continuous{' '}
          <strong>CycloneDX 1.6 CBOM</strong> + <strong>SARIF 2.1.0</strong> checks in CI/CD.
        </p>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 14,
            paddingTop: 14,
            borderTop: '1px solid var(--border)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldCheck size={20} />
            <strong>Built by Quantumizers · Open Source (MIT)</strong>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn" onClick={onOpenCycloneDx}>
              Learn CycloneDX 1.6 CBOM
            </button>
            <button type="button" className="btn btn-primary" onClick={onOpenScanner}>
              Open Browser Scanner
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
