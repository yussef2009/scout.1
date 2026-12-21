// Self-contained monochrome brushed-gold angular S-Shield crest SVG data URI
// Matches the approved SCOT obsidian black + champagne gold mockups
const SCOT_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <defs>
    <linearGradient id="scotGoldMain" x1="10" y1="6" x2="54" y2="58" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#F7E5A8"/>
      <stop offset="48%" stop-color="#DFB84B"/>
      <stop offset="100%" stop-color="#A87F1D"/>
    </linearGradient>
    <linearGradient id="scotGoldEdge" x1="54" y1="8" x2="10" y2="56" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FCEBB6"/>
      <stop offset="55%" stop-color="#C99E32"/>
      <stop offset="100%" stop-color="#8C6714"/>
    </linearGradient>
  </defs>
  <path d="M22 8H50L44 16H26L18 24H44L52 32V42L38 56H14L20 48H35L44 39V33L38 28H12L8 24V18L22 8Z" fill="url(#scotGoldMain)"/>
  <path d="M22 8H50L44 16H26L18 24H44L52 32V42L38 56H14L20 48H35L44 39V33L38 28H12L8 24V18L22 8Z" stroke="url(#scotGoldEdge)" stroke-width="1.1" stroke-linejoin="round"/>
  <path d="M24 10H46L43 14H25L15 24H11L24 10Z" fill="#FFF2C6" fill-opacity="0.35"/>
  <path d="M49 34L36 47H23L20 50H37L50 37V34Z" fill="#6E4E0B" fill-opacity="0.45"/>
</svg>`

export const SCOT_LOGO_CREST = `data:image/svg+xml;utf8,${encodeURIComponent(SCOT_LOGO_SVG)}`
