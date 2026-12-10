import React from 'react';
import { ArrowRight, Clock, Cpu, Layers, Lock, ShieldCheck } from 'lucide-react';

interface AboutPqcPageProps {
  onOpenScanner: () => void;
  onOpenChangelog: () => void;
}

export const AboutPqcPage: React.FC<AboutPqcPageProps> = ({
  onOpenScanner,
  onOpenChangelog
}) => {
  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <span className="badge badge-info">Post-Quantum Cryptography</span>
          <span className="badge badge-online">NIST FIPS 203 / 204 / 205</span>
        </div>
        <h2 style={{ margin: '0 0 8px', fontSize: '1.4rem', fontFamily: 'var(--font-display)' }}>
          About PQC, CBOM &amp; Crypto-Agility
        </h2>
        <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.92rem', maxWidth: 780 }}>
          AGILCRYPT helps engineering and security teams inventory cryptography across their source
          code, measure how easily algorithms can be swapped, and migrate away from
          quantum-vulnerable primitives before large-scale quantum computers arrive.
        </p>
      </div>

      <div className="why-grid">
        <div className="why-card" style={{ cursor: 'default' }}>
          <div className="why-icon-box">
            <Clock size={20} />
          </div>
          <div className="why-card-body">
            <h3>Harvest Now, Decrypt Later</h3>
            <p>
              Encrypted TLS traffic, backups, and archives captured today can be stored and
              decrypted once cryptographically relevant quantum computers exist. Long-lived secrets
              are already at risk today.
            </p>
          </div>
        </div>

        <div className="why-card" style={{ cursor: 'default' }}>
          <div className="why-icon-box">
            <Lock size={20} />
          </div>
          <div className="why-card-body">
            <h3>Shor&apos;s &amp; Grover&apos;s Algorithms</h3>
            <p>
              Shor&apos;s algorithm breaks RSA, ECDSA, ECDH, Ed25519, and Diffie-Hellman. Grover&apos;s
              algorithm halves symmetric security—requiring AES-256 and SHA-256/SHA-384+.
            </p>
          </div>
        </div>

        <div className="why-card" style={{ cursor: 'default' }}>
          <div className="why-icon-box">
            <Cpu size={20} />
          </div>
          <div className="why-card-body">
            <h3>Crypto-Agility First</h3>
            <p>
              Hardcoded algorithm strings in codebases slow down security migrations for years.
              Externalizing algorithms behind configuration and provider interfaces lets you swap
              primitives safely.
            </p>
          </div>
        </div>

        <div className="why-card" style={{ cursor: 'default' }}>
          <div className="why-icon-box">
            <Layers size={20} />
          </div>
          <div className="why-card-body">
            <h3>CycloneDX 1.6 CBOM &amp; SARIF</h3>
            <p>
              Standardize your cryptographic inventory with OWASP CycloneDX 1.6 CBOMs and export
              SARIF 2.1.0 reports directly into CI/CD and GitHub Code Scanning.
            </p>
          </div>
        </div>
      </div>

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
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ShieldCheck size={22} />
            <div>
              <strong>Built by Quantumizers &amp; Ojanvu Quantum Labs</strong>
              <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
                100% open-source (MIT) across Browser, Node.js, and Python.
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn" onClick={onOpenChangelog}>
              View Changelog
            </button>
            <button type="button" className="btn btn-primary" onClick={onOpenScanner}>
              Open Browser Scanner
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
