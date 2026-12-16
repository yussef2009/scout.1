import "@testing-library/jest-dom/vitest"
import { cleanup } from "@testing-library/react"
import { afterEach, beforeEach, vi } from "vitest"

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

// Polyfill window.scrollTo in JSDOM (replace non-implemented stub)
if (typeof window !== "undefined") {
  window.scrollTo = vi.fn()
}

