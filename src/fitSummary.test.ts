import { describe, expect, it } from "vitest";
import { describeQuantileFit } from "./fitSummary";

const mk = (z: number) => ({
  params: { v: 0.2, a: 0.12, ter: 0.3, z },
  loss: 1,
  iterations: 10,
});

describe("describeQuantileFit", () => {
  it("reports v, a and Ter and omits bias when unbiased", () => {
    const t = describeQuantileFit(mk(0.5));
    expect(t).toContain("v = 0.200");
    expect(t).toContain("a = 0.120");
    expect(t).toContain("300 ms");
    expect(t).not.toContain("start point");
  });
  it("mentions the direction of a start-point bias", () => {
    expect(describeQuantileFit(mk(0.7))).toContain("toward the correct");
    expect(describeQuantileFit(mk(0.3))).toContain("toward the wrong");
  });
});
