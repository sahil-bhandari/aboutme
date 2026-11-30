import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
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
    embedUrl: fileId ? `https://drive.google.com/file/d/${fileId}/preview` : resumeUrl,
    downloadUrl: fileId ? `https://drive.google.com/uc?export=download&id=${fileId}` : resumeUrl.replace("/view", "/export?format=pdf")
  };
}

const ResumeModal: React.FC<ResumeModalProps> = ({ isOpen, onClose, resumeUrl, name, onNotify }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const { embedUrl, downloadUrl } = useMemo(() => getResumeUrls(resumeUrl), [resumeUrl]);

  useEffect(() => {
    if (!isOpen) { setIsLoaded(false); return; }
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [isOpen, onClose]);

  const handleShare = useCallback(async () => {
    try {
      const shareData = { title: `${name}'s Resume`, text: `Check out ${name}'s resume`, url: resumeUrl };
      if (navigator.share && navigator.canShare?.(shareData)) { await navigator.share(shareData); onNotify("Shared!"); return; }
      if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(resumeUrl); onNotify("Link copied to clipboard"); }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        try { await navigator.clipboard?.writeText(resumeUrl); onNotify("Link copied"); } catch { onNotify("Unable to copy"); }
      }
    }
  }, [name, onNotify, resumeUrl]);

  if (!isOpen) return null;

  return (
    <div className="resume-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="resume-title">
      <div className="resume-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="resume-header">
          <div className="resume-header-text">
            <h3 id="resume-title">{name} — Resume</h3>
            <span className="resume-hint">Esc to close</span>
          </div>
          <div className="resume-actions">
            <button className="resume-icon-btn" onClick={handleShare} type="button" aria-label="Share resume"><ShareIcon size={16} /></button>
            <a href={resumeUrl} className="resume-icon-btn" target="_blank" rel="noopener noreferrer" aria-label="Open in new tab"><ExternalLinkIcon size={16} /></a>
            <a href={downloadUrl} download={`${name}_Resume.pdf`} className="resume-icon-btn resume-dl" target="_blank" rel="noopener noreferrer" aria-label="Download PDF"><DownloadIcon size={16} /></a>
            <button className="resume-icon-btn resume-close" onClick={onClose} type="button" aria-label="Close"><CloseIcon size={17} /></button>
          </div>
        </div>
        <div className="resume-body">
          {!isLoaded && <div className="resume-loading"><div className="resume-spinner" /><span>Loading…</span></div>}
          <iframe src={embedUrl} title={`${name}'s Resume`} className={`resume-frame ${isLoaded ? "loaded" : ""}`} onLoad={() => setIsLoaded(true)} allow="fullscreen" />
        </div>
      </div>
    </div>
  );
};

export default memo(ResumeModal);
