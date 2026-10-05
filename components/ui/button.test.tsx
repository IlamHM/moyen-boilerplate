import { render, screen } from "@testing-library/react"
import { Button } from "@/components/ui/button"

// Smoke test: proves Vitest + RTL + jsdom + the `@/*` alias all work together.
describe("Button (smoke)", () => {
  it("renders its children as a button", () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole("button", { name: "Click me" })).toBeInTheDocument()
  })

  it("is disabled when the disabled prop is set", () => {
    render(<Button disabled>Nope</Button>)
    expect(screen.getByRole("button", { name: "Nope" })).toBeDisabled()
  })

  it("applies variant data attributes (radix-rhea convention)", () => {
    render(<Button variant="destructive">Danger</Button>)
    const btn = screen.getByRole("button", { name: "Danger" })
    expect(btn).toHaveAttribute("data-variant", "destructive")
  })
})