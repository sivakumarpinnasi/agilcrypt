#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { scanProject } from './index.js';

function printUsage(): void {
  console.log(`Usage: agilcrypt-cli <target-directory> [--out <cbom.json>] [--format summary|json]`);
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    printUsage();
    process.exit(0);
  }

  const targetPath = args[0];
  let outPath: string | undefined;
  let format: 'summary' | 'json' = 'summary';

  for (let i = 1; i < args.length; i++) {
    if (args[i] === '--out' && args[i + 1]) {
      outPath = args[++i];
    } else if (args[i] === '--format' && args[i + 1]) {
      format = args[++i] as 'summary' | 'json';
    }
  }

  const result = await scanProject({ targetPath });

  if (outPath) {
    const resolvedOut = path.resolve(outPath);
    await fs.writeFile(resolvedOut, JSON.stringify(result.cbom, null, 2), 'utf8');
    console.log(`CycloneDX 1.6 CBOM written to ${resolvedOut}`);
  }

  if (format === 'json') {
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  const { agilityReport } = result;
  console.log(`\nAGILCRYPT Scan: ${result.projectName}`);
  console.log(`Path: ${result.targetPath}`);
  console.log(`Scanned Files: ${result.scannedFiles} | Findings: ${result.findings.length} | Duration: ${result.durationMs}ms`);
  console.log(`Crypto-Agility Score: ${agilityReport.score}/100 (Grade ${agilityReport.grade})`);
  console.log(`PQC Readiness: ${agilityReport.pqcReadinessPercent}% | Hardcoded Crypto: ${agilityReport.hardcodedPercent}%`);
  console.log(`Quantum Breakdown:`, agilityReport.quantumBreakdown);

  if (agilityReport.recommendations.length > 0) {
    console.log(`\nTop Recommendations:`);
    for (const rec of agilityReport.recommendations) {
      console.log(`  [${rec.priority.toUpperCase()}] ${rec.title} (${rec.affectedFiles} files)`);
    }
  }
}

main().catch((err) => {
  console.error('Scan failed:', err);
  process.exit(1);
});
