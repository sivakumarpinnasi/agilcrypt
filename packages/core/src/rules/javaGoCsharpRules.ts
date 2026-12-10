import { CryptoRule } from '../types.js';

export const javaGoCsharpRules: CryptoRule[] = [
  // Java
  {
    id: 'java-cipher-getinstance',
    name: 'Java JCA Cipher / MessageDigest / Signature',
    description: 'Detects hardcoded algorithm strings in Java JCA APIs.',
    ecosystems: ['java'],
    extensions: ['.java', '.kt'],
    pattern: /\b(?:Cipher|MessageDigest|Signature|KeyPairGenerator|KeyAgreement)\.getInstance\s*\(\s*"([^"]+)"/g,
    assetType: 'algorithm',
    primitive: 'other',
    algorithmName: (m) => m[1],
    quantumSafety: 'unknown',
    agility: 'hardcoded',
    severity: 'medium',
    pqcReplacement: 'ML-KEM / ML-DSA (BouncyCastle PQC) or AES-256-GCM / SHA-256',
    recommendation: 'Avoid hardcoding JCA algorithm strings; inject algorithm configuration via properties or DI.'
  },
  {
    id: 'java-rsa-ecc',
    name: 'Java RSA / EC / DiffieHellman',
    description: 'Detects quantum-vulnerable asymmetric algorithms in Java.',
    ecosystems: ['java'],
    extensions: ['.java', '.kt'],
    pattern: /\b(?:KeyPairGenerator|Signature|KeyAgreement)\.getInstance\s*\(\s*"(RSA|EC|ECDSA|ECDH|DiffieHellman|SHA256withRSA|SHA256withECDSA)"/gi,
    assetType: 'algorithm',
    primitive: 'pke',
    algorithmName: (m) => m[1],
    quantumSafety: 'quantum-vulnerable',
    agility: 'hardcoded',
    severity: 'critical',
    pqcReplacement: 'ML-KEM / ML-DSA',
    recommendation: 'Java RSA/EC/DH algorithms are quantum-vulnerable. Use BouncyCastle PQC or Java 21+ KEM API abstractions.'
  },
  // Go
  {
    id: 'go-crypto-imports',
    name: 'Go Standard Crypto Package Usage',
    description: 'Detects Go crypto/* package imports (rsa, ecdsa, ecdh, md5, sha1, aes, tls).',
    ecosystems: ['go'],
    extensions: ['.go'],
    pattern: /"(crypto\/(?:rsa|ecdsa|ecdh|elliptic|ed25519|md5|sha1|sha256|sha512|aes|des|rc4|tls))"/g,
    assetType: 'algorithm',
    primitive: 'other',
    algorithmName: (m) => m[1],
    quantumSafety: 'unknown',
    agility: 'abstracted',
    severity: 'info',
    recommendation: 'Review Go crypto/* usage; replace md5/sha1/des/rc4 and plan PQC migration for rsa/ecdsa/ecdh (e.g., Go 1.24+ crypto/mlkem).'
  },
  {
    id: 'go-rsa-ecdsa-calls',
    name: 'Go RSA / ECDSA Key Generation',
    description: 'Detects rsa.GenerateKey or ecdsa.GenerateKey in Go.',
    ecosystems: ['go'],
    extensions: ['.go'],
    pattern: /\b(rsa|ecdsa)\.GenerateKey\s*\(/g,
    assetType: 'algorithm',
    primitive: 'pke',
    algorithmName: (m) => m[1].toUpperCase(),
    quantumSafety: 'quantum-vulnerable',
    agility: 'hardcoded',
    severity: 'critical',
    pqcReplacement: 'crypto/mlkem (ML-KEM-768) / CIRCL PQC',
    recommendation: 'RSA/ECDSA key generation in Go is quantum-vulnerable. Abstract key management behind an interface.'
  },
  // C# / .NET
  {
    id: 'csharp-crypto-primitives',
    name: 'C# System.Security.Cryptography Usage',
    description: 'Detects RSA, ECDsa, ECDiffieHellman, MD5, SHA1, Aes in C#.',
    ecosystems: ['csharp'],
    extensions: ['.cs'],
    pattern: /\b(RSA|ECDsa|ECDiffieHellman|MD5|SHA1|TripleDES|Aes)\.Create\s*\(/g,
    assetType: 'algorithm',
    primitive: 'other',
    algorithmName: (m) => m[1],
    quantumSafety: 'unknown',
    agility: 'hardcoded',
    severity: 'medium',
    recommendation: 'Use .NET crypto abstractions (AsymmetricAlgorithm / HashAlgorithm) driven by configuration instead of concrete *.Create() calls.'
  }
];
