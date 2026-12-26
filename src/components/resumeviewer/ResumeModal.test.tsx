import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import ResumeModal, { copyTextSafely, getResumeUrls } from "./index";

const DRIVE_URL =
  "https://drive.google.com/file/d/1ABC123xyz/view?usp=sharing";
const NON_DRIVE_URL = "https://example.com/resume/view";

function mockMatchMedia(prefersReducedMotion: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches:
        query === "(prefers-reduced-motion: reduce)"
          ? prefersReducedMotion
          : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn()
    }))
  });
}

describe("getResumeUrls", () => {
  test("converts Google Drive view URL into preview and download URLs", () => {
    expect(getResumeUrls(DRIVE_URL)).toEqual({
      embedUrl: "https://drive.google.com/file/d/1ABC123xyz/preview",
      downloadUrl:
        "https://drive.google.com/uc?export=download&id=1ABC123xyz"
    });
  });

  test("falls back cleanly for non-Drive URLs", () => {
    expect(getResumeUrls(NON_DRIVE_URL)).toEqual({
      embedUrl: NON_DRIVE_URL,
      downloadUrl: "https://example.com/resume/export?format=pdf"
    });
  });
});

describe("copyTextSafely", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("uses navigator.clipboard.writeText when available", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true
    });

    await expect(copyTextSafely("https://example.com")).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith("https://example.com");
  });

  test("falls back to document.execCommand when clipboard API rejects", async () => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: vi.fn().mockRejectedValue(new Error("Permission denied"))
      },
      configurable: true
    });
    const execCommand = vi.fn().mockReturnValue(true);
    Object.defineProperty(document, "execCommand", {
      value: execCommand,
      configurable: true
    });

    await expect(copyTextSafely("https://example.com")).resolves.toBe(true);
    expect(execCommand).toHaveBeenCalledWith("copy");
  });
});

describe("ResumeModal", () => {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
    resumeUrl: DRIVE_URL,
    name: "Test User",
    onNotify: vi.fn()
  };

  beforeEach(() => {
    vi.useFakeTimers();
    mockMatchMedia(false);
    defaultProps.onClose = vi.fn();
    defaultProps.onNotify = vi.fn();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  test("calls onClose when Escape is pressed", () => {
    render(<ResumeModal {...defaultProps} />);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  test("shows timeout fallback message after 7 seconds without iframe load", () => {
    render(<ResumeModal {...defaultProps} />);
    expect(screen.getByText(/Loading preview/i)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(7000);
    });

    expect(
      screen.getByText(/Preview is taking longer than expected/i)
    ).toBeInTheDocument();
  });

  test("updates subtitle after iframe finishes loading", () => {
    render(<ResumeModal {...defaultProps} />);
    expect(screen.getByText(/Preparing document/i)).toBeInTheDocument();

    const iframe = screen.getByTitle("Test User's Resume");
    fireEvent.load(iframe);

    expect(screen.getByText("Esc to close")).toBeInTheDocument();
  });

  test("copies resume link and notifies when share button is clicked", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true
    });
    Object.defineProperty(navigator, "share", {
      value: undefined,
      configurable: true
    });

    render(<ResumeModal {...defaultProps} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Share resume/i }));
    });

    expect(writeText).toHaveBeenCalledWith(DRIVE_URL);
    expect(defaultProps.onNotify).toHaveBeenCalledWith("Resume link copied");
  });

  test("waits for exit animation before unmounting by default", () => {
    const { rerender } = render(<ResumeModal {...defaultProps} isOpen />);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    rerender(<ResumeModal {...defaultProps} isOpen={false} />);
    expect(screen.getByRole("dialog", { hidden: true })).toHaveClass(
      "is-closing"
    );

    act(() => {
      vi.advanceTimersByTime(220);
    });

    expect(
      screen.queryByRole("dialog", { hidden: true })
    ).not.toBeInTheDocument();
  });

  test("unmounts immediately when prefers-reduced-motion is enabled", () => {
    mockMatchMedia(true);
    const { rerender } = render(<ResumeModal {...defaultProps} isOpen />);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    rerender(<ResumeModal {...defaultProps} isOpen={false} />);
    expect(
      screen.queryByRole("dialog", { hidden: true })
    ).not.toBeInTheDocument();
  });

  test("traps Tab focus inside the dialog", () => {
    render(<ResumeModal {...defaultProps} />);
    const dialog = screen.getByRole("dialog");
    const shareBtn = screen.getByRole("button", { name: /Share resume/i });
    const iframe = screen.getByTitle("Test User's Resume");

    // jsdom reports offsetParent as null; stub it so the focus trap treats elements as visible
    const focusables = dialog.querySelectorAll<HTMLElement>(
      "button, a[href], iframe"
    );
    focusables.forEach((el) => {
      Object.defineProperty(el, "offsetParent", {
        get: () => document.body,
        configurable: true
      });
    });

    shareBtn.focus();
    fireEvent.keyDown(window, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(iframe);

    iframe.focus();
    fireEvent.keyDown(window, { key: "Tab" });
    expect(document.activeElement).toBe(shareBtn);
  });
});
