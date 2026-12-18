import { useEffect, useState, type RefObject } from "react"

export interface LandingScrollRevealState {
  scrollProgress: number
  isScrolled: boolean
  revealReady: boolean
}

export function useLandingScrollReveal(
  containerRef: RefObject<HTMLElement | null>,
): LandingScrollRevealState {
  const [scrollProgress, setScrollProgress] = useState(0)
  const [isScrolled, setIsScrolled] = useState(false)
  const [revealReady, setRevealReady] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined") return

    const updateScroll = () => {
      const y = window.scrollY || 0
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0
      setScrollProgress(progress)
      setIsScrolled(y > 16)
    }

    updateScroll()
    window.addEventListener("scroll", updateScroll, { passive: true })
    window.addEventListener("resize", updateScroll, { passive: true })

    return () => {
      window.removeEventListener("scroll", updateScroll)
      window.removeEventListener("resize", updateScroll)
    }
  }, [])

  useEffect(() => {
    const root = containerRef.current
    if (!root || typeof window === "undefined") return

    const targets = Array.from(
      root.querySelectorAll<HTMLElement>("[data-scroll-reveal]"),
    )
    if (targets.length === 0) return

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches

    if (prefersReducedMotion || typeof IntersectionObserver !== "function") {
      setRevealReady(false)
      targets.forEach((el) => el.setAttribute("data-revealed", "true"))
      return
    }

    setRevealReady(true)

    const rafId = window.requestAnimationFrame(() => {
      targets
        .filter((el) => el.getAttribute("data-scroll-reveal") === "hero")
        .forEach((el) => el.setAttribute("data-revealed", "true"))
    })

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-revealed", "true")
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" },
    )

    targets
      .filter((el) => el.getAttribute("data-scroll-reveal") !== "hero")
      .forEach((el) => observer.observe(el))

    return () => {
      window.cancelAnimationFrame(rafId)
      observer.disconnect()
    }
  }, [containerRef])

  return { scrollProgress, isScrolled, revealReady }
}

export default useLandingScrollReveal
