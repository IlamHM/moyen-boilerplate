import { fireEvent, render, screen } from "@testing-library/react"
import { useTheme } from "next-themes"
import { ViewOptions } from "@/components/view-options"
import {
  Children,
  cloneElement,
  isValidElement,
  type ComponentProps,
} from "react"

vi.mock("@/components/ui/menubar", () => ({
  MenubarRadioGroup: ({
    value,
    onValueChange,
    children,
  }: ComponentProps<"div"> & {
    value: string
    onValueChange?: (value: string) => void
  }) => (
    <div
      role="radiogroup"
      onClick={(event) => {
        const target = event.target as HTMLElement
        const item = target.closest("[role='menuitemradio']")
        if (item instanceof HTMLElement)
          onValueChange?.(item.dataset.value ?? "")
      }}
      data-value={value}
    >
      {Children.map(children, (child) =>
        isValidElement<{ selectedValue?: string }>(child)
          ? cloneElement(child, { selectedValue: value })
          : child
      )}
    </div>
  ),
  MenubarRadioItem: ({
    value,
    selectedValue,
    children,
  }: ComponentProps<"div"> & { value: string; selectedValue?: string }) => (
    <div
      role="menuitemradio"
      aria-checked={value === selectedValue}
      data-value={value}
    >
      {children}
    </div>
  ),
}))

vi.mock("next-themes", () => ({
  useTheme: vi.fn(),
}))

const mockUseTheme = vi.mocked(useTheme)

function renderViewOptions() {
  return render(<ViewOptions />)
}

describe("ViewOptions", () => {
  beforeEach(() => {
    mockUseTheme.mockReturnValue({
      theme: "system",
      setTheme: vi.fn(),
      themes: ["light", "dark", "system"],
      resolvedTheme: "light",
      systemTheme: "light",
      forcedTheme: undefined,
    })
  })

  it("selects the System preference when the stored theme is system", () => {
    renderViewOptions()

    expect(
      screen.getByRole("menuitemradio", { name: "System" })
    ).toHaveAttribute("aria-checked", "true")
  })

  it("uses the system fallback before the theme is hydrated", () => {
    mockUseTheme.mockReturnValue({
      ...mockUseTheme(),
      theme: undefined,
    })

    renderViewOptions()

    expect(
      screen.getByRole("menuitemradio", { name: "System" })
    ).toHaveAttribute("aria-checked", "true")
  })

  it("updates the selected theme preference", () => {
    const setTheme = vi.fn()
    mockUseTheme.mockReturnValue({
      ...mockUseTheme(),
      setTheme,
    })

    renderViewOptions()
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Dark" }))

    expect(setTheme).toHaveBeenCalledWith("dark")
  })
})
