export type CryptoAssetType =
  | 'algorithm'
  | 'certificate'
  | 'protocol'
  | 'related-crypto-material'
  | 'library';

export type CryptoPrimitive =
  | 'hash'
  | 'mac'
  | 'ae'
  | 'block-cipher'
  | 'stream-cipher'
  | 'pke'
  | 'signature'
  | 'key-agree'
  | 'kdf'
  | 'drbg'
  | 'protocol'
  | 'certificate'
  | 'library'
  | 'other';

export type QuantumSafety =
  | 'quantum-safe'
  | 'quantum-weak'
  | 'quantum-vulnerable'
  | 'unknown';

export type AgilityClassification =
  | 'hardcoded'
  | 'configurable'
  | 'abstracted'
  | 'unknown';

export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';

export type Ecosystem =
  | 'javascript-typescript'
  | 'python'
  | 'java'
  | 'go'
  | 'csharp'
  | 'config-cert'
  | 'dependency';

export interface CryptoRule {
  id: string;
  name: string;
  description: string;
  ecosystems: Ecosystem[];
  extensions: string[];
  fileNames?: string[];
  pattern: RegExp;
  assetType: CryptoAssetType;
  primitive: CryptoPrimitive;
  algorithmName: string | ((match: RegExpExecArray) => string);
  keySize?: number | ((match: RegExpExecArray) => number | undefined);
  mode?: string | ((match: RegExpExecArray) => string | undefined);
  quantumSafety: QuantumSafety;
  agility: AgilityClassification | ((line: string) => AgilityClassification);
  severity: Severity;
  pqcReplacement?: string;
  recommendation: string;
  oid?: string;
}

export interface CryptoFinding {
  id: string;
  ruleId: string;
  filePath: string;
  relativePath: string;
  line: number;
  column: number;
  snippet: string;
  ecosystem: Ecosystem;
  assetType: CryptoAssetType;
  primitive: CryptoPrimitive;
  name: string;
  keySize?: number;
  mode?: string;
  quantumSafety: QuantumSafety;
  agility: AgilityClassification;
  severity: Severity;
  pqcReplacement?: string;
  recommendation: string;
  oid?: string;
}

export interface AgilityRecommendation {
  priority: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  affectedFiles: number;
  pqcTarget?: string;
}

export interface AgilityReport {
  score: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  totalAssets: number;
  quantumBreakdown: Record<QuantumSafety, number>;
  agilityBreakdown: Record<AgilityClassification, number>;
  severityBreakdown: Record<Severity, number>;
  pqcReadinessPercent: number;
  hardcodedPercent: number;
  recommendations: AgilityRecommendation[];
}

export interface CycloneDxOccurrence {
  location: string;
  line?: number;
  additionalContext?: string;
}

export interface CycloneDxComponent {
  type: 'cryptographic-asset' | 'library';
  'bom-ref': string;
  name: string;
  version?: string;
  evidence?: {
    occurrences: CycloneDxOccurrence[];
  };
  cryptoProperties?: {
    assetType: 'algorithm' | 'certificate' | 'protocol' | 'related-crypto-material';
    oid?: string;
    algorithmProperties?: {
      primitive: string;
      parameterSetIdentifier?: string;
      mode?: string;
      classicalSecurityLevel?: number;
      nistQuantumSecurityLevel?: number;
    };
    protocolProperties?: {
      type?: string;
      version?: string;
    };
    certificateProperties?: {
      subjectName?: string;
      issuerName?: string;
      signatureAlgorithmRef?: string;
    };
  };
  properties?: Array<{ name: string; value: string }>;
}

export interface CycloneDxCbom {
  bomFormat: 'CycloneDX';
  specVersion: '1.6';
  serialNumber: string;
  version: number;
  metadata: {
    timestamp: string;
    tools: {
      components: Array<{
        type: 'application';
        name: string;
        version: string;
      }>;
    };
    component: {
      type: 'application';
      name: string;
    };
  };
  components: CycloneDxComponent[];
}

export interface ScanOptions {
  targetPath: string;
  ignoreDirs?: string[];
  maxFileSizeBytes?: number;
  projectName?: string;
}

export interface ScanResult {
  targetPath: string;
  projectName: string;
  scannedFiles: number;
  skippedFiles: number;
  durationMs: number;
  findings: CryptoFinding[];
  agilityReport: AgilityReport;
  cbom: CycloneDxCbom;
}
