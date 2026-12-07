import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

// React 18 requires this flag when `act` is used outside React Testing Library.
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

// jsdom reports uncaught event-handler errors as `error` events. Left alone,
// Vitest records them as unhandled errors while the test itself still passes.
// Promote them to ordinary test failures (and prevent the duplicate report).
let uncaughtBrowserErrors: unknown[] = []

const onWindowError = (event: ErrorEvent) => {
  event.preventDefault()
  uncaughtBrowserErrors.push(event.error ?? event.message)
}

const describeError = (error: unknown) =>
  error instanceof Error ? `${error.name}: ${error.message}` : String(error)

beforeEach(() => {
  vi.clearAllMocks()
  uncaughtBrowserErrors = []
  window.addEventListener('error', onWindowError)
  // The production code intentionally logs internals; keep the test output readable.
  vi.spyOn(console, 'log').mockImplementation(() => {})
  // Sensible default for components that fetch on mount. Individual tests override it.
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ json: async () => [] })),
  )
})

afterEach(() => {
  window.removeEventListener('error', onWindowError)
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()

  if (uncaughtBrowserErrors.length > 0) {
    const messages = uncaughtBrowserErrors.map(describeError).join('\n')
    uncaughtBrowserErrors = []
    throw new Error(`Uncaught browser error during test:\n${messages}`)
  }
})
