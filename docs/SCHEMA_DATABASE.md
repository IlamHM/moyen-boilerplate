# SCHEMA_DATABASE.md — Database Schema Documentation

## 1. Current State

**No database is installed in this boilerplate.** This is intentional (see `docs/PRD.md`
§4 Out of Scope). There is no ORM, no migration folder, and no `DATABASE_URL` env var.

When a project built on this boilerplate adds a database, this file becomes the data
truth source. Follow the template below.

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
