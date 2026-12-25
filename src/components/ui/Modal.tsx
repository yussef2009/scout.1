import { useEffect, useRef, type ReactNode } from "react"
import { AnimatePresence, motion } from "motion/react"
import {
  spring,
  scale as scaleToken,
  blur as blurToken,
  transition as motionTransition,
  useTempoTransition,
  useShouldReduceMotion,
} from "@animate-ui/react/utils/motion"

export function Modal({
  open,
  onClose,
  ariaLabel,
  className = "",
  children,
}: {
  open: boolean
  onClose: () => void
  ariaLabel: string
  className?: string
  children: ReactNode
}) {
  const reduce = useShouldReduceMotion()
  const dialogSpring = useTempoTransition(spring.dialog)
  const overlayTransition = useTempoTransition(motionTransition.overlay)
  const dismissTransition = useTempoTransition(motionTransition.dismiss)
  const triggerRef = useRef<HTMLElement | null>(null)
  const dialogRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (open) {
      triggerRef.current = document.activeElement as HTMLElement | null
      const focusTimer = window.setTimeout(() => {
        dialogRef.current?.focus({ preventScroll: true })
      }, 0)
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") onClose()
      }
      document.addEventListener("keydown", onKeyDown)
      return () => {
        window.clearTimeout(focusTimer)
        document.removeEventListener("keydown", onKeyDown)
        triggerRef.current?.focus?.({ preventScroll: true })
      }
    }
    return undefined
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ backgroundColor: "rgba(5,4,3,0)", backdropFilter: "blur(0px)" }}
          animate={{ backgroundColor: "rgba(5,4,3,0.78)", backdropFilter: "blur(10px)" }}
          exit={{ backgroundColor: "rgba(5,4,3,0)", backdropFilter: "blur(0px)" }}
          transition={overlayTransition}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            className={`auth-modal ${className}`}
            initial={{
              opacity: 0,
              filter: blurToken.surface,
              transform: reduce
                ? "none"
                : `perspective(500px) rotateX(-16deg) scale(${scaleToken.dialog})`,
            }}
            animate={{
              opacity: 1,
              filter: "blur(0px)",
              transform: reduce ? "none" : "perspective(500px) rotateX(0deg) scale(1)",
            }}
            exit={{
              opacity: 0,
              filter: blurToken.surface,
              transform: reduce ? "none" : `scale(${scaleToken.popover})`,
              transition: dismissTransition,
            }}
            transition={dialogSpring}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default Modal
