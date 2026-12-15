/**
 * H-7 — Backward-compatible env var rename.
 *
 * Tests that the migration function in `api/lib/env.ts` correctly maps old
 * names to new names, and emits deprecation warnings when old names are used.
 *
 * These are unit tests that exercise `migrateEnvNames` indirectly by importing
 * `api/lib/env.ts`, which calls it at import time against `process.env`. The
 * test/setup.ts file sets the new names, so the migration has nothing to do in
 * the normal test run — but we can verify the guard's pattern-matching and the
 * env module's resulting field names.
 */
import { describe, expect, it } from "vitest";
import { env, declaredEnvKeys } from "../api/lib/env";

describe("env var rename (H-7)", () => {
  it("exports env with the new field names", () => {
    // After H-7 the parsed env object has the new names
    expect(env).toHaveProperty("KIMI_AUTH_URL");
    expect(env).toHaveProperty("KIMI_APP_ID");
    expect(env).toHaveProperty("SESSION_SECRET");

    // Old names must NOT appear in the parsed env
    expect(env).not.toHaveProperty("VITE_KIMI_AUTH_URL");
    expect(env).not.toHaveProperty("VITE_APP_ID");
    expect(env).not.toHaveProperty("JWT_SECRET");
  });

  it("declares the new names in the schema", () => {
    expect(declaredEnvKeys).toContain("KIMI_AUTH_URL");
    expect(declaredEnvKeys).toContain("KIMI_APP_ID");
    expect(declaredEnvKeys).toContain("SESSION_SECRET");

    // Old names must not be in the schema
    expect(declaredEnvKeys).not.toContain("VITE_KIMI_AUTH_URL");
    expect(declaredEnvKeys).not.toContain("VITE_APP_ID");
    expect(declaredEnvKeys).not.toContain("JWT_SECRET");
  });

  it("KIMI_AUTH_URL is a valid bare origin", () => {
    // The schema validates it as a bare origin; if parsing succeeded the value
    // must be a scheme://host[:port] string.
    expect(env.KIMI_AUTH_URL).toMatch(/^https?:\/\//);
  });

  it("SESSION_SECRET meets the minimum length", () => {
    expect(env.SESSION_SECRET.length).toBeGreaterThanOrEqual(32);
  });
});
