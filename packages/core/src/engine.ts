import { allRules } from './rules/index.js';
import { assessCryptoAgility } from './agility.js';
import { generateCycloneDxCbom } from './cyclonedx.js';
import { CryptoFinding, CryptoRule, ScanResult } from './types.js';

export interface VirtualFile {
  relativePath: string;
  content: string;
}

export const DEFAULT_IGNORE_DIRS = new Set([
  'node_modules',
  '.git',
  '.hg',
  '.svn',
  'dist',
  'build',
  'out',
  '.next',
  '.nuxt',
  'coverage',
  '__pycache__',
  '.venv',
  'venv',
  'target',
  'bin',
  'obj'
]);

function getExtension(filePath: string): string {
  const base = getBaseName(filePath);
  const idx = base.lastIndexOf('.');
  return idx > 0 ? base.slice(idx).toLowerCase() : '';
}

function getBaseName(filePath: string): string {
  const normalized = filePath.replace(/\\/g, '/');
  const idx = normalized.lastIndexOf('/');
  return idx >= 0 ? normalized.slice(idx + 1) : normalized;
}

function inferQuantumSafetyFromName(
  name: string,
  fallback: CryptoRule['quantumSafety']
): CryptoRule['quantumSafety'] {
  if (fallback !== 'unknown') return fallback;
  const upper = name.toUpperCase();
  if (
    /(ML-KEM|ML-DSA|SLH-DSA|KYBER|DILITHIUM|SPHINCS|SHA-?256|SHA-?384|SHA-?512|SHA3|AES-?256|CHACHA20)/.test(
      upper
    )
  ) {
    return 'quantum-safe';
  }
  if (/(MD5|SHA-?1|DES|3DES|RC4|AES-?128|TLS_1_0|TLS_1_1|TLSV1\.0|TLSV1\.1)/.test(upper)) {
    return 'quantum-weak';
  }
  if (/(RSA|ECDSA|ECDH|ECC|ED25519|X25519|DIFFIEHELLMAN|DSA)/.test(upper)) {
    return 'quantum-vulnerable';
  }
  return 'unknown';
}

export function getMatchingRulesForFile(relativePath: string): CryptoRule[] {
  const ext = getExtension(relativePath);
  const baseName = getBaseName(relativePath);
  return allRules.filter((rule) => {
    if (rule.fileNames && rule.fileNames.length > 0) {
      return rule.fileNames.includes(baseName);
    }
    return rule.extensions.includes(ext);
  });
}

export function scanVirtualFiles(
  files: VirtualFile[],
  options: { projectName?: string; targetPath?: string; skippedFiles?: number } = {}
): ScanResult {
  const start = Date.now();
  const projectName = options.projectName ?? 'browser-project';
  const targetPath = options.targetPath ?? projectName;
  const findings: CryptoFinding[] = [];
  let scannedFiles = 0;
  let skippedFiles = options.skippedFiles ?? 0;
  let counter = 1;

  for (const file of files) {
    const normalizedPath = file.relativePath.replace(/\\/g, '/');
    const matchingRules = getMatchingRulesForFile(normalizedPath);
    if (matchingRules.length === 0) {
      skippedFiles++;
      continue;
    }

    scannedFiles++;
    const lines = file.content.split(/\r?\n/);

    for (const rule of matchingRules) {
      for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
        const lineText = lines[lineIdx];
        const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
        let match: RegExpExecArray | null;

        while ((match = regex.exec(lineText)) !== null) {
          const algoName =
            typeof rule.algorithmName === 'function' ? rule.algorithmName(match) : rule.algorithmName;
          const keySize =
            typeof rule.keySize === 'function' ? rule.keySize(match) : rule.keySize;
          const mode = typeof rule.mode === 'function' ? rule.mode(match) : rule.mode;
          const agility =
            typeof rule.agility === 'function' ? rule.agility(lineText) : rule.agility;

          findings.push({
            id: `finding-${counter++}`,
            ruleId: rule.id,
            filePath: normalizedPath,
            relativePath: normalizedPath,
            line: lineIdx + 1,
            column: match.index + 1,
            snippet: lineText.trim().slice(0, 180),
            ecosystem: rule.ecosystems[0],
            assetType: rule.assetType,
            primitive: rule.primitive,
            name: algoName,
            keySize,
            mode,
            quantumSafety: inferQuantumSafetyFromName(algoName, rule.quantumSafety),
            agility,
            severity: rule.severity,
            pqcReplacement: rule.pqcReplacement,
            recommendation: rule.recommendation,
            oid: rule.oid
          });

          if (!regex.global) break;
        }
      }
    }
  }

  const agilityReport = assessCryptoAgility(findings);
  const cbom = generateCycloneDxCbom(findings, projectName);
  const durationMs = Date.now() - start;

  return {
    targetPath,
    projectName,
    scannedFiles,
    skippedFiles,
    durationMs,
    findings,
    agilityReport,
    cbom
  };
}
