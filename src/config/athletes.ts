export interface VolleyballAthleteRecord {
  id: string
  rank: number
  name: string
  position: string
  meta: string
  age: number
  team: string
  town: string
  country: string
  countryCode: string
  flag: string
  sport: "Volleyball"
  score: number
  trend: string
  primaryMetric: string
  primaryLabel: string
  secondaryMetric: string
  secondaryLabel: string
  acceleration: string
  hang: number
  vertical: number
  image: string
  verified: boolean
  scoutAudited: boolean
  bio: string
  strongPoints: string[]
  weakPoints: string[]
}

export const VOLLEYBALL_ATHLETES: VolleyballAthleteRecord[] = [
  {
    id: "vb-1",
    rank: 1,
    name: "Elena Rostova",
    position: "Opposite Hitter",
    meta: "Opposite Hitter · 21",
    age: 21,
    team: "Milano Volley Academy",
    town: "Milan",
    country: "Italy",
    countryCode: "IT",
    flag: "🇮🇹",
    sport: "Volleyball",
    score: 96,
    trend: "+3.4",
    primaryMetric: "112 cm",
    primaryLabel: "Spike Touch Height",
    secondaryMetric: "104 km/h",
    secondaryLabel: "Spike Velocity",
    acceleration: "3.88 m/s²",
    hang: 0.88,
    vertical: 112.0,
    image: "https://images.unsplash.com/photo-1547347298-4074fc3086f0?auto=format&fit=crop&w=160&h=160&q=80",
    verified: true,
    scoutAudited: true,
    bio: "Explosive opposite hitter with 112 cm vertical spike touch, crisp arm-swing torque, and rapid block-to-transition footwork.",
    strongPoints: [
      "Peak 112 cm spike touch elevation",
      "High-seam right-side line attacks",
      "Consistent jump-serve velocity",
    ],
    weakPoints: [
      "Back-row pipe coverage transition",
      "Late double-block seam sealing",
    ],
  },
  {
    id: "vb-2",
    rank: 2,
    name: "Mateo Alvarez",
    position: "Outside Hitter",
    meta: "Outside Hitter · 23",
    age: 23,
    team: "Madrid Voleibol Elite",
    town: "Madrid",
    country: "Spain",
    countryCode: "ES",
    flag: "🇪🇸",
    sport: "Volleyball",
    score: 93,
    trend: "+2.2",
    primaryMetric: "108 cm",
    primaryLabel: "Spike Touch Height",
    secondaryMetric: "112 km/h",
    secondaryLabel: "Spike Velocity",
    acceleration: "3.75 m/s²",
    hang: 0.85,
    vertical: 108.0,
    image: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=160&h=160&q=80",
    verified: true,
    scoutAudited: true,
    bio: "Dynamic outside hitter with 112 km/h peak spike velocity, disciplined serve-receive platform, and sharp tooling ability off the block.",
    strongPoints: [
      "Approach transition rhythm",
      "High-contact spike angle",
      "Float-serve reception stability",
    ],
    weakPoints: [
      "Back-row pipe attack timing",
      "Block coverage on crosscourt rips",
    ],
  },
  {
    id: "vb-3",
    rank: 3,
    name: "Karim Mansour",
    position: "Setter",
    meta: "Setter · 20",
    age: 20,
    team: "Alexandria Volley Club",
    town: "Alexandria",
    country: "Egypt",
    countryCode: "EG",
    flag: "🇪🇬",
    sport: "Volleyball",
    score: 86,
    trend: "+1.9",
    primaryMetric: "96 cm",
    primaryLabel: "Spike Touch Height",
    secondaryMetric: "92 km/h",
    secondaryLabel: "Spike Velocity",
    acceleration: "3.54 m/s²",
    hang: 0.78,
    vertical: 96.0,
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&h=160&q=80",
    verified: true,
    scoutAudited: true,
    bio: "Tempo-setting floor leader with neutral hand release, quick middle-tempo deception, and high-efficiency out-of-system bump sets.",
    strongPoints: [
      "Neutral jump-set wrist release",
      "Quick first-tempo middle connection",
      "Defensive perimeter dig anticipation",
    ],
    weakPoints: [
      "Net-front block height against tall outsides",
      "Reverse back-set consistency under drift",
    ],
  },
  {
    id: "vb-4",
    rank: 4,
    name: "Nadia Hassan",
    position: "Middle Blocker",
    meta: "Middle Blocker · 22",
    age: 22,
    team: "Cairo Nets VC",
    town: "Cairo",
    country: "Egypt",
    countryCode: "EG",
    flag: "🇪🇬",
    sport: "Volleyball",
    score: 78,
    trend: "+2.6",
    primaryMetric: "102 cm",
    primaryLabel: "Spike Touch Height",
    secondaryMetric: "98 km/h",
    secondaryLabel: "Spike Velocity",
    acceleration: "3.61 m/s²",
    hang: 0.81,
    vertical: 102.0,
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&h=160&q=80",
    verified: true,
    scoutAudited: false,
    bio: "Lateral-quick middle blocker with fast pin-to-pin closing speed, sharp 31-quick attack timing, and rising vertical penetration.",
    strongPoints: [
      "Rapid lateral swing-block closing",
      "Fast 31-quick arm snap",
      "Aggressive net-plane penetration",
    ],
    weakPoints: [
      "Landing knee alignment on consecutive blocks",
      "Slide-attack approach separation",
    ],
  },
]

export interface TierDistribution {
  elitePct: number
  proPct: number
  academyPct: number
  total: number
}

export function computeTierDistribution(athletes: { score: number }[]): TierDistribution {
  const total = athletes.length
  if (total === 0) {
    return { elitePct: 0, proPct: 0, academyPct: 0, total: 0 }
  }

  let elite = 0
  let pro = 0
  let academy = 0
  for (const athlete of athletes) {
    if (athlete.score >= 90) elite += 1
    else if (athlete.score >= 80) pro += 1
    else academy += 1
  }

  const raw = [(elite / total) * 100, (pro / total) * 100, (academy / total) * 100]
  const floors = raw.map((val) => Math.floor(val))
  const remainder = 100 - (floors[0] + floors[1] + floors[2])

  const order = raw
    .map((val, idx) => ({ idx, frac: val - floors[idx] }))
    .sort((a, b) => b.frac - a.frac)

  for (let i = 0; i < remainder; i++) {
    floors[order[i].idx] += 1
  }

  return {
    elitePct: floors[0],
    proPct: floors[1],
    academyPct: floors[2],
    total,
  }
}
