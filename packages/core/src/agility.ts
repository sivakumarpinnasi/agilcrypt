import {
  AgilityClassification,
  AgilityRecommendation,
  AgilityReport,
  CryptoFinding,
  QuantumSafety,
  Severity
} from './types.js';

export function assessCryptoAgility(findings: CryptoFinding[]): AgilityReport {
  const quantumBreakdown: Record<QuantumSafety, number> = {
    'quantum-safe': 0,
    'quantum-weak': 0,
    'quantum-vulnerable': 0,
    unknown: 0
  };

  const agilityBreakdown: Record<AgilityClassification, number> = {
    hardcoded: 0,
    configurable: 0,
    abstracted: 0,
    unknown: 0
  };

  const severityBreakdown: Record<Severity, number> = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    info: 0
  };

  for (const f of findings) {
    quantumBreakdown[f.quantumSafety]++;
    agilityBreakdown[f.agility]++;
    severityBreakdown[f.severity]++;
  }

  const totalAssets = findings.length;
  if (totalAssets === 0) {
    return {
      score: 100,
      grade: 'A',
      totalAssets: 0,
      quantumBreakdown,
      agilityBreakdown,
      severityBreakdown,
      pqcReadinessPercent: 100,
      hardcodedPercent: 0,
      recommendations: []
    };
  }

  const cryptoAlgoFindings = findings.filter((f) => f.assetType !== 'library');
  const algoTotal = cryptoAlgoFindings.length || 1;

  const safeCount = cryptoAlgoFindings.filter((f) => f.quantumSafety === 'quantum-safe').length;
  const hardcodedCount = cryptoAlgoFindings.filter((f) => f.agility === 'hardcoded').length;

  const pqcReadinessPercent = Math.round((safeCount / algoTotal) * 100);
  const hardcodedPercent = Math.round((hardcodedCount / algoTotal) * 100);

  // Score calculation: start at 100, penalize quantum-vulnerable, quantum-weak, and hardcoded assets
  let score = 100;
  score -= Math.min(45, Math.round((quantumBreakdown['quantum-vulnerable'] / algoTotal) * 45));
  score -= Math.min(25, Math.round((quantumBreakdown['quantum-weak'] / algoTotal) * 35));
  score -= Math.min(30, Math.round((hardcodedCount / algoTotal) * 30));
  score = Math.max(0, Math.min(100, score));

  let grade: AgilityReport['grade'] = 'F';
  if (score >= 90) grade = 'A';
  else if (score >= 75) grade = 'B';
  else if (score >= 60) grade = 'C';
  else if (score >= 40) grade = 'D';

  const recommendations: AgilityRecommendation[] = [];

  const qVulnFiles = new Set(
    findings.filter((f) => f.quantumSafety === 'quantum-vulnerable').map((f) => f.relativePath)
  );
  if (qVulnFiles.size > 0) {
    recommendations.push({
      priority: 'critical',
      title: 'Migrate Quantum-Vulnerable Asymmetric Cryptography (RSA / ECC)',
      description:
        'Asymmetric primitives (RSA, ECDSA, ECDH, Ed25519) are vulnerable to Shor’s algorithm. Introduce a crypto provider abstraction and plan hybrid/PQC migration.',
      affectedFiles: qVulnFiles.size,
      pqcTarget: 'ML-KEM (FIPS 203) / ML-DSA (FIPS 204)'
    });
  }

  const qWeakFiles = new Set(
    findings.filter((f) => f.quantumSafety === 'quantum-weak').map((f) => f.relativePath)
  );
  if (qWeakFiles.size > 0) {
    recommendations.push({
      priority: 'high',
      title: 'Eliminate Broken or Weak Primitives (MD5, SHA-1, DES, Legacy TLS)',
      description:
        'Replace broken hash functions and legacy TLS/ciphers immediately with SHA-256/SHA-3, AES-256-GCM, and TLS 1.3.',
      affectedFiles: qWeakFiles.size,
      pqcTarget: 'SHA-256 / AES-256-GCM / TLS 1.3'
    });
  }

  const hardcodedFiles = new Set(
    findings.filter((f) => f.agility === 'hardcoded').map((f) => f.relativePath)
  );
  if (hardcodedFiles.size > 0) {
    recommendations.push({
      priority: 'medium',
      title: 'Externalize Hardcoded Cryptographic Algorithms',
      description:
        'Move hardcoded algorithm names and key sizes into configuration files, environment variables, or policy-driven crypto providers.',
      affectedFiles: hardcodedFiles.size
    });
  }

  return {
    score,
    grade,
    totalAssets,
    quantumBreakdown,
    agilityBreakdown,
    severityBreakdown,
    pqcReadinessPercent,
    hardcodedPercent,
    recommendations
  };
}
