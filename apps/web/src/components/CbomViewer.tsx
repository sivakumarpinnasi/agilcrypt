import React, { useState } from 'react';
import { Copy, Download, Check } from 'lucide-react';

interface CbomViewerProps {
  cbom: Record<string, unknown>;
  projectName: string;
}

export const CbomViewer: React.FC<CbomViewerProps> = ({ cbom, projectName }) => {
  const [copied, setCopied] = useState(false);
  const formatted = JSON.stringify(cbom, null, 2);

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
    a.download = `${projectName || 'project'}.cbom.cdx.json`;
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
          <h3 style={{ margin: 0 }}>CycloneDX 1.6 CBOM</h3>
          <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
            Machine-readable Cryptography Bill of Materials (JSON)
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn" onClick={handleCopy}>
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? 'Copied' : 'Copy JSON'}
          </button>
          <button type="button" className="btn btn-primary" onClick={handleDownload}>
            <Download size={15} />
            Download .cdx.json
          </button>
        </div>
      </div>

      <pre className="code-block" style={{ maxHeight: 540 }}>
        {formatted}
      </pre>
    </div>
  );
};
