import { test, expect } from "@playwright/test"

// Runs against the dev server started WITH dummy Firebase public env
// (.env.local). Verifies the guarded path: anonymous users are redirected
// to /login, and the one-click demo account bypasses the guard.
// Convention: skipped unless Firebase public env is set in THIS process —
// to run, set NEXT_PUBLIC_FIREBASE_API_KEY (+ the rest) in the same shell
// that starts the dev server, then run playwright from that shell.
test.skip(
  !process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  "Mode B requires Firebase public env in the playwright process"
)

test("unauthenticated /dashboard redirects to /login (Mode B)", async ({ page }) => {
  await page.goto("http://localhost:3000/dashboard")
  // Client-side redirect (router.replace) — waitForURL works for pushState too,
  // but "load" event won't re-fire; wait for the URL string instead.
  await page.waitForURL("**/login", { waitUntil: "commit", timeout: 15000 })
  await expect(page.getByText("Auth guard active")).toBeVisible()
})

test("demo account bypasses the guard and reaches /dashboard (Mode B)", async ({ page }) => {
  await page.goto("http://localhost:3000/login")
  await expect(page.getByText("Auth guard active")).toBeVisible()
  await page.getByText("Continue with demo account").click()
  await page.waitForURL("**/dashboard", { timeout: 15000 })
  await expect(page.getByText("Monthly revenue")).toBeVisible()
})
