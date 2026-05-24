"use client"

import React, { useState, useEffect, useRef } from "react"
import type { Artist } from "./artists-data"

const BOTTOM_SHEET_HEIGHT = 210   // 缩小 bottom sheet

export function ScreenResult({
  uploadedUrl,
  resultImageUrl,
  artist,
  onGoHome,
  onGoSelect,
}: {
  uploadedUrl: string
  resultImageUrl: string
  artist: Artist
  onGoHome: () => void
  onGoSelect: () => void
}) {
  const [imgFailed, setImgFailed] = useState(false)
  const [apiError, setApiError]   = useState<string | null>(null)
  const [posting, setPosting]     = useState(false)
  const [posted, setPosted]       = useState(false)

  useEffect(() => {
    if (resultImageUrl.includes("#error=")) {
      const errorPart = resultImageUrl.split("#error=")[1]
      setApiError(decodeURIComponent(errorPart))
    }
  }, [resultImageUrl])

  const displayUrl = resultImageUrl.split("#")[0] || uploadedUrl

  // Post to Community
  const handlePost = async () => {
    if (posting || posted) return
    setPosting(true)
    try {
      let cdnUrl = displayUrl
      if (displayUrl.startsWith("data:")) {
        const match = displayUrl.match(/^data:(image\/[a-z]+);base64,(.+)$/)
        if (match) {
          const [, mimeType, base64] = match
          const uploadRes = await fetch("/api/upload-image", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ base64, mimeType }),
          })
          const uploadData = await uploadRes.json()
          if (uploadRes.ok && uploadData.url) cdnUrl = uploadData.url
        }
      }
      const res = await fetch("/api/posts/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ artistId: artist.id, artistName: artist.name, style: artist.style, imageUrl: cdnUrl }),
      })
      if (res.ok) {
        setPosted(true)
        setTimeout(() => onGoHome(), 800)
      }
    } catch (e) {
      console.error("[post]", e)
    } finally {
      setPosting(false)
    }
  }

  const IMG_TOP      = 52 + 36 + 12   // back 按钮区域
  const IMG_SIDE     = 16
  const IMG_BTM_GAP  = 12

  return (
    <div style={{ minHeight: "100dvh", backgroundColor: "#000000", display: "flex", flexDirection: "column", position: "relative" }}>
      {/* 隐藏下载 anchor（已移除功能，但保留 ref 以防编译） */}
      {/* eslint-disable-next-line jsx-a11y/anchor-has-content */}
      <a ref={useRef<HTMLAnchorElement>(null)} style={{ display: "none" }} />

      {/* 返回 Screen 2 */}
      <button
        onClick={onGoSelect}
        style={{
          position: "absolute", top: 52, left: 20, zIndex: 10,
          display: "flex", alignItems: "center", justifyContent: "center",
          width: 36, height: 36,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.15)",
          backdropFilter: "blur(8px)",
          border: "1px solid rgba(255,255,255,0.25)",
          cursor: "pointer",
        }}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path d="M11 4L6 9L11 14" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {/* 生成图片 */}
      <div style={{
        position: "absolute",
        top: IMG_TOP,
        left: IMG_SIDE, right: IMG_SIDE,
        bottom: BOTTOM_SHEET_HEIGHT + IMG_BTM_GAP,
        borderRadius: 20, overflow: "hidden", backgroundColor: "#111111",
      }}>
        {imgFailed || !displayUrl
          ? <div style={{ width: "100%", height: "100%", backgroundColor: "#ddd6ca", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontFamily: "var(--font-jost), sans-serif", fontSize: 13, color: "#9e8e7e" }}>Preview unavailable</span>
            </div>
          : <img src={displayUrl} alt="Your masterpiece" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} onError={() => setImgFailed(true)} />
        }
      </div>

      {/* API 错误提示 */}
      {apiError && (
        <div style={{
          position: "absolute", bottom: BOTTOM_SHEET_HEIGHT + 16, left: 24, right: 24,
          backgroundColor: "rgba(193,68,14,0.92)", borderRadius: 12, padding: "10px 14px",
          fontFamily: "var(--font-jost), sans-serif", fontSize: 12, color: "#fff", lineHeight: 1.5, zIndex: 5,
        }}>
          <strong>AI 滤镜失败：</strong> {apiError}
        </div>
      )}

      {/* Bottom Sheet */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0,
        height: BOTTOM_SHEET_HEIGHT,
        borderRadius: "24px 24px 0 0",
        backgroundColor: "#212121",
        padding: "18px 24px 24px",
        boxShadow: "0 -8px 48px rgba(0,0,0,0.2)",
        display: "flex", flexDirection: "column", alignItems: "center",
        animation: "atelier-sheet-up 0.5s ease forwards",
      }}>
        <p style={{ fontFamily: "var(--font-jost), sans-serif", fontSize: 11, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.1em", color: "#ffffff", margin: 0 }}>
          Your Masterpiece
        </p>
        <h2 style={{ fontFamily: "var(--font-bodoni), serif", fontSize: 24, fontStyle: "italic", fontWeight: 400, color: "#ffffff", margin: "4px 0 0 0", textAlign: "center", lineHeight: 1.2 }}>
          {artist.name}
        </h2>
        <p style={{ fontFamily: "var(--font-jost), sans-serif", fontSize: 11, color: "rgba(255,255,255,0.55)", margin: "3px 0 0 0" }}>
          {artist.style}
        </p>

        {/* Post 按钮 */}
        <button
          onClick={handlePost}
          disabled={posting || posted}
          style={{
            marginTop: 16, width: "100%", height: 48, borderRadius: 999,
            backgroundColor: posted ? "#6b7280" : "#DAFED8",
            border: "none", cursor: posting || posted ? "default" : "pointer",
            fontFamily: "var(--font-jost), sans-serif", fontSize: 14, fontWeight: 600, color: "#000000",
            opacity: posting ? 0.7 : 1, transition: "background-color 0.2s",
          }}
        >
          {posted ? "Posted!" : posting ? "Posting…" : "Post to Community"}
        </button>

        {/* Try another photo */}
        <button
          onClick={onGoHome}
          style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "var(--font-jost), sans-serif", fontSize: 14, fontWeight: 500, color: "#ffffff", marginTop: 12, padding: "2px 0" }}
        >
          Try another photo
        </button>
      </div>
    </div>
  )
}
