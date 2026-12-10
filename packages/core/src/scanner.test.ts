import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scanProject } from './index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sampleAppDir = path.resolve(__dirname, '../../../examples/sample-app');

test('scanProject detects multi-language crypto assets and builds CycloneDX 1.6 CBOM', async () => {
  const result = await scanProject({ targetPath: sampleAppDir });

  assert.ok(result.scannedFiles >= 4, 'Should scan at least 4 files in sample-app');
  assert.ok(result.findings.length >= 6, 'Should detect multiple crypto findings');

  assert.equal(result.cbom.bomFormat, 'CycloneDX');
  assert.equal(result.cbom.specVersion, '1.6');
  assert.ok(result.cbom.components.length > 0, 'CBOM should contain components');

  assert.ok(result.agilityReport.score >= 0 && result.agilityReport.score <= 100);
  assert.ok(result.agilityReport.quantumBreakdown['quantum-vulnerable'] > 0);
  assert.ok(result.agilityReport.quantumBreakdown['quantum-weak'] > 0);
  assert.ok(result.agilityReport.recommendations.length > 0);
});
