import React, { memo } from "react";
import { PROFILE } from "../../data/profile";
import { DocumentIcon, MoonIcon, SunIcon } from "../icons";
import "./styles.css";

interface NavbarProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenResume: () => void;
}

const Navbar: React.FC<NavbarProps> = ({
  isDark,
  onToggleTheme,
  onOpenResume
}) => {
  return (
    <header className="nav-wrapper">
      <nav className="nav-bar" aria-label="Primary navigation">
        <a
          href="#home"
          className="nav-brand"
          aria-label={`${PROFILE.name} home`}
        >
          <span className="nav-monogram" aria-hidden="true">
            {PROFILE.initials}
          </span>
          <span className="nav-brand-text">
            <span className="nav-brand-name">{PROFILE.name}</span>
            <span className="nav-brand-role">{PROFILE.headlineRole}</span>
          </span>
        </a>

        <div className="nav-actions">
          <button
            type="button"
            className="nav-theme-btn"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            <span className="nav-theme-icon">
              {isDark ? <SunIcon size={15} /> : <MoonIcon size={15} />}
            </span>
            <span className="nav-theme-label">{isDark ? "Light" : "Dark"}</span>
          </button>

          <button
            type="button"
            className="nav-resume-btn"
            onClick={onOpenResume}
          >
            <DocumentIcon size={15} />
            <span>Resume</span>
          </button>
        </div>
      </nav>
    </header>
  );
};

export default memo(Navbar);
