import React, { useState } from 'react';
import { Play, Copy, Check } from 'lucide-react';

interface ExamplesPageProps {
  onRunSampleScan: () => void;
}

interface LangExample {
  id: string;
  label: string;
  fileName: string;
  detectedAssets: Array<{
    name: string;
    quantumSafety: 'quantum-safe' | 'quantum-weak' | 'quantum-vulnerable' | 'unknown';
    agility: 'hardcoded' | 'configurable' | 'abstracted';
    note: string;
  }>;
  code: string;
}

const EXAMPLES: LangExample[] = [
  {
    id: 'js-ts',
    label: 'JavaScript / TypeScript',
    fileName: 'src/auth.ts',
    detectedAssets: [
      { name: 'MD5', quantumSafety: 'quantum-weak', agility: 'hardcoded', note: 'Replace with SHA-256 or SHA-3' },
      { name: 'RSA', quantumSafety: 'quantum-vulnerable', agility: 'hardcoded', note: 'Migrate to ML-KEM / ML-DSA' },
      { name: 'AES-256-GCM', quantumSafety: 'quantum-safe', agility: 'hardcoded', note: 'Quantum-safe symmetric AEAD' },
      { name: 'JWT-RS256', quantumSafety: 'quantum-vulnerable', agility: 'hardcoded', note: 'Use JWKS/config-driven signing' },
      { name: 'Configurable-Algorithm', quantumSafety: 'unknown', agility: 'configurable', note: 'Good agility: driven by process.env' }
    ],
    code: `import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

// 1. Broken / weak hash (flagged: quantum-weak, hardcoded)
export const legacyHash = (s: string) =>
  crypto.createHash('md5').update(s).digest('hex');

// 2. Quantum-vulnerable asymmetric keygen (flagged: critical)
export const rsaKeys = () =>
  crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });

// 3. Quantum-safe symmetric AEAD (flagged: quantum-safe)
export const encrypt = (key: Buffer, iv: Buffer, text: string) =>
  crypto.createCipheriv('aes-256-gcm', key, iv);

// 4. Hardcoded JWT asymmetric algorithm (flagged: quantum-vulnerable)
export const signToken = (payload: object, secret: string) =>
  jwt.sign(payload, secret, { algorithm: 'RS256' });

// 5. Crypto-agile pattern (flagged: configurable)
export const agileHash = (s: string) =>
  crypto.createHash(process.env.HASH_ALGO || 'sha256').update(s).digest('hex');`
  },
  {
    id: 'python',
    label: 'Python',
    fileName: 'app/crypto_service.py',
    detectedAssets: [
      { name: 'SHA1', quantumSafety: 'quantum-weak', agility: 'hardcoded', note: 'Replace hashlib.sha1 with sha256/sha3_256' },
      { name: 'RSA', quantumSafety: 'quantum-vulnerable', agility: 'hardcoded', note: 'Abstract behind provider for liboqs ML-KEM/ML-DSA' },
      { name: 'ECC', quantumSafety: 'quantum-vulnerable', agility: 'hardcoded', note: 'ECDSA/ECDH is vulnerable to Shor’s algorithm' },
      { name: 'PROTOCOL_TLSv1_1', quantumSafety: 'quantum-vulnerable', agility: 'hardcoded', note: 'Upgrade to TLS 1.3' }
    ],
    code: `import hashlib
import ssl
from cryptography.hazmat.primitives.asymmetric import rsa, ec

# Weak hash (flagged: quantum-weak, hardcoded)
def digest(data: bytes) -> str:
    return hashlib.sha1(data).hexdigest()

# Quantum-vulnerable RSA & ECC (flagged: critical)
def generate_rsa():
    return rsa.generate_private_key(public_exponent=65537, key_size=2048)

def generate_ecc():
    return ec.generate_private_key(ec.SECP256R1())

# Deprecated TLS version (flagged: high)
def legacy_tls():
    return ssl.SSLContext(ssl.PROTOCOL_TLSv1_1)`
  },
  {
    id: 'java',
    label: 'Java / Kotlin',
    fileName: 'src/CryptoManager.java',
    detectedAssets: [
      { name: 'RSA', quantumSafety: 'quantum-vulnerable', agility: 'hardcoded', note: 'Use BouncyCastle PQC or Java KEM API' },
      { name: 'SHA256withECDSA', quantumSafety: 'quantum-vulnerable', agility: 'hardcoded', note: 'Migrate signatures to ML-DSA' },
      { name: 'AES/GCM/NoPadding', quantumSafety: 'unknown', agility: 'hardcoded', note: 'Externalize JCA transformation string' }
    ],
    code: `import javax.crypto.Cipher;
import java.security.KeyPairGenerator;
import java.security.Signature;

public class CryptoManager {
    public void init() throws Exception {
        // Hardcoded JCA calls (flagged: hardcoded)
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");

        // Quantum-vulnerable asymmetric primitives (flagged: critical)
        KeyPairGenerator kpg = KeyPairGenerator.getInstance("RSA");
        Signature sig = Signature.getInstance("SHA256withECDSA");
    }
}`
  },
  {
    id: 'go',
    label: 'Go',
    fileName: 'pkg/keys/keys.go',
    detectedAssets: [
      { name: 'crypto/rsa', quantumSafety: 'quantum-vulnerable', agility: 'abstracted', note: 'Standard crypto import tracked in CBOM' },
      { name: 'RSA', quantumSafety: 'quantum-vulnerable', agility: 'hardcoded', note: 'Plan migration to Go crypto/mlkem' },
      { name: 'ECDSA', quantumSafety: 'quantum-vulnerable', agility: 'hardcoded', note: 'Abstract key generation behind interface' }
    ],
    code: `package keys

import (
    "crypto/ecdsa"
    "crypto/elliptic"
    "crypto/rand"
    "crypto/rsa"
)

func GenerateKeys() {
    // Quantum-vulnerable key generation (flagged: critical)
    _, _ = rsa.GenerateKey(rand.Reader, 2048)
    _, _ = ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
}`
  },
  {
    id: 'csharp',
    label: 'C# / .NET',
    fileName: 'Security/CryptoHelper.cs',
    detectedAssets: [
      { name: 'RSA', quantumSafety: 'quantum-vulnerable', agility: 'hardcoded', note: 'Use AsymmetricAlgorithm abstraction' },
      { name: 'MD5', quantumSafety: 'quantum-weak', agility: 'hardcoded', note: 'Replace MD5.Create() with SHA256.Create()' },
      { name: 'Aes', quantumSafety: 'unknown', agility: 'hardcoded', note: 'Load cipher config instead of concrete Create()' }
    ],
    code: `using System.Security.Cryptography;

public class CryptoHelper
{
    public void Run()
    {
        using var rsa = RSA.Create(2048);
        using var md5 = MD5.Create();
        using var aes = Aes.Create();
    }
}`
  },
  {
    id: 'config',
    label: 'Configs, Certs & Deps',
    fileName: 'nginx.conf / server.pem / package.json',
    detectedAssets: [
      { name: 'TLSv1.1', quantumSafety: 'quantum-weak', agility: 'configurable', note: 'Disable TLS 1.1; enforce TLS 1.3' },
      { name: 'CERTIFICATE', quantumSafety: 'quantum-vulnerable', agility: 'hardcoded', note: 'Avoid static certs in repo; automate PKI' },
      { name: 'jsonwebtoken', quantumSafety: 'unknown', agility: 'abstracted', note: 'Tracked as library component in CycloneDX CBOM' }
    ],
    code: `# nginx.conf
server {
    listen 443 ssl;
    ssl_protocols TLSv1.1 TLSv1.2;
}

# server.pem
-----BEGIN CERTIFICATE-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8A...
-----END CERTIFICATE-----

# package.json
{
  "dependencies": {
    "jsonwebtoken": "^9.0.2",
    "jose": "^5.9.0"
  }
}`
  }
];

export const ExamplesPage: React.FC<ExamplesPageProps> = ({ onRunSampleScan }) => {
  const [selectedLang, setSelectedLang] = useState<string>(EXAMPLES[0].id);
  const [copied, setCopied] = useState(false);

  const activeExample = EXAMPLES.find((e) => e.id === selectedLang) ?? EXAMPLES[0];

  const handleCopy = async () => {
    await navigator.clipboard.writeText(activeExample.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 14
          }}
        >
          <div>
            <h2 style={{ margin: '0 0 4px', fontSize: '1.25rem' }}>
              Multi-Language Detection Examples
            </h2>
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.88rem' }}>
              Select a language or artifact type below to see what source code patterns are scanned
              and how each finding is classified.
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={onRunSampleScan}>
            <Play size={14} />
            Run Live Sample Scan
          </button>
        </div>

        <div className="tabs" style={{ marginTop: 0 }}>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.id}
              type="button"
              className={`tab ${selectedLang === ex.id ? 'active' : ''}`}
              onClick={() => setSelectedLang(ex.id)}
            >
              {ex.label}
            </button>
          ))}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
            flexWrap: 'wrap',
            gap: 8
          }}
        >
          <code>{activeExample.fileName}</code>
          <button type="button" className="btn" onClick={handleCopy}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied' : 'Copy Example'}
          </button>
        </div>

        <pre className="code-block" style={{ marginBottom: 18 }}>
          {activeExample.code}
        </pre>

        <div className="metric-label" style={{ marginBottom: 8 }}>
          Expected Scanner Output for {activeExample.label}
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Detected Asset</th>
                <th>Quantum Safety</th>
                <th>Agility</th>
                <th>Action / PQC Guidance</th>
              </tr>
            </thead>
            <tbody>
              {activeExample.detectedAssets.map((item, idx) => (
                <tr key={idx}>
                  <td>
                    <strong>{item.name}</strong>
                  </td>
                  <td>
                    <span className={`badge badge-${item.quantumSafety}`}>
                      {item.quantumSafety}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${item.agility}`}>{item.agility}</span>
                  </td>
                  <td style={{ color: 'var(--muted)' }}>{item.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
