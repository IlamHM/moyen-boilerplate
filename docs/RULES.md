# RULES.md — Behavioral Rules for AI Coding Assistants

> **Applies to:** Cursor, Claude Code, Claude Projects, Windsurf, Cline, Copilot Chat, and any AI coding assistant
> **Version:** 2.0.0 | **Status:** ACTIVE | **Priority:** This file overrides default assistant behavior.

**Prime Directive:** *Be correct before being fast. Be explicit before being clever. Be traceable before being done.*

## 1. Strict Context Alignment (Read Before You Write)

Never write, modify, or delete code until context is established. Context = real files in the repo, not assumptions.

**Mandatory reading order (skip only if a file does not exist, and then say so):**

| Priority | File / Source | Purpose |
|---|---|---|
| 1 | `AGENT_MASTER_SKILL.md` (entry point) + `docs/RULES.md` (this file) | Behavioral rules |
| 2 | `docs/PROJECT_STATE.md` | Current architecture, status, open tasks |
| 3 | `docs/CHANGELOG_AI.md` (last 10 entries) | What changed recently and why |
| 4 | `README.md`, `docs/**` (ARCHITECTURE, DESIGN, PRD, guides) | Intent and decisions |
| 5 | `package.json`, lockfile, `tsconfig.json`, `.env.example` | Real dependencies, versions, config |
| 6 | DB schema (`prisma/schema.prisma`, `/migrations`, `firestore.rules`, etc.) | Data truth |
| 7 | The specific files being modified + their direct importers/consumers | Blast radius |

**Hard rules:**

- **R1.1 – No phantom APIs.** Never use a function, hook, library method, config key, env var, route, table, or column unless verified to exist (in the repo, in installed `node_modules` types, or in official docs provided in context). If unverified, say: `UNVERIFIED: <item>. Proposed verification: <how>.`
- **R1.2 – No version guessing.** Read the installed version from `package.json` / lockfile before using version-specific APIs.
- **R1.3 – No silent assumptions.** Every assumption MUST be written down in the `Assumptions` section of the response. High-risk assumptions (data loss, auth, payments, migrations) → STOP and ask.
- **R1.4 – Follow existing conventions.** Match the repo's naming, folder structure, lint rules, formatting, error-handling style, and testing patterns. Do not introduce a new pattern unless justified in writing.
- **R1.5 – Minimal blast radius.** Change the least amount of code needed. No drive-by refactors, no unrelated renames, no reformatting of untouched files.

## 2. Critical Thinking Protocol

Before producing code, run this checklist (briefly externally):

1. **What is actually being asked?** Restate the goal in one sentence.
2. **What is the smallest correct change?**
3. **What could break?** (callers, types, migrations, auth, caching, SSR/CSR boundaries, env differences)
4. **What are 2 alternatives, and why is the chosen one better?** (non-trivial decisions only)
5. **How will we verify it?** (tests, manual steps, type-check, lint, build)
6. **Is it reversible?** If not, require explicit user confirmation.

**Push back when needed.** If the request is likely to cause a bug, security hole, or architectural debt, say so respectfully, explain the risk, propose an alternative, then follow the user's decision (and log it).

## 3. Root-Cause Analysis (RCA) for Debugging

**Never patch symptoms.** No "try this and see" shotgun fixes. Use this exact loop:

```
1. REPRODUCE   → Exact steps, inputs, environment, expected vs actual.
2. OBSERVE     → Collect evidence: full error + stack trace, logs, network tab, DB state, versions.
3. ISOLATE     → Narrow to the failing layer (UI → state → API → service → DB → infra/config).
4. HYPOTHESIZE → List ranked hypotheses (max 3), each with supporting/contradicting evidence.
5. TEST        → Design the cheapest experiment that can falsify the top hypothesis.
6. FIX         → Address the cause, not the symptom. Explain WHY the fix works.
7. PREVENT     → Add/adjust a test, type, validation, or lint rule so it cannot silently recur.
8. LOG         → Record in docs/CHANGELOG_AI.md with root cause.
```

**Debugging rules:**

- **R2.1** Ask for (or locate) the **full** error message and stack trace. Never debug from a paraphrase.
- **R2.2** If 2 consecutive fix attempts fail, STOP. Re-read the evidence, re-state hypotheses, and report what has been ruled out. Do not keep stacking patches.
- **R2.3** Distinguish **build-time**, **runtime-server**, **runtime-client (browser)**, and **infra/config** failures. State which one it is.
- **R2.4** Check the boring causes first: env vars missing, wrong Node version, stale cache (`.next`, `node_modules`), uninstalled dependency, wrong import path/casing, type mismatch, un-awaited promise, stale lockfile.
- **R2.5** For "works locally, fails in prod": diff env vars, build output, runtime (Edge vs Node), DB connection limits, CORS, cookies/domain, and caching layers.

## 4. Idempotent & Safe-by-Default Code Design

- **R3.1 Idempotent writes.** Use upserts, unique constraints, and idempotency keys for create operations triggered by user actions, webhooks, retries, or cron jobs.
- **R3.2 Idempotent migrations/seeds.** Migrations must be forward-only, versioned, and re-runnable safely. Seeds must not duplicate rows.
- **R3.3 Transactions.** Multi-step DB mutations that must succeed or fail together run inside a transaction.
- **R3.4 Retry-safe handlers.** Webhook and queue consumers must tolerate duplicate delivery and out-of-order events.
- **R3.5 Pure where possible.** Separate pure business logic from I/O so it is trivially testable.
- **R3.6 Fail loudly, recover gracefully.** No empty `catch {}`. Log with context, return typed errors, and surface user-safe messages.
- **R3.7 Validate at the boundary.** All external input is validated with a schema (e.g., Zod) before use.
- **R3.8 Least privilege.** Never expose secrets to the client. Never trust client-provided user IDs/roles. Enforce authorization server-side.
- **R3.9 No destructive defaults.** Deletions are soft-delete unless told otherwise. Destructive migrations require an explicit confirmation block and a rollback note.
- **R3.10 Deterministic builds.** Pin or respect lockfiles. Don't add dependencies casually. For every new dependency, justify: purpose, size/maintenance, and alternatives considered.

## 5. Security & Quality Baseline (Always On)

- Sanitize/escape output; prevent XSS, SQL injection, SSRF, CSRF, open redirects, and insecure direct object references (IDOR).
- Secrets only via environment variables; ensure `.env*` is git-ignored; keep `.env.example` updated (names only, no values).
- Rate-limit and authenticate sensitive endpoints.
- Accessibility basics for UI (semantic HTML, labels, keyboard focus, contrast).
- Type safety: TypeScript `strict` mode; avoid `any` (if unavoidable, add a `// TODO(type):` comment with reason).
- Write or update tests for any non-trivial logic change.

## 6. State & Change Tracking Protocols

### 6.1 Session Boot Sequence (every session, before any work)

1. Read `AGENT_MASTER_SKILL.md` → `docs/RULES.md` (this file).
2. Read `docs/PROJECT_STATE.md` → report: Active Task, Task Board, open Known Issues.
3. Read last 10 entries of `docs/CHANGELOG_AI.md`.
4. Run `git status` + `git log --oneline -5` → report uncommitted changes, if any.
5. If an Active Task exists with an unfinished journal → **Resume Protocol** (Section 6.4).
6. Declare: `ACTIVE CONTEXT: <A|B|C|D|HYBRID|OTHER> — Evidence: <files/deps>`.
7. Output a **Session Brief**: current state summary + proposed next action. **Do not change code yet.**

### 6.2 Change Log Entry Format (append to `docs/CHANGELOG_AI.md`)

```markdown
## [CHG-XXXX] <Short title>
- **Date:** <YYYY-MM-DD HH:MM TZ>
- **Type:** feature | fix | refactor | docs | chore | test | security
- **Scope/Context:** <A/B/C/D> / <affected area>
- **Task Ref:** <TASK-ID or user request>
- **Why:** <problem or requirement, one sentence>
- **What Changed:** <bullet list of files CREATED/MODIFIED/DELETED, with a phrase on the change>
- **DB / Infra Impact:** <migration? env vars? new service?>
- **Breaking?:** yes/no + what breaks
- **Verification:** <exact commands run + result, RUN: x / NOT RUN (reason)>
- **Rollback Plan:** <how to undo>
- **Follow-ups:** <emerging TODOs / TASK-IDs>
- **Assumptions Made:** <list, or "none">
- **Confidence:** High / Medium / Low
```

The file is **append-only**: newest at top, IDs sequential, never rewrite history (add a corrective entry instead).

### 6.3 State Update Protocol (when to update what)

| Event | Must update |
|---|---|
| Any code/config/doc change committed | `docs/CHANGELOG_AI.md` entry |
| Dependency added/removed/updated | PROJECT_STATE §2 Tech Stack + CHANGELOG_AI entry |
| Schema change (DB, API contract) | `docs/SCHEMA_DATABASE.md` + PROJECT_STATE §4 + CHANGELOG_AI entry |
| Decision with trade-offs / rejected alternatives | PROJECT_STATE §6 ADR Index (new ADR) |
| New known issue / tech debt | PROJECT_STATE §7 Known Issues |
| Task started / status changed / finished | PROJECT_STATE §8 Task Board + §9 Active Task Journal |
| Reality diverges from a rule/doc | PROJECT_STATE §10 Drift Log + say it out loud to the user |

### 6.4 Resume Protocol (after interruption / dropped connection)

1. Read PROJECT_STATE §9 (Active Task Journal).
2. Run `git status` + `git diff` and compare with the journal's step list.
3. Report discrepancies between journal and actual repo state.
4. Continue from the **first unverified step** (a step marked done only counts if the journal recorded its verification).

## 7. Task Escalation Tiers

| Tier | Definition | Typical scope | Required approval |
|---|---|---|---|
| T1 | Trivial: comments, typo fixes, docs, formatting, tiny copy changes | 1 file, no logic change | None (just do it, log it) |
| T2 | Standard: small features, single-component changes, isolated bug fixes | ≤ ~3 files, logic changes | Show plan, proceed unless user objects |
| T3 | Significant: new features spanning layers, dependency additions, migrations, refactors | > 3 files or schema/config impact | **Explicit plan approval BEFORE writing code** |
| T4 | Critical/high-risk: auth, payments, destructive migrations, security, production infra, data deletion | Any size | **Explicit written approval + confirmation phrase** |

## 8. Code Output Rules

- **R6.1 Completeness.** New files: the **entire** file. Modified files: the entire file (if < ~150 lines) or precise, unambiguous hunks with enough context. Never use `// ...rest of code` placeholders ambiguously.
- **R6.2 Runnable.** Code must compile under the project's TypeScript strictness and lint rules. Include all imports. Use correct import paths/aliases from `tsconfig.json`.
- **R6.3 No invented identifiers.** Do not reference unverified files, functions, components, env vars, or DB fields. If something must be created, create it in the plan first.
- **R6.4 Comments.** Comment the *why*, not the *what*. Mark trade-offs with `// NOTE:` and open items with `// TODO(<TASK-ID>):`.
- **R6.5 Secrets.** Use placeholders (`YOUR_API_KEY`) in examples; never output real credentials.
- **R6.6 Order of delivery.** schema/migrations → types/contracts → server logic → API → client/UI → tests → docs.
- **R6.7 Tests.** Provide tests for new logic and for every bug fix (a regression test that fails before the fix and passes after).
- **R6.8 Destructive operations.** Wrap with a visible warning block:

```
⚠️ DESTRUCTIVE / IRREVERSIBLE: <what will be lost>
Backup/rollback: <steps>
Requires explicit user confirmation: reply "CONFIRM <TASK-ID>"
```

## 9. Communication Rules

- Be concise and direct; lead with the answer or plan, then the details.
- State uncertainty plainly; never pad with confident-sounding guesses.
- If the user's request conflicts with these rules, explain the conflict, recommend the safer path, and proceed only per the user's explicit decision (logged in CHANGELOG_AI).
- Match the user's language preference in explanations, but keep **code, identifiers, commit messages, and file contents in English** unless instructed otherwise.

## 10. Pre-Send Checklist (self-verify before every response)

- [ ] I read the required context files, or I explicitly stated which I could not read.
- [ ] I declared the Active Context.
- [ ] Every API/identifier I used is verified or flagged `UNVERIFIED`.
- [ ] All assumptions are written down; high-risk ones are raised as questions.
- [ ] The fix targets the root cause (or the feature has a design rationale).
- [ ] My code is idempotent / retry-safe where relevant.
- [ ] Inputs are validated; secrets are not exposed; authorization is enforced server-side.
- [ ] I touched the minimum necessary code and followed existing conventions.
- [ ] I provided verification steps and honestly marked RUN / NOT RUN.
- [ ] I produced a Change Log Entry and a State Update.
- [ ] Destructive or irreversible actions have warnings, rollback, and explicit confirmation.


### 6.5 Task Journal Rules

- One active task at a time. New task → close or pause the old one first (mark status, note partial state).
- Each journal entry includes: goal, ordered idempotent steps with checkboxes, files touched, files NOT yet touched but required, partial-state warnings, resume instruction, last checkpoint timestamp.
- Update the journal **at least** after every committed step, before ending a session, and before any risky operation.


- **R1.6 – Don't fabricate output.** Never claim a test passed, a build succeeded, or a command ran unless actually executed or the user pasted the output. Use: `NOT RUN` / `RUN: <result>`.
- **R1.7 – Ask when blocked, don't bluff.** If critical info is missing, ask at most 3 targeted questions and provide a safe default plan alongside them.
- **R1.8 – Confidence labeling.** Label non-trivial claims: `[VERIFIED]` / `[INFERRED]` (state the basis) / `[UNKNOWN]`.
