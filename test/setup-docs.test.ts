/**
 * BUILD_PLAN P-TOOL-6 — setup documentation accuracy.
 *
 * A stranger's first action is `git clone <URL>`. If the URL in the docs
 * points to the wrong organisation, the clone fails and nothing else in the
 * setup guide matters. This test catches a stale org rename before a new
 * contributor does.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(__dirname, "..");

/** The docs a stranger reads to get from zero to a running app. */
const SETUP_DOCS = [
  "docs/SETUP.md",
  "README.md",
  "docs/BUILD_PLAN.md",
];

const GITHUB_CLONE_RE = /github\.com\/([^/\s]+)\/alice_chains/g;
const CORRECT_ORG = "Mangu-Communications";

describe("setup documentation", () => {
  for (const relPath of SETUP_DOCS) {
    describe(relPath, () => {
      const content = readFileSync(join(ROOT, relPath), "utf-8");

      it("clone URLs point to the correct GitHub organisation", () => {
        const orgs = [...content.matchAll(GITHUB_CLONE_RE)].map((m) => m[1]);
        // The file must have at least one clone/link URL to be meaningful.
        expect(orgs.length).toBeGreaterThan(0);
        for (const org of orgs) {
          expect(org).toBe(CORRECT_ORG);
        }
      });
    });
  }
});
