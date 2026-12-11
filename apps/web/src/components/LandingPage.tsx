import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Boxes,
  Clock,
  Code2,
  Cpu,
  Laptop,
  Rocket,
  Shield,
  ShieldCheck
} from 'lucide-react';

import type { PqcTopicId } from './PqcTopicPage';

interface LandingPageProps {
  onOpenScanner: () => void;
  onOpenExamples: () => void;
  onOpenSdk: () => void;
  onOpenTopic: (topic: PqcTopicId) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenScanner,
  onOpenExamples,
  onOpenSdk,
  onOpenTopic
}) => {
  return (
    <div className="landing">
      {/* B. Dark Hero Section */}
      <section className="hero">
        <div className="hero-content" style={{ maxWidth: 640 }}>
          <div className="hero-eyebrow">
            <span>• Open Source</span>
            <span>• MIT License</span>
            <span>• Client-Side</span>
          </div>

          <h1 className="hero-title">
            Know Your Cryptography. Prepare for Quantum.
          </h1>

          <p className="hero-subtitle">
            <strong>Cryptographic discovery. Crypto-agility intelligence. Post-quantum readiness.</strong>{' '}
            Generate CycloneDX 1.6 CBOMs, score crypto-agility, and audit source code directly in
            your browser—with zero uploads.
          </p>

          <div className="hero-actions">
            <button type="button" className="btn btn-white" onClick={onOpenScanner}>
              Start Scanning
              <ArrowRight size={15} />
            </button>
            <button type="button" className="btn btn-dark-outline" onClick={onOpenExamples}>
              <BookOpen size={15} />
              Browse Examples
            </button>
            <button type="button" className="btn btn-dark-outline" onClick={onOpenSdk}>
              <Shield size={15} />
              Explore SDKs
            </button>
          </div>
        </div>
      </section>

      {/* C. Why Migrate to PQC */}
      <section id="about-pqc" className="section">
        <div className="section-header">
          <h2>Why Migrate to Post-Quantum Cryptography (PQC) as Early as Possible?</h2>
          <p>
            Quantum computers could break today&apos;s encryption. Preparing now helps you stay
            secure in the future.
          </p>
        </div>

        <div className="learn-card">
          <button type="button" className="learn-row" onClick={() => onOpenTopic('hndl')}>
            <div className="why-icon-box">
              <Clock size={20} strokeWidth={1.75} />
            </div>
            <div className="why-card-body">
              <h3>1. Encryption Data Becoming Risky Today</h3>
              <p>
                Adversaries can harvest encrypted data now and decrypt it later once quantum
                computers mature, putting long-lived sensitive data at risk today.
              </p>
            </div>
            <ArrowRight size={16} className="why-arrow" />
          </button>

          <button type="button" className="learn-row" onClick={() => onOpenTopic('classical')}>
            <div className="why-icon-box">
              <Shield size={20} strokeWidth={1.75} />
            </div>
            <div className="why-card-body">
              <h3>2. Classical Algorithms May Become Obsolete</h3>
              <p>
                Algorithms like RSA, ECDSA, and ECDH are vulnerable to Shor&apos;s algorithm, making
                post-quantum and hybrid solutions essential.
              </p>
            </div>
            <ArrowRight size={16} className="why-arrow" />
          </button>

          <button type="button" className="learn-row" onClick={() => onOpenTopic('agility')}>
            <div className="why-icon-box">
              <Cpu size={20} strokeWidth={1.75} />
            </div>
            <div className="why-card-body">
              <h3>3. Upgrade Now, Stay Ahead</h3>
              <p>
                Cryptographic migrations take years. Building Crypto-Agility early prepares your
                applications and infrastructure for long-term security.
              </p>
            </div>
            <ArrowRight size={16} className="why-arrow" />
          </button>

          <button type="button" className="learn-row" onClick={() => onOpenTopic('standards')}>
            <div className="why-icon-box">
              <Boxes size={20} strokeWidth={1.75} />
            </div>
            <div className="why-card-body">
              <h3>4. PQC Standards Are Evolving</h3>
              <p>
                NIST (FIPS 203/204/205: ML-KEM, ML-DSA, SLH-DSA) and CycloneDX 1.6 CBOMs are
                standardizing post-quantum readiness across the industry.
              </p>
            </div>
            <ArrowRight size={16} className="why-arrow" />
          </button>
        </div>
      </section>

      {/* D. PQC Readiness Roadmap */}
      <section className="section">
        <div className="section-header">
          <div className="section-header-rule">
            <span className="section-rule-line" aria-hidden="true" />
            <h2>From Classical to PQC Readiness in Four Steps</h2>
          </div>
          <p>
            A structured path to prepare for the quantum future, from discovery to implementation.
          </p>
        </div>

        <div className="roadmap-wrap">
          <div className="roadmap-line" aria-hidden="true" />
          <div className="roadmap-grid">
            <div className="roadmap-card">
              <span className="step-pill">Step 1</span>
              <BookOpen size={20} strokeWidth={1.75} />
              <h3>Basics of PQC &amp; CBOM</h3>
              <p>
                Understand quantum threats and inventory every algorithm, key, and certificate with
                a CycloneDX 1.6 CBOM.
              </p>
            </div>

            <div className="roadmap-card">
              <span className="step-pill">Step 2</span>
              <Code2 size={20} strokeWidth={1.75} />
              <h3>Implement &amp; Experiment</h3>
              <p>
                Scan repositories using our Browser Scanner, Node.js library, or zero-dependency
                Python SDK.
              </p>
            </div>

            <div className="roadmap-card">
              <span className="step-pill">Step 3</span>
              <ShieldCheck size={20} strokeWidth={1.75} />
              <h3>Evaluate Security</h3>
              <p>
                Measure your Crypto-Agility score, separate hardcoded calls, and flag
                quantum-vulnerable RSA/ECC.
              </p>
            </div>

            <div className="roadmap-card">
              <span className="step-pill">Step 4</span>
              <Rocket size={20} strokeWidth={1.75} />
              <h3>Adopt for the Future</h3>
              <p>
                Externalize crypto configuration and transition smoothly to NIST ML-KEM, ML-DSA,
                and AES-256-GCM.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* E. Developer Features */}
      <section className="section">
        <div className="section-header">
          <h2>Built for Developers, Privacy &amp; Automation</h2>
          <p>
            Powerful open-source tools and SDKs to help you build secure, crypto-agile
            applications.
          </p>
        </div>

        <div className="dev-grid">
          <button type="button" className="dev-card" onClick={onOpenScanner}>
            <div className="why-icon-box">
              <Laptop size={20} strokeWidth={1.75} />
            </div>
            <div>
              <h3>Browser-Driven with GUI</h3>
              <p>
                Scan local project folders directly in browser memory via the File System Access
                API—zero server or code uploads.
              </p>
            </div>
          </button>

          <button type="button" className="dev-card" onClick={onOpenSdk}>
            <div className="why-icon-box">
              <Code2 size={20} strokeWidth={1.75} />
            </div>
            <div>
              <h3>Published on npm (@quantumizers/agilcrypt)</h3>
              <p>
                Install <code className="mono">npm i @quantumizers/agilcrypt</code> for Node.js,{' '}
                <code className="mono">@quantumizers/agilcrypt/browser</code>, and{' '}
                <code className="mono">agilcrypt-cli</code>.
              </p>
            </div>
          </button>

          <button type="button" className="dev-card" onClick={onOpenSdk}>
            <div className="why-icon-box">
              <Shield size={20} strokeWidth={1.75} />
            </div>
            <div>
              <h3>Zero-Dependency Python SDK</h3>
              <p>
                A lightweight pure-Python toolkit (<code className="mono">agilcrypt</code>) and{' '}
                <code className="mono">agilcrypt-cli</code> for researchers and automation.
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* F. Final Dark CTA */}
      <section className="cta-banner">
        <svg
          className="cta-wave"
          viewBox="0 0 1200 220"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 150 C 240 90, 460 200, 720 130 C 940 70, 1080 160, 1200 110 L 1200 220 L 0 220 Z"
            fill="rgba(100, 124, 255, 0.25)"
          />
          <path
            d="M0 180 C 300 130, 520 210, 820 155 C 1020 115, 1120 175, 1200 145"
            stroke="rgba(255, 255, 255, 0.25)"
            strokeWidth="1.2"
            fill="none"
          />
        </svg>

        <div className="cta-banner-text">
          <h2>Ready to Explore Post-Quantum Cryptography?</h2>
          <p>Learn. Experiment. Build a secure tomorrow.</p>
        </div>

        <button
          type="button"
          className="btn btn-white"
          style={{ position: 'relative', zIndex: 2 }}
          onClick={onOpenScanner}
        >
          Start Your Journey
          <ArrowRight size={15} />
        </button>
      </section>
    </div>
  );
};
