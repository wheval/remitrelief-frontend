import { describe, it, expect } from "vitest";
import { usdToTokenUnits, TOKEN_DECIMALS } from "./contractSpec";

describe("usdToTokenUnits", () => {
  it("uses 7 decimals", () => {
    expect(TOKEN_DECIMALS).toBe(7);
  });

  it("converts whole dollars", () => {
    expect(usdToTokenUnits(1)).toBe(10_000_000n);
    expect(usdToTokenUnits(5)).toBe(50_000_000n);
  });

  it("converts fractional amounts with rounding", () => {
    expect(usdToTokenUnits(0.01)).toBe(100_000n);
    expect(usdToTokenUnits("12.34")).toBe(123_400_000n);
  });

  it("rejects non-positive amounts", () => {
    expect(() => usdToTokenUnits(0)).toThrow(/positive/i);
    expect(() => usdToTokenUnits(-1)).toThrow(/positive/i);
    expect(() => usdToTokenUnits("abc")).toThrow(/positive/i);
  });
});
