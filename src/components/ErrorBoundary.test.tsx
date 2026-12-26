import React from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ErrorBoundary from "./ErrorBoundary";
import { PROFILE } from "../data/profile";

function ThrowingChild(): React.ReactElement {
  throw new Error("boom");
}

describe("ErrorBoundary", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders children when no error is thrown", () => {
    render(
      <ErrorBoundary>
        <div>Healthy content</div>
      </ErrorBoundary>
    );

    expect(screen.getByText("Healthy content")).toBeInTheDocument();
  });

  it("renders fallback UI with resume link when a child throws", () => {
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <ThrowingChild />
      </ErrorBoundary>
    );

    expect(
      screen.getByRole("heading", { name: PROFILE.name })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/something went wrong while rendering the page/i)
    ).toBeInTheDocument();

    const resumeLink = screen.getByRole("link", { name: /open resume pdf/i });
    expect(resumeLink).toHaveAttribute("href", PROFILE.resumeUrl);
    expect(resumeLink).toHaveAttribute("target", "_blank");
    expect(resumeLink).toHaveAttribute("rel", "noopener noreferrer");
    expect(consoleErrorSpy).toHaveBeenCalled();
  });
});
