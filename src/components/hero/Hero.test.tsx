import { describe, expect, test } from "vitest";
import { getHumanGreeting } from "./index";

describe("getHumanGreeting", () => {
  test.each([
    ["05:00", 5, 0, "Good morning, I'm"],
    ["11:59", 11, 59, "Good morning, I'm"],
    ["12:00", 12, 0, "Good afternoon, I'm"],
    ["16:59", 16, 59, "Good afternoon, I'm"],
    ["17:00", 17, 0, "Good evening, I'm"],
    ["20:59", 20, 59, "Good evening, I'm"],
    ["21:00", 21, 0, "Hello, I'm"],
    ["23:30", 23, 30, "Hello, I'm"],
    ["00:00", 0, 0, "Hello, I'm"],
    ["04:59", 4, 59, "Hello, I'm"]
  ])("at %s returns %s", (_label, hour, minute, expected) => {
    const sample = new Date(2026, 0, 1, hour, minute, 0, 0);
    expect(getHumanGreeting(sample)).toBe(expected);
  });
});
