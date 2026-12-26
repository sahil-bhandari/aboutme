import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { PROFILE } from "../../data/profile";
import Navbar from "./index";

describe("Navbar", () => {
  test("renders brand home link and triggers resume action", () => {
    const onToggleTheme = vi.fn();
    const onOpenResume = vi.fn();

    render(
      <Navbar
        isDark={true}
        onToggleTheme={onToggleTheme}
        onOpenResume={onOpenResume}
      />
    );

    const homeLink = screen.getByRole("link", {
      name: `${PROFILE.name} home`
    });
    expect(homeLink).toHaveAttribute("href", "#home");

    fireEvent.click(screen.getByRole("button", { name: /^Resume$/i }));
    expect(onOpenResume).toHaveBeenCalledTimes(1);
    expect(onToggleTheme).not.toHaveBeenCalled();
  });

  test("reflects theme state and calls onToggleTheme", () => {
    const onToggleTheme = vi.fn();
    const onOpenResume = vi.fn();

    const { rerender } = render(
      <Navbar
        isDark={true}
        onToggleTheme={onToggleTheme}
        onOpenResume={onOpenResume}
      />
    );

    const lightBtn = screen.getByRole("button", {
      name: /Switch to light mode/i
    });
    expect(lightBtn).toHaveTextContent("Light");
    fireEvent.click(lightBtn);
    expect(onToggleTheme).toHaveBeenCalledTimes(1);

    rerender(
      <Navbar
        isDark={false}
        onToggleTheme={onToggleTheme}
        onOpenResume={onOpenResume}
      />
    );

    const darkBtn = screen.getByRole("button", {
      name: /Switch to dark mode/i
    });
    expect(darkBtn).toHaveTextContent("Dark");
  });
});
