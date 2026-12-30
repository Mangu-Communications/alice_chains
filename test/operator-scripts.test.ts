/**
 * BUILD_PLAN P-TOOL-5 — `npm run` lists everything an operator needs.
 *
 * The failure this prevents: a script is renamed or removed in a refactor and
 * nobody notices until an operator pastes a command from the docs and gets
 * "Missing script". It also serves as a living catalogue: a new contributor
 * reads this list and knows every task they can run.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(__dirname, "..");

function scriptNames(): Set<string> {
  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  return new Set(Object.keys(pkg.scripts ?? {}));
}

/**
 * Every script an operator or contributor needs, grouped by concern.
 * Keep this list in sync with package.json and the README scripts table.
 */
const EXPECTED_SCRIPTS: Record<string, string[]> = {
  "development lifecycle": [
    "dev",
    "dev:up",
    "dev:server",
    "dev:client",
    "build",
    "start",
  ],
  "database": [
    "db:push",
    "db:generate",
    "db:migrate",
    "db:studio",
    "db:seed",
    "db:verify-migration",
  ],
  "testing": ["test", "test:watch", "test:alice"],
  "quality gates": [
    "validate",
    "typecheck",
    "check",
    "lint",
    "format",
    "check:a11y",
    "check:bundle",
  ],
  "docker compose": ["compose:up", "compose:down", "compose:logs"],
  "utilities": ["generate-vapid"],
};

describe("operator scripts (P-TOOL-5)", () => {
  const scripts = scriptNames();

  for (const [group, names] of Object.entries(EXPECTED_SCRIPTS)) {
    it(`defines all ${group} scripts`, () => {
      const missing = names.filter((name) => !scripts.has(name));
      expect(
        missing,
        `missing from package.json scripts: ${missing.join(", ")}`
      ).toEqual([]);
    });
  }

  it("README documents every operator-facing script", () => {
    const readme = readFileSync(join(ROOT, "README.md"), "utf8");
    // Scripts that are sub-commands of `dev` or internal helpers don't need
    // their own README row — only the ones an operator would type directly.
    const INTERNAL = new Set(["dev:server", "dev:client", "check"]);
    const operatorFacing = Object.values(EXPECTED_SCRIPTS)
      .flat()
      .filter((name) => !INTERNAL.has(name));
    const undocumented = operatorFacing.filter(
      (name) =>
        !readme.includes(`\`npm run ${name}\``) &&
        !readme.includes(`\`npm ${name}\``)
    );
    expect(
      undocumented,
      `add these to the README scripts table: ${undocumented.join(", ")}`
    ).toEqual([]);
  });
});
