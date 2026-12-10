import path from 'node:path';
import { assessCryptoAgility } from './agility.js';
import { generateCycloneDxCbom } from './cyclonedx.js';
import { scanFiles } from './scanner.js';
import { ScanOptions, ScanResult } from './types.js';

export * from './browser.js';
export { scanFiles } from './scanner.js';

export async function scanProject(options: ScanOptions): Promise<ScanResult> {
  const start = Date.now();
  const resolvedPath = path.resolve(options.targetPath);
  const projectName = options.projectName ?? path.basename(resolvedPath);

  const { findings, scannedFiles, skippedFiles } = await scanFiles({
    ...options,
    targetPath: resolvedPath
  });

  const agilityReport = assessCryptoAgility(findings);
  const cbom = generateCycloneDxCbom(findings, projectName);
  const durationMs = Date.now() - start;

  return {
    targetPath: resolvedPath,
    projectName,
    scannedFiles,
    skippedFiles,
    durationMs,
    findings,
    agilityReport,
    cbom
  };
}
