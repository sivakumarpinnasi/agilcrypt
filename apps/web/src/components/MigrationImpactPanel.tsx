import React, { useMemo } from 'react';
import { CryptoFinding } from '../types';

interface ImpactRow {
  asset: string;
  count: number;
  quantumSafety: string;
  target: string;
  sizeChange: string;
  dbAndPayloadImpact: string;
  appBehavior: string;
}

function buildImpactDetails(f: CryptoFinding): Omit<ImpactRow, 'asset' | 'count' | 'quantumSafety'> {
  const upper = f.name.toUpperCase();

  if (upper.includes('RSA')) {
    return {
      target: f.pqcReplacement || 'ML-KEM-768 (KEM) / ML-DSA-65 (Signatures)',
      sizeChange: '256 B (RSA-2048) → 1,184 B pub / 1,088 B ct (ML-KEM) or 3,309 B sig (ML-DSA)',
      dbAndPayloadImpact: 'Increase DB key/signature columns from VARCHAR(512) to TEXT/BLOB (4–8 KB).',
      appBehavior: 'Faster keygen & signing than RSA-2048; larger payloads in APIs & X.509 chains.'
    };
  }

  if (upper.includes('ECC') || upper.includes('ECDSA') || upper.includes('ECDH') || upper.includes('ED25519') || upper.includes('X25519')) {
    return {
      target: f.pqcReplacement || 'ML-KEM-768 / ML-DSA-65',
      sizeChange: '32–64 B (ECC) → 1,184 B pub (ML-KEM) / 3,309 B sig (ML-DSA-65)',
      dbAndPayloadImpact: 'Public keys ~37× larger, signatures ~51× larger; avoid storing in 4 KB cookies.',
      appBehavior: 'Use Authorization headers instead of cookies for PQC tokens; check MTU on middleboxes.'
    };
  }

  if (upper.includes('JWT')) {
    return {
      target: 'ML-DSA-44 / ML-DSA-65 (or opaque session tokens)',
      sizeChange: '~300 B JWT → ~3.5–5 KB JWT',
      dbAndPayloadImpact: 'May exceed browser 4 KB cookie limit; store session ID in cookie or use Bearer header.',
      appBehavior: 'Switch hardcoded algorithm to JWKS/config-driven rotation.'
    };
  }

  if (upper.includes('MD5') || upper.includes('SHA-1') || upper === 'SHA1') {
    return {
      target: 'SHA-256 / SHA-384 / SHA3-256',
      sizeChange: '16–20 B digest → 32–48 B digest (64–96 hex chars)',
      dbAndPayloadImpact: 'Widen fixed-length hash columns (e.g., CHAR(32)/CHAR(40) → CHAR(64)/CHAR(96)).',
      appBehavior: 'Existing stored hashes/checksums require dual-verify or re-hashing on next login.'
    };
  }

  if (upper.includes('TLS')) {
    return {
      target: 'TLSv1.3 with hybrid X25519MLKEM768',
      sizeChange: 'TLS ClientHello +1.2 KB',
      dbAndPayloadImpact: 'No DB schema change; verify load balancer / WAF / proxy buffer sizes.',
      appBehavior: 'Legacy TLS 1.0/1.1 clients will be rejected once deprecated.'
    };
  }

  if (upper.includes('CERT') || upper.includes('KEY')) {
    return {
      target: 'Automated PKI / ACME with PQC or Hybrid Certificates',
      sizeChange: 'Cert chain ~1.5 KB → ~6–12 KB',
      dbAndPayloadImpact: 'Remove static PEMs from repo; store in KMS/Vault with automated rotation.',
      appBehavior: 'Slightly larger TLS handshake; zero code changes once loaded from secret manager.'
    };
  }

  if (upper.includes('AES')) {
    return {
      target: 'AES-256-GCM',
      sizeChange: '16 B key (AES-128) → 32 B key (AES-256)',
      dbAndPayloadImpact: 'Ensure encrypted key-wrapping columns support 32-byte keys + 12 B IV + 16 B tag.',
      appBehavior: '~15–20% more AES rounds (negligible with AES-NI hardware acceleration).'
    };
  }

  return {
    target: f.pqcReplacement || 'Externalize via configuration / KMS',
    sizeChange: 'Depends on selected suite',
    dbAndPayloadImpact: 'Use flexible TEXT/BLOB columns instead of fixed-width char fields.',
    appBehavior: f.recommendation
  };
}

export const MigrationImpactPanel: React.FC<{ findings: CryptoFinding[] }> = ({ findings }) => {
  const rows = useMemo<ImpactRow[]>(() => {
    const grouped = new Map<string, CryptoFinding[]>();
    for (const f of findings) {
      const list = grouped.get(f.name) ?? [];
      list.push(f);
      grouped.set(f.name, list);
    }

    return Array.from(grouped.entries()).map(([asset, list]) => {
      const first = list[0];
      const details = buildImpactDetails(first);
      return {
        asset,
        count: list.length,
        quantumSafety: first.quantumSafety,
        ...details
      };
    });
  }, [findings]);

  const hasAsymmetric = findings.some((f) => f.quantumSafety === 'quantum-vulnerable');
  const hasWeakHash = findings.some((f) => f.quantumSafety === 'quantum-weak');
  const hasHardcoded = findings.some((f) => f.agility === 'hardcoded');

  return (
    <div className="page-stack">
      {/* High-Level App & Infrastructure Impact */}
      <div className="why-grid">
        <div className="card">
          <div className="metric-label" style={{ marginBottom: 6 }}>Database &amp; Storage Impact</div>
          <h3 style={{ margin: '0 0 6px', fontSize: '1rem' }}>Schema &amp; Column Sizing</h3>
          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--muted)', lineHeight: 1.6 }}>
            {hasAsymmetric
              ? 'Your project uses quantum-vulnerable asymmetric crypto (RSA/ECC). Migrating to ML-KEM/ML-DSA increases public keys to 1.2–2 KB and signatures to ~3.3 KB—widen VARCHAR(512) columns to TEXT/BLOB.'
              : 'No quantum-vulnerable asymmetric keys detected. Ensure hash columns support at least 64–96 hex chars (SHA-256/384).'}
          </p>
        </div>

        <div className="card">
          <div className="metric-label" style={{ marginBottom: 6 }}>Network &amp; Auth Impact</div>
          <h3 style={{ margin: '0 0 6px', fontSize: '1rem' }}>TLS, Cookies &amp; Headers</h3>
          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--muted)', lineHeight: 1.6 }}>
            Hybrid TLS 1.3 (<code>X25519MLKEM768</code>) adds ~1.2 KB to handshakes. PQC-signed
            JWTs (~3.5–5 KB) can exceed the 4 KB browser cookie limit—prefer{' '}
            <code>Authorization: Bearer</code> headers or opaque session IDs.
          </p>
        </div>

        <div className="card">
          <div className="metric-label" style={{ marginBottom: 6 }}>Application Code Impact</div>
          <h3 style={{ margin: '0 0 6px', fontSize: '1rem' }}>Refactoring &amp; Agility</h3>
          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--muted)', lineHeight: 1.6 }}>
            {hasHardcoded
              ? 'Hardcoded algorithm calls were found. Moving them behind environment/KMS config lets you rotate algorithms without future code rewrites.'
              : 'Your crypto calls are largely abstracted/configurable, making PQC rollout straightforward.'}
          </p>
        </div>

        <div className="card">
          <div className="metric-label" style={{ marginBottom: 6 }}>Backward Compatibility</div>
          <h3 style={{ margin: '0 0 6px', fontSize: '1rem' }}>Legacy Clients &amp; Data</h3>
          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--muted)', lineHeight: 1.6 }}>
            {hasWeakHash
              ? 'Legacy hashes/TLS (MD5, SHA-1, TLS 1.1) were detected. Plan dual-verification for stored digests and disable TLS 1.0/1.1 after client audit.'
              : 'No legacy broken hashes or deprecated TLS versions detected in this scan.'}
          </p>
        </div>
      </div>

      {/* Per-Asset Detailed Table */}
      <div className="card">
        <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem' }}>
          Detailed Migration Consequences by Detected Asset ({rows.length})
        </h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Detected Asset</th>
                <th>Occurrences</th>
                <th>PQC / Modern Target</th>
                <th>Key / Signature Size Change</th>
                <th>DB, Cookie &amp; Payload Impact</th>
                <th>App Behavior</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.asset}>
                  <td>
                    <strong>{r.asset}</strong>
                    <div style={{ marginTop: 4 }}>
                      <span className={`badge badge-${r.quantumSafety}`}>{r.quantumSafety}</span>
                    </div>
                  </td>
                  <td>{r.count}</td>
                  <td style={{ fontWeight: 600 }}>{r.target}</td>
                  <td><code>{r.sizeChange}</code></td>
                  <td style={{ color: 'var(--muted)' }}>{r.dbAndPayloadImpact}</td>
                  <td style={{ color: 'var(--muted)' }}>{r.appBehavior}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
