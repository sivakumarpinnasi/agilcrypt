import React from 'react';
import { ArrowLeft, ArrowRight, Clock, Shield, Cpu, Boxes } from 'lucide-react';

export type PqcTopicId = 'hndl' | 'classical' | 'agility' | 'standards';

interface PqcTopicPageProps {
  topicId: PqcTopicId;
  onSelectTopic: (topic: PqcTopicId) => void;
  onBackHome: () => void;
  onOpenScanner: () => void;
  onOpenExamples: () => void;
}

interface SizeComparisonRow {
  primitive: string;
  classicalSize: string;
  pqcTarget: string;
  pqcSize: string;
  consequence: string;
}

interface TopicDetail {
  id: PqcTopicId;
  stepLabel: string;
  badgeText: string;
  badgeClass: string;
  title: string;
  subtitle: string;
  whatIsIt: string;
  whyItMatters: string;
  whatToChange: string;
  howToChange: string;
  appImpact: string;
  consequences: string;
  sizeTable: SizeComparisonRow[];
  codeExampleLabel: string;
  codeExample: string;
}

const TOPICS: Record<PqcTopicId, TopicDetail> = {
  hndl: {
    id: 'hndl',
    stepLabel: 'Topic 1 of 4',
    badgeText: 'Harvest Now, Decrypt Later',
    badgeClass: 'badge badge-critical',
    title: '1. Encryption Data Becoming Risky Today',
    subtitle:
      'Adversaries can harvest encrypted data now and decrypt it later once quantum computers mature, putting long-lived sensitive data at risk today.',
    whatIsIt:
      'Harvest Now, Decrypt Later (HNDL) is a threat model where attackers record encrypted TLS traffic, VPN sessions, backups, and archives today so they can decrypt them once Cryptographically Relevant Quantum Computers (CRQCs) arrive.',
    whyItMatters:
      'Per Mosca’s Theorem (X + Y > Z), if your data’s confidentiality shelf-life (X) plus your migration time (Y) exceeds the time until quantum computers break RSA/ECC (Z), your data is already exposed today.',
    whatToChange:
      'Replace classical-only TLS key exchange (ECDHE / RSA) and long-lived asymmetric data-encryption-key (DEK) wrapping with hybrid or PQC key encapsulation.',
    howToChange:
      'Enable TLS 1.3 with hybrid X25519MLKEM768 on load balancers/ingress, and wrap long-lived storage keys with ML-KEM-768 + AES-256-GCM.',
    appImpact:
      'TLS handshakes carry a slightly larger ClientHello/ServerHello (~1.2 KB extra). Existing REST/GraphQL payloads and application logic remain unchanged.',
    consequences:
      'Larger key-exchange packets may require checking MTU/packet fragmentation on older middleboxes/firewalls, and CPU usage for key encapsulation shifts slightly (~sub-millisecond).',
    sizeTable: [
      {
        primitive: 'Key Exchange (X25519 vs Hybrid)',
        classicalSize: '32 B pub / 32 B share',
        pqcTarget: 'X25519 + ML-KEM-768',
        pqcSize: '1,216 B pub / 1,120 B ct',
        consequence: '~1.2 KB larger TLS handshake; fits in 1–2 TCP packets'
      },
      {
        primitive: 'Symmetric Data Encryption',
        classicalSize: 'AES-128-GCM (16 B key)',
        pqcTarget: 'AES-256-GCM (32 B key)',
        pqcSize: '32 B key / 16 B tag',
        consequence: 'Negligible (~15–20% more AES rounds); full Grover resistance'
      }
    ],
    codeExampleLabel: 'Vulnerable Classical Key Exchange vs. Hybrid PQC Target',
    codeExample: `// Flagged by AGILCRYPT as quantum-vulnerable (HNDL risk):
const ecdh = crypto.createECDH('prime256v1');

// Recommended target:
// Use TLS 1.3 with hybrid X25519MLKEM768 key exchange at the transport layer
// and AES-256-GCM for long-lived data at rest.`
  },
  classical: {
    id: 'classical',
    stepLabel: 'Topic 2 of 4',
    badgeText: 'Shor & Grover Impact',
    badgeClass: 'badge badge-quantum-vulnerable',
    title: '2. Classical Algorithms May Become Obsolete',
    subtitle:
      'Algorithms like RSA, ECDSA, and ECDH are vulnerable to Shor’s algorithm, making post-quantum and hybrid solutions essential.',
    whatIsIt:
      'Shor’s algorithm solves integer factorization (RSA) and discrete logarithms (ECDSA, ECDH, Ed25519, DH) in polynomial time on a quantum computer. Grover’s algorithm halves symmetric key strength.',
    whyItMatters:
      'All classical asymmetric encryption, key exchange, and digital signatures break completely under Shor’s algorithm, while AES-128 drops to ~64-bit effective security under Grover’s algorithm.',
    whatToChange:
      'Replace RSA/ECDH key exchange with ML-KEM; replace RSA/ECDSA/Ed25519 signatures and JWT RS256/ES256 with ML-DSA; replace MD5/SHA-1/DES/AES-128 with SHA-256/SHA-3 and AES-256-GCM.',
    howToChange:
      'Audit every crypto call with AGILCRYPT, upgrade libraries to PQC-capable versions (OpenSSL 3.5+, liboqs, BouncyCastle PQC, Go crypto/mlkem), and swap primitives.',
    appImpact:
      'Public keys, ciphertexts, and signatures become significantly larger. JWTs, X.509 certificates, API headers, and database columns storing keys/signatures may need larger size limits.',
    consequences:
      'ML-DSA-65 signatures are ~51× larger than ECDSA P-256 (3,309 B vs 64 B), increasing JWT/cookie sizes, certificate chain sizes, and network bandwidth.',
    sizeTable: [
      {
        primitive: 'Asymmetric KEM (RSA-2048)',
        classicalSize: '256 B pub / 256 B ct',
        pqcTarget: 'ML-KEM-768 (FIPS 203)',
        pqcSize: '1,184 B pub / 1,088 B ct',
        consequence: '~4.5× larger public key & ciphertext; fast lattice ops'
      },
      {
        primitive: 'Digital Signature (ECDSA P-256)',
        classicalSize: '64 B pub / 64 B sig',
        pqcTarget: 'ML-DSA-65 (FIPS 204)',
        pqcSize: '1,952 B pub / 3,309 B sig',
        consequence: '~51× larger signature; check HTTP header & DB column limits'
      },
      {
        primitive: 'Stateless Hash Sig (Fallback)',
        classicalSize: '64 B sig',
        pqcTarget: 'SLH-DSA-128s (FIPS 205)',
        pqcSize: '32 B pub / 7,856 B sig',
        consequence: 'Very large signatures & slower signing; best for firmware/root CAs'
      }
    ],
    codeExampleLabel: 'Classical Algorithm Risk Classification in AGILCRYPT',
    codeExample: `// Critical (quantum-vulnerable):
crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
ec.generate_private_key(ec.SECP256R1())

// High (quantum-weak / broken):
crypto.createHash('md5');
hashlib.sha1(payload);

// Quantum-safe symmetric baseline:
crypto.createCipheriv('aes-256-gcm', key256, iv);`
  },
  agility: {
    id: 'agility',
    stepLabel: 'Topic 3 of 4',
    badgeText: 'Crypto-Agility',
    badgeClass: 'badge badge-hardcoded',
    title: '3. Upgrade Now, Stay Ahead',
    subtitle:
      'Cryptographic migrations take years. Building Crypto-Agility early prepares your applications and infrastructure for long-term security.',
    whatIsIt:
      'Crypto-Agility is the ability to swap cryptographic algorithms, key sizes, protocols, and providers via configuration or policy without rewriting application business logic.',
    whyItMatters:
      'Hardcoded algorithm strings ("RSA", "SHA256withECDSA", "aes-128-cbc") scattered across services turn every cryptographic upgrade into a multi-year engineering project.',
    whatToChange:
      'Remove hardcoded algorithm literals, concrete class instantiations (e.g. RSA.Create(), Cipher.getInstance("RSA")), and static keys/certs committed to source control.',
    howToChange:
      'Introduce a thin crypto provider/abstraction layer, load algorithm suites from environment/KMS config, and enforce AGILCRYPT --min-score and --fail-on gates in CI/CD.',
    appImpact:
      'Applications become policy-driven: switching from classical to hybrid or PQC requires a config change and key rotation rather than a code rewrite.',
    consequences:
      'Requires upfront refactoring of hardcoded crypto helpers and updating schemas/buffers for variable key & signature lengths, but eliminates future emergency rewrites.',
    sizeTable: [
      {
        primitive: 'DB / Schema Buffers',
        classicalSize: 'VARCHAR(512) / 256 B',
        pqcTarget: 'TEXT / BLOB (4–16 KB)',
        pqcSize: '1.2 KB – 8 KB+',
        consequence: 'Prevents truncation errors when rotating from RSA/ECC to PQC'
      },
      {
        primitive: 'JWT / Auth Headers',
        classicalSize: '~300–500 B token',
        pqcTarget: 'ML-DSA-44/65 or opaque ref',
        pqcSize: '~3–5 KB token',
        consequence: 'May exceed 4 KB cookie limit; use Authorization header or session IDs'
      }
    ],
    codeExampleLabel: 'Hardcoded vs. Crypto-Agile Pattern',
    codeExample: `// Hardcoded (low agility):
const hash = crypto.createHash('sha1').update(data).digest('hex');

// Crypto-Agile (configurable via environment/policy):
const algorithm = process.env.CRYPTO_HASH_ALGO || 'sha256';
const hash = crypto.createHash(algorithm).update(data).digest('hex');`
  },
  standards: {
    id: 'standards',
    stepLabel: 'Topic 4 of 4',
    badgeText: 'NIST & CycloneDX 1.6',
    badgeClass: 'badge badge-quantum-safe',
    title: '4. PQC Standards Are Evolving',
    subtitle:
      'NIST (FIPS 203/204/205: ML-KEM, ML-DSA, SLH-DSA) and CycloneDX 1.6 CBOMs are standardizing post-quantum readiness across the industry.',
    whatIsIt:
      'NIST has standardized ML-KEM (FIPS 203), ML-DSA (FIPS 204), and SLH-DSA (FIPS 205), while OWASP CycloneDX 1.6 standardized the Cryptography Bill of Materials (CBOM).',
    whyItMatters:
      'Enterprise security audits and regulatory timelines (CNSA 2.0, NIST IR 8547) increasingly require machine-readable CBOMs and phased PQC transition plans.',
    whatToChange:
      'Adopt CycloneDX 1.6 CBOM generation and SARIF 2.1.0 reporting in your build pipelines, and track third-party crypto library PQC support.',
    howToChange:
      'Run @quantumizers/agilcrypt or Python agilcrypt in CI/CD to export .cbom.cdx.json and .sarif.json artifacts on every release.',
    appImpact:
      'Zero runtime overhead on your production app—CBOM & SARIF generation runs at build/audit time and feeds directly into security dashboards.',
    consequences:
      'Gives security and compliance teams full visibility into every algorithm, key size, certificate, and dependency before mandating PQC cutovers.',
    sizeTable: [
      {
        primitive: 'FIPS 203 (ML-KEM-768)',
        classicalSize: 'Replaces RSA-2048 / ECDH',
        pqcTarget: 'NIST Security Level 3',
        pqcSize: '1,184 B pub / 1,088 B ct',
        consequence: 'Recommended default for general TLS & key encapsulation'
      },
      {
        primitive: 'FIPS 204 (ML-DSA-65)',
        classicalSize: 'Replaces ECDSA P-256 / RSA',
        pqcTarget: 'NIST Security Level 3',
        pqcSize: '1,952 B pub / 3,309 B sig',
        consequence: 'Recommended default for code signing, certs, and tokens'
      }
    ],
    codeExampleLabel: 'CycloneDX 1.6 CBOM Output Structure',
    codeExample: `{
  "bomFormat": "CycloneDX",
  "specVersion": "1.6",
  "components": [
    {
      "type": "cryptographic-asset",
      "name": "RSA",
      "cryptoProperties": {
        "assetType": "algorithm",
        "algorithmProperties": {
          "primitive": "pke",
          "nistQuantumSecurityLevel": 0
        }
      }
    }
  ]
}`
  }
};

function renderTopicIcon(id: PqcTopicId) {
  if (id === 'hndl') return <Clock size={16} />;
  if (id === 'classical') return <Shield size={16} />;
  if (id === 'agility') return <Cpu size={16} />;
  return <Boxes size={16} />;
}

export const PqcTopicPage: React.FC<PqcTopicPageProps> = ({
  topicId,
  onSelectTopic,
  onBackHome,
  onOpenScanner,
  onOpenExamples
}) => {
  const topic = TOPICS[topicId];

  return (
    <div className="page-stack">
      <div className="card">
        <div className="card-header-row" style={{ marginBottom: 14 }}>
          <div className="card-header-text">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
              <button type="button" className="btn" style={{ padding: '6px 12px' }} onClick={onBackHome}>
                <ArrowLeft size={14} />
                Back to Home
              </button>
              <span className="badge badge-info">{topic.stepLabel}</span>
              <span className={topic.badgeClass}>{topic.badgeText}</span>
            </div>
            <h1 style={{ margin: '0 0 8px', fontSize: '1.55rem', fontFamily: 'var(--font-display)' }}>
              {topic.title}
            </h1>
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.93rem' }}>
              {topic.subtitle}
            </p>
          </div>
        </div>

        <div className="tabs" style={{ marginBottom: 0 }}>
          {(['hndl', 'classical', 'agility', 'standards'] as PqcTopicId[]).map((id, index) => (
            <button
              key={id}
              type="button"
              className={`tab ${topicId === id ? 'active' : ''}`}
              onClick={() => onSelectTopic(id)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
            >
              {renderTopicIcon(id)}
              <span>
                {index + 1}. {TOPICS[id].badgeText}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* What Is It & Why It Matters */}
      <div className="why-grid">
        <div className="card">
          <div className="metric-label" style={{ marginBottom: 8 }}>What Is It?</div>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text)', lineHeight: 1.7 }}>
            {topic.whatIsIt}
          </p>
        </div>

        <div className="card">
          <div className="metric-label" style={{ marginBottom: 8 }}>Why It Matters Now</div>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text)', lineHeight: 1.7 }}>
            {topic.whyItMatters}
          </p>
        </div>
      </div>

      {/* What to Change / How to Change / App Impact / Consequences */}
      <div className="why-grid">
        <div className="card">
          <div className="metric-label" style={{ marginBottom: 8 }}>What to Change</div>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.65 }}>
            {topic.whatToChange}
          </p>
        </div>

        <div className="card">
          <div className="metric-label" style={{ marginBottom: 8 }}>How to Change</div>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.65 }}>
            {topic.howToChange}
          </p>
        </div>

        <div className="card">
          <div className="metric-label" style={{ marginBottom: 8 }}>What Happens in Your App</div>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.65 }}>
            {topic.appImpact}
          </p>
        </div>

        <div className="card">
          <div className="metric-label" style={{ marginBottom: 8 }}>Consequences &amp; Trade-offs</div>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.65 }}>
            {topic.consequences}
          </p>
        </div>
      </div>

      {/* Key & Signature Size Comparison Table */}
      <div className="card">
        <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem' }}>
          Key, Ciphertext &amp; Signature Size Impact
        </h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Primitive / Area</th>
                <th>Classical Size</th>
                <th>PQC Target</th>
                <th>PQC Size</th>
                <th>App &amp; Infrastructure Consequence</th>
              </tr>
            </thead>
            <tbody>
              {topic.sizeTable.map((row, idx) => (
                <tr key={idx}>
                  <td><strong>{row.primitive}</strong></td>
                  <td><code>{row.classicalSize}</code></td>
                  <td><span className="badge badge-quantum-safe">{row.pqcTarget}</span></td>
                  <td><code>{row.pqcSize}</code></td>
                  <td style={{ color: 'var(--muted)' }}>{row.consequence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Code Example */}
      <div className="card">
        <div className="metric-label" style={{ marginBottom: 8 }}>
          {topic.codeExampleLabel}
        </div>
        <pre className="code-block" style={{ marginBottom: 16 }}>
          {topic.codeExample}
        </pre>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={onOpenScanner}>
            Scan Your Project in Browser
            <ArrowRight size={14} />
          </button>
          <button type="button" className="btn" onClick={onOpenExamples}>
            View Multi-Language Examples
          </button>
        </div>
      </div>
    </div>
  );
};
