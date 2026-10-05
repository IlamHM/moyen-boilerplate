import { test, expect } from "@playwright/test"

// Smoke test: proves Playwright boots the Next.js dev server and renders pages.
// NOTE: "Get started" links appear 3× on the landing page (header CTA, hero CTA,
// footer) — all target /login. Scope/limit locators to keep strict mode happy.
test("landing page renders brand and primary navigation", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("link", { name: "My Boilerplate" })).toBeVisible()
  await expect(
    page.getByRole("banner").getByRole("link", { name: "Get started" })
  ).toBeVisible()
})

test("landing page CTA navigates to login (entry of the app flow)", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("link", { name: "Get started" }).first().click()
  await expect(page).toHaveURL(/\/login/)
  await expect(page.getByRole("button", { name: /sign in/i })).toBeVisible()
})

// Map page: Leaflet loads client-side (dynamic import, ssr:false) and the
// location sidebar renders. Tile/marker internals are out of scope for smoke.
test("map page renders location list and map container", async ({ page }) => {
  await page.goto("/map")
  await expect(page.getByRole("heading", { name: "Map" })).toBeVisible()
  await expect(page.getByText("Jakarta HQ").first()).toBeVisible()
  await expect(page.locator(".leaflet-container")).toBeVisible()
})

test("login submits and routes into the app shell (dashboard)", async ({ page }) => {
  await page.goto("/login")
  await page.getByLabel("Email").fill("demo@example.com")
  await page.getByLabel("Password", { exact: true }).fill("demo-password")
  await page.getByRole("button", { name: /sign in/i }).click()
  await expect(page).toHaveURL(/\/dashboard/)
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
})