import "@testing-library/jest-dom/vitest"
import { cleanup } from "@testing-library/react"
import { MotionGlobalConfig } from "motion"
import { afterEach, beforeEach, vi } from "vitest"

// Skip real animation timing so Animate UI / Motion exit transitions resolve cleanly in jsdom
MotionGlobalConfig.skipAnimations = true

beforeEach(() => {
  if (typeof window !== "undefined") {
    window.history.replaceState(null, "", "/")
  }
})

// Automatically cleanup after each test
afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
})

// Polyfill browser APIs missing in JSDOM (used by @animate-ui/react)
if (typeof window !== "undefined") {
  window.scrollTo = vi.fn()
  if (!window.matchMedia) {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }),
    })
  }
  if (!window.ResizeObserver) {
    class MockResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    window.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver
    globalThis.ResizeObserver = window.ResizeObserver
  }
}
