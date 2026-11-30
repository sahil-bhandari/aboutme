import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import Background from "./components/background";
import Hero from "./components/hero";
import Navbar from "./components/navbar";
import ResumeModal, { getResumeUrls } from "./components/resumeviewer";
import Toast from "./components/toast";
import { PROFILE } from "./data/profile";
import { useTheme } from "./hooks/useTheme";

function App() {
  const { isDark, toggleTheme } = useTheme();

  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2600);
  }, []);

  useEffect(() => {
    return () => { if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current); };
  }, []);

  const { downloadUrl } = useMemo(() => getResumeUrls(PROFILE.resumeUrl), []);

  const handleOpenResume = useCallback(() => setIsResumeOpen(true), []);
  const handleCloseResume = useCallback(() => setIsResumeOpen(false), []);

  const handleCopyLink = useCallback(async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(PROFILE.portfolioUrl);
        notify("Portfolio link copied");
      }
    } catch {
      notify("Unable to copy link");
    }
  }, [notify]);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">Skip to main content</a>

      <div className="top-accent-line" aria-hidden="true" />

      <Background isDark={isDark} />

      <main id="main-content" className="app-main">
        <Navbar isDark={isDark} onToggleTheme={toggleTheme} onOpenResume={handleOpenResume} />

        <Hero downloadUrl={downloadUrl} onOpenResume={handleOpenResume} onCopyLink={handleCopyLink} />

        <footer className="site-footer">
          <span>&copy; {new Date().getFullYear()} {PROFILE.name}</span>
        </footer>
      </main>

      <ResumeModal isOpen={isResumeOpen} onClose={handleCloseResume} resumeUrl={PROFILE.resumeUrl} name={PROFILE.name} onNotify={notify} />
      <Toast message={toastMessage} />
    </div>
  );
}

export default App;
