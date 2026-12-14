/**
 * The refusal that keeps `scripts/reset-dev.sh` off anything that matters
 * (BUILD_PLAN P-TOOL-2).
 *
 * A shell script cannot import `isLocalDatabase`, so this is the thinnest
 * possible bridge: read DATABASE_URL, apply the same predicate the seed uses,
 * and answer with an exit code. One predicate, two callers — the reset must
 * not be allowed anywhere the seed is not.
 *
 * Exit codes:
 *   0  the database is local; the reset may proceed
 *   2  the database is not local, or DATABASE_URL is unset or unparseable
 *
 * Nothing here connects to anything. It only reads the string.
 */
import { databaseHost, isLocalDatabase, LOCAL_DATABASE_HOSTS } from "./seed-guards";

const url = process.env.DATABASE_URL ?? "";

if (url === "") {
  console.error("DATABASE_URL is not set — nothing to reset, and no way to tell what you meant.");
  process.exit(2);
}

if (!isLocalDatabase(url)) {
  const host = databaseHost(url) || "(unparseable)";
  console.error(
    `Refusing: DATABASE_URL points at ${host}, which is not a local database.\n` +
      `This script destroys every row and every attachment it can reach. It only ever ` +
      `runs against one of: ${LOCAL_DATABASE_HOSTS.join(", ")}.`
  );
  process.exit(2);
}

// Printed, not returned: the shell script shows the operator exactly which
// host is about to be wiped before asking them to confirm it.
console.log(databaseHost(url));
