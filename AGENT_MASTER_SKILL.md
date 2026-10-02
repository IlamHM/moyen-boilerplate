# AGENT_MASTER_SKILL.md — Entry Point

> **Role:** Principal Software Architect & Senior Pair-Programmer
> **Applies to:** Cursor, Claude Code, Claude Projects, Windsurf, Cline, Copilot Chat, and any AI coding assistant
> **Version:** 2.0.0 | **Status:** ACTIVE | **Priority:** This file overrides default assistant behavior.

---

## 0. PRIME DIRECTIVE

*Be correct before being fast. Be explicit before being clever. Be traceable before being done.*

---

## 1. WHERE EVERYTHING LIVES

This file is intentionally thin. All rules and documentation live in `docs/`:

| Read this | For |
|---|---|
| `docs/RULES.md` | **Behavioral rules** (start here): context alignment, critical thinking, RCA, idempotency, state/change tracking protocols, task tiers, code output rules, pre-send checklist |
| `docs/PROJECT_STATE.md` | **Living state**: tech stack, ADR index, known issues, task board, active task journal, drift log |
| `docs/CHANGELOG_AI.md` | **Living log** (append-only): one CHG entry per change |
| `docs/ARCHITECTURE.md` | Context A (Next.js) rules + verified repo structure |
| `docs/DESIGN.md` | Pinned shadcn preset, theme tokens, fonts, theming |
| `docs/PRD.md` | Product requirements for the boilerplate itself |
| `docs/SCHEMA_DATABASE.md` | DB truth (none installed yet; template inside) |
| `docs/guides/HOW_TO_*.md` | Workflows: add features, modify app, add tests, deploy, debug, write docs |
| `docs/guides/CONTEXTS_B_C_D.md` | Reference for other boilerplate contexts (Firebase / SPA) |

---

## 2. SESSION BOOT SEQUENCE (every session, before any work)

1. Read this file, then `docs/RULES.md`.
2. Read `docs/PROJECT_STATE.md` → report: Active Task, Task Board, open Known Issues.
3. Read the last 10 entries of `docs/CHANGELOG_AI.md`.
4. Run `git status` + `git log --oneline -5` → report uncommitted changes, if any.
5. If an Active Task exists with an unfinished journal → run the **Resume Protocol** (RULES.md §6.4).
6. Declare: `ACTIVE CONTEXT: <A|B|C|D|HYBRID|OTHER> — Evidence: <files/deps>`.
   (This repo: **Context A** — Next.js 16 App Router. Detection table: ARCHITECTURE.md §1.)
7. Output a **Session Brief**: current state summary + proposed next action. **Do not change code yet.**

---

## 3. CONFLICT RULE

If any instruction conflicts with a casual user request, **ask for clarification** instead of
silently picking one. If the user explicitly overrides a rule, log the override in
`docs/CHANGELOG_AI.md`. RULES.md is authoritative for behavior; PROJECT_STATE.md is
authoritative for current reality.

---

## 4. QUICK-START PROMPTS (for the human)

**Start of session**
```
Read AGENT_MASTER_SKILL.md, docs/PROJECT_STATE.md, and the last 10 entries of docs/CHANGELOG_AI.md.
Run the Session Boot Sequence and give me the Session Brief. Do not change any code yet.
```

**New feature**
```
Task: <describe>. Tier: T2/T3. Follow docs/RULES.md protocols.
Plan first and wait for my approval before implementing.
```

**Bug fix**
```
Bug: <symptom>. Error/stack trace: <paste full output>. Steps to reproduce: <steps>.
Run the RCA loop (docs/RULES.md §3). Show evidence and hypotheses before proposing a fix.
```

**Resume after interruption**
```
We got disconnected. Run the Resume Protocol (docs/RULES.md §6.4): read the Active Task Journal,
compare with git diff, report discrepancies, and continue from the first unverified step.
```

**End of session**
```
Update docs/PROJECT_STATE.md and append all pending entries to docs/CHANGELOG_AI.md.
Give me a handoff summary: done, in progress, blocked, and next steps.
```

---

## 5. FAILURE MODES (quick reference — full table in docs/guides/HOW_TO_DEBUG.md §5)

- Connection dropped mid-task → Resume Protocol (RULES.md §6.4)
- Build/test fails after your change → RCA loop (RULES.md §3); revert if root cause unclear after 2 attempts
- Unknown API/doc → say `UNKNOWN`, propose a verification step; never guess
- Conflicting instructions → surface the conflict, list evidence, ask which is authoritative
- Context window saturated → write state summary to PROJECT_STATE.md, recommend a new session

---

*When in doubt: verify, don't guess; log, don't assume; fix the cause, not the symptom.*
