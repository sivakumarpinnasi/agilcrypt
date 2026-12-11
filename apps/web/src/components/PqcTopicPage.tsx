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

interface TopicDetail {
  id: PqcTopicId;
  stepLabel: string;
  badgeText: string;
  badgeClass: string;
  title: string;
  subtitle: string;
  whatIsIt: string;
  whyItMatters: string;
  keyFacts: Array<{ heading: string; detail: string }>;
  howAgilcryptHelps: string;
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
      'Harvest Now, Decrypt Later (HNDL)—also called Store Now, Decrypt Later (SNDL)—is a real-world threat model where attackers capture and archive encrypted network traffic, TLS handshakes, VPN sessions, database backups, and signed documents today, even though they cannot break the encryption yet.',
    whyItMatters:
      'If your data needs to remain confidential for 5, 10, or 25+ years (for example: healthcare records, financial data, intellectual property, legal contracts, or government/defense communications), waiting until quantum computers arrive is already too late. Any traffic encrypted with classical RSA or ECDH key exchange today can be retroactively decrypted once a Cryptographically Relevant Quantum Computer (CRQC) becomes available.',
    keyFacts: [
      {
        heading: 'Mosca’s Theorem (X + Y > Z)',
        detail:
          'If your data’s required confidentiality shelf-life (X) plus the time needed to migrate your systems to PQC (Y) exceeds the time until quantum computers can break RSA/ECC (Z), your data is already at risk today.'
      },
      {
        heading: 'TLS Key Exchange Is the First Target',
        detail:
          'Classical RSA and ECDHE key exchanges in TLS 1.2/1.3 can be recorded passively on the wire. Hybrid key exchange (e.g., X25519 + ML-KEM-768) protects sessions against retroactive decryption.'
      },
      {
        heading: 'Long-Lived Backups & Archives',
        detail:
          'Object storage snapshots, database dumps, and encrypted messaging archives stored in cloud buckets or third-party backups must be inventoried and re-encrypted with quantum-resistant schemes.'
      }
    ],
    howAgilcryptHelps:
      'AGILCRYPT scans your source code, TLS configurations, and certificates in-browser or via CI/CD to pinpoint every classical key-exchange and asymmetric encryption call so you can prioritize data-in-transit and long-lived data-at-rest.',
    codeExampleLabel: 'Vulnerable Classical Key Exchange vs. Hybrid PQC Target',
    codeExample: `// Flagged by AGILCRYPT as quantum-vulnerable (HNDL risk):
const ecdh = crypto.createECDH('prime256v1');

// Recommended target:
// Use TLS 1.3 with hybrid X25519MLKEM768 key exchange at the transport layer
// and abstract key-encapsulation calls behind a configurable provider.`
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
      'Modern public-key cryptography relies on mathematical problems—integer factorization (RSA) and discrete logarithms over finite fields or elliptic curves (ECDSA, ECDH, Ed25519, Diffie-Hellman)—that are hard for classical computers but efficiently solvable by quantum computers running Shor’s algorithm.',
    whyItMatters:
      'Shor’s algorithm completely breaks RSA (2048/4096-bit) and ECC (P-256, P-384, Curve25519) in polynomial time on a sufficiently large fault-tolerant quantum computer. Meanwhile, Grover’s algorithm provides a quadratic speedup against symmetric ciphers and hash functions, cutting effective key strength in half (e.g., AES-128 drops to ~64-bit security, making AES-256 and SHA-256/384+ the safe baseline).',
    keyFacts: [
      {
        heading: 'Asymmetric Encryption & Key Exchange (Broken by Shor)',
        detail:
          'RSA-OAEP, RSA-PKCS1, ECDH, X25519, and Diffie-Hellman must migrate to lattice-based Key Encapsulation Mechanisms such as ML-KEM (FIPS 203).'
      },
      {
        heading: 'Digital Signatures & JWTs (Broken by Shor)',
        detail:
          'RSA-PSS, ECDSA, Ed25519, and JWTs signed with RS256/ES256/EdDSA must transition to ML-DSA (FIPS 204) or SLH-DSA (FIPS 205).'
      },
      {
        heading: 'Symmetric Ciphers & Hashes (Weakened by Grover)',
        detail:
          'AES-256-GCM, ChaCha20-Poly1305, SHA-256, SHA-384, SHA-512, and SHA-3 remain quantum-resistant; legacy MD5, SHA-1, DES, 3DES, and RC4 must be eliminated immediately.'
      }
    ],
    howAgilcryptHelps:
      'AGILCRYPT classifies every detected primitive into quantum-safe, quantum-weak, or quantum-vulnerable, and maps each finding directly to its NIST PQC replacement.',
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
      'Crypto-Agility is the architectural ability of a software system to swap cryptographic algorithms, key sizes, protocols, certificates, and providers quickly—via configuration or policy—without rewriting application business logic or causing downtime.',
    whyItMatters:
      'Historical migrations (such as SHA-1 to SHA-256, or TLS 1.0 to TLS 1.3) took enterprises 5–10 years because algorithm names were hardcoded across thousands of source files, config templates, and third-party libraries. PQC migration is significantly larger because key sizes, signature sizes, and certificate chains change too.',
    keyFacts: [
      {
        heading: 'Eliminate Hardcoded Algorithms',
        detail:
          'Move literal strings like "RSA", "SHA256withECDSA", or "aes-128-cbc" out of source code and into environment variables, KMS policies, or dependency-injected crypto providers.'
      },
      {
        heading: 'Design for Larger Keys & Signatures',
        detail:
          'ML-KEM and ML-DSA keys and signatures are larger than ECC. Abstracting serialization, token formats, and database column sizes early prevents painful schema and protocol rewrites later.'
      },
      {
        heading: 'Measure Progress Continuously',
        detail:
          'Track your Crypto-Agility Score (0–100) and Hardcoded Crypto % in CI/CD so new pull requests do not reintroduce hardcoded or quantum-vulnerable primitives.'
      }
    ],
    howAgilcryptHelps:
      'AGILCRYPT scores every repository from 0–100 (Grade A–F), separates hardcoded calls from configurable/abstracted patterns, and enforces --min-score and --fail-on gates in CI/CD.',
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
      'Global standards bodies have finalized the first generation of Post-Quantum Cryptography algorithms alongside standardized machine-readable inventories (CBOMs) so organizations can audit, report, and migrate uniformly.',
    whyItMatters:
      'Compliance frameworks (including CNSA 2.0, NIST IR 8547, and enterprise supply-chain security mandates) increasingly require organizations to maintain a Cryptography Bill of Materials (CBOM) before and during PQC transition.',
    keyFacts: [
      {
        heading: 'NIST FIPS 203 — ML-KEM (formerly Kyber)',
        detail:
          'Standardized lattice-based Key Encapsulation Mechanism (ML-KEM-512, ML-KEM-768, ML-KEM-1024) replacing RSA and ECDH for key establishment.'
      },
      {
        heading: 'NIST FIPS 204 & 205 — ML-DSA & SLH-DSA',
        detail:
          'ML-DSA (formerly Dilithium) and stateless hash-based SLH-DSA (formerly SPHINCS+) replace RSA, ECDSA, and Ed25519 for digital signatures.'
      },
      {
        heading: 'OWASP CycloneDX 1.6 CBOM & SARIF 2.1.0',
        detail:
          'CycloneDX 1.6 natively models cryptographic-asset components (algorithmProperties, protocolProperties, certificateProperties) alongside SBOM dependencies, while SARIF 2.1.0 integrates findings into GitHub Code Scanning.'
      }
    ],
    howAgilcryptHelps:
      'AGILCRYPT generates standards-compliant OWASP CycloneDX 1.6 CBOMs (.cbom.cdx.json) and SARIF 2.1.0 reports (.sarif.json) directly in your browser, Node.js, or Python.',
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

        {/* Topic Switcher Tabs */}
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

      {/* Key Technical Details */}
      <div className="card">
        <h3 style={{ margin: '0 0 14px', fontSize: '1.05rem' }}>Key Technical Details</h3>
        <div style={{ display: 'grid', gap: 12 }}>
          {topic.keyFacts.map((fact, idx) => (
            <div
              key={idx}
              style={{
                padding: 16,
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 8
              }}
            >
              <strong style={{ display: 'block', marginBottom: 4, fontSize: '0.93rem' }}>
                {fact.heading}
              </strong>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--muted)', lineHeight: 1.6 }}>
                {fact.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* How AGILCRYPT Helps + Code Example */}
      <div className="card">
        <h3 style={{ margin: '0 0 8px', fontSize: '1.05rem' }}>How AGILCRYPT Helps</h3>
        <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: 'var(--muted)' }}>
          {topic.howAgilcryptHelps}
        </p>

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
