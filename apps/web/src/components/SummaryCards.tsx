import React from 'react';
import { ScanResult } from '../types';

export const SummaryCards: React.FC<{ result: ScanResult }> = ({ result }) => {
  const { agilityReport } = result;
  const gradeBadge =
    agilityReport.grade === 'A' || agilityReport.grade === 'B'
      ? 'badge-quantum-safe'
      : agilityReport.grade === 'C'
      ? 'badge-medium'
      : 'badge-critical';

  return (
    <div className="grid-4">
      <div className="card">
        <div className="metric-label">Crypto-Agility Score</div>
        <div className="metric-value" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span>{agilityReport.score}/100</span>
          <span className={`badge ${gradeBadge}`}>Grade {agilityReport.grade}</span>
        </div>
        <div className="metric-sub">
          {agilityReport.hardcodedPercent}% hardcoded crypto calls
        </div>
      </div>

      <div className="card">
        <div className="metric-label">PQC Readiness</div>
        <div className="metric-value">{agilityReport.pqcReadinessPercent}%</div>
        <div className="metric-sub">
          {agilityReport.quantumBreakdown['quantum-vulnerable']} quantum-vulnerable assets
        </div>
      </div>

      <div className="card">
        <div className="metric-label">Cryptographic Assets</div>
        <div className="metric-value">{agilityReport.totalAssets}</div>
        <div className="metric-sub">
          {agilityReport.quantumBreakdown['quantum-weak']} weak / legacy assets
        </div>
      </div>

      <div className="card">
        <div className="metric-label">Files Scanned</div>
        <div className="metric-value">{result.scannedFiles}</div>
        <div className="metric-sub">
          Completed in {result.durationMs}ms ({result.projectName})
        </div>
      </div>
    </div>
  );
};
