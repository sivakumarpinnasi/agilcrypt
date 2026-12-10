import React, { useMemo, useState } from 'react';
import { Copy, Download, Check } from 'lucide-react';
import { generateSarifReport, type CryptoFinding } from '@quantumizers/agilcrypt/browser';

interface CbomViewerProps {
  cbom: Record<string, unknown>;
  findings: CryptoFinding[];
  projectName: string;
}

export const CbomViewer: React.FC<CbomViewerProps> = ({ cbom, findings, projectName }) => {
  const [format, setFormat] = useState<'cbom' | 'sarif'>('cbom');
  const [copied, setCopied] = useState(false);

  const formatted = useMemo(() => {
    const data = format === 'cbom' ? cbom : generateSarifReport(findings);
    return JSON.stringify(data, null, 2);
  }, [cbom, findings, format]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(formatted);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([formatted], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download =
      format === 'cbom'
        ? `${projectName || 'project'}.cbom.cdx.json`
        : `${projectName || 'project'}.sarif.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 14,
          flexWrap: 'wrap',
          gap: 10
        }}
      >
        <div>
          <h3 style={{ margin: 0 }}>
            {format === 'cbom' ? 'CycloneDX 1.6 CBOM' : 'SARIF 2.1.0 Security Report'}
          </h3>
          <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
            {format === 'cbom'
              ? 'Machine-readable Cryptography Bill of Materials (JSON)'
              : 'GitHub Code Scanning & CI/CD compatible SARIF 2.1.0 output'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn ${format === 'cbom' ? 'btn-primary' : ''}`}
            onClick={() => setFormat('cbom')}
          >
            CycloneDX 1.6
          </button>
          <button
            type="button"
            className={`btn ${format === 'sarif' ? 'btn-primary' : ''}`}
            onClick={() => setFormat('sarif')}
          >
            SARIF 2.1.0
          </button>
          <button type="button" className="btn" onClick={handleCopy}>
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? 'Copied' : 'Copy JSON'}
          </button>
          <button type="button" className="btn btn-primary" onClick={handleDownload}>
            <Download size={15} />
            Download {format === 'cbom' ? '.cdx.json' : '.sarif.json'}
          </button>
        </div>
      </div>

      <pre className="code-block" style={{ maxHeight: 540 }}>
        {formatted}
      </pre>
    </div>
  );
};
