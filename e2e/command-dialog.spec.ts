import { test, expect } from "@playwright/test"

test("dashboard renders without crash (Mode A)", async ({ page }) => {
  const pageerrors: string[] = []
  const consoleErrors: string[] = []
  page.on("pageerror", (err) => pageerrors.push(err.stack ?? err.message))
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text())
  })

  await page.goto("http://localhost:3000/dashboard")
  await page.waitForLoadState("networkidle")

  // Dashboard should render without crashing.
  await expect(page.getByText("Monthly revenue")).toBeVisible()

  // Click the Ellipsis button on the Monthly revenue card.
  const btn = page.getByRole("button", { name: "Dashboard actions" })
  await expect(btn).toBeVisible()
  await btn.click()

  // Wait for any error to surface.
  await page.waitForTimeout(2000)

  console.log("=== PAGEERRORS ===")
  for (const e of pageerrors) console.log(e)
  console.log("=== CONSOLE ERRORS ===")
  for (const e of consoleErrors) console.log(e)

  // Command dialog should open.
  await expect(page.getByRole("dialog", { name: "Command Palette" })).toBeVisible()
  await expect(page.getByRole("combobox")).toBeVisible()
  await expect(page.getByRole("option", { name: /Export report/ })).toBeVisible()
})

test("login page demo button works (Mode A)", async ({ page }) => {
  const pageerrors: string[] = []
  page.on("pageerror", (err) => pageerrors.push(err.message))

  await page.goto("http://localhost:3000/login")
  await page.waitForLoadState("networkidle")

  await expect(page.getByText("Continue with demo account")).toBeVisible()
  await page.getByText("Continue with demo account").click()

  // Should navigate to dashboard without crashing.
  await page.waitForURL("**/dashboard", { timeout: 10000 })
  await expect(page.getByText("Monthly revenue")).toBeVisible()
  expect(pageerrors).toHaveLength(0)
})
