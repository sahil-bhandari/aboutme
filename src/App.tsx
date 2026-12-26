import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import "./App.css";
import Background from "./components/background";
import Hero from "./components/hero";
import Navbar from "./components/navbar";
import ResumeModal, {
  copyTextSafely,
  getResumeUrls
} from "./components/resumeviewer";
import Toast from "./components/toast";
import { PROFILE } from "./data/profile";
import { useTheme } from "./hooks/useTheme";

function App() {
  const { isDark, toggleTheme } = useTheme();

  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mainEl = mainRef.current;
    if (!mainEl) return;
    if (isResumeOpen) {
      mainEl.setAttribute("inert", "");
    } else {
      mainEl.removeAttribute("inert");
    }
  }, [isResumeOpen]);

  const notify = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(
      () => setToastMessage(null),
      2600
    );
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const { downloadUrl } = useMemo(() => getResumeUrls(PROFILE.resumeUrl), []);

  const handleOpenResume = useCallback(() => setIsResumeOpen(true), []);
  const handleCloseResume = useCallback(() => setIsResumeOpen(false), []);

  const handleCopyLink = useCallback(async () => {
    const copied = await copyTextSafely(PROFILE.portfolioUrl);
    if (copied) {
      setLinkCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(
        () => setLinkCopied(false),
        2000
      );
    }
    notify(copied ? "Portfolio link copied" : "Unable to copy link");
  }, [notify]);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Background isDark={isDark} />

      <main id="main-content" ref={mainRef} className="app-main">
        <Navbar
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onOpenResume={handleOpenResume}
        />

        <Hero
          downloadUrl={downloadUrl}
          linkCopied={linkCopied}
          onOpenResume={handleOpenResume}
          onCopyLink={handleCopyLink}
        />

        <footer className="site-footer">
          <span>
            &copy; {new Date().getFullYear()} {PROFILE.name}
          </span>
          <span className="site-footer-note">{PROFILE.location}</span>
        </footer>
      </main>

      <ResumeModal
        isOpen={isResumeOpen}
        onClose={handleCloseResume}
        resumeUrl={PROFILE.resumeUrl}
        name={PROFILE.name}
        onNotify={notify}
      />

      <Toast message={toastMessage} />
    </div>
  );
}

export default App;
