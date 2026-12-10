import React, { useMemo, useState } from 'react';
import { CryptoFinding } from '../types';

export const FindingsTable: React.FC<{ findings: CryptoFinding[] }> = ({ findings }) => {
  const [quantumFilter, setQuantumFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return findings.filter((f) => {
      if (quantumFilter !== 'all' && f.quantumSafety !== quantumFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          f.name.toLowerCase().includes(q) ||
          f.relativePath.toLowerCase().includes(q) ||
          f.ecosystem.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [findings, quantumFilter, search]);

  return (
    <div className="card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 14
        }}
      >
        <h3 style={{ margin: 0 }}>Detected Cryptographic Assets ({filtered.length})</h3>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            className="input"
            style={{ minWidth: 220, padding: '8px 12px' }}
            placeholder="Filter by file or algorithm..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="input"
            style={{ minWidth: 180, padding: '8px 12px' }}
            value={quantumFilter}
            onChange={(e) => setQuantumFilter(e.target.value)}
          >
            <option value="all">All Quantum Statuses</option>
            <option value="quantum-vulnerable">Quantum-Vulnerable</option>
            <option value="quantum-weak">Quantum-Weak</option>
            <option value="quantum-safe">Quantum-Safe</option>
            <option value="unknown">Unknown</option>
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Asset / Algorithm</th>
              <th>Location</th>
              <th>Quantum Safety</th>
              <th>Agility</th>
              <th>Severity</th>
              <th>PQC Target / Guidance</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((f) => (
              <tr key={f.id}>
                <td>
                  <strong>{f.name}</strong>
                  <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                    {f.assetType} · {f.primitive} · {f.ecosystem}
                  </div>
                </td>
                <td>
                  <code>
                    {f.relativePath}:{f.line}
                  </code>
                  <code className="snippet" title={f.snippet}>
                    {f.snippet}
                  </code>
                </td>
                <td>
                  <span className={`badge badge-${f.quantumSafety}`}>{f.quantumSafety}</span>
                </td>
                <td>
                  <span className={`badge badge-${f.agility}`}>{f.agility}</span>
                </td>
                <td>
                  <span className={`badge badge-${f.severity}`}>{f.severity}</span>
                </td>
                <td style={{ maxWidth: 280, fontSize: '0.82rem', color: 'var(--muted)' }}>
                  {f.pqcReplacement && (
                    <div style={{ color: 'var(--text)', fontWeight: 600, marginBottom: 4 }}>
                      Target: {f.pqcReplacement}
                    </div>
                  )}
                  {f.recommendation}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)', padding: 24 }}>
                  No matching cryptographic assets found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
