import React, { memo, useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { PROFILE } from "../../data/profile";
import { DocumentIcon, DownloadIcon, CopyIcon } from "../icons";
import "./styles.css";

interface HeroProps {
  downloadUrl: string;
  onOpenResume: () => void;
  onCopyLink: () => void;
}

const Hero: React.FC<HeroProps> = ({ downloadUrl, onOpenResume, onCopyLink }) => {
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % PROFILE.roles.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, []);

  const primaryLinks = PROFILE.socials.filter((s) => s.tier === "primary");
  const secondaryLinks = PROFILE.socials.filter((s) => s.tier === "secondary");

  return (
    <section id="home" className="hero-section" aria-labelledby="hero-heading">
      {/* Left: Identity */}
      <div className="hero-identity">
        <div className="hero-status-pill">
          <span className="status-dot" aria-hidden="true" />
          <span>{PROFILE.statusLabel}</span>
        </div>

        <h1 id="hero-heading" className="hero-title">
          <span className="hero-greeting">Hi, I&apos;m</span>
          <span className="hero-name">{PROFILE.name}</span>
        </h1>

        <div className="hero-role-row" aria-live="polite">
          <span className="hero-role-caret">&gt;_</span>
          <span key={roleIndex} className="hero-role-text">{PROFILE.roles[roleIndex]}</span>
        </div>

        <p className="hero-summary">{PROFILE.summary}</p>

        <div className="hero-cta-row">
          <button type="button" className="btn-primary" onClick={onOpenResume} aria-label="View interactive resume">
            <DocumentIcon size={16} />
            <span>View Resume</span>
          </button>
          <a href={downloadUrl} download={`${PROFILE.name}_Resume.pdf`} target="_blank" rel="noopener noreferrer" className="btn-secondary" aria-label="Download PDF resume">
            <DownloadIcon size={15} />
            <span>Download</span>
          </a>
          <button type="button" className="btn-secondary" onClick={onCopyLink} aria-label="Copy portfolio link">
            <CopyIcon size={14} />
            <span>Copy Link</span>
          </button>
        </div>
      </div>

      {/* Right: Skill pillars + Socials */}
      <div className="hero-panel">
        <div className="pillars-grid">
          {PROFILE.pillars.map((p) => (
            <div key={p.id} className={`pillar-chip pillar-${p.tone}`}>
              <span className="pillar-chip-index">{p.index}</span>
              <div className="pillar-chip-body">
                <span className="pillar-chip-title">{p.title}</span>
                <span className="pillar-chip-sub">{p.subtitle}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="hero-socials-block">
          <span className="socials-label">Connect</span>
          <div className="socials-row">
            {primaryLinks.map((s) => (
              <a key={s.id} href={s.href} target="_blank" rel="noopener noreferrer"
                className="social-btn social-primary"
                aria-label={`${s.label} (${s.handle})`}
                style={{ "--s-tint": s.pastelTint } as React.CSSProperties}
              >
                <FontAwesomeIcon icon={s.icon} />
                <span className="social-btn-label">{s.label}</span>
              </a>
            ))}
            {secondaryLinks.map((s) => (
              <a key={s.id} href={s.href} target="_blank" rel="noopener noreferrer"
                className="social-btn social-secondary"
                aria-label={`${s.label} (${s.handle})`}
              >
                <FontAwesomeIcon icon={s.icon} />
              </a>
            ))}
          </div>
        </div>

        <div className="hero-tech-chips">
          {PROFILE.standards.map((s) => (
            <span key={s} className="tech-chip">{s}</span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default memo(Hero);
