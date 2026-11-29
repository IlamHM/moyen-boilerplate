# DESIGN.md — Design System & UI Conventions

## 1. shadcn Preset (PINNED — ADR-0001)

All UI components come from a **versioned, pinned shadcn preset** so every contributor
gets an identical design system.

- **Preset ID:** `b27Gdmim`
- **Base:** Radix primitives (headless, accessible)
- **Style:** `radix-rhea` (see `components.json`)
- **Icon library:** Lucide (`@/components/ui/*` uses lucide-react icons)
- **Pointer-aware components:** enabled (`--pointer` at init)

**Rules:**

- The preset ID MUST stay pinned (recorded in this file as ADR-0001). Future sessions must use the same preset.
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
import { Button } from "@/components/ui/button"
```

## 2. Theme Tokens (`app/globals.css`)

Tailwind CSS v4 with CSS variables in **oklch** color space; light (`:root`) and dark (`.dark`) palettes.

| Token group                                                      | Purpose                      |
| ---------------------------------------------------------------- | ---------------------------- |
| `--background` / `--foreground`                                  | page base                    |
| `--card`, `--popover` (+ foreground)                             | surfaces                     |
| `--primary` (+ foreground), `--secondary`, `--muted`, `--accent` | interactive hierarchy        |
| `--destructive`                                                  | errors / destructive actions |
| `--border`, `--input`, `--ring`                                  | lines and focus              |
| `--chart-1..5`                                                   | chart palette                |
| `--sidebar*`                                                     | sidebar surface set          |
| `--radius` + derived `--radius-sm..4xl`                          | corner scale (base 0.625rem) |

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
- Icon-only controls must have an accessible name and a tooltip; preserve text labels for navigation and consequential actions.
- Shell and dashboard icon controls use 44px targets only for coarse pointers; keep the compact desktop sizing unchanged and leave room between adjacent targets.
- Content entrances use existing `tw-animate-css` utilities with `motion-safe:`. The global `prefers-reduced-motion` override suppresses animations and transitions and disables smooth scrolling.

## 6. Component Inventory & Usage Rules (ADR-0005)

`components/ui/` now holds the full pinned-preset set (52 components). Category map:

| Category          | Components                                                                                                                                                                                                                                                    |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Surface           | card, separator, skeleton, aspect-ratio, resizable                                                                                                                                                                                                            |
| Charts            | **chart** (Recharts wrapper — Area, Bar, Line, Pie, Radial, Scatter via composition)                                                                                                                                                                          |
| Tables            | table (primitives) + `@tanstack/react-table` (headless logic — build wrappers per feature; no registry `data-table` exists)                                                                                                                                   |
| Modals / overlays | dialog, alert-dialog, sheet, drawer, command, popover, tooltip, hover-card, dropdown-menu, context-menu, menubar, navigation-menu                                                                                                                             |
| Forms             | input, input-group, input-otp, textarea, select, native checkbox/switch/slider/radio-group, calendar (react-day-picker), combobox, **field + item** (this preset's form layout system — replaces the classic `form` component, which is NOT in this registry) |
| Feedback          | alert, badge, spinner, progress, sonner (toast), empty, avatar, kbd                                                                                                                                                                                           |
| Navigation        | tabs, accordion, collapsible, pagination, breadcrumb, sidebar, carousel                                                                                                                                                                                       |
| Misc              | toggle, toggle-group, button                                                                                                                                                                                                                                  |

**Rules:**

- **Charts** — always use `components/ui/chart.tsx` (`ChartContainer`, `ChartTooltipContent`, `ChartLegendContent`); it wires the `--chart-1..5` theme tokens automatically. Never import `recharts` directly in app code. Recharts is SVG-based and composable; if a future feature needs 10k+ data points, re-evaluate (canvas-based alternative) via a new ADR.
- **Tables** — `table.tsx` for static/presentational tables; for sorting/filtering/pagination compose with `@tanstack/react-table` in a feature-level wrapper, not in `components/ui/`.
- **Toast** — use `sonner` (`toast()` from `sonner`, `<Toaster />` already mounted in the root layout). Do NOT add the legacy `toast`/`use-toast` pattern.
- **Icons** — Lucide only (`lucide-react`): import per-icon from the package root (e.g. `import { Search } from "lucide-react"`). Server-component-safe (no `/ssr` sub-entry needed); tree-shakes per import. Do not add another icon library.
- **Tooltips** — `TooltipProvider` is mounted once in the root layout; use `Tooltip`/`TooltipTrigger`/`TooltipContent` directly.
- **Scrollbars** — native scrollbars use slim, theme-aware thumbs and tracks by default, with Firefox `scrollbar-color`/`scrollbar-width` and WebKit pseudo-elements. `scrollbar-thin` provides an extra-slim 6px opt-in for native-scroll panels (`ScrollArea` remains the preferred app-level panel component). `scrollbar-gutter: stable` is applied globally to prevent layout shift; never hide usable scrollbars.
- **Client/server** — most of these components are client components; keep them in client subtrees (interactive leaves), per ARCHITECTURE.md §4.
