import React, { memo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { PROFILE } from "../../data/profile";
import {
  CopyIcon,
  DocumentIcon,
  DownloadIcon,
  ExternalLinkIcon
} from "../icons";
import "./styles.css";

interface HeroProps {
  downloadUrl: string;
  onOpenResume: () => void;
  onCopyLink: () => void;
}

type MobileTab = "overview" | "details";

const Hero: React.FC<HeroProps> = ({
  downloadUrl,
  onOpenResume,
  onCopyLink
}) => {
  const [mobileTab, setMobileTab] = useState<MobileTab>("overview");

  const primaryLinks = PROFILE.socials.filter((s) => s.tier === "primary");
  const secondaryLinks = PROFILE.socials.filter((s) => s.tier === "secondary");

  return (
    <section
      id="home"
      className={`hero-stage view-${mobileTab}`}
      aria-labelledby="hero-heading"
    >
      {/* Mobile / Folded Cover Segmented Switcher */}
      <div className="mobile-view-switch" role="tablist" aria-label="Portfolio sections">
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "overview"}
          className={`mobile-switch-btn ${mobileTab === "overview" ? "is-active" : ""}`}
          onClick={() => setMobileTab("overview")}
        >
          Overview
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "details"}
          className={`mobile-switch-btn ${mobileTab === "details" ? "is-active" : ""}`}
          onClick={() => setMobileTab("details")}
        >
          Focus &amp; Links
        </button>
      </div>

      {/* Left Column: Introduction & Actions */}
      <div className="hero-intro">
        <div className="hero-availability">
          <span className="availability-dot" aria-hidden="true" />
          <span>{PROFILE.statusLabel}</span>
        </div>

        <h1 id="hero-heading" className="hero-heading">
          <span className="hero-greeting">Hi, I&apos;m</span>
          <span className="hero-name">{PROFILE.name}</span>
        </h1>

        <p className="hero-role-line">
          {PROFILE.headlineRole} &middot; {PROFILE.subtitleRole}
        </p>

        <p className="hero-bio">{PROFILE.summary}</p>

        <div className="hero-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={onOpenResume}
            aria-label="View interactive resume"
          >
            <DocumentIcon size={16} />
            <span>View Resume</span>
          </button>

          <a
            href={downloadUrl}
            download={`${PROFILE.name}_Resume.pdf`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
            aria-label="Download PDF resume"
          >
            <DownloadIcon size={15} />
            <span>Download PDF</span>
          </a>

          <button
            type="button"
            className="btn-secondary"
            onClick={onCopyLink}
            aria-label="Copy portfolio link"
          >
            <CopyIcon size={15} />
            <span>Copy Link</span>
          </button>
        </div>

        {/* Quick Social Dock shown inline on mobile Overview tab */}
        <div className="mobile-quick-socials" aria-label="Quick social links">
          {PROFILE.socials.map((s) => (
            <a
              key={s.id}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="quick-social-circle"
              aria-label={`${s.label} (${s.handle})`}
              title={s.label}
            >
              <FontAwesomeIcon icon={s.icon} fixedWidth />
            </a>
          ))}
        </div>
      </div>

      {/* Right Column: Focus Areas & Profiles */}
      <aside className="hero-aside" aria-label="Focus areas and profiles">
        <div className="aside-card">
          <div className="aside-section">
            <div className="aside-heading-row">
              <span className="aside-heading">Core Focus</span>
              <span className="aside-meta">4 pillars</span>
            </div>

            <div className="focus-grid">
              {PROFILE.pillars.map((pillar) => (
                <div
                  key={pillar.id}
                  className={`focus-item focus-${pillar.tone}`}
                >
                  <div className="focus-item-top">
                    <span className="focus-dot" aria-hidden="true" />
                    <span className="focus-title">{pillar.title}</span>
                  </div>
                  <p className="focus-detail">{pillar.detail}</p>
                  <div className="focus-tags">
                    {pillar.tags.map((tag) => (
                      <span key={tag} className="focus-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="aside-divider" />

          <div className="aside-section">
            <div className="aside-heading-row">
              <span className="aside-heading">Profiles &amp; Code</span>
              <span className="aside-meta">Verified links</span>
            </div>

            <div className="profiles-primary">
              {primaryLinks.map((s) => (
                <a
                  key={s.id}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="profile-link-card"
                  aria-label={`Visit ${s.label} (${s.handle})`}
                >
                  <span
                    className="profile-link-icon"
                    style={{ "--link-tint": s.pastelTint } as React.CSSProperties}
                  >
                    <FontAwesomeIcon icon={s.icon} fixedWidth />
                  </span>
                  <span className="profile-link-text">
                    <span className="profile-link-name">{s.label}</span>
                    <span className="profile-link-handle">{s.handle}</span>
                  </span>
                  <ExternalLinkIcon size={13} className="profile-link-arrow" />
                </a>
              ))}
            </div>

            <div className="profiles-secondary">
              <span className="profiles-secondary-label">Elsewhere</span>
              <div className="profiles-secondary-list">
                {secondaryLinks.map((s) => (
                  <a
                    key={s.id}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="profile-mini-pill"
                    aria-label={`Visit ${s.label} (${s.handle})`}
                  >
                    <FontAwesomeIcon icon={s.icon} fixedWidth />
                    <span>{s.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </aside>
    </section>
  );
};

export default memo(Hero);
