import React, { useState } from 'react';
import { ArrowRight, Menu, ShieldCheck, X } from 'lucide-react';
import type { CryptoFinding as CoreCryptoFinding } from '@quantumizers/agilcrypt/browser';
import { ScanResult } from './types';
import {
  scanDirectoryHandleInBrowser,
  scanFileListInBrowser,
  scanSampleInBrowser
} from './browserScanner';
import { LandingPage } from './components/LandingPage';
import { ScanInput } from './components/ScanInput';
import { SummaryCards } from './components/SummaryCards';
import { FindingsTable } from './components/FindingsTable';
import { AgilityPanel } from './components/AgilityPanel';
import { CbomViewer } from './components/CbomViewer';
import { SdkGuide } from './components/SdkGuide';
import { ExamplesPage } from './components/ExamplesPage';
import { AboutPqcPage } from './components/AboutPqcPage';
import { ChangelogPage } from './components/ChangelogPage';

type Page = 'home' | 'examples' | 'scanner' | 'sdk' | 'about' | 'changelog';
type ScannerTab = 'findings' | 'agility' | 'cbom';

export function App() {
  const [page, setPage] = useState<Page>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [activeTab, setActiveTab] = useState<ScannerTab>('findings');

  const navigate = (nextPage: Page) => {
    setPage(nextPage);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePickDirectory = async () => {
    setError(null);
    try {
      const picker = (
        window as unknown as {
          showDirectoryPicker: () => Promise<FileSystemDirectoryHandle>;
        }
      ).showDirectoryPicker;
      const dirHandle = await picker();
      setLoading(true);
      const scanResult = await scanDirectoryHandleInBrowser(dirHandle);
      setResult(scanResult);
      setPage('scanner');
      setActiveTab('findings');
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setError(err instanceof Error ? err.message : 'Unable to read selected directory.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilesSelected = async (files: FileList) => {
    setLoading(true);
    setError(null);
    try {
      const scanResult = await scanFileListInBrowser(files);
      setResult(scanResult);
      setPage('scanner');
      setActiveTab('findings');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to scan selected files.');
    } finally {
      setLoading(false);
    }
  };

  const handleScanSample = () => {
    setError(null);
    const scanResult = scanSampleInBrowser();
    setResult(scanResult);
    setPage('scanner');
    setActiveTab('findings');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: Array<{ id: Page; label: string }> = [
    { id: 'home', label: 'Home' },
    { id: 'examples', label: 'Examples' },
    { id: 'scanner', label: 'Scanner' },
    { id: 'sdk', label: 'SDK & Steps' },
    { id: 'about', label: 'About PQC' },
    { id: 'changelog', label: 'Changelog' }
  ];

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <button type="button" className="brand" onClick={() => navigate('home')}>
            <span className="brand-mark">
              <ShieldCheck size={19} />
            </span>
            <span className="brand-title">AGILCRYPT</span>
          </button>

          <nav className="nav" aria-label="Primary Navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-btn ${page === item.id ? 'active' : ''}`}
                onClick={() => navigate(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="header-actions">
            <button type="button" className="nav-cta" onClick={() => navigate('scanner')}>
              Get Started
              <ArrowRight size={14} />
            </button>
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        <div className={`mobile-drawer ${mobileMenuOpen ? 'open' : ''}`}>
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-btn ${page === item.id ? 'active' : ''}`}
              onClick={() => navigate(item.id)}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            className="btn btn-primary"
            style={{ marginTop: 6 }}
            onClick={() => navigate('scanner')}
          >
            Get Started
            <ArrowRight size={14} />
          </button>
        </div>
      </header>

      <main className="container">
        {page === 'home' && (
          <LandingPage
            onOpenScanner={() => navigate('scanner')}
            onOpenExamples={() => navigate('examples')}
            onOpenSdk={() => navigate('sdk')}
          />
        )}

        {page === 'scanner' && (
          <>
            <ScanInput
              onPickDirectory={handlePickDirectory}
              onFilesSelected={handleFilesSelected}
              onScanSample={handleScanSample}
              loading={loading}
            />

            {error && <div className="error-banner">{error}</div>}

            {result ? (
              <>
                <SummaryCards result={result} />

                <div className="tabs">
                  <button
                    type="button"
                    className={`tab ${activeTab === 'findings' ? 'active' : ''}`}
                    onClick={() => setActiveTab('findings')}
                  >
                    Findings ({result.findings.length})
                  </button>
                  <button
                    type="button"
                    className={`tab ${activeTab === 'agility' ? 'active' : ''}`}
                    onClick={() => setActiveTab('agility')}
                  >
                    Crypto-Agility &amp; PQC Plan
                  </button>
                  <button
                    type="button"
                    className={`tab ${activeTab === 'cbom' ? 'active' : ''}`}
                    onClick={() => setActiveTab('cbom')}
                  >
                    CycloneDX 1.6 CBOM &amp; SARIF
                  </button>
                </div>

                {activeTab === 'findings' && <FindingsTable findings={result.findings} />}
                {activeTab === 'agility' && <AgilityPanel report={result.agilityReport} />}
                {activeTab === 'cbom' && (
                  <CbomViewer
                    cbom={result.cbom}
                    findings={result.findings as unknown as CoreCryptoFinding[]}
                    projectName={result.projectName}
                  />
                )}
              </>
            ) : (
              <div className="empty-state">
                <h3 style={{ marginTop: 0 }}>Scan a Local Project Directly in Your Browser</h3>
                <p style={{ color: 'var(--muted)', maxWidth: 540, margin: '8px auto 16px' }}>
                  Click <strong>Select Project Folder</strong> to analyze any repository on your
                  computer without uploading code, or click <strong>Scan Sample App</strong> to
                  preview a report.
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-primary" onClick={handleScanSample}>
                    Scan Sample App Now
                  </button>
                  <button type="button" className="btn" onClick={() => navigate('examples')}>
                    View Examples
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {page === 'examples' && <ExamplesPage onRunSampleScan={handleScanSample} />}

        {page === 'sdk' && <SdkGuide onRunSampleScan={handleScanSample} />}

        {page === 'about' && (
          <AboutPqcPage
            onOpenScanner={() => navigate('scanner')}
            onOpenChangelog={() => navigate('changelog')}
          />
        )}

        {page === 'changelog' && <ChangelogPage />}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-copy">
            <strong>AGILCRYPT v0.2.0</strong> · &copy; {new Date().getFullYear()}{' '}
            <strong>Quantumizers</strong> &amp; <strong>Ojanvu Quantum Labs</strong>. All rights
            reserved. Open Source under the MIT License.
          </div>
          <div className="footer-links">
            <button
              type="button"
              className="footer-link"
              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
              onClick={() => navigate('changelog')}
            >
              Changelog
            </button>
            <a
              className="footer-link"
              href="https://www.npmjs.com/package/@quantumizers/agilcrypt"
              target="_blank"
              rel="noreferrer"
            >
              npm (@quantumizers/agilcrypt)
            </a>
            <a
              className="footer-link"
              href="https://pypi.org/project/agilcrypt/"
              target="_blank"
              rel="noreferrer"
            >
              PyPI (agilcrypt)
            </a>
            <a
              className="footer-link"
              href="https://github.com/sivakumarpinnasi/agilcrypt"
              target="_blank"
              rel="noreferrer"
            >
              GitHub Repository
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}

export default App;
