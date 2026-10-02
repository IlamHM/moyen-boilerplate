# HOW_TO_MODIFY_APP.md — Changing Existing App Details

> Target: adjusting what already exists — theme, fonts, layout, metadata, config —
> as opposed to adding new features (see `HOW_TO_ADD_FEATURES.md`).

## 0. Branch & Tier

Same workflow as features: branch from `dev` (`chore/` or `feat/` prefix as fitting).
Most modifications are T1/T2. Anything touching auth/security/build config is T3+.

## 1. Common Modification Recipes

### 1.1 Change colors / theme tokens
File: `app/globals.css` (sections `:root` and `.dark`).
Tokens use **oklch** notation (see DESIGN.md §2 for the full token map).
- Light mode: `:root { --primary: oklch(...); }`
- Dark mode: `.dark { --primary: oklch(...); }`
- Keep light and dark **in sync** — every token you change should be checked in both blocks.
- Corner scale: `--radius` (base; sm..4xl derive from it automatically).

### 1.2 Change fonts
File: `app/layout.tsx`. Fonts load via `next/font/google`:
```tsx
const instrumentSans = Instrument_Sans({ subsets: ["latin"], variable: "--font-sans" })
```
- Swap by importing another font from `next/font/google` and keeping the `--font-sans` / `--font-mono` variable names (the CSS in `globals.css` references those variables — renaming them means updating `@theme inline` too).

### 1.3 Change dark-mode behavior
File: `components/theme-provider.tsx`.
- `defaultTheme`, `enableSystem`, `attribute="class"` — see next-themes docs for the installed version.
- The `d` hotkey: handled by the `ThemeHotkey` component (ignores keystrokes while typing in inputs).

### 1.4 Change page content / starter page
File: `app/page.tsx`. The starter page is demo content — safe to replace entirely.

### 1.5 Change metadata (title, description, favicon)
- Metadata: add/adjust the `export const metadata: Metadata` object in `app/layout.tsx` (Next.js App Router API — verify exact shape against installed Next 16 docs before use).
- Favicon: replace `app/favicon.ico` (or the file referenced by metadata).

### 1.6 Change build/dev tooling config
- `tsconfig.json` — path aliases, strictness (do not lower strictness)
- `eslint.config.mjs` — lint rules
- `components.json` — shadcn config (changing aliases here requires moving folders accordingly)

## 2. Rules That Apply to All Modifications

- Minimal blast radius (RULES R1.5): touch only the files the change requires.
- After any modification: `npx tsc --noEmit` must pass; visually verify both light and dark mode.
- Theme-token changes are **not** logged in CHANGELOG as "chore" — they change the design system; note them as `type: chore` with a clear description, and update DESIGN.md if a token map/typography fact changed.

## 3. When a "modification" is really a feature

If the change introduces a new route, component, or behavior (not just changing existing
values), switch to the feature workflow (`HOW_TO_ADD_FEATURES.md`) — including its
branch naming and verification steps.
