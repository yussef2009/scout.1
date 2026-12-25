import { useState, type ReactNode } from "react"
import { AnimatePresence, motion } from "motion/react"
import { AutoHeight } from "@animate-ui/react/primitives/effects/auto-height"
import {
  transition as motionTransition,
  useTempoTransition,
  useShouldReduceMotion,
} from "@animate-ui/react/utils/motion"
import { Icon } from "./Icons"

export interface AccordionItemData {
  id: string
  question: string
  answer: ReactNode
}

export function Accordion({
  items,
  defaultOpenId,
  className = "",
}: {
  items: AccordionItemData[]
  defaultOpenId?: string
  className?: string
}) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? null)
  const reduce = useShouldReduceMotion()
  const disclosureTransition = useTempoTransition(motionTransition.disclosure)

  return (
    <div className={`og-faq-list ${className}`}>
      {items.map((item) => {
        const isOpen = openId === item.id
        const panelId = `og-faq-panel-${item.id}`
        const triggerId = `og-faq-trigger-${item.id}`

        return (
          <div key={item.id} className={`og-faq-item ${isOpen ? "is-open" : ""}`}>
            <button
              id={triggerId}
              type="button"
              className="og-faq-trigger"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenId(isOpen ? null : item.id)}
            >
              <span>{item.question}</span>
              <motion.span
                aria-hidden="true"
                style={{ display: "inline-flex", flexShrink: 0, color: "var(--gold-text)" }}
                animate={{ transform: `rotate(${isOpen ? 180 : 0}deg)` }}
                transition={disclosureTransition}
              >
                <Icon name="chevron" size={16} />
              </motion.span>
            </button>
            <AutoHeight deps={[isOpen]} transition={disclosureTransition}>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className="og-faq-body"
                    initial={{ opacity: 0, filter: reduce ? "none" : "blur(2px)" }}
                    animate={{ opacity: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, transition: { duration: 0.14 } }}
                    transition={disclosureTransition}
                  >
                    {item.answer}
                  </motion.div>
                )}
              </AnimatePresence>
            </AutoHeight>
          </div>
        )
      })}
    </div>
  )
}

export default Accordion
