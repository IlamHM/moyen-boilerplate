import { render, screen } from "@testing-library/react"
import NotFound from "@/app/not-found"

// Smoke test: the root not-found page renders and links back home.
// next/link renders a plain <a> outside the Next runtime, so no mock needed.
describe("app/not-found (smoke)", () => {
  it("renders the 404 state", () => {
    render(<NotFound />)
    expect(screen.getByText(/404 — Page not found/)).toBeInTheDocument()
  })

  it("links back to the landing page", () => {
    render(<NotFound />)
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute(
      "href",
      "/"
    )
  })
})
