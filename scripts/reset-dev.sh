#!/usr/bin/env bash
#
# DESTRUCTIVE. Wipe the local development database and start again
# (BUILD_PLAN P-TOOL-2).
#
#   ./scripts/reset-dev.sh          show what will be destroyed, then ask you to type "reset"
#   ./scripts/reset-dev.sh --yes    skip the prompt (for a Makefile or a script you trust)
#
# What it destroys — all of it local, none of it recoverable:
#
#   • the compose database volume (every member, message, contact, session)
#   • the compose attachment and MinIO volumes, if they exist
#   • STORAGE_LOCAL_DIR, when it lives inside this repository — those files
#     belong to rows that will no longer exist
#
# Then it brings the database back up and applies every migration, so you end
# where `scripts/dev.sh` leaves a first-time clone: empty schema, no data.
# `npm run db:seed` afterwards if you want demo members.
#
# What it refuses: any DATABASE_URL whose host is not one of the local names in
# scripts/seed-guards.ts. There is no override flag. A flag is something a line
# in somebody's shell history can pass, and the cost of being wrong here is a
# production database with no rows in it.

set -euo pipefail

cd "$(dirname "$0")/.."

BOLD=$'\033[1m'; DIM=$'\033[2m'; RED=$'\033[31m'; GREEN=$'\033[32m'; RESET=$'\033[0m'
step()  { printf "%s→ %s%s\n" "$BOLD" "$1" "$RESET"; }
ok()    { printf "%s  ✓ %s%s\n" "$GREEN" "$1" "$RESET"; }
note()  { printf "%s    %s%s\n" "$DIM" "$1" "$RESET"; }
warn()  { printf "%s  ! %s%s\n" "$RED" "$1" "$RESET"; }
die()   { printf "%s✗ %s%s\n" "$RED" "$1" "$RESET" >&2; exit 1; }

# ── 0 · Arguments ────────────────────────────────────────────────────────────
ASSUME_YES=0
for arg in "$@"; do
  case "$arg" in
    -y|--yes) ASSUME_YES=1 ;;
    -h|--help)
      sed -n '2,24p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    *) die "Unknown argument: $arg (try --help)" ;;
  esac
done

# ── 1 · Which database? ──────────────────────────────────────────────────────
# The npm scripts load .env through --env-file-if-exists; a bash script has to
# do it by hand. Only DATABASE_URL and STORAGE_LOCAL_DIR are read, and the
# connection string is never printed — it carries a password.
read_env() {
  # $1 = key. Prints the value from .env with surrounding quotes removed, or
  # nothing. First match wins, matching what Node's --env-file does.
  [ -f .env ] || return 0
  grep -E "^[[:space:]]*$1=" .env | head -1 | cut -d= -f2- | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//' -e 's/^"\(.*\)"$/\1/' -e "s/^'\(.*\)'$/\1/"
}

if [ -z "${DATABASE_URL:-}" ]; then
  DATABASE_URL="$(read_env DATABASE_URL)"
fi
STORAGE_LOCAL_DIR="${STORAGE_LOCAL_DIR:-$(read_env STORAGE_LOCAL_DIR)}"
STORAGE_LOCAL_DIR="${STORAGE_LOCAL_DIR:-./storage}"

# ── 2 · Refuse anything that is not local ────────────────────────────────────
# This comes before every other check on purpose. Whether Docker is running is
# irrelevant if the target is a database this script must never touch.
step "Checking that DATABASE_URL is a local database"

[ -x node_modules/.bin/tsx ] || die "node_modules/.bin/tsx is missing. Run \`npm ci\` first."

if ! DB_HOST=$(DATABASE_URL="${DATABASE_URL}" node_modules/.bin/tsx scripts/reset-dev-guard.ts); then
  # The guard already explained itself on stderr.
  exit 1
fi
ok "Target host is ${DB_HOST}"

# ── 3 · Say what is about to happen ──────────────────────────────────────────
# Which filesystem directory, if any, goes too. Only a directory inside this
# repository is eligible: a STORAGE_LOCAL_DIR pointing anywhere else is a
# decision somebody made deliberately, and this script will not second-guess it.
REPO_DIR="$(pwd -P)"
WIPE_STORAGE=""
if [ -d "$STORAGE_LOCAL_DIR" ]; then
  STORAGE_REAL="$(cd "$STORAGE_LOCAL_DIR" && pwd -P)"
  case "$STORAGE_REAL" in
    "$REPO_DIR"/*) WIPE_STORAGE="$STORAGE_REAL" ;;
  esac
fi

printf "\n"
warn "This will DESTROY, with no way back:"
note "• every table in the database on ${DB_HOST} (members, messages, contacts, sessions)"
note "• the docker compose volumes for this project (database, attachments, MinIO)"
if [ -n "$WIPE_STORAGE" ]; then
  note "• the local attachment directory ${WIPE_STORAGE}"
fi
note "Then it recreates the database and applies every migration."
printf "\n"

# ── 4 · Confirm ──────────────────────────────────────────────────────────────
if [ "$ASSUME_YES" = "1" ]; then
  ok "--yes given, skipping the prompt"
elif [ -t 0 ]; then
  printf "%sType %sreset%s%s to continue, anything else to stop: %s" "$BOLD" "$RED" "$RESET" "$BOLD" "$RESET"
  read -r answer
  [ "$answer" = "reset" ] || die "Stopped. Nothing was touched."
else
  die "Not a terminal and --yes was not given. Nothing was touched."
fi

# ── 5 · Docker ───────────────────────────────────────────────────────────────
# Checked only now: a missing Docker daemon is a reason to stop, but it is not
# a reason to skip the refusal above or the explanation of what would happen.
step "Checking Docker"
if ! command -v docker >/dev/null; then
  die "Docker is not installed. For a MySQL you run yourself: drop and recreate the database, then \`npm run db:migrate\`."
fi
if ! docker info >/dev/null 2>&1; then
  die "Docker is installed but its daemon is not reachable. Start Docker, or for your own MySQL: drop and recreate the database, then \`npm run db:migrate\`."
fi
ok "Docker is reachable"

# ── 6 · Destroy ──────────────────────────────────────────────────────────────
step "Removing containers and volumes"
# --volumes is the whole point. --remove-orphans so a service renamed since the
# last `up` does not survive as a stray container holding the port.
docker compose down --volumes --remove-orphans
ok "Compose volumes removed"

if [ -n "$WIPE_STORAGE" ]; then
  rm -rf "$WIPE_STORAGE"
  ok "Removed ${WIPE_STORAGE}"
fi

# ── 7 · Recreate ─────────────────────────────────────────────────────────────
step "Starting a fresh MySQL"
docker compose up -d db

printf "%s    waiting for MySQL to accept connections%s" "$DIM" "$RESET"
for _ in $(seq 1 60); do
  if [ "$(docker compose ps --format '{{.Health}}' db 2>/dev/null)" = "healthy" ]; then
    printf "\n"; ok "MySQL is healthy"
    break
  fi
  printf "."
  sleep 2
done

if [ "$(docker compose ps --format '{{.Health}}' db 2>/dev/null)" != "healthy" ]; then
  printf "\n"
  die "MySQL did not become healthy in two minutes. \`docker compose logs db\` will say why."
fi

step "Applying migrations"
npm run db:migrate --silent
ok "Schema is up to date — the database is empty"

printf "\n"
note "next   npm run db:seed    (demo members, a DM and a group, no OAuth needed)"
note "       npm run dev        (or ./scripts/dev.sh)"
