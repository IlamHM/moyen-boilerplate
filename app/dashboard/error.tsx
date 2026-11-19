"use client" // Error boundaries must be Client Components

import { ErrorFallback } from "@/components/error-fallback"

export default function DashboardError({
  error,
  retry,
  reset,
}: {
  error: Error & { digest?: string }
  retry: () => void
  reset: () => void
}) {
  return (
    <ErrorFallback
      error={error}
      retry={retry}
      reset={reset}
      title="Dashboard failed to load"
      description="The analytics widgets hit an unexpected error. Retrying re-fetches the data — your filters and other pages are unaffected."
    />
  )
}
