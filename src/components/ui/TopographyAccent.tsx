export function TopographyAccent({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`scot-topo-accent ${className}`}
      viewBox="0 0 600 220"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeWidth="1" opacity="0.18">
        <path d="M-40 180 C80 110, 190 210, 320 130 C440 55, 530 140, 650 70" />
        <path d="M-40 155 C95 85, 205 185, 335 105 C455 30, 545 115, 650 45" />
        <path d="M-40 130 C110 60, 220 160, 350 80 C470 5, 560 90, 650 20" />
        <path d="M-40 205 C65 135, 175 235, 305 155 C425 80, 515 165, 650 95" />
        <path d="M-40 100 C130 30, 240 130, 370 50 C490 -25, 575 65, 650 -5" />
      </g>
    </svg>
  )
}

export default TopographyAccent
