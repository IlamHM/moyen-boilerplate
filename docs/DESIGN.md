# DESIGN.md — Design System & UI Conventions

## 1. shadcn Preset (PINNED — ADR-0001)

All UI components come from a **versioned, pinned shadcn preset** so every contributor
gets an identical design system.

- **Preset ID:** `b27Gdmim`
- **Base:** Radix primitives (headless, accessible)
- **Style:** `radix-rhea` (see `components.json`)
- **Icon library:** Phosphor (`@/components/ui/*` uses phosphor icons)
- **Pointer-aware components:** enabled (`--pointer` at init)

**Rules:**

- The preset ID MUST stay pinned in `docs/PROJECT_STATE.md` §6 ADR Index. Future sessions must use the same preset.
- Do NOT run `shadcn add <component>` ad-hoc from a random registry; only use components sourced from the pinned preset unless an ADR approves otherwise.
- `components.json` MUST stay committed. `.gitignore` MUST NOT exclude it.

**Bootstrap command (for reference — already executed in this repo):**

```bash
npx shadcn@latest init --preset b27Gdmim --base radix --template next --pointer
```

**Adding a component from the pinned preset:**

```bash
npx shadcn@latest add <component-name>
```

This places components in `components/ui/`. Import as:

```tsx
import { Button } from "@/components/ui/button";
```

## 2. Theme Tokens (`app/globals.css`)

Tailwind CSS v4 with CSS variables in **oklch** color space; light (`:root`) and dark (`.dark`) palettes.

| Token group | Purpose |
|---|---|
| `--background` / `--foreground` | page base |
| `--card`, `--popover` (+ foreground) | surfaces |
| `--primary` (+ foreground), `--secondary`, `--muted`, `--accent` | interactive hierarchy |
| `--destructive` | errors / destructive actions |
| `--border`, `--input`, `--ring` | lines and focus |
| `--chart-1..5` | chart palette |
| `--sidebar*` | sidebar surface set |
| `--radius` + derived `--radius-sm..4xl` | corner scale (base 0.625rem) |

**Base color:** neutral (no hue in light mode; dark sidebar-primary uses a blue-violet oklch value).

## 3. Typography & Fonts

- **Sans (default):** Instrument Sans — `--font-sans` (also aliased as `--font-heading`)
- **Mono:** Geist Mono — `--font-mono`
- Both loaded via `next/font/google` in `app/layout.tsx` (self-optimized, no external requests at runtime).

## 4. Dark Mode

- `next-themes`, class strategy (`attribute="class"`), `defaultTheme="system"`, `enableSystem`, `disableTransitionOnChange`.
- Hotkey **`d`** toggles light/dark (except while typing in inputs — see `components/theme-provider.tsx`).
- `suppressHydrationWarning` on `<html>` (required by next-themes to avoid hydration mismatch).

## 5. UI Conventions

- Utility: `cn()` from `@/lib/utils` (re-exports `cn` package) — use for conditional classes.
- Buttons get `cursor: pointer` via the base layer in `globals.css`.
- Dark variant: `@custom-variant dark (&:is(.dark *))` — use `dark:` Tailwind variants.
- Accessibility: Radix primitives provide keyboard/focus semantics for free — do not break them with custom handlers.
