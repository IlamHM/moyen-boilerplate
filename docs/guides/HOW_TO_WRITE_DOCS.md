# HOW_TO_WRITE_DOCS.md — Maintaining the Documentation System

## 0. Template policy: local-only files

Two files are **gitignored on purpose** — they carry the maintainer's session
history, not the shipped template:

- `docs/CHANGELOG_AI.md` — if missing (fresh clone), create it from the header
  template in `docs/RULES.md` §6.2 and start at CHG-0001.
- `docs/guides/CONTEXTS_B_C_D.md` — if missing, the canonical Firebase
  guidance lives in `docs/SCHEMA_DATABASE.md` §1b (the Contexts C & D reference
  can be reconstructed from upstream if ever needed).

Everything else in `docs/` ships with the template.

## 1. The Map (who lives where, and why)

```
AGENTS.md                         Entry point: identity, prime directive, boot sequence.
                                 Kept intentionally THIN — everything lives in docs/.
README.md                        Human-facing project intro: what this is, quickstart,
                                 docs map, contribution basics.
docs/
├── RULES.md                     Behavioral rules for AI assistants (principles, RCA,
│                                 state protocols, tiers, output rules, checklist).
├── ARCHITECTURE.md              Context A rules + verified repo structure + config facts.
├── DESIGN.md                    Design system: pinned shadcn preset, tokens, fonts, theming.
├── PRD.md                       Product requirements of the boilerplate itself.
├── SCHEMA_DATABASE.md           DB truth: PostgreSQL setup (§1a) + Firebase alternative (§1b).
├── PROJECT_STATE.md             LIVING STATE: tech stack, ADRs, known issues, task board,
│                                 active task journal, drift log. Updated EVERY session.
├── CHANGELOG_AI.md              LIVING LOG: append-only, one CHG entry per change.
│                                 (local-only — gitignored; see §0)
└── guides/
    ├── HOW_TO_ADD_FEATURES.md   Feature workflow (branch → build → verify → log → merge).
    ├── HOW_TO_MODIFY_APP.md     Changing existing details (theme, fonts, layout, metadata).
    ├── HOW_TO_ADD_TESTS.md      Testing setup + priorities.
    ├── HOW_TO_DEPLOY.md         Deploy (Vercel default; no deployment configured yet).
    ├── HOW_TO_DEBUG.md          RCA loop + failure modes + this repo's quirks.
    ├── HOW_TO_WRITE_DOCS.md     This file — how to maintain all of the above.
    └── CONTEXTS_B_C_D.md        Reference for contexts B/C/D.
                                  (local-only — gitignored; see §0)
```

**Language rule:** file contents stay in **English** (RULES.md §10); explanations to the
user may be in the user's language.

## 2. When to Update What (the maintenance contract)

| Event | File(s) to touch |
|---|---|
| Start of any AI session | read: RULES → PROJECT_STATE → CHANGELOG (last 10) — no writes yet |
| Any committed change | CHANGELOG_AI.md (append CHG entry) |
| Dependency change | PROJECT_STATE §2 (Tech Stack table) |
| Architectural decision | PROJECT_STATE §6 (new ADR row) |
| New tech debt / bug discovered | PROJECT_STATE §7 (Known Issues row) |
| Task started / progressed / done | PROJECT_STATE §8 (board) + §9 (journal) |
| Docs disagree with reality | PROJECT_STATE §10 (Drift Log) + fix the doc if cheap |
| DB / API schema change | SCHEMA_DATABASE.md + PROJECT_STATE §4 |
| Design tokens / fonts / theming changed | DESIGN.md |
| Repo structure / config facts changed | ARCHITECTURE.md |
| Boilerplate scope / backlog changed | PRD.md |
| A workflow changed materially | the relevant `guides/HOW_TO_*.md` |

## 3. Entry Formats (quick reference)

### 3.1 CHG entry → `CHANGELOG_AI.md`
See RULES.md §6.2 for the full template. Sequential IDs, newest on top, append-only.

### 3.2 ADR row → `PROJECT_STATE.md` §6
`| ADR-XXXX | <decision, one line> | <date> | <rationale> | Accepted/Superseded |`

### 3.3 Task journal → `PROJECT_STATE.md` §9
Goal → ordered idempotent steps with checkboxes → files touched → files NOT yet touched
but required → partial-state warnings → resume instruction → last checkpoint timestamp.
One active task at a time (RULES §6.5).

### 3.4 Known Issue row → `PROJECT_STATE.md` §7
`| KI-X | <description> | <severity> | <workaround> | <owner> |`

## 4. Quality Rules for Docs

- **Verified over aspirational.** If a file states a fact (version, structure, behavior), it must be true of the repo. Aspirations go in PRD Backlog, clearly marked.
- **No duplication.** One fact lives in one canonical file; other files link to it. (E.g., the CHG template lives in RULES §6.2; this file only references it.)
- **Honest gaps.** When something doesn't exist yet (tests, DB, deployment), say so in the doc and point to the guide that explains how to add it.
- **Small diffs.** Docs edits follow the same minimal-blast-radius rule as code (RULES R1.5).
- **English content** — explanations to users may be bilingual.

## 5. Adding a New Doc

1. Decide: does it belong in `docs/` (reference) or `docs/guides/` (workflow)?
2. Follow naming: UPPER_SNAKE for reference docs, HOW_TO_* for guides.
3. Add it to the map in this file (§1) and to README.md's docs table.
4. If it introduces a new standing rule that affects AI behavior → the rule belongs in RULES.md; the new doc may explain/deepen it but must not contradict it.
5. Log the addition (CHG entry, usually `type: docs`).
