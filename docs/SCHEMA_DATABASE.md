# SCHEMA_DATABASE.md — Database Schema Documentation

## 1. Current State

**No database is installed in this boilerplate.** This is intentional (see `docs/PRD.md`
§4 Out of Scope). There is no ORM, no migration folder, and no `DATABASE_URL` env var.

**However, the database direction is decided and documented (ADR-0011):**
**Prisma + PostgreSQL**, adopted in phases. The plan below (Section 1a) is the
agreed roadmap; it is documentation-only until a concrete project triggers the
relevant phase.

When a project built on this boilerplate adds a database, this file becomes the data
truth source. Follow the template below.

## 1a. Phased Prisma/PostgreSQL Prep Plan (ADR-0011)

Decision: **Prisma (ORM) + PostgreSQL (engine)**. Rationale: Prisma is the
ARCHITECTURE.md default (migrations, typed client, singleton pattern fits
App Router); Postgres matches the majority of deployment targets. Each phase is
only started when a real project needs it — **no phase is implemented speculatively
in the boilerplate itself**.

| Phase | Scope | Trigger | Status |
|-------|-------|---------|--------|
| 0 | Docs only: this plan, ADR-0011, env var name reserved (`DATABASE_URL`) | done with ADR-0011 | **Done** (2026-10-03) |
| 1 | Deps + schema skeleton: `prisma` + `@prisma/client`, `prisma/schema.prisma` with first models, `lib/db.ts` singleton, `.env.example` entry | First project that persists data | Not started |
| 2 | Migrations + seeds: `prisma migrate dev` baseline, idempotent seed script, CI migration job | Phase 1 schema stabilizes | Not started |
| 3 | App integration: repositories in `/server`, server actions with Zod validation, cache revalidation | First DB-backed feature | Not started |

Phase rules:
- Every phase completion = one CHG entry + ADR update if the approach changed.
- Never skip Phase 2's baseline migration; forward-only afterwards (R3.2).
- `DATABASE_URL` is reserved as the env var name — do not reuse it for anything else.

## 2. Adding a Database (checklist)

1. **Decide the ORM** (default per ARCHITECTURE.md: **Prisma**; Drizzle also acceptable) — record the choice as a new ADR in `docs/PROJECT_STATE.md` §6.
2. Install: `npm install prisma @prisma/client` (Prisma) — justify per RULES R3.10.
3. `npx prisma init` → creates `prisma/schema.prisma` + `.env` entry.
4. Add env var to `.env.example` (name + comment only, no value).
5. First migration: `npx prisma migrate dev --name init`.
6. Create a single DB client in `lib/db.ts` (global singleton pattern for dev hot reload).
7. Document the schema below (Section 3 template).
8. Update `docs/PROJECT_STATE.md` §2 (Tech Stack), §4 (Data Model), §5 (Env Vars).
9. Append a CHG entry in `docs/CHANGELOG_AI.md` (type: feature; DB impact: yes).

## 3. Template (fill per table)

```markdown
### Table: <table_name>

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | uuid | PK, default gen_random_uuid() | |
| created_at | timestamptz | NOT NULL, default now() | |
| ... | | | |

**Relations:**
- <table>.<fk> → <other_table>.<id> (FK, onDelete: cascade/restrict/set null)

**Indexes:**
- idx_<table>_<col> on (<col>) — reason: <query pattern>

**Access pattern (who reads/writes):**
- <feature/service> reads <cols> where <pattern>
- <server action> writes <cols>
```

## 4. Schema Rules (from RULES.md / ARCHITECTURE.md)

- Migrations are **forward-only, versioned, re-runnable** (R3.2). Never edit prod DB by hand.
- Multi-step mutations run in transactions (R3.3).
- Seeds must be idempotent (no duplicate rows on re-run).
- Soft-delete by default; destructive migrations require explicit user confirmation (R3.9).
- Index every FK and every frequent filter column.
- Validate all input at the boundary with Zod before it reaches the DB (R3.7).
