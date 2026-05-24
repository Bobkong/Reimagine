"use client"

import React, { useState, useEffect, useRef } from "react"
import type { Artist } from "./artists-data"

const STATUS_MESSAGES = [
  "Analyzing your photo…",
  "Studying the brushwork…",
  "Mixing the palette…",
  "Composing your masterpiece…",
]

// 轨道参数
const ORBIT_R  = 62    // 刚好不重叠：圆心距 = CARD_W，两卡片边缘相切
const CARD_W   = 120   // 卡片宽
const CARD_H   = 130   // 卡片高
const STAGE_W  = 300   // 舞台宽（保持居中）
const STAGE_H  = 280   // 舞台高

export function ScreenLoading({
  uploadedFile,
  artist,
  onComplete,
}: {
  uploadedFile: File | null
  artist: Artist
  onComplete: (resultUrl: string) => void
}) {
  const [progress, setProgress]             = useState(0)
  const [statusIndex, setStatusIndex]       = useState(0)
  const [uploadedImgUrl, setUploadedImgUrl] = useState("")
  const calledRef  = useRef(false)

  // DOM refs — RAF 直接写 style，不 setState
  const cardARef  = useRef<HTMLDivElement>(null)   // 用户照片
  const cardBRef  = useRef<HTMLDivElement>(null)   // 画作
  const rafRef    = useRef<number | null>(null)
  const angleRef  = useRef(0)     // 当前角度 rad（从 -π/2 开始，A 在顶部）
  const lastTRef  = useRef(0)

  // 星星粒子（固定，不重新生成）
  const stars = useRef(
    Array.from({ length: 10 }, (_, i) => ({
      id: i,
      x: 8 + Math.random() * 84,
      y: 4 + Math.random() * 92,
      size: 5 + Math.random() * 8,
      delay: (Math.random() * 3).toFixed(2),
      dur:   (1.6 + Math.random() * 2).toFixed(2),
    }))
  ).current

  useEffect(() => {
    if (!uploadedFile) return
    const url = URL.createObjectURL(uploadedFile)
    setUploadedImgUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [uploadedFile])

  // RAF 轨道动画
  useEffect(() => {
    const SPEED = 0.55   // rad/s，顺时针（正方向）

    const tick = (ts: number) => {
      const dt = lastTRef.current ? (ts - lastTRef.current) / 1000 : 0
      lastTRef.current = ts
      angleRef.current += SPEED * dt   // 顺时针 +

      const θA = angleRef.current            // 用户照片角度
      const θB = angleRef.current + Math.PI  // 画作：对角 180°

      const cx = STAGE_W / 2
      const cy = STAGE_H / 2

      const applyCard = (
        el: HTMLDivElement | null,
        θ: number,
      ) => {
        if (!el) return
        // 圆心坐标
        const px = cx + ORBIT_R * Math.cos(θ)
        const py = cy + ORBIT_R * Math.sin(θ)

        // 纵深感：sin(θ) → 近端(底)大, 远端(顶)小
        const sinVal = Math.sin(θ)          // -1 远端 ~ +1 近端
        const t      = (sinVal + 1) / 2     // 0 ~ 1
        const scale  = 0.72 + t * 0.36      // 0.72 ~ 1.08

        // 左侧向左倾，右侧向右倾（cos(θ) < 0 在左）
        // 倾斜幅度跟水平位置相关：cos(θ) × -18deg
        const cosVal = Math.cos(θ)
        const tiltZ  = cosVal * -18         // 左侧 +18°（左倾），右侧 -18°（右倾）

        const zIdx   = sinVal > 0 ? 3 : 1   // 近端在上层

        el.style.transform = `translate(${px - CARD_W / 2}px, ${py - CARD_H / 2}px) scale(${scale}) rotate(${tiltZ}deg)`
        el.style.zIndex    = String(zIdx)
      }

      applyCard(cardARef.current, θA)
      applyCard(cardBRef.current, θB)

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [])

  // 进度条
  useEffect(() => {
    const iv = setInterval(() => setProgress(p => p >= 95 ? 95 : p + 1), 50)
    return () => clearInterval(iv)
  }, [])

  // 状态文案
  useEffect(() => {
    const iv = setInterval(() => setStatusIndex(i => (i + 1) % STATUS_MESSAGES.length), 1200)
    return () => clearInterval(iv)
  }, [])

  // API 调用
  useEffect(() => {
    if (calledRef.current) return
    calledRef.current = true
    async function doTransfer() {
      try {
        if (!uploadedFile) throw new Error("No image file provided")
        const formData = new FormData()
        formData.append("image", uploadedFile)
        formData.append("artistId", artist.id)
        formData.append("artistName", artist.name)
        formData.append("style", artist.style)
        const res  = await fetch("/api/style-transfer", { method: "POST", body: formData })
        const data = await res.json()
        if (!res.ok) {
          onComplete(URL.createObjectURL(uploadedFile) + `#error=${encodeURIComponent(data.error ?? "API error")}`)
          return
        }
        if (!data.imageUrl) throw new Error("No image returned")
        setProgress(100)
        onComplete(data.imageUrl)
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown error"
        const fallback = uploadedFile ? URL.createObjectURL(uploadedFile) : ""
        onComplete(fallback + `#error=${encodeURIComponent(msg)}`)
      }
    }
    doTransfer()
  }, [uploadedFile, artist, onComplete])

  return (
    <div style={{
      height: "100dvh",
      backgroundColor: "#000000",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
      position: "relative",
    }}>

      {/* 背景星星粒子 */}
      {stars.map(s => (
        <div key={s.id} style={{
          position: "absolute",
          left: `${s.x}%`, top: `${s.y}%`,
          width: s.size, height: s.size,
          pointerEvents: "none",
          animation: `star-twinkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
        }}>
          <svg width={s.size} height={s.size} viewBox="0 0 20 20" fill="none">
            <path d="M10 1 L11.5 8.5 L19 10 L11.5 11.5 L10 19 L8.5 11.5 L1 10 L8.5 8.5 Z" fill="#DAFED8" opacity="0.65" />
          </svg>
        </div>
      ))}

      {/* 轨道舞台 — 水平居中，相对定位容器 */}
      <div style={{
        position: "relative",
        width: STAGE_W,
        height: STAGE_H,
        flexShrink: 0,
      }}>
        {/* 卡片 A：用户照片 */}
        <div
          ref={cardARef}
          style={{
            position: "absolute",
            left: 0, top: 0,
            width: CARD_W, height: CARD_H,
            willChange: "transform",
            clipPath: "inset(0 0 0 0 round 8px)",
          }}
        >
          {uploadedImgUrl
            ? <img src={uploadedImgUrl} alt="your photo" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            : <div style={{ width: "100%", height: "100%", backgroundColor: "#111111" }} />
          }
        </div>

        {/* 卡片 B：画作 */}
        <div
          ref={cardBRef}
          style={{
            position: "absolute",
            left: 0, top: 0,
            width: CARD_W, height: CARD_H,
            willChange: "transform",
            clipPath: "inset(0 0 0 0 round 8px)",
          }}
        >
          <img
            src={artist.imageUrl}
            alt={artist.name}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            onError={e => { (e.target as HTMLImageElement).style.opacity = "0" }}
          />
        </div>
      </div>

      {/* 进度 + 状态 */}
      <div style={{ marginTop: 52, display: "flex", flexDirection: "column", alignItems: "center", gap: 7 }}>
        <div style={{ width: 200, height: 2, backgroundColor: "rgba(245,240,232,0.1)", borderRadius: 999, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${progress}%`, backgroundColor: "#DAFED8", transition: "width 0.1s linear", borderRadius: 999 }} />
        </div>
        <p style={{ fontFamily: "var(--font-jost), sans-serif", fontSize: 13, color: "#DAFED8", margin: 0, fontWeight: 500 }}>
          {progress}%
        </p>
        <p key={statusIndex} style={{ fontFamily: "var(--font-jost), sans-serif", fontSize: 12, color: "rgba(245,240,232,0.4)", margin: 0, textAlign: "center", animation: "fade-status 0.4s ease forwards" }}>
          {STATUS_MESSAGES[statusIndex]}
        </p>
      </div>

      <style>{`
        @keyframes star-twinkle {
          0%, 100% { opacity: 0; transform: scale(0.4) rotate(0deg); }
          40%, 60% { opacity: 1; transform: scale(1) rotate(45deg); }
        }
        @keyframes fade-status {
          from { opacity: 0; transform: translateY(4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
