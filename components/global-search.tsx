"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  ChartPie,
  MapIcon,
  Search,
  Settings,
  User,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { users } from "@/lib/mock-data"

/**
 * Global search: a command palette (⌘K / Ctrl+K) that searches across
 * every data source in the app — currently users (from the users table),
 * pages, and settings sections. Selecting a result navigates to the
 * relevant page with query params pre-applied (e.g. `/users?q=admin`
 * filters the table, `/settings?tab=preferences` opens that tab).
 *
 * To index a new source: add entries to `buildIndex()` below.
 */

type SearchEntry = {
  id: string
  label: string
  hint: string
  keywords: string
  icon: React.ComponentType<{ className?: string }>
  href: string
  group: string
}

function buildIndex(): SearchEntry[] {
  // NOTE: no "Landing" entry — the landing page is outside the app shell flow.
  const entries: SearchEntry[] = [
    {
      id: "page-dashboard",
      label: "Dashboard",
      hint: "Page",
      keywords: "dashboard charts stats overview",
      icon: ChartPie,
      href: "/dashboard",
      group: "Pages",
    },
    {
      id: "page-users",
      label: "Users",
      hint: "Page",
      keywords: "users people team members table",
      icon: Users,
      href: "/users",
      group: "Pages",
    },
    {
      id: "page-map",
      label: "Map",
      hint: "Page",
      keywords: "map leaflet locations markers geo",
      icon: MapIcon,
      href: "/map",
      group: "Pages",
    },
    {
      id: "page-settings",
      label: "Settings",
      hint: "Page",
      keywords: "settings preferences profile advanced",
      icon: Settings,
      href: "/settings",
      group: "Pages",
    },
    {
      id: "settings-profile",
      label: "Profile settings",
      hint: "Settings › Profile",
      keywords: "settings profile name bio avatar image account",
      icon: User,
      href: "/settings?tab=profile",
      group: "Settings",
    },
    {
      id: "settings-preferences",
      label: "Preferences",
      hint: "Settings › Preferences",
      keywords: "settings preferences timezone theme two-factor digest",
      icon: Settings,
      href: "/settings?tab=preferences",
      group: "Settings",
    },
    {
      id: "settings-advanced",
      label: "Advanced settings",
      hint: "Settings › Advanced",
      keywords: "settings advanced workspace delete session",
      icon: Settings,
      href: "/settings?tab=advanced",
      group: "Settings",
    },
  ]

  // Users from the shared data source (same data as the /users table).
  for (const u of users) {
    entries.push({
      id: `user-${u.id}`,
      label: u.name,
      hint: `User · ${u.role} · ${u.status}`,
      keywords: `${u.name} ${u.email} ${u.role} user ${u.status}`,
      icon: User,
      href: `/users?q=${encodeURIComponent(u.name)}`,
      group: "Users",
    })
  }

  return entries
}

// Group order for the result list (module scope: stable identity, safe as a non-dependency).
const GROUP_ORDER = ["Users", "Settings", "Pages"]

export function GlobalSearch() {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const index = React.useMemo(() => buildIndex(), [])

  // Keyboard shortcut: ⌘K / Ctrl+K toggles the palette.
  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener("keydown", down)
    return () => window.removeEventListener("keydown", down)
  }, [])

  // Groups are derived from the memoized index; GROUP_ORDER (module scope) stays stable.
  const groups = React.useMemo(() => {
    const byGroup = new Map<string, SearchEntry[]>()
    for (const entry of index) {
      const list = byGroup.get(entry.group) ?? []
      list.push(entry)
      byGroup.set(entry.group, list)
    }
    return GROUP_ORDER.filter((g) => byGroup.has(g)).map((g) => ({
      group: g,
      entries: byGroup.get(g)!,
    }))
  }, [index])

  const run = (entry: SearchEntry) => {
    setOpen(false)
    router.push(entry.href)
  }

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Search"
            className="pointer-coarse:size-11"
            onClick={() => setOpen(true)}
          >
            <Search />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <span className="flex items-center gap-1.5">
            Search
            <KbdGroup className="ml-1">
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
            </KbdGroup>
          </span>
        </TooltipContent>
      </Tooltip>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Global search"
        description="Search users, settings, and pages."
      >
        <Command>
          <CommandInput placeholder="Search users, settings, pages…" />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            {groups.map(({ group, entries }, gi) => (
              <React.Fragment key={group}>
                {gi > 0 && <CommandSeparator />}
                <CommandGroup heading={group}>
                  {entries.map((entry) => (
                    <CommandItem
                      key={entry.id}
                      value={`${entry.label} ${entry.keywords}`}
                      onSelect={() => run(entry)}
                    >
                      <entry.icon className="size-4" />
                      <span className="flex-1">{entry.label}</span>
                      <span className="text-xs text-muted-foreground">
                        {entry.hint}
                      </span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </React.Fragment>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}
