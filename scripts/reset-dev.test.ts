/**
 * BUILD_PLAN P-TOOL-2 — `scripts/reset-dev.sh` destroys only local data, and
 * says so before it does.
 *
 * Cases: TC-TOOL-07…11.
 *
 * The script is run for real, with `docker` and `npm` replaced by shims on
 * PATH that record their arguments and succeed. That is the only honest way to
 * test a script whose whole job is a sequence of side effects: the assertions
 * are about which commands ran, in what order, and — for the refusals — that
 * none ran at all.
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const ROOT = join(__dirname, "..");
const SCRIPT = join(ROOT, "scripts", "reset-dev.sh");
const GUARD = join(ROOT, "scripts", "reset-dev-guard.ts");
const TSX = join(ROOT, "node_modules", ".bin", "tsx");

let shimDir: string;
let callLog: string;

/** A fake `docker` / `npm`: append the argv to the log, answer what the script needs. */
function installShims() {
  shimDir = mkdtempSync(join(tmpdir(), "reset-dev-shim-"));
  callLog = join(shimDir, "calls.log");
  const docker = `#!/usr/bin/env bash
printf 'docker %s\\n' "$*" >> "${callLog}"
# \`compose ps --format {{.Health}} db\` is the readiness poll; everything else
# just succeeds.
if [ "$1 $2" = "compose ps" ]; then echo healthy; fi
exit 0
`;
  const npm = `#!/usr/bin/env bash
printf 'npm %s\\n' "$*" >> "${callLog}"
exit 0
`;
  writeFileSync(join(shimDir, "docker"), docker, { mode: 0o755 });
  writeFileSync(join(shimDir, "npm"), npm, { mode: 0o755 });
}

function calls(): string[] {
  return existsSync(callLog) ? readFileSync(callLog, "utf8").trim().split("\n").filter(Boolean) : [];
}

function run(args: string[], env: Record<string, string | undefined>) {
  const result = spawnSync("bash", [SCRIPT, ...args], {
    cwd: ROOT,
    env: {
      ...process.env,
      PATH: `${shimDir}:${process.env.PATH ?? ""}`,
      // Never let a developer's real .env decide the outcome of a test.
      DATABASE_URL: "mysql://u:p@localhost:3306/alice_chains",
      STORAGE_LOCAL_DIR: join(tmpdir(), "reset-dev-nonexistent"),
      ...env,
    },
    encoding: "utf8",
    // stdin is a pipe, not a TTY — the same situation as CI or a Makefile.
    stdio: ["pipe", "pipe", "pipe"],
  });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

beforeEach(installShims);
afterEach(() => rmSync(shimDir, { recursive: true, force: true }));

describe("scripts/reset-dev.sh (P-TOOL-2)", () => {
  it("refuses a non-local DATABASE_URL before touching Docker", () => {
    // TC-TOOL-07 — the acceptance criterion. Refusal must come before any
    // side effect, so even a `docker info` is one call too many.
    const r = run(["--yes"], { DATABASE_URL: "mysql://u:p@prod-db.example.com:3306/alice" });
    expect(r.status).not.toBe(0);
    expect(r.stderr).toMatch(/Refusing/);
    expect(r.stderr).toMatch(/prod-db\.example\.com/);
    expect(r.stderr).not.toMatch(/u:p@/); // the connection string carries a password
    expect(calls()).toEqual([]);
  });

  it("refuses without --yes when stdin is not a terminal, having touched nothing", () => {
    // TC-TOOL-08 — "says so before it does": the warning is printed, then the
    // script stops because nobody can type "reset" into a pipe.
    const r = run([], {});
    expect(r.status).not.toBe(0);
    expect(r.stdout).toMatch(/DESTROY/);
    expect(r.stdout).toMatch(/localhost/);
    expect(r.stderr).toMatch(/Nothing was touched/);
    expect(calls()).toEqual([]);
  });

  it("with --yes against a local database: warns, destroys volumes, recreates, migrates — in that order", () => {
    // TC-TOOL-09
    const r = run(["--yes"], {});
    expect(r.status, r.stderr).toBe(0);

    // The warning precedes the first destructive command in the output.
    const warnAt = r.stdout.indexOf("DESTROY");
    const downAt = r.stdout.indexOf("Removing containers and volumes");
    expect(warnAt).toBeGreaterThan(-1);
    expect(downAt).toBeGreaterThan(warnAt);

    const seen = calls();
    expect(seen[0]).toBe("docker info");
    expect(seen[1]).toBe("docker compose down --volumes --remove-orphans");
    expect(seen[2]).toBe("docker compose up -d db");
    expect(seen.at(-1)).toBe("npm run db:migrate --silent");
    // Migration runs only after the readiness poll said healthy.
    expect(seen.indexOf("docker compose ps --format {{.Health}} db")).toBeLessThan(seen.length - 1);
  });

  it("removes STORAGE_LOCAL_DIR only when it is inside the repository", () => {
    // TC-TOOL-10 — attachment files belong to rows that no longer exist, but a
    // directory outside the tree is somebody's deliberate choice and is left.
    const inside = mkdtempSync(join(ROOT, ".reset-dev-test-"));
    const outside = mkdtempSync(join(tmpdir(), "reset-dev-outside-"));
    try {
      mkdirSync(join(inside, "a"));
      writeFileSync(join(inside, "a", "file.bin"), "x");
      writeFileSync(join(outside, "file.bin"), "x");

      const r1 = run(["--yes"], { STORAGE_LOCAL_DIR: inside });
      expect(r1.status, r1.stderr).toBe(0);
      expect(r1.stdout).toMatch(/local attachment directory/);
      expect(existsSync(inside)).toBe(false);

      const r2 = run(["--yes"], { STORAGE_LOCAL_DIR: outside });
      expect(r2.status, r2.stderr).toBe(0);
      expect(r2.stdout).not.toMatch(/local attachment directory/);
      expect(existsSync(join(outside, "file.bin"))).toBe(true);
    } finally {
      rmSync(inside, { recursive: true, force: true });
      rmSync(outside, { recursive: true, force: true });
    }
  });

  it("the guard fails closed on an unset or unparseable DATABASE_URL", () => {
    // TC-TOOL-11 — tested at the guard, because the script falls back to .env
    // when the variable is unset and a developer's .env must not steer a test.
    const unset = spawnSync(TSX, [GUARD], {
      cwd: ROOT,
      env: { ...process.env, DATABASE_URL: "" },
      encoding: "utf8",
    });
    expect(unset.status).toBe(2);
    expect(unset.stderr).toMatch(/not set/);

    const garbage = spawnSync(TSX, [GUARD], {
      cwd: ROOT,
      env: { ...process.env, DATABASE_URL: "not a url" },
      encoding: "utf8",
    });
    expect(garbage.status).toBe(2);
    expect(garbage.stderr).toMatch(/Refusing/);

    const local = spawnSync(TSX, [GUARD], {
      cwd: ROOT,
      env: { ...process.env, DATABASE_URL: "mysql://u:p@db:3306/alice_chains" },
      encoding: "utf8",
    });
    expect(local.status).toBe(0);
    expect(local.stdout.trim()).toBe("db");
  });
});
