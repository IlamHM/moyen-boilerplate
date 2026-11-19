import { render, screen, fireEvent } from "@testing-library/react"
import RootError from "@/app/error"
import DashboardError from "@/app/dashboard/error"

// Smoke tests: route error boundaries render the fallback UI and wire the
// Next.js 16 retry/reset callbacks (props shape per installed next@16.3.6 docs).
const makeError = (): Error & { digest?: string } => {
  const err = new Error("boom") as Error & { digest?: string }
  err.digest = "abc123"
  return err
}

describe("app/error (root error boundary, smoke)", () => {
  it("renders the fallback UI with the digest", () => {
    render(<RootError error={makeError()} retry={() => {}} reset={() => {}} />)
    expect(screen.getByRole("alert")).toBeInTheDocument()
    expect(
      screen.getByRole("heading", { name: "Something went wrong" })
    ).toBeInTheDocument()
    expect(screen.getByText(/abc123/)).toBeInTheDocument()
  })

  it("calls retry() when Try again is clicked", () => {
    const retry = vi.fn()
    render(<RootError error={makeError()} retry={retry} reset={() => {}} />)
    fireEvent.click(screen.getByRole("button", { name: /try again/i }))
    expect(retry).toHaveBeenCalledTimes(1)
  })

  it("calls reset() when Reset view is clicked", () => {
    const reset = vi.fn()
    render(<RootError error={makeError()} retry={() => {}} reset={reset} />)
    fireEvent.click(screen.getByRole("button", { name: /reset view/i }))
    expect(reset).toHaveBeenCalledTimes(1)
  })
})

describe("app/dashboard/error (segment error boundary, smoke)", () => {
  it("renders the dashboard-scoped title and calls retry()", () => {
    const retry = vi.fn()
    render(<DashboardError error={makeError()} retry={retry} reset={() => {}} />)
    expect(
      screen.getByRole("heading", { name: "Dashboard failed to load" })
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: /try again/i }))
    expect(retry).toHaveBeenCalledTimes(1)
  })
})
