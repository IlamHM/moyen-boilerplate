import { expect, test } from "@playwright/test"

test("theme choices persist and System follows the browser color scheme", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" })
  await page.goto("/dashboard")

  // MenubarTrigger exposes role="menuitem" (Radix Menubar), not "button".
  const viewOptions = page.getByRole("menuitem", { name: "View options" })
  await viewOptions.click()
  await page.getByRole("menuitem", { name: "Theme" }).hover()
  await page.getByRole("menuitemradio", { name: "Dark" }).click()
  await expect(page.locator("html")).toHaveClass(/dark/)

  await page.reload()
  await expect(page.locator("html")).toHaveClass(/dark/)
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("theme")))
    .toBe("dark")

  await viewOptions.click()
  await page.getByRole("menuitem", { name: "Theme" }).hover()
  await page.getByRole("menuitemradio", { name: "System" }).click()
  await expect(page.locator("html")).not.toHaveClass(/dark/)

  await page.emulateMedia({ colorScheme: "dark" })
  await expect(page.locator("html")).toHaveClass(/dark/)
})

test("collapsed brand and footer avatar remain square", async ({ page }) => {
  await page.goto("/dashboard")
  // The sidebar rail shares the "Toggle Sidebar" accessible name; target the
  // header trigger explicitly via its data-slot.
  await page.locator('[data-slot="sidebar-trigger"]').click()

  const brand = page.getByText("MB", { exact: true })
  const avatar = page.locator('[data-slot="avatar"]').filter({ hasText: "AP" })

  for (const element of [brand, avatar]) {
    const box = await element.boundingBox()
    expect(box).not.toBeNull()
    expect(box?.width).toBe(32)
    expect(box?.height).toBe(32)
  }
})

test("icon controls expose keyboard-accessible tooltips and dashboard actions", async ({
  page,
}) => {
  await page.goto("/dashboard")

  const header = page.getByRole("banner")
  await expect(header.getByRole("link", { name: "Users" })).toHaveCount(0)
  await expect(header.getByRole("link", { name: "Settings" })).toHaveCount(0)
  await expect(
    page.getByRole("link", { name: "Users", exact: true })
  ).toHaveAttribute("href", "/users")
  await expect(
    page.getByRole("link", { name: "Settings", exact: true })
  ).toHaveAttribute("href", "/settings")

  const viewOptions = page.getByRole("menuitem", { name: "View options" })
  await viewOptions.focus()
  await expect(
    page.getByRole("tooltip", { name: "View options" })
  ).toBeVisible()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("menu")).toBeVisible()
  await page.keyboard.press("Escape")

  const notifications = page.getByRole("button", { name: "Notifications" })
  await notifications.focus()
  await expect(
    page.getByRole("tooltip", { name: "Notifications" })
  ).toBeVisible()
  await page.keyboard.press("Enter")
  await expect(
    page.getByRole("dialog").getByText("Notifications").first()
  ).toBeVisible()
  await page.keyboard.press("Escape")

  const desktopControls = [
    page.locator('[data-slot="sidebar-trigger"]'),
    viewOptions,
    notifications,
    page.getByRole("button", { name: "Search", exact: true }),
  ]
  for (const control of desktopControls) {
    const box = await control.boundingBox()
    expect(box).not.toBeNull()
    expect(box?.width).toBeLessThan(44)
    expect(box?.height).toBeLessThan(44)
  }

  const dashboardActions = page.getByRole("button", {
    name: "Dashboard actions",
    // Radix Dialog aria-hides the rest of the page while open, so the
    // trigger drops out of the a11y tree — includeHidden keeps it locatable.
    includeHidden: true,
  })
  await expect(dashboardActions).toHaveAttribute("aria-haspopup", "dialog")
  await expect(dashboardActions).toHaveAttribute("aria-expanded", "false")
  await dashboardActions.focus()
  await expect(
    page.getByRole("tooltip", { name: "Dashboard actions" })
  ).toBeVisible()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("dialog")).toBeVisible()
  await expect(dashboardActions).toHaveAttribute("aria-expanded", "true")
  await page.keyboard.press("Escape")
  await expect(dashboardActions).toHaveAttribute("aria-expanded", "false")
})

test("coarse-pointer icon targets are 44px without mobile overflow or overlap", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  })
  const page = await context.newPage()
  await page.goto("/dashboard")

  const controls = [
    page.locator('[data-slot="sidebar-trigger"]'),
    page.getByRole("menuitem", { name: "View options" }),
    page.getByRole("button", { name: "Notifications" }),
    page.getByRole("button", { name: "Search", exact: true }),
    page.getByRole("button", { name: "Dashboard actions" }),
  ]

  for (const control of controls) {
    const box = await control.boundingBox()
    expect(box).not.toBeNull()
    expect(box?.width).toBeGreaterThanOrEqual(44)
    expect(box?.height).toBeGreaterThanOrEqual(44)
  }

  const headerBoxes = await Promise.all(
    controls.slice(0, 4).map(async (control) => control.boundingBox())
  )
  for (let index = 1; index < headerBoxes.length; index += 1) {
    const previous = headerBoxes[index - 1]
    const current = headerBoxes[index]
    expect(previous).not.toBeNull()
    expect(current).not.toBeNull()
    expect(current!.x).toBeGreaterThanOrEqual(previous!.x + previous!.width)
  }

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth
    )
  ).toBe(true)
})

test("reduced motion disables the content entrance animation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/dashboard")

  const content = page.locator('[data-slot="sidebar-inset"] > div').last()
  await expect(content).toHaveCSS("animation-duration", "1e-05s")
  await expect(content).toHaveCSS("animation-iteration-count", "1")
  await expect(content).toHaveCSS("scroll-behavior", "auto")
})
