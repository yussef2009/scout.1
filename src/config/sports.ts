export const ACTIVE_SPORT = "Volleyball" as const

export const ACTIVE_SPORTS: ReadonlySet<string> = new Set([ACTIVE_SPORT])

export const SPORTS: string[] = [
  "Volleyball",
  "Basketball",
  "Soccer",
  "Tennis",
  "Boxing",
  "Swimming",
  "Track & Field",
  "Gymnastics",
  "Cycling",
  "Baseball",
]

export const SPORT_ICONS: Record<string, string> = {
  Soccer: "SOC",
  Basketball: "BSK",
  Tennis: "TEN",
  Boxing: "BOX",
  Swimming: "SWM",
  "Track & Field": "TRK",
  Volleyball: "VOL",
  Gymnastics: "GYM",
  Cycling: "CYC",
  Baseball: "BSB",
}

export interface SportMetricItem {
  label: string
  value: string
  unit: string
  delta: string
}

export const SPORT_METRICS: Record<string, SportMetricItem[]> = {
  Basketball: [
    { label: "Vertical jump", value: "78.4", unit: "cm", delta: "+6.2%" },
    { label: "Hang time", value: "0.83", unit: "sec", delta: "Elite" },
    { label: "Takeoff acceleration", value: "3.84", unit: "m/s²", delta: "+8.2%" },
    { label: "Ground contact", value: "186", unit: "ms", delta: "−12 ms" },
    { label: "Landing flexion", value: "42.6", unit: "°", delta: "Low risk" },
  ],
  Volleyball: [
    { label: "Approach jump", value: "81.2", unit: "cm", delta: "+4.1%" },
    { label: "Hang time", value: "0.86", unit: "sec", delta: "Elite" },
    { label: "Takeoff acceleration", value: "3.71", unit: "m/s²", delta: "+5.8%" },
    { label: "Ground contact", value: "192", unit: "ms", delta: "Optimal" },
    { label: "Landing flexion", value: "44.1", unit: "°", delta: "Low risk" },
  ],
  Tennis: [
    { label: "Serve velocity", value: "186", unit: "km/h", delta: "+3.6%" },
    { label: "Court coverage", value: "92", unit: "/100", delta: "Top 5%" },
    { label: "Split-step reaction", value: "214", unit: "ms", delta: "Elite" },
    { label: "Lateral acceleration", value: "3.42", unit: "m/s²", delta: "+2.8%" },
    { label: "Rally endurance", value: "88", unit: "/100", delta: "Optimal" },
  ],
  Boxing: [
    { label: "Punch velocity", value: "10.8", unit: "m/s", delta: "+4.2%" },
    { label: "Reaction time", value: "164", unit: "ms", delta: "Elite" },
    { label: "Footwork agility", value: "91", unit: "/100", delta: "Top 5%" },
    { label: "Combination speed", value: "6.4", unit: "strikes/s", delta: "+3.1%" },
    { label: "Guard recovery", value: "0.38", unit: "sec", delta: "Optimal" },
  ],
  Gymnastics: [
    { label: "Flight elevation", value: "1.24", unit: "m", delta: "+4.3%" },
    { label: "Rotation velocity", value: "5.8", unit: "rad/s", delta: "Elite" },
    { label: "Landing control", value: "94", unit: "/100", delta: "Low risk" },
    { label: "Balance stability", value: "96", unit: "/100", delta: "Top 3%" },
    { label: "Ground contact", value: "184", unit: "ms", delta: "Optimal" },
  ],
  Cycling: [
    { label: "Peak power", value: "1,184", unit: "W", delta: "+5.1%" },
    { label: "Power-to-weight", value: "6.2", unit: "W/kg", delta: "Elite" },
    { label: "Sprint velocity", value: "68.4", unit: "km/h", delta: "+2.9%" },
    { label: "Cadence", value: "104", unit: "rpm", delta: "Optimal" },
    { label: "Endurance index", value: "92", unit: "/100", delta: "Top 4%" },
  ],
  Soccer: [
    { label: "Max sprint speed", value: "34.8", unit: "km/h", delta: "+3.8%" },
    { label: "0–10m acceleration", value: "1.72", unit: "sec", delta: "Elite" },
    { label: "Change of direction", value: "91.4", unit: "idx", delta: "+4.6%" },
    { label: "Agility rating", value: "93", unit: "/100", delta: "Top 3%" },
    { label: "Header displacement", value: "54.2", unit: "cm", delta: "+2.1%" },
  ],
  "Track & Field": [
    { label: "Reaction time", value: "138", unit: "ms", delta: "Elite" },
    { label: "Top velocity", value: "11.4", unit: "m/s", delta: "+2.9%" },
    { label: "30m acceleration", value: "3.84", unit: "sec", delta: "Top 5%" },
    { label: "Flight elevation", value: "1.24", unit: "m", delta: "+4.3%" },
    { label: "Stride efficiency", value: "94", unit: "/100", delta: "Optimal" },
  ],
  Swimming: [
    { label: "Turn explosion", value: "1.86", unit: "kN", delta: "+7.2%" },
    { label: "Stroke rate", value: "64", unit: "spm", delta: "Optimal" },
    { label: "Distance / stroke", value: "2.18", unit: "m", delta: "+3.1%" },
    { label: "Underwater velocity", value: "2.42", unit: "m/s", delta: "Elite" },
    { label: "Breakout efficiency", value: "92", unit: "/100", delta: "Top 4%" },
  ],
  Baseball: [
    { label: "Pitch velocity", value: "91.4", unit: "mph", delta: "+2.1%" },
    { label: "Exit velocity", value: "102", unit: "mph", delta: "Elite" },
    { label: "Bat speed", value: "71.8", unit: "mph", delta: "+3.4%" },
    { label: "Sprint to first", value: "4.21", unit: "sec", delta: "Top 8%" },
    { label: "Arm slot angle", value: "48.2", unit: "°", delta: "Optimal" },
  ],
}

export const SPORT_POSITIONS: Record<string, string[]> = {
  Basketball: ["Point Guard", "Shooting Guard", "Small Forward", "Power Forward", "Center"],
  Soccer: [
    "Striker / Forward",
    "Winger",
    "Attacking Midfielder",
    "Central Midfielder",
    "Defensive Midfielder",
    "Fullback",
    "Center Back",
    "Goalkeeper",
  ],
  Volleyball: ["Setter", "Outside Hitter", "Opposite Hitter", "Middle Blocker", "Libero"],
  Tennis: ["Singles Player", "Doubles Server", "Doubles Receiver"],
  Boxing: ["Orthodox Fighter", "Southpaw", "Counter-Puncher", "Brawler"],
  "Track & Field": ["Sprinter (100m/200m)", "Middle Distance", "Long Jumper", "High Jumper", "Hurdler"],
  Gymnastics: ["All-Around", "Floor Specialist", "Vault Specialist", "Apparatus"],
  Swimming: ["Freestyle Sprinter", "Backstroke", "Breaststroke", "Butterfly", "Distance"],
  Cycling: ["Lead Sprinter", "Time Trialist", "Climber", "Rouleur"],
  Baseball: ["Pitcher", "Catcher", "First Baseman", "Shortstop", "Outfielder", "Designated Hitter"],
}

export interface AccreditationMetadata {
  label: string
  authority: string
  codePrefix: string
  tier: string
}

export const SPORT_ACCREDITATIONS: Record<string, AccreditationMetadata> = {
  Soccer: {
    label: "FIFA SOTA LAB ACCREDITED",
    authority: "FIFA Innovation Biomechanics Standard v4.2",
    codePrefix: "FIFA-ST",
    tier: "TIER 1 ELITE",
  },
  Basketball: {
    label: "FIBA / NBA COMBINE CERTIFIED",
    authority: "FIBA Technical Biomechanics Protocol 2026",
    codePrefix: "FIBA-COMB",
    tier: "NBA COMBINE D1",
  },
  Volleyball: {
    label: "FIVB PRO KINEMATICS",
    authority: "FIVB High Performance Olympic Verification",
    codePrefix: "FIVB-KIN",
    tier: "FIVB WORLD CLASS",
  },
  Tennis: {
    label: "ITF / ATP KINEMATICS LAB",
    authority: "ITF Biomechanical Grand Slam Standard",
    codePrefix: "ITF-ATP",
    tier: "ATP TOUR READY",
  },
  "Track & Field": {
    label: "WORLD ATHLETICS BIO-TRACK",
    authority: "World Athletics Biomechanics & Kinetic Protocol",
    codePrefix: "WA-OLY",
    tier: "OLYMPIC STANDARD",
  },
  Boxing: {
    label: "AIBA / COMBAT METRICS CERTIFIED",
    authority: "AIBA & Olympic Boxing Kinematic Lab",
    codePrefix: "AIBA-COMB",
    tier: "CHAMPIONSHIP TIER",
  },
  Swimming: {
    label: "WORLD AQUATICS / FINA COMPLIANT",
    authority: "World Aquatics Hydrodynamic Biomechanics",
    codePrefix: "FINA-HYD",
    tier: "OLYMPIC PROSPECT",
  },
  Baseball: {
    label: "MLB STATCAST VALIDATED",
    authority: "MLB Official Statcast Biomechanical Engine",
    codePrefix: "MLB-SC",
    tier: "MLB D1 PROSPECT",
  },
  Cycling: {
    label: "UCI AERODYNAMICS & POWER LAB",
    authority: "UCI World Cycling Center Technical Biometrics",
    codePrefix: "UCI-AERO",
    tier: "WORLD TOUR CALIBER",
  },
  Gymnastics: {
    label: "FIG BIOMECHANICS PROTOCOL",
    authority: "Fédération Internationale de Gymnastique Lab",
    codePrefix: "FIG-ART",
    tier: "FIG ELITE STANDARD",
  },
}

export function isSportActive(sport: string): boolean {
  return ACTIVE_SPORTS.has(sport)
}

export function getSportStatusLabel(sport: string, lang: "en" | "ar" = "en"): string {
  if (isSportActive(sport)) {
    return lang === "ar" ? "نشط" : "Active"
  }
  return lang === "ar" ? "قريباً" : "Coming Soon"
}
