import type React from "react"

export function ScoreRing({ score }: { score: number }) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(score) ? score : 0))
  return (
    <div
      className="score-ring"
      style={{ "--score": `${clamped * 3.6}deg` } as React.CSSProperties}
      role="img"
      aria-label={`Score ${clamped} out of 100`}
    >
      <span className="num">{clamped}</span>
      <small>/100</small>
    </div>
  )
}

export default ScoreRing
