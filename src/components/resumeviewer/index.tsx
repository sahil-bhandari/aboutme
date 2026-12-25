import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CloseIcon, DownloadIcon, ExternalLinkIcon, ShareIcon } from "../icons";
import "./styles.css";

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  resumeUrl: string;
  name: string;
  onNotify: (message: string) => void;
}

export function getResumeUrls(resumeUrl: string) {
  const fileId = resumeUrl.match(/\/d\/(.*?)\/view/)?.[1];
  return {
    embedUrl: fileId
      ? `https://drive.google.com/file/d/${fileId}/preview`
      : resumeUrl,
    downloadUrl: fileId
      ? `https://drive.google.com/uc?export=download&id=${fileId}`
      : resumeUrl.replace("/view", "/export?format=pdf")
  };
}

export async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea copy (e.g., strict Brave/Safari permissions)
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

const ResumeModal: React.FC<ResumeModalProps> = ({
  isOpen,
  onClose,
  resumeUrl,
  name,
  onNotify
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isTimedOut, setIsTimedOut] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const { embedUrl, downloadUrl } = useMemo(
    () => getResumeUrls(resumeUrl),
    [resumeUrl]
  );

  useEffect(() => {
    if (!isOpen) {
      setIsLoaded(false);
      setIsTimedOut(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setIsTimedOut(true);
    }, 7000);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);

      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, onClose]);

  const handleShare = useCallback(async () => {
    const shareData = {
      title: `${name}'s Resume`,
      text: `Check out ${name}'s resume`,
      url: resumeUrl
    };

    try {
      if (navigator.share && navigator.canShare?.(shareData)) {
        await navigator.share(shareData);
        onNotify("Resume shared");
        return;
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
    }

    const copied = await copyTextSafely(resumeUrl);
    onNotify(copied ? "Resume link copied" : "Unable to copy link");
  }, [name, onNotify, resumeUrl]);

  if (!isOpen) return null;

  return (
    <div
      className="resume-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-title"
    >
      <div
        ref={dialogRef}
        className="resume-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="resume-header">
          <div className="resume-header-text">
            <h3 id="resume-title">{name} — Resume</h3>
            <span className="resume-hint">Esc to close</span>
          </div>
          <div className="resume-actions">
            <button
              className="resume-icon-btn"
              onClick={handleShare}
              type="button"
              title="Share or copy link"
              aria-label="Share resume"
            >
              <ShareIcon size={16} />
            </button>
            <a
              href={resumeUrl}
              className="resume-icon-btn"
              target="_blank"
              rel="noopener noreferrer"
              title="Open in new tab"
              aria-label="Open in new tab"
            >
              <ExternalLinkIcon size={16} />
            </a>
            <a
              href={downloadUrl}
              download={`${name}_Resume.pdf`}
              className="resume-icon-btn resume-dl"
              target="_blank"
              rel="noopener noreferrer"
              title="Download PDF"
              aria-label="Download PDF"
            >
              <DownloadIcon size={16} />
            </a>
            <button
              ref={closeBtnRef}
              className="resume-icon-btn resume-close"
              onClick={onClose}
              type="button"
              title="Close"
              aria-label="Close"
            >
              <CloseIcon size={17} />
            </button>
          </div>
        </div>

        <div className="resume-body">
          {!isLoaded && (
            <div className="resume-loading">
              {!isTimedOut && <div className="resume-spinner" />}
              <span>
                {isTimedOut
                  ? "Preview is taking longer than expected."
                  : "Loading preview…"}
              </span>
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="resume-fallback-link"
              >
                {isTimedOut
                  ? "Open PDF directly"
                  : "Blocked by browser shields? Open PDF directly"}
              </a>
            </div>
          )}
          <iframe
            src={embedUrl}
            title={`${name}'s Resume`}
            className={`resume-frame ${isLoaded ? "loaded" : ""}`}
            onLoad={() => setIsLoaded(true)}
            allow="fullscreen"
          />
        </div>
      </div>
    </div>
  );
};

export default memo(ResumeModal);
