# HOW_TO_WRITE_DOCS.md — Maintaining the Documentation System

## 1. The Map (who lives where, and why)

```
AGENT_MASTER_SKILL.md            Entry point: identity, prime directive, boot sequence.
                                 Kept intentionally THIN — everything lives in docs/.
README.md                        Human-facing project intro: what this is, quickstart,
                                 docs map, contribution basics.
docs/
├── RULES.md                     Behavioral rules for AI assistants (principles, RCA,
│                                 state protocols, tiers, output rules, checklist).
├── ARCHITECTURE.md              Context A rules + verified repo structure + config facts.
├── DESIGN.md                    Design system: pinned shadcn preset, tokens, fonts, theming.
├── PRD.md                       Product requirements of the boilerplate itself.
├── SCHEMA.md                    Data truth — Firebase-only backend (ADR-0015) +
│                                 template for when project collections are added.
└── guides/
    ├── HOW_TO_ADD_FEATURES.md   Feature workflow (branch → build → verify → merge).
    ├── HOW_TO_MODIFY_APP.md     Changing existing details (theme, fonts, layout, metadata).
    ├── HOW_TO_ADD_TESTS.md      Testing setup (Vitest + RTL + Playwright) + priorities.
    ├── HOW_TO_DEPLOY.md         Deploy (Vercel default; no deployment configured yet).
    ├── HOW_TO_DEBUG.md          RCA loop + failure modes + this repo's quirks.
    ├── HOW_TO_WRITE_DOCS.md     This file — how to maintain all of the above.
    └── CONTEXTS_B_C_D.md        Full reference for contexts B/C/D (future refactoring).
```

**Language rule:** file contents stay in **English** (RULES.md §10); explanations to the
user may be in the user's language.

## 2. When to Update What (the maintenance contract)

| Event | File(s) to touch |
|---|---|
| Start of any AI session | read: RULES — no writes yet |
| Dependency change | `package.json` + commit message |
| Architectural decision | commit message + relevant doc |
| New tech debt / bug discovered | commit message + `docs/` note |
| Task started / progressed / done | commit / PR discussion |
| Docs disagree with reality | fix the doc if cheap |
| DB / API schema change | SCHEMA.md |
| Design tokens / fonts / theming changed | DESIGN.md |
| Repo structure / config facts changed | ARCHITECTURE.md |
| Boilerplate scope / backlog changed | PRD.md |
| A workflow changed materially | the relevant `guides/HOW_TO_*.md` |

## 3. Entry Formats (quick reference)

ADRs, task journals, and known issues are recorded in commit messages, PR
discussions, and relevant docs files — not in a living state file. See RULES.md
§6.2 for the maintenance contract.

## 4. Quality Rules for Docs

- **Verified over aspirational.** If a file states a fact (version, structure, behavior), it must be true of the repo. Aspirations go in PRD Backlog, clearly marked.
- **No duplication.** One fact lives in one canonical file; other files link to it.
- **Honest gaps.** When something doesn't exist yet (deployment, auth), say so in the doc and point to the guide that explains how to add it.
- **Small diffs.** Docs edits follow the same minimal-blast-radius rule as code (RULES R1.5).
- **English content** — explanations to users may be bilingual.

## 5. Adding a New Doc

1. Decide: does it belong in `docs/` (reference) or `docs/guides/` (workflow)?
2. Follow naming: UPPER_SNAKE for reference docs, HOW_TO_* for guides.
3. Add it to the map in this file (§1) and to README.md's docs table.
4. If it introduces a new standing rule that affects AI behavior → the rule belongs in RULES.md; the new doc may explain/deepen it but must not contradict it.
