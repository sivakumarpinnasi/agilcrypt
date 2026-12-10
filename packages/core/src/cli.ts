#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { generateSarifReport, scanProject, Severity } from './index.js';

const SEVERITY_RANK: Record<Severity, number> = {
  info: 0,
  low: 1,
  medium: 2,
  high: 3,
  critical: 4
};

function printUsage(): void {
  console.log(
    `Usage: agilcrypt-cli <target-directory> [--out <file>] [--format summary|json|sarif] [--min-score <0-100>] [--fail-on critical|high|medium]`
  );
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    printUsage();
    process.exit(0);
  }

  const targetPath = args[0];
  let outPath: string | undefined;
  let format: 'summary' | 'json' | 'sarif' = 'summary';
  let minScore: number | undefined;
  let failOn: Severity | undefined;

  for (let i = 1; i < args.length; i++) {
    if (args[i] === '--out' && args[i + 1]) {
      outPath = args[++i];
    } else if (args[i] === '--format' && args[i + 1]) {
      format = args[++i] as 'summary' | 'json' | 'sarif';
    } else if (args[i] === '--min-score' && args[i + 1]) {
      minScore = Number(args[++i]);
    } else if (args[i] === '--fail-on' && args[i + 1]) {
      failOn = args[++i] as Severity;
    }
  }

  const result = await scanProject({ targetPath });

  if (outPath) {
    const resolvedOut = path.resolve(outPath);
    const payload =
      format === 'sarif'
        ? generateSarifReport(result.findings)
        : result.cbom;
    await fs.writeFile(resolvedOut, JSON.stringify(payload, null, 2), 'utf8');
    console.log(
      `${format === 'sarif' ? 'SARIF 2.1.0' : 'CycloneDX 1.6 CBOM'} written to ${resolvedOut}`
    );
  }

  if (format === 'json') {
    console.log(JSON.stringify(result, null, 2));
  } else if (format === 'sarif') {
    console.log(JSON.stringify(generateSarifReport(result.findings), null, 2));
  } else {
    const { agilityReport } = result;
    console.log(`\nAGILCRYPT Scan: ${result.projectName}`);
    console.log(`Path: ${result.targetPath}`);
    console.log(
      `Scanned Files: ${result.scannedFiles} | Findings: ${result.findings.length} | Duration: ${result.durationMs}ms`
    );
    console.log(`Crypto-Agility Score: ${agilityReport.score}/100 (Grade ${agilityReport.grade})`);
    console.log(
      `PQC Readiness: ${agilityReport.pqcReadinessPercent}% | Hardcoded Crypto: ${agilityReport.hardcodedPercent}%`
    );
    console.log(`Quantum Breakdown:`, agilityReport.quantumBreakdown);

    if (agilityReport.recommendations.length > 0) {
      console.log(`\nTop Recommendations:`);
      for (const rec of agilityReport.recommendations) {
        console.log(`  [${rec.priority.toUpperCase()}] ${rec.title} (${rec.affectedFiles} files)`);
      }
    }
  }

  if (minScore !== undefined && result.agilityReport.score < minScore) {
    console.error(
      `Policy gate failed: Crypto-Agility score ${result.agilityReport.score} is below --min-score ${minScore}`
    );
    process.exit(2);
  }

  if (failOn !== undefined) {
    const threshold = SEVERITY_RANK[failOn] ?? 4;
    const violations = result.findings.filter((f) => SEVERITY_RANK[f.severity] >= threshold);
    if (violations.length > 0) {
      console.error(
        `Policy gate failed: ${violations.length} finding(s) at or above severity '${failOn}'`
      );
      process.exit(2);
    }
  }
}

main().catch((err) => {
  console.error('Scan failed:', err);
  process.exit(1);
});
