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
 * Replace with a real data layer when one is installed (see docs/SCHEMA.md).
 */
export const users: User[] = [
  { id: 1, name: "Ayu Pratama", email: "ayu@example.com", role: "Admin", status: "active" },
  { id: 2, name: "Budi Santoso", email: "budi@example.com", role: "Editor", status: "active" },
  { id: 3, name: "Citra Lestari", email: "citra@example.com", role: "Viewer", status: "invited" },
  { id: 4, name: "Dewi Anggraini", email: "dewi@example.com", role: "Editor", status: "active" },
  { id: 5, name: "Eko Prasetyo", email: "eko@example.com", role: "Viewer", status: "disabled" },
  { id: 6, name: "Fajar Nugraha", email: "fajar@example.com", role: "Editor", status: "active" },
  { id: 7, name: "Gita Maharani", email: "gita@example.com", role: "Viewer", status: "invited" },
  { id: 8, name: "Hendra Wijaya", email: "hendra@example.com", role: "Admin", status: "active" },
  { id: 9, name: "Intan Permata", email: "intan@example.com", role: "Editor", status: "disabled" },
  { id: 10, name: "Joko Susilo", email: "joko@example.com", role: "Viewer", status: "active" },
  { id: 11, name: "Kirana Putri", email: "kirana@example.com", role: "Editor", status: "active" },
  { id: 12, name: "Lukman Hakim", email: "lukman@example.com", role: "Viewer", status: "invited" },
]
