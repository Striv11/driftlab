import type { FitResult } from "./ddm/fit";

/** One-line plain-language report of a simulated-quantile fit. */
export function describeQuantileFit(fit: FitResult): string {
  const { v, a, ter, z } = fit.params;
  const parts = [
    `drift v = ${v.toFixed(3)}`,
    `boundary a = ${a.toFixed(3)}`,
    `non-decision time = ${Math.round(ter * 1000)} ms`,
  ];
  if (Math.abs(z - 0.5) > 0.02) {
    parts.push(
      `start point ${z > 0.5 ? "biased toward the correct" : "biased toward the wrong"} response (z = ${z.toFixed(2)})`,
    );
  }
  return `Full model fit (simulated quantiles): ${parts.join(", ")}.`;
}
