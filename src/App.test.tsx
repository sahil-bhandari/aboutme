import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import App from "./App";

describe("Sahil Bhandari Resume Portfolio", () => {
  test("renders hero heading with name", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { name: /Sahil Bhandari/i, level: 1 })
    ).toBeInTheDocument();
  });

  test("renders view resume and download CTA buttons", () => {
    render(<App />);
    expect(
      screen.getByRole("button", { name: /View interactive resume/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Download PDF resume/i })
    ).toBeInTheDocument();
  });

  test("opens and closes the resume modal", async () => {
    render(<App />);
    fireEvent.click(
      screen.getByRole("button", { name: /View interactive resume/i })
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Close/i }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  test("toggles between light and dark themes", () => {
    render(<App />);
    const toLightBtn = screen.getByRole("button", {
      name: /Switch to light mode/i
    });
    fireEvent.click(toLightBtn);
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");

    const toDarkBtn = screen.getByRole("button", {
      name: /Switch to dark mode/i
    });
    fireEvent.click(toDarkBtn);
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
  });

  test("switches mobile view tabs by click and by horizontal swipe gesture", () => {
    render(<App />);
    const overviewTab = screen.getByRole("tab", { name: /Overview/i });
    const detailsTab = screen.getByRole("tab", { name: /Focus & Links/i });

    expect(overviewTab).toHaveAttribute("aria-selected", "true");
    fireEvent.click(detailsTab);
    expect(detailsTab).toHaveAttribute("aria-selected", "true");

    fireEvent.click(overviewTab);
    expect(overviewTab).toHaveAttribute("aria-selected", "true");

    // Swipe left to Focus & Links, then swipe right back to Overview
    const stage = document.getElementById("home") as HTMLElement;
    fireEvent.touchStart(stage, { touches: [{ clientX: 260, clientY: 300 }] });
    fireEvent.touchMove(stage, { touches: [{ clientX: 140, clientY: 302 }] });
    fireEvent.touchEnd(stage, {
      changedTouches: [{ clientX: 140, clientY: 302 }]
    });
    expect(detailsTab).toHaveAttribute("aria-selected", "true");

    fireEvent.touchStart(stage, { touches: [{ clientX: 120, clientY: 300 }] });
    fireEvent.touchMove(stage, { touches: [{ clientX: 240, clientY: 302 }] });
    fireEvent.touchEnd(stage, {
      changedTouches: [{ clientX: 240, clientY: 302 }]
    });
    expect(overviewTab).toHaveAttribute("aria-selected", "true");

    // Arrow keys wrap across tabs and move focus to the active tab
    overviewTab.focus();
    fireEvent.keyDown(overviewTab, { key: "ArrowRight" });
    expect(detailsTab).toHaveAttribute("aria-selected", "true");
    expect(detailsTab).toHaveFocus();

    fireEvent.keyDown(detailsTab, { key: "ArrowRight" });
    expect(overviewTab).toHaveAttribute("aria-selected", "true");
    expect(overviewTab).toHaveFocus();

    fireEvent.keyDown(overviewTab, { key: "ArrowLeft" });
    expect(detailsTab).toHaveAttribute("aria-selected", "true");
    expect(detailsTab).toHaveFocus();

    // Home / End jump directly to first / last tab
    fireEvent.keyDown(detailsTab, { key: "Home" });
    expect(overviewTab).toHaveAttribute("aria-selected", "true");
    expect(overviewTab).toHaveFocus();

    fireEvent.keyDown(overviewTab, { key: "End" });
    expect(detailsTab).toHaveAttribute("aria-selected", "true");
    expect(detailsTab).toHaveFocus();
  });

  test("renders social links for primary profiles", () => {
    render(<App />);
    expect(
      screen.getAllByRole("link", { name: /LinkedIn/i }).length
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByRole("link", { name: /GitHub/i }).length
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByRole("link", { name: /HackerRank/i }).length
    ).toBeGreaterThanOrEqual(1);
  });

  test("schedules interactive background animation frame when canvas context exists", () => {
    const originalGetContext = HTMLCanvasElement.prototype.getContext;
    const rafSpy = vi
      .spyOn(window, "requestAnimationFrame")
      .mockImplementation(() => 1);
    const mockCtx = {
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      quadraticCurveTo: vi.fn(),
      arc: vi.fn(),
      stroke: vi.fn(),
      fill: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn()
    };
    HTMLCanvasElement.prototype.getContext = (() =>
      mockCtx) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    render(<App />);
    expect(rafSpy).toHaveBeenCalled();

    rafSpy.mockRestore();
    HTMLCanvasElement.prototype.getContext = originalGetContext;
  });

  test("shows inline Copied feedback and toast when copying portfolio link", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true
    });

    render(<App />);
    const copyBtn = screen.getByRole("button", {
      name: /Copy portfolio link/i
    });
    fireEvent.click(copyBtn);

    expect(writeText).toHaveBeenCalled();
    expect(await screen.findByText("Copied!")).toBeInTheDocument();
  });
});
