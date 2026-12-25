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
        <main className="error-boundary">
          <h1 className="error-boundary-title">{PROFILE.name}</h1>
          <p className="error-boundary-text">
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
