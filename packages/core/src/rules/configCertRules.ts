import { CryptoRule } from '../types.js';

const CONFIG_EXTS = ['.pem', '.crt', '.cer', '.key', '.conf', '.nginx', '.yaml', '.yml', '.toml', '.env', '.properties', '.json'];

export const configCertRules: CryptoRule[] = [
  {
    id: 'cert-pem-header',
    name: 'X.509 Certificate or Private Key Material',
    description: 'Detects PEM-encoded certificates or private keys in source repositories.',
    ecosystems: ['config-cert'],
    extensions: ['.pem', '.crt', '.cer', '.key', '.txt'],
    pattern: /-----BEGIN (CERTIFICATE|RSA PRIVATE KEY|EC PRIVATE KEY|PRIVATE KEY|PUBLIC KEY)-----/g,
    assetType: 'certificate',
    primitive: 'certificate',
    algorithmName: (m) => m[1],
    quantumSafety: 'quantum-vulnerable',
    agility: 'hardcoded',
    severity: 'high',
    pqcReplacement: 'Automated ACME/PKI-issued PQC/Hybrid Certificates',
    recommendation: 'Avoid committing static certificates or private keys to source control. Use automated certificate rotation.'
  },
  {
    id: 'config-tls-version',
    name: 'TLS Protocol Configuration',
    description: 'Detects TLS protocol versions in nginx, yaml, properties, or env configs.',
    ecosystems: ['config-cert'],
    extensions: CONFIG_EXTS,
    pattern: /\b(TLSv1(?:\.[0-3])?|SSLv3|TLS_1_[0-3])\b/g,
    assetType: 'protocol',
    primitive: 'protocol',
    algorithmName: (m) => m[1].replace('_', '.'),
    quantumSafety: 'quantum-weak',
    agility: 'configurable',
    severity: 'medium',
    pqcReplacement: 'TLSv1.3 (with hybrid X25519MLKEM768)',
    recommendation: 'Disable TLS 1.0/1.1/SSLv3 and enforce TLS 1.3 with hybrid PQC key exchange where supported.'
  },
  {
    id: 'dep-crypto-packages',
    name: 'Cryptographic Library Dependency',
    description: 'Detects cryptographic libraries in package.json, requirements.txt, go.mod, pom.xml.',
    ecosystems: ['dependency'],
    extensions: ['.json', '.txt', '.mod', '.xml', '.toml'],
    fileNames: ['package.json', 'requirements.txt', 'go.mod', 'pom.xml', 'pyproject.toml'],
    pattern: /"(jsonwebtoken|jose|node-forge|crypto-js|bcryptjs|bcrypt|tweetnacl|libsodium-wrappers|@noble\/curves|@noble\/hashes|liboqs-node)"|\b(cryptography|pycryptodome|pyopenssl|liboqs-python|bcprov-jdk\w+|circl)\b/gi,
    assetType: 'library',
    primitive: 'library',
    algorithmName: (m) => m[1] || m[2],
    quantumSafety: 'unknown',
    agility: 'abstracted',
    severity: 'info',
    recommendation: 'Track cryptographic library versions in your CBOM and verify PQC / hybrid support roadmap.'
  }
];
