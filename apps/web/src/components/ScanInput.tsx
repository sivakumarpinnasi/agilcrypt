import React, { useRef } from 'react';
import { FolderOpen, FileCode2, Sparkles } from 'lucide-react';

interface ScanInputProps {
  onPickDirectory: () => Promise<void>;
  onFilesSelected: (files: FileList) => Promise<void>;
  onScanSample: () => void;
  loading: boolean;
}

export const ScanInput: React.FC<ScanInputProps> = ({
  onPickDirectory,
  onFilesSelected,
  onScanSample,
  loading
}) => {
  const folderInputRef = useRef<HTMLInputElement>(null);
  const filesInputRef = useRef<HTMLInputElement>(null);

  const supportsDirectoryPicker =
    typeof window !== 'undefined' && 'showDirectoryPicker' in window;

  const handleFolderClick = async () => {
    if (supportsDirectoryPicker) {
      await onPickDirectory();
    } else {
      folderInputRef.current?.click();
    }
  };

  return (
    <div className="card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 14
        }}
      >
        <div>
          <strong style={{ fontSize: '0.96rem' }}>Scan Local Source Code in Your Browser</strong>
          <div style={{ fontSize: '0.83rem', color: 'var(--muted)', marginTop: 2 }}>
            Zero server or network upload — all cryptographic analysis runs locally in browser memory.
          </div>
        </div>

        <div className="scan-bar">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleFolderClick}
            disabled={loading}
          >
            <FolderOpen size={15} />
            {loading ? 'Scanning...' : 'Select Project Folder'}
          </button>

          <button
            type="button"
            className="btn"
            onClick={() => filesInputRef.current?.click()}
            disabled={loading}
          >
            <FileCode2 size={15} />
            Select Files
          </button>

          <button
            type="button"
            className="btn"
            onClick={onScanSample}
            disabled={loading}
          >
            <Sparkles size={15} />
            Scan Sample App
          </button>
        </div>
      </div>

      {/* Hidden inputs for cross-browser folder & file selection */}
      <input
        ref={folderInputRef}
        type="file"
        style={{ display: 'none' }}
        {...({ webkitdirectory: '', directory: '' } as Record<string, string>)}
        multiple
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onFilesSelected(e.target.files);
            e.target.value = '';
          }
        }}
      />

      <input
        ref={filesInputRef}
        type="file"
        style={{ display: 'none' }}
        multiple
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onFilesSelected(e.target.files);
            e.target.value = '';
          }
        }}
      />
    </div>
  );
};
