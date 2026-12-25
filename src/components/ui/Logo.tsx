export function Logo({
  onClick,
  showTagline = false,
}: {
  onClick?: () => void
  showTagline?: boolean
}) {
  return (
    <button
      type="button"
      className="logo logo-btn scot-logo-btn"
      onClick={onClick}
      aria-label="SCOT – Go to Home"
      title="Go to Home"
    >
      <span className="scot-logo-mark" aria-hidden="true">
        <svg
          width="40"
          height="40"
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="scotMarkGlow" cx="50%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#d4af37" stopOpacity="0.32" />
              <stop offset="70%" stopColor="#1d1910" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#0c0a07" stopOpacity="1" />
            </radialGradient>
          </defs>
          <rect
            x="1"
            y="1"
            width="38"
            height="38"
            rx="11"
            fill="url(#scotMarkGlow)"
            stroke="#d4af37"
            strokeWidth="1.2"
          />
          <circle cx="18.2" cy="18" r="8.2" stroke="#eccd72" strokeWidth="1.8" />
          <path
            d="M11.6 14.3c3.3 1.1 6.1 2.9 8.2 5.4M18.6 9.9c-.6 3.5.3 6.8 2.6 9.6M11.9 22.1c2.8-1.9 6.2-2.7 10.1-2.2"
            stroke="#f6f0dd"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeOpacity="0.88"
          />
          <path
            d="M24.2 24.2L29.6 29.6"
            stroke="#d4af37"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="29.6" cy="29.6" r="1.2" fill="#eccd72" />
        </svg>
      </span>
      <span className="logo-text scot-logo-text">
        <span className="logo-wordmark scot-logo-wordmark">
          SC<span>O</span>T
        </span>
        {showTagline && (
          <span className="logo-since scot-logo-sub">
            Athletic Performance Intelligence
          </span>
        )}
      </span>
    </button>
  )
}

export default Logo
