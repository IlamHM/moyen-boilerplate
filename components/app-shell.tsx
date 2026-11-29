"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@/components/ui/menubar"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Bell,
  ChartPie,
  Check,
  ChevronsUpDown,
  LogIn,
  LogOut,
  MapIcon,
  Settings,
  SlidersHorizontal,
  User,
  Users,
} from "lucide-react"
import { ViewOptions } from "@/components/view-options"
import { GlobalSearch } from "@/components/global-search"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

// App-area navigation. The marketing landing page is intentionally NOT here —
// the app shell (post-login) and the landing page (pre-login) flows must not mix.
const nav = [
  { href: "/dashboard", label: "Dashboard", icon: ChartPie },
  { href: "/users", label: "Users", icon: Users },
  { href: "/map", label: "Map", icon: MapIcon },
  { href: "/settings", label: "Settings", icon: Settings },
] as const

// Demo notifications (static mock; replace with a real data source later).
const initialNotifications = [
  {
    id: 1,
    title: "Deploy finished",
    body: "feat/flow-polish deployed to staging.",
    time: "5m ago",
    unread: true,
  },
  {
    id: 2,
    title: "New comment",
    body: "Budi S. commented on CHG-0014.",
    time: "1h ago",
    unread: true,
  },
  {
    id: 3,
    title: "Weekly report ready",
    body: "Your workspace summary is available.",
    time: "3h ago",
    unread: true,
  },
  {
    id: 4,
    title: "Backup completed",
    body: "Nightly backup finished without errors.",
    time: "yesterday",
    unread: false,
  },
]

function Breadcrumbs({ page }: { page: string }) {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href="/">Home</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{page}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

export function AppShell({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [notifications, setNotifications] = React.useState(initialNotifications)
  const unreadCount = notifications.filter((n) => n.unread).length

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild>
                <Link href="/">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    MB
                  </div>
                  <div className="grid flex-1 text-left leading-tight">
                    <span className="truncate font-semibold">
                      My Boilerplate
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      Kitchen sink demo
                    </span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Application</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {nav.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.href}
                      tooltip={item.label}
                    >
                      <Link href={item.href}>
                        <item.icon />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Extras</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/login">
                      <LogIn />
                      <span>Login</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              {/* size="lg" is required so the avatar survives icon-collapse
                  (size-8 logo inside a default-size button overflows when the
                  sidebar collapses: button becomes size-8 with p-2 → 16px box) */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton size="lg" tooltip="Ayu Pratama">
                    <Avatar className="size-8">
                      <AvatarFallback>AP</AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left leading-tight">
                      <span className="truncate font-semibold">
                        Ayu Pratama
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        ayu@example.com
                      </span>
                    </div>
                    <ChevronsUpDown className="ml-auto size-4" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="top" align="start" className="w-56">
                  <DropdownMenuLabel>My account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/settings">
                      <User /> Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/settings">
                      <Settings /> Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/login">
                      <LogOut /> Sign out
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1 pointer-coarse:size-11" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <Breadcrumbs page={title} />
          <div className="ml-auto flex items-center gap-2">
            <Menubar className="pointer-coarse:size-11 pointer-coarse:p-0">
              <MenubarMenu>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <MenubarTrigger
                      aria-label="View options"
                      className="justify-center p-1 pointer-coarse:min-w-11 pointer-coarse:size-11 pointer-coarse:rounded-xl"
                    >
                      <SlidersHorizontal className="size-4" />
                    </MenubarTrigger>
                  </TooltipTrigger>
                  <TooltipContent>View options</TooltipContent>
                </Tooltip>
                <MenubarContent>
                  <MenubarItem inset>
                    Reload <MenubarShortcut>⌘R</MenubarShortcut>
                  </MenubarItem>
                  <MenubarSeparator />
                  <MenubarCheckboxItem checked>Compact</MenubarCheckboxItem>
                  <MenubarSeparator />
                  <MenubarSub>
                    <MenubarSubTrigger inset>Theme</MenubarSubTrigger>
                    <MenubarSubContent>
                      <ViewOptions />
                    </MenubarSubContent>
                  </MenubarSub>
                </MenubarContent>
              </MenubarMenu>
            </Menubar>
            {/* Notification popover: unread badge + dropdown list below the trigger */}
            <Popover>
              <Tooltip>
                <TooltipTrigger asChild>
                  <PopoverTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Notifications"
                      className="relative pointer-coarse:size-11"
                    >
                      <Bell />
                      {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 flex size-2 rounded-full bg-destructive pointer-coarse:top-2.5 pointer-coarse:right-2.5" />
                      )}
                    </Button>
                  </PopoverTrigger>
                </TooltipTrigger>
                <TooltipContent>Notifications</TooltipContent>
              </Tooltip>
              <PopoverContent align="end" className="w-80 p-0">
                <div className="flex items-center justify-between border-b px-4 py-3">
                  <p className="text-sm font-semibold">Notifications</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1 px-2 text-xs"
                    onClick={markAllRead}
                    disabled={unreadCount === 0}
                  >
                    <Check className="size-3" /> Mark all read
                  </Button>
                </div>
                <ScrollArea className="h-64">
                  <div className="flex flex-col">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className="flex gap-3 border-b px-4 py-3 last:border-b-0"
                      >
                        <span
                          className={
                            n.unread
                              ? "mt-1.5 size-2 shrink-0 rounded-full bg-primary"
                              : "mt-1.5 size-2 shrink-0 rounded-full bg-transparent"
                          }
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {n.title}
                          </p>
                          <p className="line-clamp-2 text-xs text-muted-foreground">
                            {n.body}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground/70">
                            {n.time}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </PopoverContent>
            </Popover>
            <GlobalSearch />
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
