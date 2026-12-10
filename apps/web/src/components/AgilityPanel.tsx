import React from 'react';
import { AgilityReport } from '../types';

export const AgilityPanel: React.FC<{ report: AgilityReport }> = ({ report }) => {
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Quantum Safety & Agility Breakdown</h3>
        <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap' }}>
          <div>
            <div className="metric-label" style={{ marginBottom: 8 }}>Quantum Safety</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-quantum-safe">
                Quantum-Safe: {report.quantumBreakdown['quantum-safe']}
              </span>
              <span className="badge badge-quantum-weak">
                Quantum-Weak: {report.quantumBreakdown['quantum-weak']}
              </span>
              <span className="badge badge-quantum-vulnerable">
                Quantum-Vulnerable: {report.quantumBreakdown['quantum-vulnerable']}
              </span>
              <span className="badge badge-unknown">
                Unknown: {report.quantumBreakdown.unknown}
              </span>
            </div>
          </div>

          <div>
            <div className="metric-label" style={{ marginBottom: 8 }}>Agility Classification</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-hardcoded">
                Hardcoded: {report.agilityBreakdown.hardcoded}
              </span>
              <span className="badge badge-configurable">
                Configurable: {report.agilityBreakdown.configurable}
              </span>
              <span className="badge badge-abstracted">
                Abstracted: {report.agilityBreakdown.abstracted}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Prioritized PQC & Crypto-Agility Recommendations</h3>
        {report.recommendations.length === 0 ? (
          <p style={{ color: 'var(--muted)' }}>No critical crypto-agility issues detected.</p>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {report.recommendations.map((rec, i) => (
              <div
                key={i}
                style={{
                  padding: 16,
                  background: 'var(--surface)',
                  borderRadius: 8,
                  border: '1px solid var(--border)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <span className={`badge badge-${rec.priority}`}>{rec.priority}</span>
                  <strong>{rec.title}</strong>
                  <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--muted)' }}>
                    {rec.affectedFiles} file(s)
                  </span>
                </div>
                <p style={{ margin: '0 0 6px', fontSize: '0.88rem', color: 'var(--muted)' }}>
                  {rec.description}
                </p>
                {rec.pqcTarget && (
                  <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                    Recommended Target: {rec.pqcTarget}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
