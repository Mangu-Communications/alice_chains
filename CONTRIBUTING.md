# Contributing to Alice Chains

Thank you for your interest in Alice Chains. This guide covers everything you
need to go from a clean clone to a merged pull request.

## Before you start

1. **Read [CLAUDE.md](CLAUDE.md).** It is the working agreement — the rules
   below are a summary, not a replacement. If something here and CLAUDE.md
   disagree, CLAUDE.md wins.

2. **Get the app running locally.** The fastest path:

   ```bash
   git clone https://github.com/Mangu-Communications/alice_chains.git
   cd alice_chains
   ./scripts/dev.sh
   ```

   Or step by step:

   ```bash
   cp .env.example .env          # fill in OAuth values or use db:seed instead
   npm ci                        # lockfile is committed — never npm install
   docker compose up -d db       # MySQL 8.4 on :3306
   npm run db:migrate
   npm run dev                   # client :3000, API :3001
   ```

   Then `npm run db:seed` for demo accounts — no OAuth provider needed.

3. **Run validate.** `npm run validate` must be green on a clean checkout. If it
   is not, fix that first; nothing else can be trusted until it is.

## Prerequisites

- **Node.js 22** or later
- **Docker** (for MySQL 8.4 via Docker Compose)
- A shell that can run bash scripts

## Finding work

| Question | Where to look |
|---|---|
| What should I build next? | [BACKLOG.md](BACKLOG.md) — work top to bottom |
| What is the full spec for a task? | [docs/BUILD_PLAN.md](docs/BUILD_PLAN.md) |
| What is broken right now? | [CURRENT_STATUS.md](CURRENT_STATUS.md) |

Tasks have IDs like `S-14`, `F-3`, `P-TOOL-10`. Every task lives in
[BUILD_PLAN.md](docs/BUILD_PLAN.md) with its acceptance criteria. The backlog
sets the priority order — work in wave order and do not skip ahead.

## The rules

These are non-negotiable. PRs that break them will not be merged.

1. **`npm run validate` must pass.** No exceptions, no "I'll fix the types
   later". Validate runs: typecheck → test → lint → accessible names → build →
   bundle budget.

2. **One task, one commit, one PR.** Title the PR `<TASK-ID>: <summary>`. Task
   IDs come from BUILD_PLAN.md.

3. **Every behavioural change ships with a test** that fails before the change
   and passes after. Test case IDs are catalogued in
   [docs/TEST_PLAN.md](docs/TEST_PLAN.md).

4. **Never widen scope inside a task.** Found something new? Add it to
   [BACKLOG.md](BACKLOG.md) and carry on with the original task.

5. **Schema changes are forward-only migrations** via `npm run db:generate`.
   `db:push` is for scratch development only and must never be committed.

6. **Do not add infrastructure** (a new database, a cache, a queue, an external
   service) without an ADR that authorises it. MySQL is the decision of record
   ([ADR-001](docs/ADR.md)).

7. **Never prefix a secret with `VITE_`.** Vite inlines every `VITE_*` variable
   into the public client bundle. The server refuses to start if a `VITE_`
   variable looks like a secret.

8. **Keep the four alias definitions in sync**: `tsconfig*.json`,
   `vite.config.ts`, `vitest.config.ts`.

9. **If a spec and the code disagree**, the spec wins unless the code is
   demonstrably correct — then fix the spec in the same PR and say why.

## Workflow

```
1. Pick a task         → BACKLOG.md, top to bottom
2. Read the spec       → docs/BUILD_PLAN.md
3. Branch              → git checkout -b your-name/TASK-ID
4. Write a failing test (if the task changes behaviour)
5. Implement
6. Run npm run validate
7. Commit              → TASK-ID: summary
8. Push and open a draft PR
9. Fill in acceptance criteria as a checklist in the PR body
```

### Branch naming

Use `your-name/TASK-ID` — for example `dana/S-14` or `claude/F-3`.

### Commit messages

One commit per task. The first line is `TASK-ID: short summary`. Keep the body
brief — the PR description carries the detail.

```
S-14: validate socket payloads with shared Zod schemas
```

### Pull requests

- Open as a **draft** until you are confident the work is complete.
- Title: `TASK-ID: summary` (same as the commit).
- Body: list the acceptance criteria from BUILD_PLAN.md as a checklist.
- CI must be green before requesting review.
- Never merge your own PR.

## Running tests

```bash
npm test                          # unit tests (integration suites skip)

# With a database (integration tests run):
TEST_DATABASE_URL=mysql://alice:alice_pw@127.0.0.1:3306/alice_chains_test npm test
```

Integration tests require a running MySQL instance. `docker compose up -d db`
provides one. Set `TEST_DATABASE_URL` to opt them in; without it they skip
rather than fail.

## Useful scripts

| Script | Purpose |
|---|---|
| `npm run dev:up` | From a clean clone to a running app — `.env`, install, database, migrations, dev servers |
| `npm run dev` | Vite client on :3000 + API on :3001, both watching |
| `npm run validate` | **The gate** — typecheck → test → lint → a11y → build → bundle budget |
| `npm run build` | Production build |
| `npm run db:generate` | Emit a migration from `db/schema.ts` |
| `npm run db:migrate` | Apply pending migrations |
| `npm run db:seed` | Demo data — dev databases only |
| `npm run db:studio` | Drizzle Studio |
| `npm run check:a11y` | Assert every icon-only control has an accessible name |
| `npm run check:bundle` | Assert the initial JS payload against the bundle budget |

## Project documentation

| Document | What it answers |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Working agreement and rules |
| [docs/BUILD_PLAN.md](docs/BUILD_PLAN.md) | What to build next, with acceptance criteria |
| [docs/SRS.md](docs/SRS.md) | Product requirements |
| [docs/TECH_SPEC.md](docs/TECH_SPEC.md) | Technical design |
| [docs/DATA_MODEL.md](docs/DATA_MODEL.md) | Schema, constraints, indexes |
| [docs/API_CONTRACT.md](docs/API_CONTRACT.md) | tRPC procedures and socket events |
| [docs/SECURITY.md](docs/SECURITY.md) | Threat model and controls |
| [docs/TEST_PLAN.md](docs/TEST_PLAN.md) | Test strategy and case catalogue |
| [docs/ADR.md](docs/ADR.md) | Architectural decision records |
| [BACKLOG.md](BACKLOG.md) | The ordered backlog |

## Architecture at a glance

```
src/                  React 19 + Vite 6 client
api/                  Hono + tRPC v11 server
  routers/            tRPC routers
  socket/             Socket.IO event handlers
  lib/                Shared server utilities
db/
  schema.ts           Drizzle ORM schema (MySQL 8)
  migrations/         Forward-only SQL migrations
contracts/            Shared Zod schemas (client + server)
test/                 Test fixtures and harness
scripts/              Operator and development scripts
```

Realtime writes go through Socket.IO, not tRPC. The tRPC layer handles queries
and authenticated mutations; the socket layer handles message sending, typing
indicators, presence, and read receipts.

## Things to know

- **Secrets**: `APP_SECRET` and `JWT_SECRET` must be at least 32 characters.
  Generate with `openssl rand -base64 32`.
- **Bundle budget**: there is a CI gate on initial JS payload size. If your
  change grows the bundle past the budget, `npm run check:bundle` will fail.
- **Accessible names**: every icon-only control needs an `aria-label` or
  equivalent. `npm run check:a11y` enforces this.
- **Socket validation**: socket payloads are validated at runtime with Zod
  schemas from `contracts/`. Keep them in sync with the TypeScript types.

## Definition of done

A task is done when:

- Acceptance criteria from BUILD_PLAN.md are met
- Tests are added and green (for behavioural changes)
- `npm run validate` is green
- CI is green on the PR
- Documentation is updated if behaviour changed

## Code of conduct

Be kind, be constructive. This is a small project with high standards — that
combination works best when everyone assumes good faith.

## License

By contributing you agree that your contributions will be licensed under the
[MIT License](LICENSE).
