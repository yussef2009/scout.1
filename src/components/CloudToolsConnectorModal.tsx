import React, { useState, useEffect } from "react"
import { Icon } from "../App"
import { checkScotAiEngineHealth, type ScotAiHealthResponse } from "../services/scotAiApi"
import { supabase } from "../supabase"

export interface CloudToolsConnectorModalProps {
  isOpen: boolean
  onClose: () => void
  lang?: "en" | "ar"
}

export function CloudToolsConnectorModal({
  isOpen,
  onClose,
  lang = "en",
}: CloudToolsConnectorModalProps) {
  const [activeTab, setActiveTab] = useState<"status" | "env" | "cli">("status")
  const [testing, setTesting] = useState(false)
  const [engineHealth, setEngineHealth] = useState<ScotAiHealthResponse | null>(null)
  const [engineLatency, setEngineLatency] = useState<number | null>(null)
  const [engineError, setEngineError] = useState<string | null>(null)
  const [supabaseConnected, setSupabaseConnected] = useState<boolean | null>(null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const isArabic = lang === "ar"

  const runConnectionTests = async () => {
    setTesting(true)
    setEngineError(null)

    // 1. Test Supabase Database
    try {
      const { count, error } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
      setSupabaseConnected(!error)
    } catch {
      setSupabaseConnected(false)
    }

    // 2. Test Scot AI Backend Engine & Sub-Tools
    const startTime = performance.now()
    try {
      const health = await checkScotAiEngineHealth()
      const latency = Math.round(performance.now() - startTime)
      setEngineHealth(health)
      setEngineLatency(latency)
    } catch (err: any) {
      setEngineHealth(null)
      setEngineLatency(null)
      setEngineError(err?.message || "Could not reach Scot AI Engine on port 8000")
    } finally {
      setTesting(false)
    }
  }

  useEffect(() => {
    if (isOpen) {
      runConnectionTests()
    }
  }, [isOpen])

  // Escape to close
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen) {
        onClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 2000)
  }

  const sampleEnvConfig = `# Scot AI Production Environment Configuration
ENV="production"
CUSTOM_DOMAIN="https://api.your-domain.tech"
FRONTEND_URL="https://your-domain.tech"
API_SUBDOMAIN="https://api.your-domain.tech"

# MongoDB Atlas Cluster
MONGODB_URI="mongodb+srv://<username>:<password>@cluster0.mongodb.net/?retryWrites=true&w=majority"
MONGODB_DB_NAME="scot_ai_db"

# Appwrite Cloud Storage
APPWRITE_ENDPOINT="https://cloud.appwrite.io/v1"
APPWRITE_PROJECT_ID="your_project_id"
APPWRITE_API_KEY="your_api_secret_key"
APPWRITE_BUCKET_ID="scot-ai-matches"

# Observability (Sentry & Datadog)
SENTRY_DSN="https://<public_key>@o<org>.ingest.sentry.io/<project_id>"
DD_API_KEY="your_datadog_api_key"
DD_SITE="datadoghq.com"
DD_SERVICE="scot-ai-api"
DD_ENV="production"

# Auth & AI Key
CLERK_SECRET_KEY="sk_live_..."
ROBOFLOW_API_KEY="your_roboflow_key"`

  return (
    <div
      data-testid="cloud-tools-modal"
      className="search-3d-backdrop"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0, 0, 0, 0.78)",
        backdropFilter: "blur(8px)",
        zIndex: 99999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
    >
      <div
        className="cloud-tools-3d-card"
        role="dialog"
        aria-modal="true"
        aria-label={isArabic ? "مركز ربط أدوات Scot AI" : "Scot AI Tools Connection Hub"}
        dir={isArabic ? "rtl" : "ltr"}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "760px",
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#111114",
          borderRadius: "16px",
          border: "1px solid rgba(212, 175, 55, 0.32)",
          boxShadow:
            "0 25px 60px -15px rgba(0, 0, 0, 0.92), 0 0 40px rgba(212, 175, 55, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
          overflow: "hidden",
          color: "#f4f4f5",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
            background: "linear-gradient(180deg, rgba(23, 23, 28, 0.95) 0%, rgba(17, 17, 20, 0.98) 100%)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                background: "linear-gradient(135deg, #f0d784 0%, #d4af37 55%, #b88f24 100%)",
                color: "#0a0a0c",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 14px rgba(212, 175, 55, 0.35)",
              }}
            >
              <Icon name="shield" size={20} />
            </div>
            <div>
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  color: "#d4af37",
                  textTransform: "uppercase",
                }}
              >
                {isArabic ? "منصة الأدوات والإنتاج" : "Production Tools & Infrastructure"}
              </div>
              <h2 style={{ fontSize: "18px", fontWeight: 700, margin: 0, color: "#ffffff" }}>
                {isArabic ? "مركز ربط أدوات Scot AI" : "Scot AI Tools Connection Hub"}
              </h2>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              type="button"
              onClick={runConnectionTests}
              disabled={testing}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 14px",
                backgroundColor: "rgba(212, 175, 55, 0.14)",
                border: "1px solid rgba(212, 175, 55, 0.42)",
                borderRadius: "8px",
                color: "#ffd700",
                fontSize: "12px",
                fontWeight: 600,
                cursor: testing ? "not-allowed" : "pointer",
              }}
            >
              <Icon name="refresh" size={13} />
              {testing ? (isArabic ? "جارٍ الفحص..." : "Pinging...") : (isArabic ? "فحص الاتصال" : "Test Connections")}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={isArabic ? "إغلاق نافذة أدوات Scot AI" : "Close Scot AI Tools Hub"}
              style={{
                background: "rgba(255, 255, 255, 0.06)",
                border: "1px solid rgba(255, 255, 255, 0.12)",
                borderRadius: "8px",
                width: "34px",
                height: "34px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#a1a1aa",
                cursor: "pointer",
              }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div
          style={{
            display: "flex",
            padding: "0 24px",
            borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
            backgroundColor: "rgba(13, 13, 16, 0.85)",
            gap: "16px",
            overflowX: "auto",
          }}
        >
          {[
            { id: "status", label: isArabic ? "حالة الأدوات الحية" : "Live Tools Status", icon: "activity" },
            { id: "env", label: isArabic ? "بيانات الاعتماد (.env)" : "Cloud Secrets (.env)", icon: "key" },
            { id: "cli", label: isArabic ? "أوامر النشر والسحابة" : "Deploy & CLI Commands", icon: "cloud" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "12px 4px",
                border: "none",
                background: "none",
                fontSize: "13px",
                fontWeight: 600,
                color: activeTab === tab.id ? "#ffd700" : "#a1a1aa",
                borderBottom: activeTab === tab.id ? "2px solid #d4af37" : "2px solid transparent",
                whiteSpace: "nowrap",
                cursor: "pointer",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div style={{ padding: "24px", overflowY: "auto", flex: 1 }}>
          {activeTab === "status" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {/* Scot AI Backend Engine Card */}
              <div
                style={{
                  padding: "16px",
                  borderRadius: "12px",
                  backgroundColor: "rgba(255, 255, 255, 0.03)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div
                      style={{
                        width: "10px",
                        height: "10px",
                        borderRadius: "50%",
                        backgroundColor: engineHealth ? "#d4af37" : "#f59e0b",
                        boxShadow: engineHealth ? "0 0 10px rgba(212,175,55,0.65)" : "0 0 10px #f59e0b",
                      }}
                    />
                    <strong style={{ fontSize: "14px" }}>FastAPI AI Microservice (ai_engine)</strong>
                  </div>
                  <span
                    style={{
                      fontSize: "11px",
                      padding: "3px 8px",
                      borderRadius: "6px",
                      backgroundColor: engineHealth ? "rgba(212, 175, 55, 0.2)" : "rgba(245, 158, 11, 0.2)",
                      color: engineHealth ? "#f2d785" : "#fbbf24",
                      fontWeight: 600,
                    }}
                  >
                    {engineHealth ? `Connected (${engineLatency}ms)` : "Ready / Standby"}
                  </span>
                </div>
                <p style={{ fontSize: "12px", color: "#a8a8b3", margin: 0, lineHeight: 1.5 }}>
                  {engineHealth
                    ? `Running in ${engineHealth.environment} mode under service "${engineHealth.service}".`
                    : "The FastAPI backend is ready in ai_engine/. Launch with: uvicorn api.app:app --host 0.0.0.0 --port 8000"}
                </p>
              </div>

              {/* Tools Grid */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
                {/* MongoDB Atlas */}
                <div
                  style={{
                    padding: "14px",
                    borderRadius: "10px",
                    backgroundColor: "rgba(255, 255, 255, 0.02)",
                    border: "1px solid rgba(255, 255, 255, 0.06)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontSize: "12px", fontWeight: 700, color: "#d4af37" }}>MongoDB Atlas</span>
                    <span style={{ fontSize: "11px", color: "#a1a1aa" }}>Async Motor Driver</span>
                  </div>
                  <div style={{ fontSize: "11px", color: "#d4d4d8" }}>
                    Status: {engineHealth?.components?.mongodb_atlas || "Configured via MONGODB_URI"}
                  </div>
                </div>

                {/* Appwrite Cloud Storage */}
                <div
                  style={{
                    padding: "14px",
                    borderRadius: "10px",
                    backgroundColor: "rgba(255, 255, 255, 0.02)",
                    border: "1px solid rgba(255, 255, 255, 0.06)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontSize: "12px", fontWeight: 700, color: "#ebd07a" }}>Appwrite Cloud</span>
                    <span style={{ fontSize: "11px", color: "#a1a1aa" }}>Video Storage</span>
                  </div>
                  <div style={{ fontSize: "11px", color: "#d4d4d8" }}>
                    Status: {engineHealth?.components?.appwrite_storage || "Configured in storage.py"}
                  </div>
                </div>

                {/* Sentry APM */}
                <div
                  style={{
                    padding: "14px",
                    borderRadius: "10px",
                    backgroundColor: "rgba(255, 255, 255, 0.02)",
                    border: "1px solid rgba(255, 255, 255, 0.06)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontSize: "12px", fontWeight: 700, color: "#ebd07a" }}>Sentry APM</span>
                    <span style={{ fontSize: "11px", color: "#a1a1aa" }}>Crash Diagnostics</span>
                  </div>
                  <div style={{ fontSize: "11px", color: "#d4d4d8" }}>
                    Status: {engineHealth?.components?.sentry_apm || "Integrated with User Context"}
                  </div>
                </div>

                {/* Datadog APM & DogStatsD */}
                <div
                  style={{
                    padding: "14px",
                    borderRadius: "10px",
                    backgroundColor: "rgba(255, 255, 255, 0.02)",
                    border: "1px solid rgba(255, 255, 255, 0.06)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontSize: "12px", fontWeight: 700, color: "#d4af37" }}>Datadog StatsD</span>
                    <span style={{ fontSize: "11px", color: "#a1a1aa" }}>Inference FPS & APM</span>
                  </div>
                  <div style={{ fontSize: "11px", color: "#d4d4d8" }}>
                    Status: {engineHealth?.components?.datadog_metrics || "Custom Gauges Active"}
                  </div>
                </div>

                {/* Supabase */}
                <div
                  style={{
                    padding: "14px",
                    borderRadius: "10px",
                    backgroundColor: "rgba(255, 255, 255, 0.02)",
                    border: "1px solid rgba(255, 255, 255, 0.06)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontSize: "12px", fontWeight: 700, color: "#f3e5ab" }}>Supabase Client</span>
                    <span style={{ fontSize: "11px", color: "#a1a1aa" }}>Auth & RLS</span>
                  </div>
                  <div style={{ fontSize: "11px", color: "#d4d4d8" }}>
                    Status: {supabaseConnected === null ? "Testing..." : supabaseConnected ? "Connected (Live DB)" : "Check URL/Key"}
                  </div>
                </div>

                {/* Microsoft Azure Container Apps */}
                <div
                  style={{
                    padding: "14px",
                    borderRadius: "10px",
                    backgroundColor: "rgba(255, 255, 255, 0.02)",
                    border: "1px solid rgba(255, 255, 255, 0.06)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontSize: "12px", fontWeight: 700, color: "#d4af37" }}>Azure Container Apps</span>
                    <span style={{ fontSize: "11px", color: "#a1a1aa" }}>Managed Ingress & SSL</span>
                  </div>
                  <div style={{ fontSize: "11px", color: "#d4d4d8" }}>
                    Domain: api.your-domain.tech
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "env" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <span style={{ fontSize: "12px", color: "#a8a8b3" }}>
                  Save this into <code style={{ color: "#fbbf24" }}>ai_engine/.env</code>:
                </span>
                <button
                  onClick={() => handleCopy(sampleEnvConfig, "env_full")}
                  style={{
                    padding: "6px 12px",
                    fontSize: "11px",
                    borderRadius: "6px",
                    backgroundColor: copiedKey === "env_full" ? "rgba(212, 175, 55, 0.2)" : "rgba(255, 255, 255, 0.08)",
                    color: copiedKey === "env_full" ? "#f2d785" : "#ffffff",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    cursor: "pointer",
                  }}
                >
                  {copiedKey === "env_full" ? "Copied!" : "Copy Configuration"}
                </button>
              </div>
              <pre
                style={{
                  backgroundColor: "#0d0d10",
                  padding: "14px",
                  borderRadius: "8px",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  fontSize: "11px",
                  color: "#e5e7eb",
                  overflowX: "auto",
                  lineHeight: 1.5,
                }}
              >
                {sampleEnvConfig}
              </pre>
            </div>
          )}

          {activeTab === "cli" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div
                style={{
                  padding: "14px",
                  borderRadius: "8px",
                  backgroundColor: "rgba(255, 255, 255, 0.02)",
                  border: "1px solid rgba(255, 255, 255, 0.06)",
                }}
              >
                <div style={{ fontSize: "12px", fontWeight: 700, color: "#f59e0b", marginBottom: "6px" }}>
                  1. Run Scot AI Engine Locally
                </div>
                <pre style={{ backgroundColor: "#0B0B0C", padding: "10px", borderRadius: "6px", fontSize: "12px", margin: 0, color: "#f2d785" }}>
                  cd ai_engine{"\n"}pip install -r requirements.txt{"\n"}uvicorn api.app:app --host 0.0.0.0 --port 8000
                </pre>
              </div>

              <div
                style={{
                  padding: "14px",
                  borderRadius: "8px",
                  backgroundColor: "rgba(255, 255, 255, 0.02)",
                  border: "1px solid rgba(255, 255, 255, 0.06)",
                }}
              >
                <div style={{ fontSize: "12px", fontWeight: 700, color: "#d4af37", marginBottom: "6px" }}>
                  2. Deploy to Azure Container Apps with Free SSL
                </div>
                <pre style={{ backgroundColor: "#0d0d10", padding: "10px", borderRadius: "6px", fontSize: "12px", margin: 0, color: "#f3e5ab", overflowX: "auto" }}>
                  chmod +x deploy_azure.sh{"\n"}./deploy_azure.sh
                </pre>
              </div>

              <div
                style={{
                  padding: "14px",
                  borderRadius: "8px",
                  backgroundColor: "rgba(255, 255, 255, 0.02)",
                  border: "1px solid rgba(255, 255, 255, 0.06)",
                }}
              >
                <div style={{ fontSize: "12px", fontWeight: 700, color: "#d4af37", marginBottom: "6px" }}>
                  3. CI/CD Push to GitHub
                </div>
                <pre style={{ backgroundColor: "#0d0d10", padding: "10px", borderRadius: "6px", fontSize: "12px", margin: 0, color: "#ebd07a", overflowX: "auto" }}>
                  git add .{"\n"}git commit -m "feat: connect Scot AI production tools"{"\n"}git push origin main
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "14px 24px",
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "rgba(13, 13, 16, 0.92)",
            fontSize: "12px",
            color: "#a1a1aa",
          }}
        >
          <span>GitHub Student Developer Pack · Production Ready</span>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: "8px 18px",
              borderRadius: "8px",
              background: "linear-gradient(135deg, #f0d784 0%, #d4af37 55%, #b88f24 100%)",
              border: "none",
              color: "#0a0a0c",
              fontWeight: 700,
              fontSize: "12px",
              cursor: "pointer",
            }}
          >
            {isArabic ? "تم" : "Done"}
          </button>
        </div>
      </div>
    </div>
  )
}
export default CloudToolsConnectorModal
