import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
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

  test("opens and closes the resume modal", () => {
    render(<App />);
    fireEvent.click(
      screen.getByRole("button", { name: /View interactive resume/i })
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Close/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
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

  test("switches mobile view tabs cleanly", () => {
    render(<App />);
    const detailsTab = screen.getByRole("tab", { name: /Focus & Links/i });
    fireEvent.click(detailsTab);
    expect(detailsTab).toHaveAttribute("aria-selected", "true");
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
});
