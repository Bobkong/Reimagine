"use client"

import React, { useState, useRef, useEffect } from "react"
import { ARTISTS, FallbackImage } from "./atelier-app"
import type { Artist } from "./artists-data"

const ARTWORK_IMAGES: Record<string, string> = {
  vangogh:  "https://images.metmuseum.org/CRDImages/ep/original/DP-42549-001.jpg",
  monet:    "https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Claude_Monet_-_Water_Lilies_-_1906%2C_Ryerson.jpg/1280px-Claude_Monet_-_Water_Lilies_-_1906%2C_Ryerson.jpg",
  picasso:  "https://upload.wikimedia.org/wikipedia/en/4/4c/Les_Demoiselles_d%27Avignon.jpg",
  hokusai:  "https://images.metmuseum.org/CRDImages/as/original/DP149403.jpg",
  inkwash:  "https://images.metmuseum.org/CRDImages/as/original/1981_4_1a.jpg",
  klimt:    "https://images.metmuseum.org/CRDImages/ep/original/DP243354.jpg",
  vermeer:  "https://images.metmuseum.org/CRDImages/ep/original/DP353257.jpg",
  cezanne:  "https://images.metmuseum.org/CRDImages/ep/original/DP231550.jpg",
}

export function ScreenSelect({
  uploadedUrl,
  onConfirm,
  onBack,
  initialArtistId,
}: {
  uploadedUrl: string
  onConfirm: (artist: Artist) => void
  onBack: () => void
  initialArtistId?: string
}) {
  const initialIndex = initialArtistId
    ? Math.max(0, ARTISTS.findIndex(a => a.id === initialArtistId))
    : 0

  // activeIndexRef 存真实值，保证闭包里永远读最新
  const activeIndexRef = useRef(initialIndex)
  const [activeIndex, setActiveIndex] = useState(initialIndex)
  const [fading, setFading] = useState(false)

  // 每次 activeIndex state 变化时同步 ref
  useEffect(() => { activeIndexRef.current = activeIndex }, [activeIndex])

  // 每次完整手势（touchstart→touchend）只切一次：用 ref 标记
  const gestureActive   = useRef(false)  // 当前是否在一次手势中
  const gestureHandled  = useRef(false)  // 这次手势是否已经切换过
  const startY          = useRef(0)
  const startX          = useRef(0)

  // 滚轮防抖
  const wheelLock  = useRef(false)
  const wheelTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function goTo(delta: number) {
    // 用 ref 读最新 index，避免 stale closure
    const cur     = activeIndexRef.current
    const clamped = Math.max(0, Math.min(ARTISTS.length - 1, cur + delta))
    if (clamped === cur) return
    activeIndexRef.current = clamped   // 立即更新 ref，防止重复触发
    setFading(true)
    setTimeout(() => {
      setActiveIndex(clamped)
      setFading(false)
    }, 150)
  }

  function onTouchStart(e: React.TouchEvent) {
    gestureActive.current  = true
    gestureHandled.current = false     // 新手势序列，重置
    startY.current = e.touches[0].clientY
    startX.current = e.touches[0].clientX
  }

  function onTouchMove(e: React.TouchEvent) {
    // 不做任何事，仅防止页面滚动
    e.preventDefault()
  }

  function onTouchEnd(e: React.TouchEvent) {
    if (!gestureActive.current || gestureHandled.current) return
    gestureActive.current  = false
    gestureHandled.current = true      // 标记：这次手势已消费

    const dy = startY.current - e.changedTouches[0].clientY
    const dx = Math.abs(startX.current - e.changedTouches[0].clientX)
    if (Math.abs(dy) < 28 || dx > Math.abs(dy) * 0.75) return
    goTo(dy > 0 ? 1 : -1)
  }

  function onTouchCancel() {
    gestureActive.current  = false
    gestureHandled.current = true      // 取消也算消费，防止后续误触
  }

  function onWheel(e: React.WheelEvent) {
    e.preventDefault()
    if (wheelLock.current) return
    wheelLock.current = true
    goTo(e.deltaY > 0 ? 1 : -1)
    if (wheelTimer.current) clearTimeout(wheelTimer.current)
    wheelTimer.current = setTimeout(() => { wheelLock.current = false }, 700)
  }

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") goTo(1)
      if (e.key === "ArrowUp")   goTo(-1)
    }
    window.addEventListener("keydown", h)
    return () => window.removeEventListener("keydown", h)
  }, [])

  const artist = ARTISTS[activeIndex]

  return (
    <div
      style={{ height: "100dvh", position: "relative", overflow: "hidden", backgroundColor: "#000", touchAction: "none" }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchCancel}
      onWheel={onWheel}
    >
      {/* 背景画作 */}
      {ARTISTS.map((a, i) => (
        <div key={a.id} style={{ position: "absolute", inset: 0, opacity: i === activeIndex ? 1 : 0, transition: "opacity 0.32s ease", zIndex: 0 }}>
          <img src={ARTWORK_IMAGES[a.id] ?? a.imageUrl} alt={a.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        </div>
      ))}

      {/* 渐变遮罩 */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.97) 0%, rgba(0,0,0,0.5) 26%, rgba(0,0,0,0) 52%)", zIndex: 1, pointerEvents: "none" }} />
      {/* 顶部遮罩 */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 140, background: "linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, transparent 100%)", zIndex: 1, pointerEvents: "none" }} />

      {/* Header — 顶部往下留足距离，加半透明黑色背景增强可读性 */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0,
        padding: "60px 20px 16px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        zIndex: 10,
        background: "linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, transparent 100%)",
      }}>
        <button onClick={onBack} aria-label="Back" style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.25)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M11 4L6 9L11 14" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <div style={{ textAlign: "center" }}>
          <p style={{ fontFamily: "var(--font-jost)", fontSize: 10, color: "rgba(255,255,255,0.75)", margin: 0, letterSpacing: "0.1em", textTransform: "uppercase" }}>Choose Your</p>
          <p style={{ fontFamily: "var(--font-bodoni)", fontStyle: "italic", fontSize: 18, fontWeight: 400, color: "#fff", margin: 0, lineHeight: 1.2 }}>Master</p>
        </div>
        <div style={{ width: 40, height: 40, border: "2px solid rgba(255,255,255,0.55)", borderRadius: 8, overflow: "hidden", transform: "rotate(3deg)", boxShadow: "0 2px 10px rgba(0,0,0,0.4)" }}>
          <FallbackImage src={uploadedUrl} alt="Your photo" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        </div>
      </div>

      {/* 画家信息区 — 固定在下半区，top 从 56% 开始，高度 130px */}
      <div style={{
        position: "absolute",
        top: "calc(62% + 24px)",
        left: 24, right: 24,
        height: 130,
        zIndex: 5,
        opacity: fading ? 0 : 1,
        transition: "opacity 0.15s ease",
        overflow: "hidden",
      }}>
        <div style={{ display: "flex", gap: 5, marginBottom: 10 }}>
          {ARTISTS.map((_, i) => (
            <div key={i} style={{ width: i === activeIndex ? 18 : 5, height: 4, borderRadius: 999, backgroundColor: i === activeIndex ? "#DAFED8" : "rgba(255,255,255,0.3)", transition: "width 0.3s ease" }} />
          ))}
        </div>
        <span style={{ fontFamily: "var(--font-jost)", fontSize: 11, fontWeight: 600, color: "#DAFED8", textTransform: "uppercase", letterSpacing: "0.1em", display: "block", marginBottom: 4 }}>
          {artist.style}
        </span>
        <h2 style={{ fontFamily: "var(--font-bodoni)", fontStyle: "italic", fontSize: 30, fontWeight: 400, color: "#fff", margin: "0 0 5px 0", lineHeight: 1.1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {artist.name}
        </h2>
        <p style={{ fontFamily: "var(--font-jost)", fontSize: 12, color: "rgba(255,255,255,0.6)", margin: 0, lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {artist.description}
        </p>
      </div>

      {/* 底部：swipe hint + 按钮 */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "0 24px 32px", zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, marginBottom: 14 }}>
          <div style={{ animation: "swipe-hint 1.6s ease-in-out infinite" }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M4 11L9 6L14 11" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span style={{ fontFamily: "var(--font-jost)", fontSize: 11, color: "rgba(255,255,255,0.4)", letterSpacing: "0.04em" }}>Swipe to explore more</span>
        </div>
        <button onClick={() => onConfirm(artist)} style={{ width: "100%", height: 52, borderRadius: 999, backgroundColor: "#DAFED8", border: "none", cursor: "pointer", fontFamily: "var(--font-jost)", fontSize: 17, fontWeight: 600, color: "#000000", letterSpacing: "0.02em", boxShadow: "none" }}>
          Transform My Photo
        </button>
      </div>

      <style>{`
        @keyframes swipe-hint {
          0%, 100% { transform: translateY(0); opacity: 0.5; }
          50%       { transform: translateY(-5px); opacity: 1; }
        }
      `}</style>
    </div>
  )
}
