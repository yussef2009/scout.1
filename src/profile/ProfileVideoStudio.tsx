import React, { useEffect, useMemo, useRef, useState } from "react"
import {
  Icon,
  Logo,
  ScoreRing,
  SPORT_POSITIONS,
  type ManualPlayerEntry,
  type ProfileRecord,
} from "../App"
import { VOLLEYBALL_ATHLETES } from "../config/athletes"
import { NanoBananaAnalysisView } from "../components/NanoBananaAnalysisView"
import { LandingIcon } from "../components/landing/LandingIcons"
import type { MediaClip } from "../media/MediaCenterPage"
import {
  analyzeVideoPlayer,
  captureVideoElementFrame,
  detectVideoPlayers,
  extractVideoFrames,
  type DetectedPlayer,
  type ModelChangeDetails,
  type VideoAnalysisReport,
  type VideoFrame,
} from "../video-analysis"

async function cropFrameFromImage(
  base64Data: string,
  xPct: number,
  yPct: number,
  cropWidthPct = 20,
  cropHeightPct = 30,
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas")
        const ctx = canvas.getContext("2d")
        if (!ctx) {
          resolve("")
          return
        }

        const sourceW = img.naturalWidth || img.width
        const sourceH = img.naturalHeight || img.height

        const boxW = Math.max(60, Math.round((cropWidthPct / 100) * sourceW))
        const boxH = Math.max(80, Math.round((cropHeightPct / 100) * sourceH))

        const centerX = (xPct / 100) * sourceW
        const centerY = (yPct / 100) * sourceH

        let startX = Math.round(centerX - boxW / 2)
        let startY = Math.round(centerY - boxH / 2)

        if (startX < 0) startX = 0
        if (startY < 0) startY = 0
        if (startX + boxW > sourceW) startX = Math.max(0, sourceW - boxW)
        if (startY + boxH > sourceH) startY = Math.max(0, sourceH - boxH)

        canvas.width = 240
        canvas.height = 320

        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = "high"
        ctx.drawImage(
          img,
          startX,
          startY,
          boxW,
          boxH,
          0,
          0,
          canvas.width,
          canvas.height,
        )

        const dataUrl = canvas.toDataURL("image/jpeg", 0.9)
        const base64 = dataUrl.replace(/^data:image\/[a-z]+;base64,/, "")
        resolve(base64)
      } catch {
        resolve("")
      }
    }
    img.onerror = () => resolve("")
    img.src = base64Data.startsWith("data:")
      ? base64Data
      : `data:image/jpeg;base64,${base64Data}`
  })
}

export interface ProfileVideoStudioProps {
  sport: string
  role: string
  name: string
  country?: string
  city?: string
  model: string
  frameCount: number
  apiKey: string
  onOpenSettings: () => void
  onModelChange: (model: string) => void
  demoMode?: boolean
  mediaClips?: MediaClip[]
  onAddMediaClip?: (clip: MediaClip) => void
  onOpenMediaCenter?: () => void
  onOpenPerformanceReport?: (report?: VideoAnalysisReport | null) => void
  profileRecords?: ProfileRecord[]
  onSaveProfileRecord?: (record: ProfileRecord) => void
  userPlan?: string
  onOpenPlans?: () => void
  lang?: "en" | "ar"
  onNavigate?: (view: string) => void
  onSessionReportsChange?: (reports: { player?: DetectedPlayer; report: VideoAnalysisReport }[]) => void
  onManualPlayersCountChange?: (count: number) => void
  liveCamPanel?: React.ReactNode
  clubTeamsPanel?: React.ReactNode
}

export function ProfileVideoStudio({
  sport,
  role,
  name,
  country = "",
  city = "",
  model,
  frameCount,
  apiKey,
  onOpenSettings,
  onModelChange,
  demoMode = true,
  mediaClips,
  onAddMediaClip,
  onOpenMediaCenter,
  onOpenPerformanceReport,
  profileRecords,
  onSaveProfileRecord,
  lang = "en",
  onNavigate,
  onSessionReportsChange,
  onManualPlayersCountChange,
  liveCamPanel,
  clubTeamsPanel,
}: ProfileVideoStudioProps) {
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [videoUrl, setVideoUrl] = useState("")
  const [frames, setFrames] = useState<VideoFrame[]>([])
  const [players, setPlayers] = useState<DetectedPlayer[]>([])
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<string[]>([])
  const [reports, setReports] = useState<{
    player?: DetectedPlayer
    report: VideoAnalysisReport
  }[]>([])
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")
  const [savedReportIds] = useState<string[]>([])
const [loadingProgress, setLoadingProgress] = useState(0)
  const [activeTab, setActiveTab] =
    useState<"analysis" | "live" | "teams">("analysis")
  const [selectMode, setSelectMode] = useState<"auto" | "manual">("auto")
  const [manualTarget, setManualTarget] = useState<{
    x: number
    y: number
    label: string
  } | null>(null)

  // Manual Player Setup state
  const [manualPlayers, setManualPlayers] = useState<ManualPlayerEntry[]>([])
  const [referenceFrame, setReferenceFrame] = useState<VideoFrame | null>(null)
  const [newPlayerNumber, setNewPlayerNumber] = useState("")
  const [newPlayerName, setNewPlayerName] = useState("")
  const [newPlayerPosition, setNewPlayerPosition] = useState("")
  const [newPlayerTeam, setNewPlayerTeam] = useState("")
  const [selectedPinPlayerId, setSelectedPinPlayerId] = useState<string | null>(
    null,
  )
const videoPlayerRef = useRef<HTMLVideoElement | null>(null)

  // Touch athlete to frame modal state
  const [touchAthleteModal, setTouchAthleteModal] = useState<{
    x: number
    y: number
    crop: string
    number: string
    name: string
    position: string
    team: string
    isEditingId?: string
  } | null>(null)

useEffect(() => {
    if (!videoFile) {
      setVideoUrl("")
      return
    }
    const url = URL.createObjectURL(videoFile)
    setVideoUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [videoFile])

  const acceptFile = (file?: File) => {
    if (!file) return
    if (!file.type.startsWith("video/")) {
      setError("Choose a supported video file (MP4, MOV, or WebM).")
      return
    }
    setVideoFile(file)
    setFrames([])
    setPlayers([])
    setSelectedPlayerIds([])
    setManualTarget(null)
    setManualPlayers([])
    setReferenceFrame(null)
    setTouchAthleteModal(null)
    setReports([])
    setStatus("")
    setError("")
    setLoadingProgress(0)

    // Automatically save uploaded video to Media Center
    if (onAddMediaClip) {
      const clipId = `clip-up-${Date.now()}`
      const clipUrl = URL.createObjectURL(file)
      const newClip: MediaClip = {
        id: clipId,
        session: `SESSION ${(mediaClips?.length ?? 0) + 1}`,
        title: file.name.replace(/\.[^/.]+$/, "") || `Session ${(mediaClips?.length ?? 0) + 1}`,
        value: "Uploaded",
        label: "Ready for Analysis",
        image:
          "https://images.unsplash.com/photo-1762025884013-8a42741468e2?auto=format&fit=crop&w=800&q=80",
        videoUrl: clipUrl,
        date: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        sport,
        duration: "0:24",
        verified: false,
      }
      onAddMediaClip(newClip)
    }
  }

  const extractCandidateFrames = async () => {
    if (!videoFile) return
    setBusy(true)
    setError("")
    setStatus("Extracting candidate keyframes from video…")
    try {
      const extracted = await extractVideoFrames(
        videoFile,
        (msg) => {
          setStatus(msg)
        },
        frameCount,
      )
      setFrames(extracted)
      if (extracted.length > 0 && !referenceFrame) {
        setReferenceFrame(extracted[0])
      }
      setStatus(
        `${extracted.length} keyframes extracted. Touch any player on the reference frame to frame & select him.`,
      )
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Frame extraction failed.",
      )
    } finally {
      setBusy(false)
    }
  }

  const captureCurrentFrameAsReference = () => {
    const video = videoPlayerRef.current
    if (!video) {
      setError("Video preview is not ready.")
      return
    }
    const captured = captureVideoElementFrame(video)
    if (!captured) {
      setError(
        "Could not capture frame from video. Make sure video is loaded and try again.",
      )
      return
    }
    setReferenceFrame(captured)
    setFrames((prev) => [
      captured,
      ...prev.filter((f) => Math.abs(f.timestamp - captured.timestamp) > 0.5),
    ])
    setStatus(
      `Captured frame at ${captured.timestamp.toFixed(1)}s as primary all-player reference.`,
    )
  }

  const addManualPlayer = async () => {
    if (!newPlayerName.trim() && !newPlayerNumber.trim()) {
      setError("Please enter a player name and jersey number.")
      return
    }
    setError("")
    const id = `manual-p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    const defaultX = Math.min(85, 20 + (manualPlayers.length % 5) * 15)
    const defaultY = Math.min(
      85,
      40 + Math.floor(manualPlayers.length / 5) * 20,
    )
    let crop = ""
    if (referenceFrame) {
      crop = await cropFrameFromImage(referenceFrame.data, defaultX, defaultY)
    }
    const addedPlayer: ManualPlayerEntry = {
      id,
      number: newPlayerNumber.trim() || `${manualPlayers.length + 1}`,
      name:
        newPlayerName.trim() ||
        `Athlete #${newPlayerNumber.trim() || manualPlayers.length + 1}`,
      position:
        newPlayerPosition.trim() || (SPORT_POSITIONS[sport]?.[0] ?? "Athlete"),
      team: newPlayerTeam.trim() || "Home Team",
      pinX: defaultX,
      pinY: defaultY,
      cropFrame: crop,
    }
    setManualPlayers((prev) => [...prev, addedPlayer])
    setSelectedPlayerIds((prev) => [...prev, id])
    setNewPlayerNumber("")
    setNewPlayerName("")
    setNewPlayerPosition("")
    setNewPlayerTeam("")
    setStatus(
      `Added & framed #${addedPlayer.number} ${addedPlayer.name} (${addedPlayer.position}). Selected for AI analysis.`,
    )
  }

  const removeManualPlayer = (id: string) => {
    setManualPlayers((prev) => prev.filter((p) => p.id !== id))
    setSelectedPlayerIds((prev) => prev.filter((pid) => pid !== id))
  }

  const prefillSampleRoster = async () => {
    const positions = SPORT_POSITIONS[sport] ?? [
      "Point Guard",
      "Wing",
      "Center",
    ]
    let crop1 = "",
      crop2 = "",
      crop3 = ""
    if (referenceFrame) {
      crop1 = await cropFrameFromImage(referenceFrame.data, 28, 52)
      crop2 = await cropFrameFromImage(referenceFrame.data, 50, 48)
      crop3 = await cropFrameFromImage(referenceFrame.data, 72, 55)
    }
    const samples: ManualPlayerEntry[] = [
      {
        id: `sample-${Date.now()}-1`,
        number: "10",
        name,
        position: positions[0] || "Starter",
        team: "Home Team",
        pinX: 28,
        pinY: 52,
        cropFrame: crop1,
      },
      {
        id: `sample-${Date.now()}-2`,
        number: "04",
        name: "Ziad El-Sayed",
        position: positions[1] || "Starter",
        team: "Home Team",
        pinX: 50,
        pinY: 48,
        cropFrame: crop2,
      },
      {
        id: `sample-${Date.now()}-3`,
        number: "07",
        name: "Mateo Ruiz",
        position: positions[2] || "Starter",
        team: "Away Team",
        pinX: 72,
        pinY: 55,
        cropFrame: crop3,
      },
    ]
    setManualPlayers(samples)
    setSelectedPlayerIds(samples.map((s) => s.id))
    setStatus(
      `Pre-filled 3 framed athletes for ${sport}. Touch any player on the frame to select or deselect.`,
    )
  }

  const handleReferenceFrameClick = async (
    event: React.MouseEvent<HTMLDivElement>,
  ) => {
    if (!referenceFrame) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = Math.max(
      3,
      Math.min(
        97,
        Math.round(((event.clientX - rect.left) / rect.width) * 100),
      ),
    )
    const y = Math.max(
      3,
      Math.min(
        97,
        Math.round(((event.clientY - rect.top) / rect.height) * 100),
      ),
    )

    if (selectedPinPlayerId) {
      const crop = await cropFrameFromImage(referenceFrame.data, x, y)
      setManualPlayers((prev) =>
        prev.map((p) =>
          p.id === selectedPinPlayerId
            ? { ...p, pinX: x, pinY: y, cropFrame: crop || p.cropFrame }
            : p,
        ),
      )
      const targetP = manualPlayers.find((p) => p.id === selectedPinPlayerId)
      setSelectedPlayerIds((prev) =>
        prev.includes(selectedPinPlayerId)
          ? prev
          : [...prev, selectedPinPlayerId],
      )
      setStatus(
        `Pinned & framed #${targetP?.number || ""} ${targetP?.name || ""} at (${x}%, ${y}%). Selected for AI.`,
      )
      setSelectedPinPlayerId(null)
      return
    }

    // Touch on athlete directly to crop their frame and enter player details
    const crop = await cropFrameFromImage(referenceFrame.data, x, y)
    const nextNumber = `${manualPlayers.length + 1}`
    const defaultPositions = SPORT_POSITIONS[sport] ?? [
      "Athlete",
      "Forward",
      "Midfielder",
    ]
    const defaultPos =
      defaultPositions[
        Math.min(manualPlayers.length, defaultPositions.length - 1)
      ] || "Athlete"

    setTouchAthleteModal({
      x,
      y,
      crop,
      number: nextNumber,
      name: `Athlete #${nextNumber}`,
      position: defaultPos,
      team: manualPlayers[0]?.team || "Home Team",
    })
  }

  const saveTouchAthlete = (athleteData: {
    x: number
    y: number
    crop: string
    number: string
    name: string
    position: string
    team: string
    isEditingId?: string
  }) => {
    if (athleteData.isEditingId) {
      setManualPlayers((prev) =>
        prev.map((p) =>
          p.id === athleteData.isEditingId
            ? {
                ...p,
                number: athleteData.number.trim() || p.number,
                name: athleteData.name.trim() || p.name,
                position: athleteData.position.trim() || p.position,
                team: athleteData.team.trim() || p.team,
                pinX: athleteData.x,
                pinY: athleteData.y,
                cropFrame: athleteData.crop || p.cropFrame,
              }
            : p,
        ),
      )
      setStatus(`Updated player #${athleteData.number} ${athleteData.name}.`)
    } else {
      const id = `manual-p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
      const newEntry: ManualPlayerEntry = {
        id,
        number: athleteData.number.trim() || `${manualPlayers.length + 1}`,
        name:
          athleteData.name.trim() ||
          `Athlete #${athleteData.number.trim() || manualPlayers.length + 1}`,
        position:
          athleteData.position.trim() ||
          (SPORT_POSITIONS[sport]?.[0] ?? "Athlete"),
        team: athleteData.team.trim() || "Home Team",
        pinX: athleteData.x,
        pinY: athleteData.y,
        cropFrame: athleteData.crop,
      }
      setManualPlayers((prev) => [...prev, newEntry])
      setSelectedPlayerIds((prev) => [...prev, id])
      setStatus(
        `Frame created for #${newEntry.number} ${newEntry.name}. Player selected for AI touch analysis.`,
      )
    }
    setTouchAthleteModal(null)
  }

  const scanPlayers = async () => {
    if (!videoFile) return
    setBusy(true)
    setError("")
    setReports([])
    setLoadingProgress(5)
    let activeModel = model
    const handleModelChange = (
      nextModel: string,
      details?: ModelChangeDetails,
    ) => {
      const prevModel = details?.previousModel || activeModel
      activeModel = nextModel
      onModelChange(nextModel)
      if (details?.reason === "success") {
        setStatus(`✓ Connected to ${nextModel}. Completing scan…`)
      } else {
        const reasonText =
          details?.reason === "overloaded"
            ? "overloaded / rate-limited"
            : details?.reason === "unavailable"
              ? "unavailable / deprecated"
              : details?.reason === "network"
                ? "network timeout"
                : "encountered an error"
        setStatus(
          `⚡ Auto-switched: ${prevModel} was ${reasonText} → trying ${nextModel}…`,
        )
      }
    }
    try {
      if (!apiKey) {
        throw new Error(
          "Add your Gemini API key in Settings → AI Vision Engine before scanning.",
        )
      }
      let frameIndex = 0
      const extracted = await extractVideoFrames(
        videoFile,
        (msg) => {
          frameIndex++
          setLoadingProgress(
            Math.min(50, 5 + Math.round((frameIndex / frameCount) * 45)),
          )
          setStatus(msg)
        },
        frameCount,
      )
      setFrames(extracted)
      setLoadingProgress(55)
      setStatus("Identifying athletes in the selected sport…")
      setLoadingProgress(65)
      const detected = await detectVideoPlayers(
        apiKey,
        sport,
        extracted,
        activeModel,
        handleModelChange,
      )
      setPlayers(detected)
      setSelectedPlayerIds(detected.length === 1 ? [detected[0].id] : [])
      setLoadingProgress(100)
      setStatus(
        detected.length
          ? `${detected.length} athlete${
              detected.length === 1 ? "" : "s"
            } detected.`
          : "No athletes were identified; you can still analyze the visible performance.",
      )
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Player scan failed.")
      setStatus("")
      setLoadingProgress(0)
    } finally {
      setBusy(false)
    }
  }

  const runAnalysis = async () => {
    if (!videoFile) return
    setBusy(true)
    setError("")
    setLoadingProgress(5)
    let activeModel = model
    const handleModelChange = (
      nextModel: string,
      details?: ModelChangeDetails,
    ) => {
      const prevModel = details?.previousModel || activeModel
      activeModel = nextModel
      onModelChange(nextModel)
      if (details?.reason === "success") {
        setStatus(`✓ Connected to ${nextModel}. Completing analysis…`)
      } else {
        const reasonText =
          details?.reason === "overloaded"
            ? "overloaded / rate-limited"
            : details?.reason === "unavailable"
              ? "unavailable / deprecated"
              : details?.reason === "network"
                ? "network timeout"
                : "encountered an error"
        setStatus(
          `⚡ Auto-switched: ${prevModel} was ${reasonText} → trying ${nextModel}…`,
        )
      }
    }
    try {
      if (!apiKey) {
        throw new Error(
          "Add your Gemini API key in Settings → AI Vision Engine before analysis.",
        )
      }
      let analysisFrames = frames
      if (!analysisFrames.length) {
        let frameIndex = 0
        analysisFrames = await extractVideoFrames(
          videoFile,
          (msg) => {
            frameIndex++
            setLoadingProgress(
              Math.min(35, 5 + Math.round((frameIndex / frameCount) * 30)),
            )
            setStatus(msg)
          },
          frameCount,
        )
        setFrames(analysisFrames)
      } else {
        setLoadingProgress(35)
      }

      const isManual = selectMode === "manual"
      let targets: (DetectedPlayer | undefined)[] = []

      if (isManual) {
        const chosen = manualPlayers.filter((p) =>
          selectedPlayerIds.includes(p.id),
        )
        if (!chosen.length) {
          throw new Error(
            "Please touch and select at least one player on the reference frame before analyzing.",
          )
        }
        targets = chosen.map((p) => ({
          id: p.id,
          label: `${p.name} (#${p.number})`,
          jerseyNumber: p.number,
          position: p.position,
          team: p.team,
          confidence: 100,
          description: `Player #${p.number} (${p.name}) playing as ${p.position} for ${p.team}${
            p.pinX
              ? ` positioned at (${p.pinX}%, ${p.pinY}%) on the all-player reference frame`
              : ""
          }. Configured with dedicated player frame and user inputs.`,
          standoutTrait: `Targeted player frame with user inputs`,
          cropFrame: p.cropFrame,
        }))
      } else {
        const selectedPlayers = players.filter((player) =>
          selectedPlayerIds.includes(player.id),
        )
        targets = selectedPlayers.length ? selectedPlayers : [undefined]
      }

      const nextReports: {
        player?: DetectedPlayer
        report: VideoAnalysisReport
      }[] = []
      const failures: string[] = []
      const progressPerPlayer = Math.round(60 / targets.length)

      for (const [index, player] of targets.entries()) {
        const baseProgress = 35 + index * progressPerPlayer
        setLoadingProgress(baseProgress + 5)
        setStatus(
          `Analyzing ${player?.label ?? "the performance"} (${index + 1} of ${targets.length})…`,
        )
        try {
          const report = await analyzeVideoPlayer(
            apiKey,
            sport,
            analysisFrames,
            activeModel,
            player,
            handleModelChange,
            isManual && referenceFrame ? referenceFrame : undefined,
          )
          nextReports.push({ player, report })
          setLoadingProgress(baseProgress + progressPerPlayer)
        } catch (cause) {
          failures.push(
            `${player?.label ?? "Performance"}: ${
              cause instanceof Error ? cause.message : "analysis failed"
            }`,
          )
        }
      }
      if (nextReports.length) {
        setReports(nextReports)
        // Automatically update the analyzed clip in Media Center
        if (onAddMediaClip && videoFile) {
          const firstRep = nextReports[0].report
          const updatedClip: MediaClip = {
            id: `clip-done-${Date.now()}`,
            session: `SESSION ${(mediaClips?.length ?? 0) + 1}`,
            title: videoFile.name.replace(/\.[^/.]+$/, "") || `Session ${(mediaClips?.length ?? 0) + 1}`,
            value: `${firstRep.overallScore}/100`,
            label: `Grade ${firstRep.overallGrade} · ${sport}`,
            image: frames[0]?.data || "https://images.unsplash.com/photo-1762025884013-8a42741468e2?auto=format&fit=crop&w=800&q=80",
            videoUrl: videoUrl,
            date: new Date().toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
            sport,
            duration: "0:24",
            overallScore: firstRep.overallScore,
            grade: firstRep.overallGrade,
            verified: true,
          }
          onAddMediaClip(updatedClip)
        }
      }
      if (failures.length) throw new Error(failures.join(" "))
      setLoadingProgress(100)
      setStatus("Video analysis & touch tracking complete.")
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Video analysis failed.",
      )
      setStatus("")
      setLoadingProgress(0)
    } finally {
      setBusy(false)
    }
  }

  const togglePlayer = (playerId: string) => {
    setSelectedPlayerIds((selected) =>
      selected.includes(playerId)
        ? selected.filter((id) => id !== playerId)
        : [...selected, playerId],
    )
  }

  const isAr = lang === "ar"
  const [previewTrackingOn, setPreviewTrackingOn] = useState(true)
  const [previewBallTrailOn, setPreviewBallTrailOn] = useState(true)

  const ratingsPanelRows = useMemo(() => {
    if (reports.length > 0) {
      return reports.slice(0, 4).map((item, idx) => ({
        id: item.player?.id || `rep-${idx}`,
        name: item.player?.label || name,
        meta: `#${item.player?.jerseyNumber || idx + 1} · ${item.report.position}`,
        rating: (item.report.overallScore / 10).toFixed(1),
        trend: "+0.3",
        jumpLabel: "—",
        speedLabel: "—",
        movScore: Math.min(99, item.report.overallScore),
        image: VOLLEYBALL_ATHLETES[idx % VOLLEYBALL_ATHLETES.length].image,
        isSample: false,
      }))
    }
    if (!demoMode) return []
    return VOLLEYBALL_ATHLETES.slice(0, 4).map((ath) => ({
      id: ath.id,
      name: ath.name,
      meta: `#${ath.rank} · ${ath.position}`,
      rating: (ath.score / 10).toFixed(1),
      trend: ath.trend,
      jumpLabel: `${ath.vertical.toFixed(0)} cm`,
      speedLabel: ath.secondaryMetric,
      movScore: ath.score,
      image: ath.image,
      isSample: true,
    }))
  }, [reports, demoMode, name])

  const zoneCoverages = [
    { zone: 1, pct: 68 },
    { zone: 2, pct: 54 },
    { zone: 3, pct: 41 },
    { zone: 4, pct: 36 },
    { zone: 5, pct: 28 },
    { zone: 6, pct: 33 },
  ]

  const jumpChartBars = useMemo(() => {
    if (reports.length > 0) {
      return reports.slice(0, 6).map((r, i) => ({
        tag: `#${r.player?.jerseyNumber || i + 1}`,
        val: Math.max(40, Math.min(100, r.report.overallScore)),
        label: `${r.report.overallScore}`,
      }))
    }
    if (!demoMode) return []
    return VOLLEYBALL_ATHLETES.map((a) => ({
      tag: `#${a.rank}`,
      val: a.vertical,
      label: a.vertical.toFixed(0),
    }))
  }, [reports, demoMode])


  useEffect(() => {
    onSessionReportsChange?.(reports)
  }, [reports, onSessionReportsChange])

  useEffect(() => {
    onManualPlayersCountChange?.(manualPlayers.length)
  }, [manualPlayers.length, onManualPlayersCountChange])
  return (
    <div className="scot-prof-studio-wrap" dir={isAr ? "rtl" : "ltr"}>
      <div className="scot-prof-studio-head">
        <div>
          <h2>{isAr ? "استوديو تحليل الفيديو والوسائط" : "Video Analysis & Media Studio"}</h2>
          <p>
            {isAr
              ? "ارفع فيديو جديداً، افحص اللاعبين بالذكاء الاصطناعي، وصدّر تقارير الأداء الموثّقة."
              : "Upload match footage, run AI athlete detection, inspect live cameras, and export verified reports."}
          </p>
        </div>
        <div className="scot-prof-studio-actions">
          <button
            type="button"
            className="scot-prof-btn-secondary"
            onClick={onOpenMediaCenter}
          >
            <LandingIcon name="film" size={14} />
            <span>{isAr ? "مركز الوسائط" : "Media Center"}</span>
          </button>
          <button
            type="button"
            className="scot-prof-btn-primary"
            disabled={!demoMode && !reports.length}
            onClick={() => onOpenPerformanceReport?.(reports[0]?.report ?? null)}
          >
            <LandingIcon name="download" size={14} />
            <span>{isAr ? "تصدير التقرير" : "Export Report"}</span>
          </button>
        </div>
      </div>

      {/* Profile tab navigation */}
      <div className="profile-tabs">
        <button
          className={activeTab === "analysis" ? "active" : ""}
          onClick={() => setActiveTab("analysis")}
        >
          <Icon name="play" size={14} /> VIDEO ANALYSIS
        </button>
        <button
          className={activeTab === "live" ? "active" : ""}
          onClick={() => setActiveTab("live")}
        >
          <Icon name="video" size={14} /> LIVE CAM & TOUCH ANALYSIS
        </button>
        {role === "Club" && (
          <button
            className={activeTab === "teams" ? "active" : ""}
            onClick={() => setActiveTab("teams")}
          >
            <Icon name="shield" size={14} /> MY TEAMS
          </button>
        )}
</div>

      {/* Analysis Tab (Mockup ef312b6c layout) */}
      {activeTab === "analysis" && (
        <>
          <div className="scot-analyze-grid">
            {/* LEFT STAGE: Compact Dropzone + Court Preview + 3 Charts */}
            <div className="scot-analyze-left">
              <section className="upload-card scot-analyze-upload-card" id="video-upload-section">
                <div className="panel-title scot-analyze-upload-top">
                  <div>
                    <span className="section-kicker">NEW ANALYSIS</span>
                    <h2>VIDEO INPUT</h2>
                  </div>
                  <div className="scot-analyze-badges">
                    <span
                      className="secure-label"
                      style={{
                        cursor: "pointer",
                        background: "rgba(212, 175, 55, 0.12)",
                        color: "var(--gold)",
                        borderColor: "rgba(212, 175, 55, 0.3)",
                      }}
                      onClick={onOpenSettings}
                      title="Active AI Vision Model · Click to change in Settings"
                    >
                      <Icon name="bolt" size={13} /> {model}
                    </span>
                    <span className="secure-label">
                      <Icon name="shield" size={13} /> GEMINI · DIRECT API
                    </span>
                  </div>
                </div>
                <label
                  className={`dropzone scot-analyze-dropzone ${videoFile ? "has-file" : ""}`}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault()
                    if (!busy) acceptFile(event.dataTransfer.files[0])
                  }}
                >
                  <input
                    type="file"
                    accept="video/mp4,video/quicktime,video/webm"
                    disabled={busy}
                    onChange={(event) => acceptFile(event.target.files?.[0])}
                  />
                  <span className="drop-icon">
                    <LandingIcon name={videoFile ? "shield" : "upload"} size={20} />
                  </span>
                  <div className="scot-dropzone-copy">
                    <strong>{videoFile?.name ?? "DROP PERFORMANCE FOOTAGE"}</strong>
                    <small>
                      {videoFile
                        ? `${model} · ${(videoFile.size / (1024 * 1024)).toFixed(1)} MB`
                        : "MP4, MOV, or WebM · Maximum 2 GB · keyframes extracted on-device"}
                    </small>
                  </div>
                  <span className="browse-button">
                    {videoFile ? "REPLACE VIDEO" : "BROWSE FILES"}
                  </span>
                </label>

                {!videoUrl && (
                  <div className="scot-analyze-stage" dir="ltr">
                    <div className="scot-analyze-stage-hud">
                      <span className="scot-showcase-live-pill">
                        <span className="scot-showcase-live-dot" aria-hidden="true" />
                        <span>
                          {demoMode
                            ? isAr
                              ? "معاينة تتبع تجريبية"
                              : "Sample Tracking Preview"
                            : isAr
                              ? "في انتظار الفيديو"
                              : "Awaiting Video Upload"}
                        </span>
                      </span>
                      <span className="scot-mini-tag">{model}</span>
                    </div>

                    <svg
                      viewBox="0 0 640 310"
                      className="scot-analyze-stage-svg"
                      role="img"
                      aria-label={isAr ? "معاينة ملعب الطائرة" : "Volleyball court analysis preview"}
                    >
                      <defs>
                        <linearGradient id="azCourt" x1="0" y1="0" x2="0.8" y2="1">
                          <stop offset="0%" stopColor="#4F3124" stopOpacity="0.92" />
                          <stop offset="100%" stopColor="#261710" stopOpacity="0.96" />
                        </linearGradient>
                        <linearGradient id="azBg" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#070708" />
                          <stop offset="100%" stopColor="#0E0E0F" />
                        </linearGradient>
                      </defs>
                      <rect width="640" height="310" fill="url(#azBg)" />
                      <polygon points="74,126 566,126 626,294 14,294" fill="url(#azCourt)" stroke="rgba(255,255,255,0.78)" strokeWidth="1.8" />
                      <line x1="42" y1="196" x2="598" y2="196" stroke="rgba(255,255,255,0.45)" strokeWidth="1.3" />
                      <line x1="320" y1="126" x2="320" y2="294" stroke="rgba(255,255,255,0.2)" strokeDasharray="5 5" />
                      {/* Center net */}
                      <rect x="132" y="64" width="376" height="54" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.42)" />
                      <line x1="132" y1="64" x2="508" y2="64" stroke="#f8fafc" strokeWidth="3" />
                      <line x1="132" y1="54" x2="132" y2="148" stroke="#9ca3af" strokeWidth="3" />
                      <line x1="508" y1="54" x2="508" y2="148" stroke="#9ca3af" strokeWidth="3" />

                      {/* Ball trail arc */}
                      {demoMode && previewBallTrailOn && (
                        <g>
                          <path d="M180,150 Q310,14 452,140" fill="none" stroke="#ffd700" strokeWidth="2.8" strokeDasharray="4 6" />
                          <circle cx="310" cy="70" r="9" fill="#f8fafc" stroke="#d4af37" strokeWidth="1.8" />
                        </g>
                      )}

                      {/* Player tracking boxes */}
                      {demoMode && previewTrackingOn && [
                        { id: "#7 OH", x: 112, y: 120, w: 54, h: 96 },
                        { id: "#4 MB", x: 204, y: 162, w: 54, h: 102 },
                        { id: "#12 MB", x: 288, y: 152, w: 56, h: 108 },
                        { id: "#3 L", x: 374, y: 158, w: 50, h: 94 },
                        { id: "#8 OH", x: 454, y: 116, w: 56, h: 100 },
                      ].map((box) => (
                        <g key={box.id}>
                          <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="rgba(212,175,55,0.06)" stroke="#d4af37" strokeWidth="1.4" />
                          <rect x={box.x} y={box.y - 18} width="46" height="16" rx="3" fill="rgba(10,10,12,0.9)" stroke="#d4af37" strokeWidth="0.9" />
                          <text x={box.x + 6} y={box.y - 7} fill="#ffd700" fontSize="9.5" fontWeight="700">{box.id}</text>
                        </g>
                      ))}
                    </svg>

                    <div className="scot-analyze-stage-bar">
                      <div className="scot-stage-phases">
                        <span>Serve</span>
                        <span>Receive</span>
                        <span className="is-active">Set</span>
                        <span>Attack</span>
                        <span>Recovery</span>
                      </div>
                      <div className="scot-stage-toggles">
                        <button
                          type="button"
                          className={previewTrackingOn ? "is-on" : ""}
                          aria-pressed={previewTrackingOn}
                          onClick={() => setPreviewTrackingOn((p) => !p)}
                        >
                          {isAr ? "التتبع" : "Tracking"}
                        </button>
                        <button
                          type="button"
                          className={previewBallTrailOn ? "is-on" : ""}
                          aria-pressed={previewBallTrailOn}
                          onClick={() => setPreviewBallTrailOn((p) => !p)}
                        >
                          {isAr ? "مسار الكرة" : "Ball Trail"}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              {videoUrl && (
                <div
                  className="video-detection-suite"
                  style={{ marginTop: 12 }}
                >
                  {/* Option: AI Detection vs Manual Setup */}
                  <div className="detection-mode-picker">
                    <button
                      type="button"
                      className={`detection-mode-card ${
                        selectMode === "auto" ? "active" : ""
                      }`}
                      onClick={() => {
                        setSelectMode("auto")
                        setError("")
                      }}
                    >
                      <div className="mode-card-header">
                        <Icon name="search" size={15} />
                        <strong>AI PLAYER DETECTION</strong>
                        {selectMode === "auto" && (
                          <span className="active-pill">ACTIVE</span>
                        )}
                      </div>
                      <p>
                        AI automatically scans video keyframes to detect
                        athletes, jersey numbers, and kit colors.
                      </p>
                    </button>

                    <button
                      type="button"
                      className={`detection-mode-card ${
                        selectMode === "manual" ? "active" : ""
                      }`}
                      onClick={() => {
                        setSelectMode("manual")
                        setError("")
                        if (frames.length === 0 && !busy)
                          void extractCandidateFrames()
                        if (manualPlayers.length === 0) {
                          const initId = `manual-init-${Date.now()}`
                          setManualPlayers([
                            {
                              id: initId,
                              number: "10",
                              name,
                              position:
                                SPORT_POSITIONS[sport]?.[0] ?? "Athlete",
                              team: "Home Team",
                            },
                          ])
                          setSelectedPlayerIds([initId])
                        }
                      }}
                    >
                      <div className="mode-card-header">
                        <Icon name="user" size={15} />
                        <strong>MANUAL IDENTIFICATION</strong>
                        {selectMode === "manual" && (
                          <span className="active-pill">ACTIVE</span>
                        )}
                      </div>
                      <p>
                        Pick a reference frame showing all players, then enter
                        every player's number, name, position, and team.
                      </p>
                    </button>
                  </div>

                  {/* Video Player Preview */}
                  <div
                    className="video-preview-wrapper"
                    style={{ marginTop: 12 }}
                  >
                    <video
                      ref={videoPlayerRef}
                      className="analysis-video-preview"
                      src={videoUrl}
                      controls
                      playsInline
                      preload="metadata"
                      aria-label="Uploaded performance video preview"
                    />
                  </div>

                  {/* AI Auto-Detection Mode View */}
                  {selectMode === "auto" && (
                    <div className="ai-mode-box" style={{ marginTop: 10 }}>
                      <div className="detection-sub-banner">
                        <Icon name="bolt" size={14} />
                        <span>
                          Click <strong>SCAN PLAYERS</strong> to let AI identify
                          athletes automatically, or switch to Manual above to
                          define custom rosters.
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Manual Mode View */}
                  {selectMode === "manual" && (
                    <div
                      className="manual-detection-suite"
                      style={{ marginTop: 12 }}
                    >
                      {/* STEP 1: Select Frame Showing All Players */}
                      <div className="manual-section-card">
                        <div
                          className="panel-title"
                          style={{ marginBottom: 6 }}
                        >
                          <div>
                            <span className="section-kicker">
                              STEP 1 · REFERENCE FRAME
                            </span>
                            <h4 style={{ fontSize: 13, margin: 0 }}>
                              SELECT FRAME SHOWING ALL PLAYERS
                            </h4>
                          </div>
                          <button
                            type="button"
                            className="outline-button"
                            style={{
                              minHeight: 30,
                              padding: "0 10px",
                              fontSize: 9,
                            }}
                            onClick={captureCurrentFrameAsReference}
                            title="Pause the video at any moment where all athletes are visible, then capture this frame"
                          >
                            <Icon name="camera" size={12} /> CAPTURE CURRENT
                            VIDEO FRAME
                          </button>
                        </div>
                        <p
                          style={{
                            fontSize: 10,
                            color: "var(--muted)",
                            margin: "0 0 10px",
                          }}
                        >
                          This frame will be sent to the AI along with the video
                          to locate and analyze the selected players.
                        </p>

                        {/* Frame Carousel */}
                        {frames.length > 0 ? (
                          <div className="frames-carousel-strip">
                            {frames.map((frame, idx) => {
                              const isSelected =
                                referenceFrame?.timestamp === frame.timestamp
                              return (
                                <button
                                  key={`${frame.timestamp}-${idx}`}
                                  type="button"
                                  className={`frame-thumb-btn ${
                                    isSelected ? "selected" : ""
                                  }`}
                                  onClick={() => {
                                    setReferenceFrame(frame)
                                    setStatus(
                                      `Reference frame set to keyframe #${idx + 1} (${frame.timestamp.toFixed(1)}s).`,
                                    )
                                  }}
                                >
                                  <img
                                    src={`data:image/jpeg;base64,${frame.data}`}
                                    alt={`Keyframe ${idx + 1}`}
                                  />
                                  <span className="frame-thumb-badge">
                                    {isSelected
                                      ? "★ ALL-PLAYERS"
                                      : `${frame.timestamp.toFixed(1)}s`}
                                  </span>
                                </button>
                              )
                            })}
                          </div>
                        ) : (
                          <div
                            style={{
                              display: "flex",
                              gap: 10,
                              alignItems: "center",
                            }}
                          >
                            <button
                              type="button"
                              className="outline-button"
                              disabled={busy}
                              onClick={extractCandidateFrames}
                            >
                              <Icon name="video" size={13} /> EXTRACT KEYFRAMES
                              FOR PREVIEW
                            </button>
                            <small
                              style={{ color: "var(--muted)", fontSize: 10 }}
                            >
                              Or pause the video player and click Capture
                              Current Frame.
                            </small>
                          </div>
                        )}

                        {/* Active Reference Frame Preview */}
                        {referenceFrame && (
                          <div
                            className="active-reference-frame-preview"
                            style={{ marginTop: 10 }}
                          >
                            <div className="ref-frame-header">
                              <span>
                                <Icon name="shield" size={12} /> ACTIVE
                                ALL-PLAYERS REFERENCE FRAME (
                                {referenceFrame.timestamp.toFixed(1)}s)
                              </span>
                              <small>
                                Touch any player directly to frame & select him
                                · Tap frame to select/deselect
                              </small>
                            </div>
                            <div
                              className="ref-frame-interactive-box"
                              onClick={handleReferenceFrameClick}
                              style={{ cursor: "crosshair" }}
                            >
                              <img
                                src={`data:image/jpeg;base64,${referenceFrame.data}`}
                                alt="Active all-players reference frame"
                                className="ref-frame-img"
                              />

                              {/* Broadcast-style interactive frames for every player */}
                              {manualPlayers.map((p) => {
                                if (
                                  p.pinX === undefined ||
                                  p.pinY === undefined
                                )
                                  return null
                                const isSelected = selectedPlayerIds.includes(
                                  p.id,
                                )
                                return (
                                  <div
                                    key={p.id}
                                    className={`player-touch-frame ${
                                      isSelected ? "selected" : "unselected"
                                    }`}
                                    style={{
                                      left: `${p.pinX}%`,
                                      top: `${p.pinY}%`,
                                    }}
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      togglePlayer(p.id)
                                      setStatus(
                                        isSelected
                                          ? `Deselected #${p.number} ${p.name}`
                                          : `Selected #${p.number} ${p.name} for AI touch analysis.`,
                                      )
                                    }}
                                    title={`Touch to ${
                                      isSelected ? "deselect" : "select"
                                    } #${p.number} ${p.name}`}
                                  >
                                    {/* Broadcast corner tracking brackets */}
                                    <div className="tracking-bracket-tl" />
                                    <div className="tracking-bracket-tr" />
                                    <div className="tracking-bracket-bl" />
                                    <div className="tracking-bracket-br" />

                                    {/* Close-up crop frame thumbnail bubble */}
                                    {p.cropFrame && (
                                      <div className="touch-frame-thumb-bubble">
                                        <img
                                          src={`data:image/jpeg;base64,${p.cropFrame}`}
                                          alt={p.name}
                                        />
                                      </div>
                                    )}

                                    {/* Broadcast player tag */}
                                    <div className="touch-frame-badge">
                                      <div className="touch-frame-title">
                                        <strong className="badge-num">
                                          #{p.number}
                                        </strong>
                                        <span className="badge-name">
                                          {p.name}
                                        </span>
                                      </div>
                                      <div className="touch-frame-meta">
                                        <span>{p.position}</span> ·{" "}
                                        <span>{p.team}</span>
                                      </div>
                                      <div
                                        className={`touch-frame-status-tag ${
                                          isSelected ? "is-selected" : ""
                                        }`}
                                      >
                                        {isSelected
                                          ? "✓ SELECTED FOR AI"
                                          : "TOUCH TO SELECT"}
                                      </div>
                                    </div>

                                    {/* Quick edit button */}
                                    <button
                                      type="button"
                                      className="touch-frame-edit-btn"
                                      title="Edit details"
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        setTouchAthleteModal({
                                          x: p.pinX ?? 50,
                                          y: p.pinY ?? 50,
                                          crop: p.cropFrame ?? "",
                                          number: p.number,
                                          name: p.name,
                                          position: p.position,
                                          team: p.team,
                                          isEditingId: p.id,
                                        })
                                      }}
                                    >
                                      ✎
                                    </button>
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* STEP 2: Input Player Information (Number - Name - Position - Team) */}
                      <div
                        className="manual-section-card"
                        style={{ marginTop: 12 }}
                      >
                        <div
                          className="panel-title"
                          style={{ marginBottom: 6 }}
                        >
                          <div>
                            <span className="section-kicker">
                              STEP 2 · ATHLETE ROSTER
                            </span>
                            <h4 style={{ fontSize: 13, margin: 0 }}>
                              INPUT PLAYER INFORMATION
                            </h4>
                          </div>
                          <button
                            type="button"
                            className="text-button"
                            style={{ fontSize: 10, color: "var(--gold)" }}
                            onClick={prefillSampleRoster}
                          >
                            ⚡ PRE-FILL STARTING SQUAD
                          </button>
                        </div>

                        <form
                          className="manual-player-inputs-grid"
                          onSubmit={(e) => {
                            e.preventDefault()
                            addManualPlayer()
                          }}
                        >
                          <div className="manual-field number-field">
                            <label>NUMBER</label>
                            <input
                              type="text"
                              placeholder="e.g. 10"
                              value={newPlayerNumber}
                              onChange={(e) =>
                                setNewPlayerNumber(e.target.value)
                              }
                              maxLength={6}
                            />
                          </div>
                          <div className="manual-field name-field">
                            <label>PLAYER NAME</label>
                            <input
                              type="text"
                              placeholder="e.g. Omar Khalil"
                              value={newPlayerName}
                              onChange={(e) => setNewPlayerName(e.target.value)}
                            />
                          </div>
                          <div className="manual-field position-field">
                            <label>POSITION</label>
                            <input
                              type="text"
                              placeholder="e.g. Point Guard"
                              list="sport-positions-datalist"
                              value={newPlayerPosition}
                              onChange={(e) =>
                                setNewPlayerPosition(e.target.value)
                              }
                            />
                            <datalist id="sport-positions-datalist">
                              {(SPORT_POSITIONS[sport] ?? []).map((pos) => (
                                <option key={pos} value={pos} />
                              ))}
                            </datalist>
                          </div>
                          <div className="manual-field team-field">
                            <label>TEAM / KIT</label>
                            <input
                              type="text"
                              placeholder="e.g. Home Team"
                              value={newPlayerTeam}
                              onChange={(e) => setNewPlayerTeam(e.target.value)}
                            />
                          </div>
                          <button
                            type="submit"
                            className="primary-button add-player-btn"
                            style={{ minHeight: 36, alignSelf: "flex-end" }}
                          >
                            + ADD PLAYER
                          </button>
                        </form>

                        {/* Roster of Registered Players */}
                        {manualPlayers.length > 0 && (
                          <div
                            className="manual-roster-display"
                            style={{ marginTop: 12 }}
                          >
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                marginBottom: 6,
                              }}
                            >
                              <span
                                style={{
                                  fontSize: 10,
                                  fontWeight: 700,
                                  color: "var(--muted)",
                                  letterSpacing: "0.08em",
                                }}
                              >
                                REGISTERED SQUAD ({manualPlayers.length}) ·{" "}
                                {
                                  selectedPlayerIds.filter((id) =>
                                    manualPlayers.some((p) => p.id === id),
                                  ).length
                                }{" "}
                                SELECTED FOR AI TOUCH ANALYSIS
                              </span>
                              <button
                                type="button"
                                className="text-button"
                                style={{ fontSize: 10 }}
                                onClick={() =>
                                  setSelectedPlayerIds(
                                    manualPlayers.map((p) => p.id),
                                  )
                                }
                              >
                                SELECT ALL
                              </button>
                            </div>

                            <div className="manual-player-chips-list">
                              {manualPlayers.map((player) => {
                                const isChecked = selectedPlayerIds.includes(
                                  player.id,
                                )
                                const isPinning =
                                  selectedPinPlayerId === player.id
                                return (
                                  <div
                                    key={player.id}
                                    className={`manual-roster-chip ${
                                      isChecked ? "checked" : ""
                                    } ${isPinning ? "pinning" : ""}`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={() => togglePlayer(player.id)}
                                      disabled={busy}
                                    />
                                    {player.cropFrame ? (
                                      <img
                                        src={`data:image/jpeg;base64,${player.cropFrame}`}
                                        alt={player.name}
                                        className="roster-chip-crop-thumb"
                                      />
                                    ) : (
                                      <span className="player-number-pill">
                                        #{player.number}
                                      </span>
                                    )}
                                    <div className="player-chip-info">
                                      <div
                                        style={{
                                          display: "flex",
                                          alignItems: "center",
                                          gap: 6,
                                        }}
                                      >
                                        <span className="jersey-pill">
                                          #{player.number}
                                        </span>
                                        <strong>{player.name}</strong>
                                        {isChecked && (
                                          <span className="chip-selected-badge">
                                            SELECTED
                                          </span>
                                        )}
                                      </div>
                                      <small>
                                        {player.position} · {player.team}
                                        {player.pinX
                                          ? ` · (${player.pinX}%, ${player.pinY}%)`
                                          : ""}
                                      </small>
                                    </div>

                                    {referenceFrame && (
                                      <button
                                        type="button"
                                        className={`pin-toggle-btn ${
                                          player.pinX ? "pinned" : ""
                                        }`}
                                        onClick={() => {
                                          if (isPinning)
                                            setSelectedPinPlayerId(null)
                                          else {
                                            setSelectedPinPlayerId(player.id)
                                            setStatus(
                                              `Click on the reference frame image above to position #${player.number} ${player.name}.`,
                                            )
                                          }
                                        }}
                                        title="Place or reposition on reference frame"
                                      >
                                        <Icon name="location" size={11} />
                                        <span>
                                          {player.pinX
                                            ? `FRAME (${player.pinX}%, ${player.pinY}%)`
                                            : isPinning
                                              ? "TOUCH FRAME"
                                              : "FRAME"}
                                        </span>
                                      </button>
                                    )}

                                    <button
                                      type="button"
                                      className="chip-edit-btn"
                                      onClick={() => {
                                        setTouchAthleteModal({
                                          x: player.pinX ?? 50,
                                          y: player.pinY ?? 50,
                                          crop: player.cropFrame ?? "",
                                          number: player.number,
                                          name: player.name,
                                          position: player.position,
                                          team: player.team,
                                          isEditingId: player.id,
                                        })
                                      }}
                                      title="Edit player info"
                                    >
                                      ✎
                                    </button>

                                    <button
                                      type="button"
                                      className="chip-remove-btn"
                                      onClick={() =>
                                        removeManualPlayer(player.id)
                                      }
                                      title="Remove athlete"
                                    >
                                      <Icon name="close" size={12} />
                                    </button>
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Quick Athlete Frame & Input Modal */}
                      {touchAthleteModal && (
                        <div
                          className="player-frame-modal-overlay"
                          onClick={() => setTouchAthleteModal(null)}
                        >
                          <div
                            className="player-frame-modal"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="player-frame-modal-header">
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 8,
                                }}
                              >
                                <span className="modal-kicker">
                                  <Icon name="shield" size={14} />{" "}
                                  {touchAthleteModal.isEditingId
                                    ? "EDIT PLAYER FRAME"
                                    : "NEW PLAYER FRAME"}
                                </span>
                                <span className="modal-coord-badge">
                                  ({touchAthleteModal.x}%, {touchAthleteModal.y}
                                  %)
                                </span>
                              </div>
                              <button
                                type="button"
                                className="modal-close-btn"
                                onClick={() => setTouchAthleteModal(null)}
                                aria-label="Close"
                              >
                                <Icon name="close" size={15} />
                              </button>
                            </div>

                            <div className="player-frame-modal-body">
                              <div className="modal-preview-col">
                                <div className="modal-crop-preview-box">
                                  {touchAthleteModal.crop ? (
                                    <img
                                      src={`data:image/jpeg;base64,${touchAthleteModal.crop}`}
                                      alt="Player crop frame"
                                      className="modal-crop-img"
                                    />
                                  ) : (
                                    <div className="modal-crop-placeholder">
                                      <Icon name="user" size={32} />
                                      <span>Player Crop</span>
                                    </div>
                                  )}
                                  <div className="modal-reticle-overlay">
                                    <span className="corner tl" />
                                    <span className="corner tr" />
                                    <span className="corner bl" />
                                    <span className="corner br" />
                                  </div>
                                </div>
                                <small className="modal-preview-tip">
                                  Close-up frame captured at (
                                  {touchAthleteModal.x}%, {touchAthleteModal.y}
                                  %). Sent to AI with your inputs.
                                </small>
                              </div>

                              <form
                                className="modal-inputs-col"
                                onSubmit={(e) => {
                                  e.preventDefault()
                                  saveTouchAthlete(touchAthleteModal)
                                }}
                              >
                                <div className="modal-field">
                                  <label>JERSEY NUMBER *</label>
                                  <input
                                    type="text"
                                    autoFocus
                                    required
                                    placeholder="e.g. 10"
                                    value={touchAthleteModal.number}
                                    onChange={(e) =>
                                      setTouchAthleteModal({
                                        ...touchAthleteModal,
                                        number: e.target.value,
                                      })
                                    }
                                    maxLength={6}
                                  />
                                </div>

                                <div className="modal-field">
                                  <label>PLAYER NAME *</label>
                                  <input
                                    type="text"
                                    required
                                    placeholder="e.g. Lionel Messi / Omar Khalil"
                                    value={touchAthleteModal.name}
                                    onChange={(e) =>
                                      setTouchAthleteModal({
                                        ...touchAthleteModal,
                                        name: e.target.value,
                                      })
                                    }
                                  />
                                </div>

                                <div className="modal-field">
                                  <label>POSITION</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Point Guard / Striker"
                                    list="modal-sport-positions-datalist"
                                    value={touchAthleteModal.position}
                                    onChange={(e) =>
                                      setTouchAthleteModal({
                                        ...touchAthleteModal,
                                        position: e.target.value,
                                      })
                                    }
                                  />
                                  <datalist id="modal-sport-positions-datalist">
                                    {(SPORT_POSITIONS[sport] ?? []).map(
                                      (pos) => (
                                        <option key={pos} value={pos} />
                                      ),
                                    )}
                                  </datalist>
                                </div>

                                <div className="modal-field">
                                  <label>TEAM / KIT COLOR</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Home Team (Blue) / Away Team"
                                    value={touchAthleteModal.team}
                                    onChange={(e) =>
                                      setTouchAthleteModal({
                                        ...touchAthleteModal,
                                        team: e.target.value,
                                      })
                                    }
                                  />
                                </div>

                                <div className="modal-actions-row">
                                  <button
                                    type="button"
                                    className="outline-button"
                                    onClick={() => setTouchAthleteModal(null)}
                                  >
                                    CANCEL
                                  </button>
                                  <button
                                    type="submit"
                                    className="primary-button modal-save-btn"
                                  >
                                    ✓{" "}
                                    {touchAthleteModal.isEditingId
                                      ? "SAVE CHANGES"
                                      : "FRAME & SELECT PLAYER"}
                                  </button>
                                </div>
                              </form>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {videoFile && (
                <div className="processing-status" style={{ marginTop: 12 }}>
                  <span>
                    <b>
                      {busy ? "ANALYSIS IN PROGRESS" : status || "VIDEO READY"}
                    </b>
                    <small>
                      {selectMode === "manual"
                        ? `${manualPlayers.length} manual athlete${
                            manualPlayers.length === 1 ? "" : "s"
                          } · ${
                            referenceFrame
                              ? "Reference frame set"
                              : "Select reference frame"
                          }`
                        : frames.length
                          ? `${frames.length} keyframes prepared locally`
                          : "The full video stays in this browser; keyframes are analyzed by Gemini."}
                    </small>
                  </span>
                  <strong>
                    {busy
                      ? `${loadingProgress}%`
                      : frames.length
                        ? "READY"
                        : "LOCAL"}
                  </strong>
                  <i>
                    <em
                      style={{
                        width: `${
                          busy ? loadingProgress : frames.length ? 100 : 18
                        }%`,
                        transition: "width 0.4s ease-out",
                      }}
                    />
                  </i>
                </div>
              )}

              {error && (
                <div className="analysis-error" role="alert">
                  {error}
                  {!apiKey && (
                    <button className="text-button" onClick={onOpenSettings}>
                      OPEN AI VISION SETTINGS
                    </button>
                  )}
                </div>
              )}

              {/* Detected Player List in AI mode */}
              {selectMode === "auto" && players.length > 0 && (
                <div className="detected-player-list">
                  <div className="panel-title">
                    <div>
                      <span className="section-kicker">PLAYER SCAN</span>
                      <h2>SELECT ATHLETES</h2>
                    </div>
                    <button
                      className="text-button"
                      disabled={busy}
                      onClick={() =>
                        setSelectedPlayerIds(players.map((player) => player.id))
                      }
                    >
                      SELECT ALL
                    </button>
                  </div>
                  {players.map((player) => (
                    <label className="detected-player" key={player.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <input
                        type="checkbox"
                        checked={selectedPlayerIds.includes(player.id)}
                        disabled={busy}
                        onChange={() => togglePlayer(player.id)}
                      />
                      {player.cropFrame ? (
                        <img
                          src={`data:image/jpeg;base64,${player.cropFrame}`}
                          alt={player.label}
                          className="roster-chip-crop-thumb"
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 8,
                            objectFit: "cover",
                            border: `2px solid ${player.teamColorHex || "var(--gold)"}`,
                            flexShrink: 0,
                          }}
                        />
                      ) : (
                        <span
                          className="player-number-pill"
                          style={{
                            backgroundColor: player.teamColorHex || "var(--panel-raised)",
                            color: "#fff",
                            minWidth: 36,
                            height: 36,
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            borderRadius: 8,
                            fontWeight: 800,
                            fontSize: 12,
                            flexShrink: 0,
                            border: "1px solid var(--line)",
                          }}
                        >
                          {player.jerseyNumber ? `#${player.jerseyNumber}` : player.label.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                      <span style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <strong>{player.label}</strong>
                          {player.jerseyNumber && (
                            <span className="jersey-pill">#{player.jerseyNumber}</span>
                          )}
                          <span
                            className={`confidence-badge ${
                              player.confidence >= 80
                                ? "high"
                                : player.confidence >= 60
                                  ? "mid"
                                  : "low"
                            }`}
                          >
                            {player.confidence}% confidence
                          </span>
                        </div>
                        <small>
                          {player.position}
                          {player.team ? ` · ${player.team}` : ""}
                        </small>
                        <small>
                          {player.description || player.standoutTrait}
                        </small>
                      </span>
                    </label>
                  ))}
                </div>
              )}

              {status && (
                <p className="analysis-status" role="status">
                  {status}
                </p>
              )}
              <div className="upload-guidance">
                <div>
                  <b>01</b>
                  <span>Full body visible</span>
                </div>
                <div>
                  <b>02</b>
                  <span>Stable camera angle</span>
                </div>
                <div>
                  <b>03</b>
                  <span>Minimum 30 FPS</span>
                </div>
              </div>
              <div className="analysis-actions">
                {selectMode === "auto" ? (
                  <button
                    className="outline-button"
                    disabled={!videoFile || busy}
                    onClick={scanPlayers}
                  >
                    {busy ? "SCANNING…" : "SCAN PLAYERS (AI)"}{" "}
                    <Icon name="search" size={15} />
                  </button>
                ) : null}
                <button
                  className="primary-button analyze-button"
                  disabled={!videoFile || busy}
                  onClick={runAnalysis}
                >
                  {busy
                    ? "ANALYZING…"
                    : selectMode === "manual"
                      ? `ANALYZE ${selectedPlayerIds.filter((id) => manualPlayers.some((p) => p.id === id)).length || manualPlayers.length} PLAYERS & TOUCHES`
                      : selectedPlayerIds.length
                        ? `ANALYZE ${selectedPlayerIds.length} SELECTED`
                        : "ANALYZE PERFORMANCE"}{" "}
                  <Icon name="arrow" size={15} />
                </button>
              </div>
            </section>

              {/* Bottom 3 Analytics Chart Cards (Mockup ef312b6c) */}
              <div className="scot-analyze-charts-row">
                {/* Chart 1: Jump Performance */}
                <article className="scot-chart-card">
                  <div className="scot-chart-card-head">
                    <div>
                      <h3>{isAr ? "أداء القفز" : "Jump Performance"}</h3>
                      <span>{reports.length ? (isAr ? "نتائج التحليل" : "From analyzed clip") : (isAr ? "قيم تجريبية" : "Sample touch height (cm)")}</span>
                    </div>
                    {demoMode && !reports.length && <span className="scot-mini-tag">Sample</span>}
                  </div>
                  {jumpChartBars.length > 0 ? (
                    <svg viewBox="0 0 260 120" className="scot-mini-svg-chart" direction="ltr" aria-hidden="true">
                      <line x1="16" y1="96" x2="248" y2="96" stroke="rgba(255,255,255,0.1)" />
                      <line x1="16" y1="36" x2="248" y2="36" stroke="rgba(212,175,55,0.28)" strokeDasharray="3 3" />
                      {jumpChartBars.map((b, i) => {
                        const bw = 26
                        const gap = (210 - jumpChartBars.length * bw) / Math.max(1, jumpChartBars.length + 1)
                        const x = 22 + gap + i * (bw + gap)
                        const h = Math.max(18, (b.val / 120) * 72)
                        const y = 96 - h
                        return (
                          <g key={b.tag}>
                            <rect x={x} y={y} width={bw} height={h} rx="4" fill={i % 2 === 0 ? "#d4af37" : "#f3e5ab"} />
                            <text x={x + bw / 2} y={y - 5} textAnchor="middle" fill="#ffd700" fontSize="9" fontWeight="700">{b.label}</text>
                            <text x={x + bw / 2} y="110" textAnchor="middle" fill="#9ca3af" fontSize="9">{b.tag}</text>
                          </g>
                        )
                      })}
                    </svg>
                  ) : (
                    <div className="scot-chart-empty">{isAr ? "ارفع فيديو لحساب القفز" : "Upload video to plot jumps"}</div>
                  )}
                </article>

                {/* Chart 2: Speed & Movement */}
                <article className="scot-chart-card">
                  <div className="scot-chart-card-head">
                    <div>
                      <h3>{isAr ? "السرعة والحركة" : "Speed & Movement"}</h3>
                      <span>{isAr ? "منحنى الحركة (نقطة عينة)" : "Rally pace curve"}</span>
                    </div>
                    {demoMode && !reports.length && <span className="scot-mini-tag">Sample</span>}
                  </div>
                  {demoMode || reports.length > 0 ? (
                    <svg viewBox="0 0 260 120" className="scot-mini-svg-chart" direction="ltr" aria-hidden="true">
                      <defs>
                        <linearGradient id="azSpeedGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="rgba(212,175,55,0.32)" />
                          <stop offset="100%" stopColor="rgba(212,175,55,0)" />
                        </linearGradient>
                      </defs>
                      {[32, 62, 92].map((gy) => (
                        <line key={gy} x1="18" y1={gy} x2="246" y2={gy} stroke="rgba(255,255,255,0.06)" />
                      ))}
                      <path d="M20,86 L62,56 L104,42 L146,28 L188,58 L240,46 L240,96 L20,96 Z" fill="url(#azSpeedGrad)" />
                      <path d="M20,86 L62,56 L104,42 L146,28 L188,58 L240,46" fill="none" stroke="#ffd700" strokeWidth="2" />
                      <path d="M20,92 L62,80 L104,68 L146,56 L188,74 L240,70" fill="none" stroke="#ebd07a" strokeWidth="1.4" strokeDasharray="3 2" />
                      <circle cx="146" cy="28" r="4" fill="#ffd700" />
                      <g fill="#9ca3af" fontSize="9" textAnchor="middle">
                        <text x="24" y="110">0s</text>
                        <text x="96" y="110">2s</text>
                        <text x="168" y="110">4s</text>
                        <text x="236" y="110">6s</text>
                      </g>
                    </svg>
                  ) : (
                    <div className="scot-chart-empty">{isAr ? "في انتظار بيانات السرعة" : "Awaiting speed telemetry"}</div>
                  )}
                </article>

                {/* Chart 3: Movement Review Heatmap */}
                <article className="scot-chart-card">
                  <div className="scot-chart-card-head">
                    <div>
                      <h3>{isAr ? "خريطة الحركة" : "Movement Review"}</h3>
                      <span>{isAr ? "تغطية الملعب الحرارية" : "Court coverage heatmap"}</span>
                    </div>
                    {demoMode && !reports.length && <span className="scot-mini-tag">Sample</span>}
                  </div>
                  <svg viewBox="0 0 260 120" className="scot-mini-svg-chart" direction="ltr" aria-hidden="true">
                    <defs>
                      <radialGradient id="hmHot1">
                        <stop offset="0%" stopColor="rgba(255,215,0,0.85)" />
                        <stop offset="55%" stopColor="rgba(212,175,55,0.32)" />
                        <stop offset="100%" stopColor="rgba(212,175,55,0)" />
                      </radialGradient>
                      <radialGradient id="hmHot2">
                        <stop offset="0%" stopColor="rgba(239,68,68,0.68)" />
                        <stop offset="55%" stopColor="rgba(212,175,55,0.22)" />
                        <stop offset="100%" stopColor="rgba(212,175,55,0)" />
                      </radialGradient>
                    </defs>
                    <rect x="18" y="12" width="224" height="96" rx="8" fill="#111114" stroke="rgba(212,175,55,0.25)" />
                    <line x1="130" y1="12" x2="130" y2="108" stroke="rgba(255,255,255,0.35)" strokeDasharray="3 3" />
                    <line x1="82" y1="12" x2="82" y2="108" stroke="rgba(255,255,255,0.12)" />
                    <line x1="178" y1="12" x2="178" y2="108" stroke="rgba(255,255,255,0.12)" />
                    {(demoMode || reports.length > 0) && (
                      <>
                        <circle cx="96" cy="54" r="32" fill="url(#hmHot2)" />
                        <circle cx="164" cy="68" r="28" fill="url(#hmHot1)" />
                        <circle cx="66" cy="76" r="20" fill="url(#hmHot1)" opacity="0.7" />
                      </>
                    )}
                  </svg>
                </article>
              </div>
            </div>

            {/* RIGHT COLUMN: Player Ratings + Position Zones 1–6 Mini Court + Baseline */}
            <aside className="scot-analyze-right">
              {/* Right Panel 1: Player Ratings */}
              <section className="scot-ratings-panel">
                <div className="panel-title">
                  <div>
                    <span className="section-kicker">{reports.length ? "LIVE ANALYSIS" : "SAMPLE ROSTER"}</span>
                    <h2>{isAr ? "تقييمات اللاعبين" : "Player Ratings"}</h2>
                  </div>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => onNavigate?.("FullDashboard")}
                  >
                    {isAr ? "عرض الكل" : "View all"}
                  </button>
                </div>

                {ratingsPanelRows.length > 0 ? (
                  <div className="scot-ratings-list">
                    {ratingsPanelRows.map((row) => (
                      <div key={row.id} className="scot-rating-item">
                        <img src={row.image} alt={row.name} />
                        <div className="scot-rating-item-body">
                          <div className="scot-rating-item-top">
                            <strong>{row.name}</strong>
                            <span className="scot-rating-score" dir="ltr">{row.rating}</span>
                          </div>
                          <div className="scot-rating-item-sub">
                            <span>{row.meta}</span>
                            <span className="scot-rating-trend" dir="ltr">▲ {row.trend}</span>
                          </div>
                          <div className="scot-rating-bars" dir="ltr">
                            <span>JMP <i><em style={{ width: `${Math.min(98, row.movScore)}%` }} /></i></span>
                            <span>MOV <i><em style={{ width: `${Math.min(98, row.movScore - 4)}%` }} /></i></span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="scot-chart-empty">{isAr ? "ارفع فيديو لعرض تقييمات اللاعبين" : "Analyze footage to populate ratings."}</p>
                )}

                <button
                  type="button"
                  className="outline-button scot-compare-players-btn"
                  onClick={() => onNavigate?.("FullDashboard")}
                >
                  <span>{isAr ? "مقارنة اللاعبين" : "Compare players"}</span>
                  <LandingIcon name="arrow" size={14} />
                </button>
              </section>

              {/* Right Panel 2: Position Zones 1–6 Mini Court */}
              <section className="scot-zones-panel">
                <div className="panel-title">
                  <div>
                    <span className="section-kicker">{demoMode && !reports.length ? "SAMPLE COVERAGE" : "ROTATION MAP"}</span>
                    <h2>{isAr ? "مناطق الملعب (1–6)" : "Position Zones"}</h2>
                  </div>
                </div>

                <div className="scot-zones-grid">
                  <div className="scot-mini-court-wrap" dir="ltr">
                    <svg viewBox="0 0 180 206" className="scot-mini-court-svg" role="img" aria-label="Volleyball zones 1 to 6">
                      <defs>
                        <radialGradient id="zHot">
                          <stop offset="0%" stopColor="rgba(255,215,0,0.68)" />
                          <stop offset="100%" stopColor="rgba(212,175,55,0)" />
                        </radialGradient>
                      </defs>
                      <rect x="8" y="8" width="164" height="190" rx="8" fill="#0B0B0C" stroke="rgba(212,175,55,0.38)" strokeWidth="1.4" />
                      {/* Heat glow on Zone 1 */}
                      {(demoMode || reports.length > 0) && (
                        <>
                          <circle cx="144" cy="164" r="34" fill="url(#zHot)" />
                          <circle cx="90" cy="60" r="24" fill="url(#zHot)" opacity="0.55" />
                        </>
                      )}
                      {/* Net line */}
                      <line x1="6" y1="103" x2="174" y2="103" stroke="#ffd700" strokeWidth="2.5" strokeDasharray="4 3" />
                      {/* Vertical 3-col lines */}
                      <line x1="62" y1="8" x2="62" y2="198" stroke="rgba(255,255,255,0.18)" />
                      <line x1="118" y1="8" x2="118" y2="198" stroke="rgba(255,255,255,0.18)" />
                      <line x1="8" y1="62" x2="172" y2="62" stroke="rgba(255,255,255,0.12)" />
                      <line x1="8" y1="144" x2="172" y2="144" stroke="rgba(255,255,255,0.12)" />
                      {/* Zone numbers */}
                      <g fill="#f3e5ab" fontSize="14" fontWeight="700" textAnchor="middle" fontFamily="Space Grotesk, sans-serif">
                        <text x="35" y="42">4</text>
                        <text x="90" y="42">3</text>
                        <text x="145" y="42">2</text>
                        <text x="35" y="176">5</text>
                        <text x="90" y="176">6</text>
                        <text x="145" y="176" fill="#ffd700">1</text>
                      </g>
                    </svg>
                  </div>

                  <div className="scot-zones-bars">
                    {zoneCoverages.map((z) => (
                      <div key={z.zone} className="scot-zone-bar-row">
                        <span>{isAr ? `منطقة ${z.zone}` : `Zone ${z.zone}`}</span>
                        <i><em style={{ width: `${demoMode || reports.length ? z.pct : 0}%` }} /></i>
                        <strong dir="ltr">{demoMode || reports.length ? `${z.pct}%` : "—"}</strong>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="scot-zones-footer-stats" dir="ltr">
                  <div>
                    <span>Jump Avg</span>
                    <strong>{demoMode ? "81.2 cm" : "—"}</strong>
                  </div>
                  <div>
                    <span>Hang Time</span>
                    <strong>{demoMode ? "0.86 s" : "—"}</strong>
                  </div>
                  <div>
                    <span>Contact</span>
                    <strong>{demoMode ? "192 ms" : "—"}</strong>
                  </div>
                </div>
              </section>

              <section className="profile-summary">
              <div className="panel-title">
                <div>
                  <span className="section-kicker">CAREER SIGNAL</span>
                  <h2>ATHLETE BASELINE</h2>
                </div>
                <span className="updated">
                  <i />{" "}
                  {demoMode || reports.length
                    ? "MODEL READY"
                    : "AWAITING SESSION"}
                </span>
              </div>
              <div className="baseline-score">
                <ScoreRing
                  score={
                    reports.length
                      ? reports[0].report.overallScore
                      : demoMode
                        ? 94
                        : 0
                  }
                />
                <div>
                  <span>
                    {reports.length
                      ? "SCOT AI RATING"
                      : demoMode
                        ? "SCOT RATING · PEAK 96"
                        : "SCOT RATING · PENDING"}
                  </span>
                  <strong>
                    {reports.length
                      ? `GRADE ${reports[0].report.overallGrade}`
                      : demoMode
                        ? "ELITE TRAJECTORY"
                        : "AWAITING VIDEO INPUT"}
                  </strong>
                  <small>
                    <Icon name="trend" size={13} />{" "}
                    {demoMode
                      ? "4.8% above position average"
                      : "Upload footage to calculate metrics"}
                  </small>
                </div>
              </div>
              <div className="baseline-list">
                {[
                  [
                    "Explosive power",
                    demoMode ? "92" : "—",
                    demoMode ? "Top 4%" : "Pending",
                  ],
                  [
                    "Landing control",
                    demoMode ? "88" : "—",
                    demoMode ? "Low risk" : "Pending",
                  ],
                  [
                    "Reactive strength",
                    demoMode ? "91" : "—",
                    demoMode ? "+6.2%" : "Pending",
                  ],
                  [
                    "Movement symmetry",
                    demoMode ? "96" : "—",
                    demoMode ? "Optimal" : "Pending",
                  ],
                ].map(([label, value, tag]) => (
                  <div key={label}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                    <b>{tag}</b>
                  </div>
                ))}
              </div>
            </section>
            </aside>
          </div>

          <section
            className={`output-panel ${reports.length ? "is-ready" : ""}`}
          >
            <div className="panel-title">
              <div>
                <span className="section-kicker">AI VIDEO ANALYSIS</span>
                <h2>
                  {reports.length
                    ? "SCOUTING & TOUCH ANALYSIS REPORT"
                    : "ANALYSIS REPORT"}
                </h2>
              </div>
            </div>
            {reports.length ? (
              <NanoBananaAnalysisView
                reports={reports}
                allDetectedPlayers={players}
                sport={sport}
                userName={name}
                userRole={role}
                onOpenPerformanceReport={(rep, pl) => {
                  onOpenPerformanceReport?.(rep)
                }}
                onSaveProfileRecord={onSaveProfileRecord}
                savedReportIds={savedReportIds}
                demoMode={demoMode}
              />
            ) : (
              <p className="setting-description">
                Upload a clip and run analysis to see evidence-based sport
                metrics, touch points, and scouting notes here.
              </p>
            )}
          </section>

          <section className="media-report-grid">
            <div className="media-gallery">
              <div className="panel-title">
                <div>
                  <span className="section-kicker">MEDIA CENTER</span>
                  <h2>ANALYZED CLIPS</h2>
                </div>
                <button
                  className="text-button"
                  onClick={onOpenMediaCenter}
                  title="Open full Media Center"
                >
                  VIEW ALL {mediaClips?.length ?? 12}{" "}
                  <Icon name="arrow" size={15} />
                </button>
              </div>
              {(mediaClips && mediaClips.length > 0) || demoMode ? (
                <div className="clip-grid">
                  {(mediaClips && mediaClips.length > 0
                    ? mediaClips.slice(0, 3)
                    : [
                        {
                          id: "clip-demo-18",
                          session: "SESSION 18",
                          value: "0.83s",
                          label: "Hang time",
                          image:
                            "https://images.unsplash.com/photo-1762025884013-8a42741468e2?auto=format&fit=crop&w=500&q=80",
                        },
                        {
                          id: "clip-demo-17",
                          session: "SESSION 17",
                          value: "78.4cm",
                          label: "Vertical",
                          image:
                            "https://images.unsplash.com/photo-1762025753986-b6227fe6debb?auto=format&fit=crop&w=500&q=80",
                        },
                        {
                          id: "clip-demo-16",
                          session: "SESSION 16",
                          value: "186ms",
                          label: "Contact",
                          image:
                            "https://images.unsplash.com/photo-1762025721967-76b6280f8e04?auto=format&fit=crop&w=500&q=80",
                        },
                      ]
                  ).map((clip) => (
                    <button
                      className="clip-card"
                      key={clip.id}
                      onClick={onOpenMediaCenter}
                    >
                      <img src={clip.image} alt="" />
                      <span className="clip-play">
                        <Icon name="play" size={13} />
                      </span>
                      <small>{clip.session}</small>
                      <div>
                        <strong>{clip.value}</strong>
                        <span>{clip.label}</span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div
                  className="empty-state demo-empty-notice"
                  style={{ padding: "40px 16px" }}
                >
                  <Icon name="play" size={24} />
                  <strong>NO RECORDED SESSIONS YET</strong>
                  <p>
                    Demo clips have been removed. Drag and drop game footage
                    above to extract keyframes and record verified analysis
                    clips.
                  </p>
                </div>
              )}
            </div>
            <div className="report-card">
              <div className="panel-title">
                <div>
                  <span className="section-kicker">SCOUT READY</span>
                  <h2>PERFORMANCE REPORT</h2>
                </div>
                <span className="verified-stamp">
                  <Icon name="shield" size={13} />{" "}
                  {demoMode || reports.length ? "VERIFIED" : "STANDBY"}
                </span>
              </div>
              <div className="report-preview">
                <div className="report-top">
                  <Logo />
                  <span>ATHLETE ID · {demoMode ? "SC-DEMO" : "SC-LOCAL"}</span>
                </div>
                <div className="report-athlete">
                  <div
                    className="score-ring"
                    style={{
                      width: 40,
                      height: 40,
                      display: "grid",
                      placeItems: "center",
                      borderRadius: "50%",
                      background: "#fff",
                      border: "1px solid rgba(0,0,0,0.15)",
                    }}
                  >
                    <Icon name="bolt" size={16} />
                  </div>
                  <div>
                    <strong>
                      {(name || "SCOT ATHLETE").toUpperCase()}
                    </strong>
                    <span>
                      {sport} · {role}
                    </span>
                    <small>
                      {[city, country].filter(Boolean).join(", ") || (isAr ? "مساحة عمل محلية" : "Local Workspace")}
                    </small>
                  </div>
                  <b>
                    {reports.length
                      ? reports[0].report.overallScore
                      : demoMode
                        ? 94
                        : "—"}
                  </b>
                </div>
                <div className="report-stats">
                  <span>
                    <b>{demoMode ? "78.4" : "—"}</b>VERTICAL CM
                  </span>
                  <span>
                    <b>{demoMode ? "0.83" : "—"}</b>FLIGHT SEC
                  </span>
                  <span>
                    <b>{demoMode ? "186" : "—"}</b>CONTACT MS
                  </span>
                </div>
                <div className="report-footer">
                  <div className="qr-code">
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                  <span>
                    Scan to verify report
                    <br />
                    scot.performance/verify
                  </span>
                  <strong>
                    LOCAL MODEL
                    <br />
                    SCOT PRECISION
                  </strong>
                </div>
              </div>
              <button
                className="outline-button report-export"
                disabled={!demoMode && !reports.length}
                onClick={() => onOpenPerformanceReport?.(reports[0]?.report ?? null)}
              >
                EXPORT VERIFIED PDF <Icon name="arrow" size={15} />
              </button>
            </div>
          </section>

          {/* Profile Career Records Section */}
          {profileRecords && profileRecords.length > 0 && (
            <section className="profile-records-section">
              <div className="panel-title">
                <div>
                  <span className="section-kicker">CAREER HISTORY</span>
                  <h2>SAVED PROFILE RECORDS & SESSIONS</h2>
                </div>
                <span className="verified-stamp">
                  <Icon name="shield" size={13} /> {profileRecords.length} VERIFIED
                </span>
              </div>
              <div className="records-grid">
                {profileRecords.map((rec) => (
                  <div key={rec.id} className="record-item-card">
                    <div className="record-item-header">
                      <strong>
                        {rec.sport} · {rec.playerName}
                      </strong>
                      <span>{rec.date}</span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <span
                        style={{
                          font: "700 22px 'Space Grotesk'",
                          color: "var(--gold-bright)",
                        }}
                      >
                        {rec.overallScore}/100
                      </span>
                      <span
                        style={{
                          fontSize: 11,
                          color: "var(--white)",
                          fontWeight: 600,
                          padding: "2px 8px",
                          borderRadius: 4,
                          background: "rgba(212, 175, 55, 0.15)",
                          border: "1px solid var(--gold-line)",
                        }}
                      >
                        Grade {rec.overallGrade}
                      </span>
                    </div>
                    <div className="record-metrics-pills">
                      {rec.verticalCm && (
                        <span className="record-pill">
                          Vert: {rec.verticalCm}
                        </span>
                      )}
                      {rec.flightSec && (
                        <span className="record-pill">
                          Flight: {rec.flightSec}
                        </span>
                      )}
                      {rec.contactMs && (
                        <span className="record-pill">
                          Contact: {rec.contactMs}
                        </span>
                      )}
                    </div>
                    {rec.narrative && (
                      <p
                        style={{
                          margin: 0,
                          fontSize: 12,
                          color: "var(--gray)",
                          lineHeight: 1.4,
                        }}
                      >
                        {rec.narrative}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* Live Recording & Touch Point Analysis Tab */}
      {activeTab === "live" && liveCamPanel}

      {/* Club Teams Tab */}
      {activeTab === "teams" && role === "Club" && clubTeamsPanel}

      {/* Privacy Settings Tab */}
      

    </div>
  )
}

export default ProfileVideoStudio
