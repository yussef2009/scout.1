import { useEffect, useRef, useState } from "react"

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"

function readReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false
  }
  return Boolean(window.matchMedia(REDUCED_MOTION_QUERY)?.matches)
}

/**
 * Tracks the user's `prefers-reduced-motion: reduce` setting and reacts to live OS/browser changes.
 */
export function usePrefersReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState<boolean>(readReducedMotion)

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return
    }

    const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY)
    if (!mediaQuery) return

    setReducedMotion(Boolean(mediaQuery.matches))

    const handleChange = (event: MediaQueryListEvent) => {
      setReducedMotion(Boolean(event.matches))
    }

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleChange)
      return () => mediaQuery.removeEventListener("change", handleChange)
    }

    if (typeof mediaQuery.addListener === "function") {
      mediaQuery.addListener(handleChange)
      return () => mediaQuery.removeListener(handleChange)
    }
  }, [])

  return reducedMotion
}

export interface UseScrollRevealOptions {
  threshold?: number
  rootMargin?: string
  once?: boolean
  initialVisible?: boolean
}

/**
 * Observes an element with `IntersectionObserver` to trigger reveal animations on scroll,
 * automatically resolving to visible when `prefers-reduced-motion` is enabled or IO is unavailable.
 */
export function useScrollReveal<T extends HTMLElement = HTMLElement>(
  options: UseScrollRevealOptions = {},
) {
  const {
    threshold = 0.14,
    rootMargin = "0px 0px -48px 0px",
    once = true,
    initialVisible = false,
  } = options

  const ref = useRef<T | null>(null)
  const reducedMotion = usePrefersReducedMotion()
  const isUnsupported =
    typeof window === "undefined" || typeof IntersectionObserver === "undefined"
  const [hasRevealed, setHasRevealed] = useState<boolean>(Boolean(initialVisible))

  const isVisible = reducedMotion || isUnsupported || hasRevealed

  useEffect(() => {
    if (reducedMotion || isUnsupported || (once && hasRevealed)) {
      return
    }

    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target !== el) continue
          if (entry.isIntersecting) {
            setHasRevealed(true)
            if (once) {
              observer.unobserve(el)
            }
          } else if (!once) {
            setHasRevealed(false)
          }
        }
      },
      { threshold, rootMargin },
    )

    observer.observe(el)

    return () => {
      observer.disconnect()
    }
  }, [reducedMotion, isUnsupported, once, hasRevealed, threshold, rootMargin])

  return { ref, isVisible, reducedMotion }
}

export interface UseSubtleParallaxOptions {
  speed?: number
  maxOffset?: number
  disabled?: boolean
}

/**
 * Applies a subtle, clamped vertical parallax offset (`--scot-parallax-y`) driven by scroll position
 * and guarded by `requestAnimationFrame` and `prefers-reduced-motion`.
 */
export function useSubtleParallax<T extends HTMLElement = HTMLElement>(
  options: UseSubtleParallaxOptions = {},
) {
  const { speed = 0.08, maxOffset = 20, disabled = false } = options
  const ref = useRef<T | null>(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (reducedMotion || disabled || typeof window === "undefined") {
      el.style.setProperty("--scot-parallax-y", "0px")
      el.dataset.parallaxOffset = "0"
      return
    }

    const updateOffset = () => {
      const rect = el.getBoundingClientRect()
      const viewportH = window.innerHeight || 800
      const delta = rect.top + rect.height / 2 - viewportH / 2
      const clamped = Math.max(-maxOffset, Math.min(maxOffset, -delta * speed))
      const rounded = Math.round(clamped * 10) / 10
      const offset = Object.is(rounded, -0) ? 0 : rounded
      el.style.setProperty("--scot-parallax-y", `${offset}px`)
      el.dataset.parallaxOffset = String(offset)
    }

    updateOffset()

    let rafId: number | null = null
    const scheduleUpdate = () => {
      if (rafId !== null) return
      if (typeof window.requestAnimationFrame === "function") {
        let syncExecuted = false
        const id = window.requestAnimationFrame(() => {
          syncExecuted = true
          rafId = null
          updateOffset()
        })
        if (!syncExecuted) {
          rafId = id
        }
      } else {
        updateOffset()
      }
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true })
    window.addEventListener("resize", scheduleUpdate, { passive: true })

    return () => {
      if (rafId !== null && typeof window.cancelAnimationFrame === "function") {
        window.cancelAnimationFrame(rafId)
      }
      window.removeEventListener("scroll", scheduleUpdate)
      window.removeEventListener("resize", scheduleUpdate)
    }
  }, [reducedMotion, disabled, speed, maxOffset])

  return { ref, reducedMotion }
}

/**
 * Tracks normalized vertical document scroll progress in `[0, 1]` throttled with `requestAnimationFrame`,
 * returning `0` and detaching listeners when `prefers-reduced-motion: reduce` or `disabled` is active.
 */
export function useScrollProgress(disabled = false): number {
  const reducedMotion = usePrefersReducedMotion()
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (reducedMotion || disabled || typeof window === "undefined" || typeof document === "undefined") {
      setProgress(0)
      return
    }

    const computeProgress = () => {
      const docEl = document.documentElement
      const scrollTop = window.scrollY ?? docEl.scrollTop ?? 0
      const scrollHeight = docEl.scrollHeight ?? 0
      const clientHeight = window.innerHeight || docEl.clientHeight || 0
      const maxScroll = Math.max(0, scrollHeight - clientHeight)
      if (maxScroll <= 0) {
        setProgress(0)
        return
      }
      const next = Math.max(0, Math.min(1, scrollTop / maxScroll))
      setProgress(Math.round(next * 1000) / 1000)
    }

    computeProgress()

    let rafId: number | null = null
    const scheduleUpdate = () => {
      if (rafId !== null) return
      if (typeof window.requestAnimationFrame === "function") {
        let syncExecuted = false
        const id = window.requestAnimationFrame(() => {
          syncExecuted = true
          rafId = null
          computeProgress()
        })
        if (!syncExecuted) {
          rafId = id
        }
      } else {
        computeProgress()
      }
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true })
    window.addEventListener("resize", scheduleUpdate, { passive: true })

    return () => {
      if (rafId !== null && typeof window.cancelAnimationFrame === "function") {
        window.cancelAnimationFrame(rafId)
      }
      window.removeEventListener("scroll", scheduleUpdate)
      window.removeEventListener("resize", scheduleUpdate)
    }
  }, [reducedMotion, disabled])

  return reducedMotion || disabled ? 0 : progress
}
