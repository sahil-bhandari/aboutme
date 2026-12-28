import React, { memo, useCallback, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { PROFILE } from "../../data/profile";
import {
  CheckIcon,
  CopyIcon,
  DocumentIcon,
  DownloadIcon,
  ExternalLinkIcon
} from "../icons";
import "./styles.css";

interface HeroProps {
  downloadUrl: string;
  linkCopied: boolean;
  onOpenResume: () => void;
  onCopyLink: () => void;
}

type MobileTab = "overview" | "details";

const SWIPE_THRESHOLD_PX = 42;

export const getHumanGreeting = (date: Date = new Date()): string => {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return "Good morning, I'm";
  if (hour >= 12 && hour < 17) return "Good afternoon, I'm";
  if (hour >= 17 && hour < 21) return "Good evening, I'm";
  return "Hello, I'm";
};

const Hero: React.FC<HeroProps> = ({
  downloadUrl,
  linkCopied,
  onOpenResume,
  onCopyLink
}) => {
  const [mobileTab, setMobileTab] = useState<MobileTab>("overview");
  const [dragOffset, setDragOffset] = useState(0);

  const touchRef = useRef<{
    startX: number;
    startY: number;
    tracking: boolean;
    lockedAxis: "x" | "y" | null;
  }>({
    startX: 0,
    startY: 0,
    tracking: false,
    lockedAxis: null
  });
  const overviewTabRef = useRef<HTMLButtonElement | null>(null);
  const detailsTabRef = useRef<HTMLButtonElement | null>(null);

  const primaryLinks = PROFILE.socials.filter((s) => s.tier === "primary");
  const secondaryLinks = PROFILE.socials.filter((s) => s.tier === "secondary");

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLElement>) => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    touchRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      tracking: true,
      lockedAxis: null
    };
  }, []);

  const handleTouchMove = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      const state = touchRef.current;
      if (!state.tracking || e.touches.length !== 1) return;

      const dx = e.touches[0].clientX - state.startX;
      const dy = e.touches[0].clientY - state.startY;

      if (!state.lockedAxis) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        state.lockedAxis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      }

      if (state.lockedAxis !== "x") return;

      // Subtle resistance at edges
      const atLeftEdge = mobileTab === "overview" && dx > 0;
      const atRightEdge = mobileTab === "details" && dx < 0;
      const clamped =
        atLeftEdge || atRightEdge
          ? dx * 0.22
          : Math.max(-90, Math.min(90, dx * 0.45));
      setDragOffset(clamped);
    },
    [mobileTab]
  );

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      const state = touchRef.current;
      if (!state.tracking) return;
      state.tracking = false;

      const endX = e.changedTouches[0]?.clientX ?? state.startX;
      const endY = e.changedTouches[0]?.clientY ?? state.startY;
      const dx = endX - state.startX;
      const dy = endY - state.startY;

      setDragOffset(0);

      if (
        Math.abs(dx) >= SWIPE_THRESHOLD_PX &&
        Math.abs(dx) > Math.abs(dy) * 1.15
      ) {
        if (dx < 0 && mobileTab === "overview") {
          setMobileTab("details");
        } else if (dx > 0 && mobileTab === "details") {
          setMobileTab("overview");
        }
      }
    },
    [mobileTab]
  );

  const handleTouchCancel = useCallback(() => {
    touchRef.current.tracking = false;
    setDragOffset(0);
  }, []);

  const handleTabKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const activateTab = (tab: MobileTab) => {
        setMobileTab(tab);
        if (tab === "overview") {
          overviewTabRef.current?.focus();
        } else {
          detailsTabRef.current?.focus();
        }
      };

      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        activateTab(mobileTab === "overview" ? "details" : "overview");
      } else if (e.key === "Home") {
        e.preventDefault();
        activateTab("overview");
      } else if (e.key === "End") {
        e.preventDefault();
        activateTab("details");
      }
    },
    [mobileTab]
  );

  const swipeStyle =
    dragOffset !== 0
      ? ({ "--swipe-x": `${dragOffset.toFixed(1)}px` } as React.CSSProperties)
      : undefined;

  return (
    <section
      id="home"
      className={`hero-stage view-${mobileTab}`}
      aria-labelledby="hero-heading"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
      style={swipeStyle}
    >
      {/* Always-pinned Mobile / Folded Cover Segmented Switcher */}
      <div
        className="mobile-view-switch"
        role="tablist"
        aria-label="Portfolio sections"
        onKeyDown={handleTabKeyDown}
      >
        <span
          className={`mobile-switch-thumb ${mobileTab === "details" ? "is-right" : ""}`}
          aria-hidden="true"
        />
        <button
          id="tab-overview"
          ref={overviewTabRef}
          type="button"
          role="tab"
          aria-selected={mobileTab === "overview"}
          aria-controls="panel-overview"
          tabIndex={mobileTab === "overview" ? 0 : -1}
          className={`mobile-switch-btn ${mobileTab === "overview" ? "is-active" : ""}`}
          onClick={() => setMobileTab("overview")}
        >
          Overview
        </button>
        <button
          id="tab-details"
          ref={detailsTabRef}
          type="button"
          role="tab"
          aria-selected={mobileTab === "details"}
          aria-controls="panel-details"
          tabIndex={mobileTab === "details" ? 0 : -1}
          className={`mobile-switch-btn ${mobileTab === "details" ? "is-active" : ""}`}
          onClick={() => setMobileTab("details")}
        >
          Focus &amp; Links
        </button>
      </div>

      {/* Swipeable Content Viewport on Mobile / 2-Column Grid on Desktop */}
      <div className="hero-panels">
        {/* Left Column: Introduction & Actions */}
        <div
          id="panel-overview"
          className="hero-intro"
          role="region"
          aria-labelledby="hero-heading"
        >
          <p className="hero-availability">{PROFILE.statusLabel}</p>

          <h1 id="hero-heading" className="hero-heading">
            <span className="hero-greeting">{getHumanGreeting()}</span>
            <span className="hero-name">{PROFILE.name}</span>
          </h1>

          <p className="hero-role-line">
            {PROFILE.headlineRole} with {PROFILE.subtitleRole}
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
              className={`btn-secondary ${linkCopied ? "is-copied" : ""}`}
              onClick={onCopyLink}
              aria-label="Copy portfolio link"
            >
              {linkCopied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
              <span>{linkCopied ? "Copied!" : "Copy Link"}</span>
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
        <aside
          id="panel-details"
          className="hero-aside"
          aria-label="Focus areas and profiles"
        >
          <div className="aside-card">
            <div className="aside-section">
              <div className="aside-heading-row">
                <span className="aside-heading">Core Focus</span>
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
                      <span className="focus-tags-inline">
                        {pillar.tags.join(" · ")}
                      </span>
                    </div>
                    <p className="focus-detail">{pillar.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="aside-divider" />

            <div className="aside-section">
              <div className="aside-heading-row">
                <span className="aside-heading">Find Me Online</span>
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
                      style={
                        { "--link-tint": s.pastelTint } as React.CSSProperties
                      }
                    >
                      <FontAwesomeIcon icon={s.icon} fixedWidth />
                    </span>
                    <span className="profile-link-text">
                      <span className="profile-link-name">{s.label}</span>
                      <span className="profile-link-handle">{s.handle}</span>
                    </span>
                    <ExternalLinkIcon
                      size={13}
                      className="profile-link-arrow"
                    />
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
      </div>

      {/* Subtle mobile swipe indicator */}
      <div className="mobile-swipe-hint" aria-hidden="true">
        <span
          className={`swipe-dot ${mobileTab === "overview" ? "is-active" : ""}`}
        />
        <span
          className={`swipe-dot ${mobileTab === "details" ? "is-active" : ""}`}
        />
        <span className="swipe-hint-text">Swipe to switch</span>
      </div>
    </section>
  );
};

export default memo(Hero);
