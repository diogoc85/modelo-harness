import { expect, it } from "vitest";
import { healthResponseSchema } from "./index.js";

it("accepts only supported health states", () => {
  for (const status of ["ok", "degraded"]) {
    expect(healthResponseSchema.parse({ status })).toEqual({ status });
  }
  expect(healthResponseSchema.safeParse({ status: "unknown" }).success).toBe(
    false,
  );
});
