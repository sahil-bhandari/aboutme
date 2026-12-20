import React, { Component, type ErrorInfo, type ReactNode } from "react";
import { PROFILE } from "../data/profile";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // eslint-disable-next-line no-console
    console.error("Unhandled UI error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
            textAlign: "center",
            gap: "1rem",
            color: "var(--text-primary)",
            backgroundColor: "var(--bg-canvas)"
          }}
        >
          <h1 style={{ margin: 0, fontFamily: "var(--font-display)" }}>
            {PROFILE.name}
          </h1>
          <p style={{ margin: 0, color: "var(--text-secondary)", maxWidth: "420px" }}>
            Something went wrong while rendering the page. You can still view the
            resume PDF directly below.
          </p>
          <a
            href={PROFILE.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            Open Resume PDF
          </a>
        </main>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
