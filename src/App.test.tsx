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
    expect(screen.getByRole("button", { name: /View interactive resume/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Download PDF resume/i })).toBeInTheDocument();
  });

  test("opens and closes the resume modal", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /View interactive resume/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Close/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  test("toggles between light and dark themes", () => {
    render(<App />);
    const themeBtn = screen.getByRole("button", { name: /Switch to light mode/i });
    fireEvent.click(themeBtn);
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    const lightBtn = screen.getByRole("button", { name: /Switch to dark mode/i });
    fireEvent.click(lightBtn);
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
  });

  test("renders social links for primary profiles", () => {
    render(<App />);
    expect(screen.getByRole("link", { name: /LinkedIn/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /GitHub/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /HackerRank/i })).toBeInTheDocument();
  });
});
