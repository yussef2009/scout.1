import { CountingNumber } from "@animate-ui/react/primitives/texts/counting-number"
import { useShouldReduceMotion, spring } from "@animate-ui/react/utils/motion"

export function AnimatedNumber({
  value,
  decimalPlaces = 0,
  thousandSeparator = ",",
  className = "",
}: {
  value: number
  decimalPlaces?: number
  thousandSeparator?: string
  className?: string
}) {
  const reduce = useShouldReduceMotion()
  const safeVal = Number.isFinite(value) ? value : 0

  if (reduce) {
    return (
      <span className={`num ${className}`}>
        {safeVal.toLocaleString("en-US", {
          minimumFractionDigits: decimalPlaces,
          maximumFractionDigits: decimalPlaces,
        })}
      </span>
    )
  }

  return (
    <CountingNumber
      number={safeVal}
      decimalPlaces={decimalPlaces}
      thousandSeparator={thousandSeparator}
      transition={spring.number}
      className={`num ${className}`}
      inView
      inViewOnce
    />
  )
}

export default AnimatedNumber
