export type QuantumSafety = 'quantum-safe' | 'quantum-weak' | 'quantum-vulnerable' | 'unknown';
export type AgilityClassification = 'hardcoded' | 'configurable' | 'abstracted' | 'unknown';
export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';

export interface CryptoFinding {
  id: string;
  ruleId: string;
  filePath: string;
  relativePath: string;
  line: number;
  column: number;
  snippet: string;
  ecosystem: string;
  assetType: string;
  primitive: string;
  name: string;
  keySize?: number;
  mode?: string;
  quantumSafety: QuantumSafety;
  agility: AgilityClassification;
  severity: Severity;
  pqcReplacement?: string;
  recommendation: string;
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

export interface ScanResult {
  targetPath: string;
  projectName: string;
  scannedFiles: number;
  skippedFiles: number;
  durationMs: number;
  findings: CryptoFinding[];
  agilityReport: AgilityReport;
  cbom: Record<string, unknown>;
}
