"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "sonner"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts"
import { AppShell } from "@/components/app-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Checkbox } from "@/components/ui/checkbox"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command"
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import {
  ArrowUpRight,
  Ellipsis,
  Funnel,
  Printer,
  Share2,
  Trash2,
} from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const revenue = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
  { month: "Apr", desktop: 173, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "Jun", desktop: 214, mobile: 140 },
]

const chartConfig = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", color: "var(--chart-2)" },
  forecast: { label: "Forecast", color: "var(--chart-3)" },
  direct: { label: "Direct", color: "var(--chart-1)" },
  organic: { label: "Organic", color: "var(--chart-2)" },
  referral: { label: "Referral", color: "var(--chart-3)" },
} satisfies ChartConfig

// Traffic sources for the pie chart (share of sessions).
const traffic = [
  { source: "direct", value: 45 },
  { source: "organic", value: 35 },
  { source: "referral", value: 20 },
]

const activity = [
  { id: 1, text: "Ayu P. merged CHG-0004 into dev", time: "2h ago" },
  { id: 2, text: "Budi S. reviewed the project README", time: "4h ago" },
  { id: 3, text: "Citra L. added the combobox component", time: "yesterday" },
  { id: 4, text: "System ran the nightly typecheck", time: "yesterday" },
  {
    id: 5,
    text: "Ayu P. created branch feat/pages-kitchen-sink",
    time: "2d ago",
  },
]

const stats = [
  { label: "Active users", value: "2,847", delta: "+12%" },
  { label: "Revenue", value: "$42.3k", delta: "+8%" },
  { label: "Churn", value: "1.9%", delta: "-0.4%" },
]

export default function DashboardPage() {
  const [budget, setBudget] = React.useState([35])
  const [commandOpen, setCommandOpen] = React.useState(false)
  const [selected, setSelected] = React.useState<string[]>(["reports"])

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setCommandOpen((v) => !v)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <AppShell
      title="Dashboard"
      description="Overview of your workspace — charts, activity, and quick actions."
    >
      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader>
              <CardDescription>{s.label}</CardDescription>
              <CardTitle className="text-2xl tabular-nums">{s.value}</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge
                variant={s.delta.startsWith("-") ? "destructive" : "secondary"}
              >
                {s.delta}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex flex-col gap-1">
            <CardTitle>Monthly revenue</CardTitle>
            <CardDescription>Desktop vs mobile, last 6 months</CardDescription>
          </div>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="Dashboard actions"
                aria-haspopup="dialog"
                aria-expanded={commandOpen}
                className="pointer-coarse:size-11"
                onClick={() => setCommandOpen(true)}
              >
                <Ellipsis />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Dashboard actions</TooltipContent>
          </Tooltip>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-64 w-full">
            <BarChart data={revenue}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} width={32} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
              <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Chart variety: line (trend + forecast), area (cumulative), pie (composition) */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Growth trend</CardTitle>
            <CardDescription>
              Actual sessions vs forecast, last 6 months
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-64 w-full">
              <LineChart data={revenue}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={32} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend />
                <Line
                  dataKey="desktop"
                  type="monotone"
                  stroke="var(--color-desktop)"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  dataKey="mobile"
                  type="monotone"
                  stroke="var(--color-mobile)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cumulative sessions</CardTitle>
            <CardDescription>Stacked area, desktop + mobile</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-64 w-full">
              <AreaChart data={revenue}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={32} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend />
                <Area
                  dataKey="desktop"
                  type="monotone"
                  stackId="a"
                  fill="var(--color-desktop)"
                  fillOpacity={0.35}
                  stroke="var(--color-desktop)"
                />
                <Area
                  dataKey="mobile"
                  type="monotone"
                  stackId="a"
                  fill="var(--color-mobile)"
                  fillOpacity={0.35}
                  stroke="var(--color-mobile)"
                />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Traffic sources</CardTitle>
          <CardDescription>Share of sessions this month</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={chartConfig}
            className="mx-auto aspect-square max-h-64 w-full"
          >
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent hideLabel />} />
              <ChartLegend />
              <Pie data={traffic} dataKey="value" nameKey="source" />
            </PieChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Team activity</CardTitle>
            <CardDescription>Recent events in this workspace</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-48">
              <div className="flex flex-col gap-3">
                {activity.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-start justify-between gap-4 text-sm"
                  >
                    <span>{a.text}</span>
                    <span className="shrink-0 text-muted-foreground">
                      {a.time}
                    </span>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
            <CardDescription>
              Checkbox, slider, and popover controls
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              {["reports", "invoices", "events"].map((f) => (
                <label key={f} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={selected.includes(f)}
                    onCheckedChange={(c) =>
                      setSelected((prev) =>
                        c ? [...prev, f] : prev.filter((x) => x !== f)
                      )
                    }
                  />
                  {f}
                </label>
              ))}
            </div>
            <Separator />
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-sm">
                <span>Monthly budget</span>
                <span className="text-muted-foreground">${budget[0]}k</span>
              </div>
              <Slider
                value={budget}
                onValueChange={setBudget}
                max={100}
                step={5}
              />
            </div>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm">
                  <Funnel /> More filters
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-56">
                <p className="mb-2 text-sm font-medium">Quick views</p>
                <div className="flex flex-col gap-2 text-sm">
                  <Link href="/users" className="hover:underline">
                    Open users
                  </Link>
                  <Link href="/settings" className="hover:underline">
                    Open settings
                  </Link>
                </div>
              </PopoverContent>
            </Popover>
            <HoverCard>
              <HoverCardTrigger asChild>
                <Button variant="link" size="sm" className="self-start px-0">
                  What is this? <ArrowUpRight />
                </Button>
              </HoverCardTrigger>
              <HoverCardContent className="w-64">
                <p className="text-sm text-muted-foreground">
                  These controls are demo-only and do not persist.
                </p>
              </HoverCardContent>
            </HoverCard>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Projects</CardTitle>
          <CardDescription>
            Right-click a row for the context menu
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {["Website redesign", "Mobile app", "API migration"].map((p, i) => (
            <ContextMenu key={p}>
              <ContextMenuTrigger asChild>
                <div className="flex items-center justify-between rounded-md border p-3 text-sm">
                  <span>{p}</span>
                  <Progress value={[80, 45, 60][i]} className="w-32" />
                </div>
              </ContextMenuTrigger>
              <ContextMenuContent>
                <ContextMenuLabel>{p}</ContextMenuLabel>
                <ContextMenuItem inset>
                  Open <ContextMenuShortcut>⌘O</ContextMenuShortcut>
                </ContextMenuItem>
                <ContextMenuItem
                  inset
                  onClick={() => toast.info("Copied link")}
                >
                  Copy link
                </ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuCheckboxItem checked>
                  Notifications
                </ContextMenuCheckboxItem>
                <ContextMenuSeparator />
                <ContextMenuSub>
                  <ContextMenuSubTrigger inset>Assign</ContextMenuSubTrigger>
                  <ContextMenuSubContent>
                    <ContextMenuRadioGroup value="me">
                      <ContextMenuRadioItem value="me">Me</ContextMenuRadioItem>
                      <ContextMenuRadioItem value="team">
                        Team
                      </ContextMenuRadioItem>
                    </ContextMenuRadioGroup>
                  </ContextMenuSubContent>
                </ContextMenuSub>
                <ContextMenuSeparator />
                <ContextMenuItem
                  variant="destructive"
                  onClick={() => toast.error("Deleted (demo)")}
                >
                  <Trash2 /> Delete
                </ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          ))}
        </CardContent>
      </Card>

      <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
        <CommandInput placeholder="Type a command or search…" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Quick actions">
            <CommandItem
              onSelect={() => {
                setCommandOpen(false)
                toast.success("Report exported")
              }}
            >
              <Printer /> Export report
              <CommandShortcut>⌘E</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => setCommandOpen(false)}>
              <Share2 /> Share dashboard
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </AppShell>
  )
}
