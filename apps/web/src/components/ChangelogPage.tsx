import React from 'react';

interface ChangelogEntry {
  version: string;
  date: string;
  status: 'latest' | 'previous';
  summary: string;
  installNpm: string;
  installPypi: string;
  changes: Array<{
    type: 'Added' | 'Improved' | 'Fixed';
    text: string;
  }>;
}

const RELEASES: ChangelogEntry[] = [
  {
    version: 'v0.2.0',
    date: '2026-12-10',
    status: 'latest',
    summary:
      'Comment-aware scanning, SARIF 2.1.0 security reporting, CI/CD policy gates, Python SDK parity, and dedicated multi-page web navigation.',
    installNpm: 'npm install @quantumizers/agilcrypt@0.2.0',
    installPypi: 'pip install agilcrypt==0.2.0',
    changes: [
      {
        type: 'Added',
        text: 'SARIF 2.1.0 report generator (generateSarifReport in @quantumizers/agilcrypt and generate_sarif_report in Python agilcrypt) for GitHub Code Scanning.'
      },
      {
        type: 'Added',
        text: 'CI/CD policy gate flags in agilcrypt-cli (Node & Python): --format sarif, --min-score <0-100>, and --fail-on critical|high|medium.'
      },
      {
        type: 'Added',
        text: 'Dedicated Changelog & Releases page and dedicated About PQC page so every navbar option opens its own page.'
      },
      {
        type: 'Added',
        text: 'One-click SARIF 2.1.0 (.sarif.json) download alongside CycloneDX 1.6 CBOM (.cbom.cdx.json) in the Browser Scanner.'
      },
      {
        type: 'Improved',
        text: 'Comment-aware line filtering across Node, Browser, and Python scanners to skip //, #, and /* ... */ comment-only lines.'
      }
    ]
  },
  {
    version: 'v0.1.0',
    date: '2026-12-10',
    status: 'previous',
    summary:
      'Initial public open-source release of AGILCRYPT across GitHub, npm (@quantumizers/agilcrypt), PyPI (agilcrypt), and Vercel.',
    installNpm: 'npm install @quantumizers/agilcrypt@0.1.0',
    installPypi: 'pip install agilcrypt==0.1.0',
    changes: [
      {
        type: 'Added',
        text: '100% browser-native CBOM & Crypto-Agility scanner using the File System Access API (showDirectoryPicker) and webkitdirectory fallback.'
      },
      {
        type: 'Added',
        text: 'Multi-language rule engine covering JavaScript/TypeScript, Python, Java/Kotlin, Go, C#/.NET, PEM certificates, TLS configs, and package manifests.'
      },
      {
        type: 'Added',
        text: 'OWASP CycloneDX 1.6 CBOM generator with cryptoProperties, algorithmProperties, protocolProperties, certificateProperties, and evidence.occurrences.'
      },
      {
        type: 'Added',
        text: 'Crypto-Agility & PQC readiness scorer (0–100 score, Grade A–F, PQC readiness %, hardcoded %, and NIST ML-KEM/ML-DSA recommendations).'
      },
      {
        type: 'Added',
        text: 'Zero-dependency Python SDK (agilcrypt) and CLI (agilcrypt-cli) published to PyPI.'
      },
      {
        type: 'Fixed',
        text: 'Vercel monorepo build order and dist output directory configuration for zero-config static deployments.'
      }
    ]
  }
];

function badgeClassForType(type: 'Added' | 'Improved' | 'Fixed'): string {
  if (type === 'Added') return 'badge badge-quantum-safe';
  if (type === 'Improved') return 'badge badge-medium';
  return 'badge badge-info';
}

export const ChangelogPage: React.FC = () => {
  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div className="card">
        <h2 style={{ margin: '0 0 6px', fontSize: '1.3rem', fontFamily: 'var(--font-display)' }}>
          AGILCRYPT Releases &amp; Changelog
        </h2>
        <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem' }}>
          Version history and release notes for <code className="mono">@quantumizers/agilcrypt</code>{' '}
          (npm), <code className="mono">agilcrypt</code> (PyPI), and the Browser Web App.
        </p>
      </div>

      {RELEASES.map((rel) => (
        <article key={rel.version} className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
              marginBottom: 10
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem' }}>{rel.version}</h3>
              {rel.status === 'latest' ? (
                <span className="badge badge-online">Latest</span>
              ) : (
                <span className="badge badge-info">Released</span>
              )}
            </div>
            <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{rel.date}</span>
          </div>

          <p style={{ margin: '0 0 14px', fontSize: '0.9rem', color: 'var(--muted)' }}>
            {rel.summary}
          </p>

          <div
            style={{
              display: 'flex',
              gap: 10,
              flexWrap: 'wrap',
              marginBottom: 16
            }}
          >
            <code className="snippet" style={{ marginTop: 0, maxWidth: '100%' }}>
              {rel.installNpm}
            </code>
            <code className="snippet" style={{ marginTop: 0, maxWidth: '100%' }}>
              {rel.installPypi}
            </code>
          </div>

          <div style={{ display: 'grid', gap: 10 }}>
            {rel.changes.map((c, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                  padding: '10px 12px',
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 8
                }}
              >
                <span className={badgeClassForType(c.type)}>{c.type}</span>
                <span style={{ fontSize: '0.86rem', color: 'var(--text)' }}>{c.text}</span>
              </div>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
};
