import { expect, it } from "vitest";
import { loadConfig } from "./config.js";

it("preserves port coercion, defaults and validation", () => {
  const env = {
    NEXTAUTH_SECRET: "x".repeat(32),
    GOOGLE_CLIENT_ID: "test",
    GOOGLE_CLIENT_SECRET: "test",
  };
  expect(loadConfig(env).port).toBe(3001);
  expect(loadConfig({ ...env, PORT: "8080" }).port).toBe(8080);
  expect(() => loadConfig({ ...env, PORT: "65536" })).toThrow();
  expect(() => loadConfig({ ...env, NEXTAUTH_SECRET: "" })).toThrow();
});
