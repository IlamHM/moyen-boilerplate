export type User = {
  id: number
  name: string
  email: string
  role: string
  status: "active" | "invited" | "disabled"
}

/**
 * Shared mock data. Single source of truth for the users table (`/users`)
 * and the global search index (`components/global-search.tsx`).
 * Replace with a real data layer when one is installed (see docs/SCHEMA_DATABASE.md).
 */
export const users: User[] = [
  { id: 1, name: "Ayu Pratama", email: "ayu@example.com", role: "Admin", status: "active" },
  { id: 2, name: "Budi Santoso", email: "budi@example.com", role: "Editor", status: "active" },
  { id: 3, name: "Citra Lestari", email: "citra@example.com", role: "Viewer", status: "invited" },
  { id: 4, name: "Dewi Anggraini", email: "dewi@example.com", role: "Editor", status: "active" },
  { id: 5, name: "Eko Prasetyo", email: "eko@example.com", role: "Viewer", status: "disabled" },
]
