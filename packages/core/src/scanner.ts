import fs from 'node:fs/promises';
import path from 'node:path';
import {
  DEFAULT_IGNORE_DIRS,
  getMatchingRulesForFile,
  scanVirtualFiles,
  VirtualFile
} from './engine.js';
import { CryptoFinding, ScanOptions } from './types.js';

const DEFAULT_MAX_FILE_BYTES = 1024 * 1024; // 1 MB

export async function collectFiles(
  rootDir: string,
  ignoreDirs: Set<string>,
  maxFileSizeBytes: number
): Promise<{ files: string[]; skipped: number }> {
  const files: string[] = [];
  let skipped = 0;

  async function walk(currentDir: string): Promise<void> {
    const entries = await fs.readdir(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        if (ignoreDirs.has(entry.name)) {
          skipped++;
          continue;
        }
        await walk(fullPath);
      } else if (entry.isFile()) {
        try {
          const stat = await fs.stat(fullPath);
          if (stat.size > maxFileSizeBytes) {
            skipped++;
            continue;
          }
          files.push(fullPath);
        } catch {
          skipped++;
        }
      }
    }
  }

  await walk(rootDir);
  return { files, skipped };
}

export async function scanFiles(options: ScanOptions): Promise<{
  findings: CryptoFinding[];
  scannedFiles: number;
  skippedFiles: number;
}> {
  const targetPath = path.resolve(options.targetPath);
  const ignoreDirs = new Set([...DEFAULT_IGNORE_DIRS, ...(options.ignoreDirs ?? [])]);
  const maxFileSizeBytes = options.maxFileSizeBytes ?? DEFAULT_MAX_FILE_BYTES;

  const { files, skipped } = await collectFiles(targetPath, ignoreDirs, maxFileSizeBytes);
  const virtualFiles: VirtualFile[] = [];
  let skippedFiles = skipped;

  for (const filePath of files) {
    const relativePath = path.relative(targetPath, filePath).replace(/\\/g, '/');
    if (getMatchingRulesForFile(relativePath).length === 0) {
      skippedFiles++;
      continue;
    }

    try {
      const content = await fs.readFile(filePath, 'utf8');
      virtualFiles.push({ relativePath, content });
    } catch {
      skippedFiles++;
    }
  }

  const result = scanVirtualFiles(virtualFiles, { targetPath, skippedFiles });
  const findings = result.findings.map((f) => ({
    ...f,
    filePath: path.join(targetPath, f.relativePath)
  }));

  return {
    findings,
    scannedFiles: result.scannedFiles,
    skippedFiles: result.skippedFiles
  };
}
