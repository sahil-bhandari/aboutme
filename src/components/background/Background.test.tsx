import React from "react";
import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Background from "./index";

function createMockContext() {
  return {
    setTransform: vi.fn(),
    clearRect: vi.fn(),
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
    rotate: vi.fn(),
    createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    strokeStyle: "",
    fillStyle: "",
    lineWidth: 0,
    lineCap: "round",
    lineJoin: "round"
  } as unknown as CanvasRenderingContext2D;
}

describe("Background", () => {
  let rafCallbacks: Array<FrameRequestCallback>;
  let rafId = 0;
  let mockCtx: CanvasRenderingContext2D;
  let requestAnimationFrameSpy: ReturnType<typeof vi.spyOn>;
  let cancelAnimationFrameSpy: ReturnType<typeof vi.spyOn>;
  const originalMatchMedia = window.matchMedia;
  const originalHiddenDescriptor = Object.getOwnPropertyDescriptor(
    document,
    "hidden"
  );

  const setDocumentHidden = (hidden: boolean) => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => hidden
    });
  };

  const mockReducedMotion = (matches: boolean) => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)" ? matches : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn()
    }));
  };

  beforeEach(() => {
    rafCallbacks = [];
    rafId = 0;
    mockCtx = createMockContext();
    setDocumentHidden(false);
    mockReducedMotion(false);

    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      mockCtx
    );
    requestAnimationFrameSpy = vi
      .spyOn(window, "requestAnimationFrame")
      .mockImplementation((cb: FrameRequestCallback) => {
        rafCallbacks.push(cb);
        rafId += 1;
        return rafId;
      });
    cancelAnimationFrameSpy = vi
      .spyOn(window, "cancelAnimationFrame")
      .mockImplementation(() => {});
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    if (originalHiddenDescriptor) {
      Object.defineProperty(document, "hidden", originalHiddenDescriptor);
    } else {
      delete (document as { hidden?: boolean }).hidden;
    }
    vi.restoreAllMocks();
  });

  it("pauses the animation loop when hidden and resumes when visible", () => {
    const { unmount } = render(<Background isDark />);

    expect(requestAnimationFrameSpy).toHaveBeenCalledTimes(1);

    setDocumentHidden(true);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(cancelAnimationFrameSpy).toHaveBeenCalledTimes(1);

    setDocumentHidden(false);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(requestAnimationFrameSpy).toHaveBeenCalledTimes(2);

    unmount();
    expect(cancelAnimationFrameSpy).toHaveBeenCalledTimes(2);
  });

  it("keeps a gentle animation loop running when prefers-reduced-motion is enabled", () => {
    mockReducedMotion(true);

    render(<Background isDark={false} />);

    expect(requestAnimationFrameSpy).toHaveBeenCalledTimes(1);
    const frame = rafCallbacks[0];
    frame(16);
    expect(mockCtx.clearRect).toHaveBeenCalledTimes(1);
    expect(requestAnimationFrameSpy).toHaveBeenCalledTimes(2);
  });
});
