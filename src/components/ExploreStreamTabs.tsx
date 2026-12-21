import React from "react"

export type StreamTab = "all" | "reels" | "news"

export interface ExploreStreamTabsProps {
  activeTab: StreamTab
  onSelectTab: (tab: StreamTab) => void
  counts: {
    all: number
    reels: number
    news: number
  }
}

interface TabConfig {
  id: StreamTab
  label: string
  icon: React.ReactNode
}

export function ExploreStreamTabs({
  activeTab,
  onSelectTab,
  counts,
}: ExploreStreamTabsProps) {
  const tabs: TabConfig[] = [
    {
      id: "all",
      label: "All",
      icon: (
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      ),
    },
    {
      id: "reels",
      label: "Reels",
      icon: (
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="5" y="2" width="14" height="20" rx="3" />
          <polygon
            points="10 9 15 12 10 15 10 9"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      ),
    },
    {
      id: "news",
      label: "News",
      icon: (
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
          <path d="M18 14h-8" />
          <path d="M15 18h-5" />
          <path d="M10 6h8v4h-8V6Z" />
        </svg>
      ),
    },
  ]

  return (
    <div
      className="feed-stream-tabs relative inline-flex items-center gap-1.5 rounded-xl border border-[#d4af37]/20 bg-gradient-to-b from-white/10 to-[#0d0d10]/90 p-1 w-fit shadow-[inset_0_1px_1px_rgba(255,255,255,0.14),0_8px_24px_rgba(0,0,0,0.5)] backdrop-blur-xl"
      role="tablist"
      aria-label="Feed stream filter"
      data-testid="explore-stream-tabs"
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id
        const count = counts[tab.id] ?? 0
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`stream-tab-${tab.id}`}
            aria-selected={isActive}
            aria-controls={`stream-panel-${tab.id}`}
            aria-label={tab.label}
            className={`stream-tab-btn relative z-10 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-sans text-[11px] font-bold tracking-wider transition-colors motion-reduce:transition-none cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 focus-visible:outline-offset-1 ${
              isActive
                ? "active bg-gradient-to-br from-amber-400 to-amber-600 text-neutral-950 border border-amber-400/60 shadow-[0_0_14px_rgba(251,191,36,0.35)]"
                : "text-neutral-300 border border-transparent hover:text-white hover:bg-white/10 hover:border-white/15"
            }`}
            onClick={() => onSelectTab(tab.id)}
            data-testid={`stream-tab-${tab.id}`}
            title={`${tab.label} (${count})`}
          >
            <span className="stream-tab-icon inline-flex items-center justify-center leading-none">
              {tab.icon}
            </span>
            <span className="stream-tab-label text-[11px] font-bold tracking-wide">
              {tab.label}
            </span>
            <span
              className={`stream-count-pill stream-count-badge inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full text-[10px] font-extrabold ${
                isActive
                  ? "bg-black/25 text-neutral-950"
                  : "bg-white/10 text-neutral-300"
              }`}
              data-testid={`stream-count-${tab.id}`}
            >
              {count}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export default ExploreStreamTabs
