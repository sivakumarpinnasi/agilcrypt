import React, { useEffect, useState } from 'react';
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
import { MigrationImpactPanel } from './components/MigrationImpactPanel';
import { SdkGuide } from './components/SdkGuide';
import { ExamplesPage } from './components/ExamplesPage';
import { AboutPqcPage } from './components/AboutPqcPage';
import { ChangelogPage } from './components/ChangelogPage';
import { CycloneDxPage } from './components/CycloneDxPage';
import { PqcTopicPage, type PqcTopicId } from './components/PqcTopicPage';

type Page =
  | 'home'
  | 'examples'
  | 'scanner'
  | 'sdk'
  | 'about'
  | 'cyclonedx'
  | 'changelog'
  | 'pqc-hndl'
  | 'pqc-classical'
  | 'pqc-agility'
  | 'pqc-standards';
type ScannerTab = 'findings' | 'agility' | 'impact' | 'cbom';

const PAGE_TO_PATH: Record<Page, string> = {
  home: '/',
  examples: '/examples',
  scanner: '/scanner',
  sdk: '/sdk',
  about: '/about',
  cyclonedx: '/cyclonedx',
  changelog: '/changelog',
  'pqc-hndl': '/pqc/harvest-now-decrypt-later',
  'pqc-classical': '/pqc/classical-algorithms',
  'pqc-agility': '/pqc/crypto-agility',
  'pqc-standards': '/pqc/standards'
};

const TOPIC_TO_PAGE: Record<PqcTopicId, Page> = {
  hndl: 'pqc-hndl',
  classical: 'pqc-classical',
  agility: 'pqc-agility',
  standards: 'pqc-standards'
};

function getPageFromPathname(pathname: string): Page {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const entry = (Object.entries(PAGE_TO_PATH) as Array<[Page, string]>).find(
    ([, path]) => path === clean
  );
  return entry ? entry[0] : 'home';
}

export function App() {
  const [page, setPage] = useState<Page>(() => getPageFromPathname(window.location.pathname));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [activeTab, setActiveTab] = useState<ScannerTab>('findings');

  useEffect(() => {
    const onPopState = () => {
      setPage(getPageFromPathname(window.location.pathname));
      setMobileMenuOpen(false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (nextPage: Page) => {
    const targetUrl = PAGE_TO_PATH[nextPage];
    if (window.location.pathname !== targetUrl) {
      window.history.pushState({}, '', targetUrl);
    }
    setPage(nextPage);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, nextPage: Page) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    navigate(nextPage);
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
      navigate('scanner');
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
      navigate('scanner');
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
    navigate('scanner');
    setActiveTab('findings');
  };

  const navItems: Array<{ id: Page; label: string }> = [
    { id: 'home', label: 'Home' },
    { id: 'examples', label: 'Examples' },
    { id: 'scanner', label: 'Scanner' },
    { id: 'sdk', label: 'SDK & Steps' },
    { id: 'about', label: 'About PQC' },
    { id: 'cyclonedx', label: 'CycloneDX' },
    { id: 'changelog', label: 'Changelog' }
  ];

  const activeTopicId: PqcTopicId | null =
    page === 'pqc-hndl'
      ? 'hndl'
      : page === 'pqc-classical'
      ? 'classical'
      : page === 'pqc-agility'
      ? 'agility'
      : page === 'pqc-standards'
      ? 'standards'
      : null;

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a
            href={PAGE_TO_PATH.home}
            className="brand"
            style={{ textDecoration: 'none' }}
            onClick={(e) => handleLinkClick(e, 'home')}
          >
            <span className="brand-mark">
              <ShieldCheck size={19} />
            </span>
            <span>
              <span className="brand-title">AGILCRYPT</span>
              <span className="brand-sub">By Quantumizers</span>
            </span>
          </a>

          <nav className="nav" aria-label="Primary Navigation">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={PAGE_TO_PATH[item.id]}
                className={`nav-btn ${page === item.id ? 'active' : ''}`}
                style={{ textDecoration: 'none' }}
                onClick={(e) => handleLinkClick(e, item.id)}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <a
              href={PAGE_TO_PATH.scanner}
              className="nav-cta"
              style={{ textDecoration: 'none' }}
              onClick={(e) => handleLinkClick(e, 'scanner')}
            >
              Get Started
              <ArrowRight size={14} />
            </a>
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
            <a
              key={item.id}
              href={PAGE_TO_PATH[item.id]}
              className={`nav-btn ${page === item.id ? 'active' : ''}`}
              style={{ textDecoration: 'none' }}
              onClick={(e) => handleLinkClick(e, item.id)}
            >
              {item.label}
            </a>
          ))}
          <a
            href={PAGE_TO_PATH.scanner}
            className="btn btn-primary"
            style={{ marginTop: 6, textDecoration: 'none' }}
            onClick={(e) => handleLinkClick(e, 'scanner')}
          >
            Get Started
            <ArrowRight size={14} />
          </a>
        </div>
      </header>

      <main className="container">
        {page === 'home' && (
          <LandingPage
            onOpenScanner={() => navigate('scanner')}
            onOpenExamples={() => navigate('examples')}
            onOpenSdk={() => navigate('sdk')}
            onOpenTopic={(topic) => navigate(TOPIC_TO_PAGE[topic])}
          />
        )}

        {activeTopicId && (
          <PqcTopicPage
            topicId={activeTopicId}
            onSelectTopic={(topic) => navigate(TOPIC_TO_PAGE[topic])}
            onBackHome={() => navigate('home')}
            onOpenScanner={() => navigate('scanner')}
            onOpenExamples={() => navigate('examples')}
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
                    className={`tab ${activeTab === 'impact' ? 'active' : ''}`}
                    onClick={() => setActiveTab('impact')}
                  >
                    Migration Impact &amp; Consequences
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
                {activeTab === 'impact' && <MigrationImpactPanel findings={result.findings} />}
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
                  <a
                    href={PAGE_TO_PATH.examples}
                    className="btn"
                    style={{ textDecoration: 'none' }}
                    onClick={(e) => handleLinkClick(e, 'examples')}
                  >
                    View Examples
                  </a>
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
            onOpenCycloneDx={() => navigate('cyclonedx')}
          />
        )}

        {page === 'cyclonedx' && (
          <CycloneDxPage
            onOpenScanner={() => navigate('scanner')}
            onOpenSdk={() => navigate('sdk')}
          />
        )}

        {page === 'changelog' && <ChangelogPage />}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-copy">
            <strong>AGILCRYPT v0.2.0</strong> · &copy; {new Date().getFullYear()}{' '}
            <strong>Quantumizers</strong>. All rights reserved. Open Source under the MIT License.
          </div>
          <div className="footer-links">
            <a
              className="footer-link"
              href={PAGE_TO_PATH.changelog}
              onClick={(e) => handleLinkClick(e, 'changelog')}
            >
              Changelog
            </a>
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
