"use client"

import * as React from "react"
import { toast } from "sonner"
import { AppShell } from "@/components/app-shell"
import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar"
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Empty, EmptyContent, EmptyDescription, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Item, ItemMedia, ItemTitle } from "@/components/ui/item"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { MoreHorizontal, ArrowDown, ArrowUp, ArrowUpDown, Pencil, Trash2 } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { users } from "@/lib/mock-data"
import { useSearchParams } from "next/navigation"

const statusVariant = {
  active: "secondary",
  invited: "outline",
  disabled: "destructive",
} as const

export default function UsersPage() {
  // useSearchParams requires a Suspense boundary during static prerender.
  return (
    <React.Suspense fallback={null}>
      <UsersContent />
    </React.Suspense>
  )
}

function UsersContent() {
  const searchParams = useSearchParams()
  const initialQuery = searchParams.get("q") ?? ""
  const [query, setQuery] = React.useState(initialQuery)
  const [role, setRole] = React.useState("all")
  const [sortKey, setSortKey] = React.useState<"name" | "email" | "role" | "status">("name")
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("asc")
  const [page, setPage] = React.useState(1)

  const PAGE_SIZE = 5

  function toggleSort(key: typeof sortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    } else {
      setSortKey(key)
      setSortDir("asc")
    }
    setPage(1)
  }

  const filtered = users
    .filter(
      (u) =>
        u.name.toLowerCase().includes(query.toLowerCase()) &&
        (role === "all" || u.role === role)
    )
    .slice()
    .sort((a, b) => {
      const cmp = String(a[sortKey]).localeCompare(String(b[sortKey]))
      return sortDir === "asc" ? cmp : -cmp
    })

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  function renderSortIcon(key: typeof sortKey) {
    if (sortKey !== key) return <ArrowUpDown className="ml-1 inline size-3.5 text-muted-foreground" />
    return sortDir === "asc"
      ? <ArrowUp className="ml-1 inline size-3.5" />
      : <ArrowDown className="ml-1 inline size-3.5" />
  }

  return (
    <AppShell title="Users" description="Manage the people in your workspace.">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(1) }}
          placeholder="Search by name…"
          className="max-w-64"
        />
        <Select value={role} onValueChange={(v) => { setRole(v); setPage(1) }}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            <SelectItem value="Admin">Admin</SelectItem>
            <SelectItem value="Editor">Editor</SelectItem>
            <SelectItem value="Viewer">Viewer</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" onClick={() => toast.success("Invite sent (demo)")}>
          Invite user
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All users</CardTitle>
          <CardDescription>
            {filtered.length} of {users.length} users shown
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <Empty>
              <EmptyContent>
                <EmptyTitle>No users found</EmptyTitle>
                <EmptyDescription>
                  Try a different search term or clear the role filter.
                </EmptyDescription>
              </EmptyContent>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead aria-sort={sortKey === "name" ? (sortDir === "asc" ? "ascending" : "descending") : undefined}>
                    <button type="button" className="inline-flex items-center font-medium hover:text-foreground/80" onClick={() => toggleSort("name")}>
                      Name{renderSortIcon("name")}
                    </button>
                  </TableHead>
                  <TableHead className="hidden md:table-cell" aria-sort={sortKey === "email" ? (sortDir === "asc" ? "ascending" : "descending") : undefined}>
                    <button type="button" className="inline-flex items-center font-medium hover:text-foreground/80" onClick={() => toggleSort("email")}>
                      Email{renderSortIcon("email")}
                    </button>
                  </TableHead>
                  <TableHead aria-sort={sortKey === "role" ? (sortDir === "asc" ? "ascending" : "descending") : undefined}>
                    <button type="button" className="inline-flex items-center font-medium hover:text-foreground/80" onClick={() => toggleSort("role")}>
                      Role{renderSortIcon("role")}
                    </button>
                  </TableHead>
                  <TableHead aria-sort={sortKey === "status" ? (sortDir === "asc" ? "ascending" : "descending") : undefined}>
                    <button type="button" className="inline-flex items-center font-medium hover:text-foreground/80" onClick={() => toggleSort("status")}>
                      Status{renderSortIcon("status")}
                    </button>
                  </TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageRows.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <Item>
                        <ItemMedia>
                          <Avatar className="size-8">
                            <AvatarFallback>
                              {u.name.split(" ").map((n) => n[0]).join("")}
                            </AvatarFallback>
                          </Avatar>
                        </ItemMedia>
                        <ItemTitle>{u.name}</ItemTitle>
                      </Item>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{u.email}</TableCell>
                    <TableCell>{u.role}</TableCell>
                    <TableCell>
                      <Badge variant={statusVariant[u.status]}>{u.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${u.name}`}>
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>{u.name}</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => toast.info("Edit (demo)")}>
                            <Pencil /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => toast.error("Removed (demo)")}
                          >
                            <Trash2 /> Remove
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {pageCount > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => { e.preventDefault(); setPage((p) => Math.max(1, p - 1)) }}
                aria-disabled={safePage === 1}
                className={safePage === 1 ? "pointer-events-none opacity-50" : undefined}
              />
            </PaginationItem>
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
              <PaginationItem key={p}>
                <PaginationLink
                  href="#"
                  isActive={p === safePage}
                  onClick={(e) => { e.preventDefault(); setPage(p) }}
                >
                  {p}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => { e.preventDefault(); setPage((p) => Math.min(pageCount, p + 1)) }}
                aria-disabled={safePage === pageCount}
                className={safePage === pageCount ? "pointer-events-none opacity-50" : undefined}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </AppShell>
  )
}
