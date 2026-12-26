import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import Toast from "./index";

describe("Toast", () => {
  test("renders nothing when message is null", () => {
    const { container } = render(<Toast message={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  test("renders polite status announcement when message is provided", () => {
    render(<Toast message="Portfolio link copied" />);
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveTextContent("Portfolio link copied");
  });
});
