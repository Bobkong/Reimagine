"use client"

import React, { useState, useRef, useCallback, useEffect } from "react"
import { ScreenSelect } from "./screen-select"
import { ScreenLoading } from "./screen-loading"
import { ScreenResult } from "./screen-result"
import { ARTISTS } from "./artists-data"
import type { Artist } from "./artists-data"

export type { Artist }
export { ARTISTS }

type Screen = "home" | "select" | "loading" | "result"

const GRID_IMAGES: { id: string; url: string }[] = [
  { id: "vangogh",  url: "https://images.metmuseum.org/CRDImages/ep/original/DP-42549-001.jpg" },
  { id: "monet",    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Claude_Monet_-_Water_Lilies_-_1906%2C_Ryerson.jpg/1280px-Claude_Monet_-_Water_Lilies_-_1906%2C_Ryerson.jpg" },
  { id: "picasso",  url: "https://upload.wikimedia.org/wikipedia/en/4/4c/Les_Demoiselles_d%27Avignon.jpg" },
  { id: "hokusai",  url: "https://images.metmuseum.org/CRDImages/as/original/DP149403.jpg" },
]

interface PostItem {
  id: number
  artistId: string
  artistName: string
  style: string
  imageUrl: string
  createdAt: string
}

function GrainOverlay() {
  return (
    <div className="pointer-events-none fixed inset-0 z-50" style={{ opacity: 0.03 }} aria-hidden="true">
      <svg xmlns="http://www.w3.org/2000/svg" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <filter id="grain-filter">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain-filter)" />
      </svg>
    </div>
  )
}

export function FallbackImage({ src, alt, className, style }: {
  src: string; alt: string; className?: string; style?: React.CSSProperties
}) {
  const [failed, setFailed] = useState(false)
  if (failed) return <div className={className} style={{ backgroundColor: "#111111", ...style }} aria-label={alt} />
  return <img src={src} alt={alt} className={className} style={style} onError={() => setFailed(true)} />
}

function CommunityFeed() {
  const [posts, setPosts] = useState<PostItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/posts")
      .then(r => r.json())
      .then(d => { setPosts(d.posts ?? []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return null
  if (posts.length === 0) return null

  // 分成左右两列
  const left: PostItem[]  = posts.filter((_, i) => i % 2 === 0)
  const right: PostItem[] = posts.filter((_, i) => i % 2 === 1)

  return (
    <div style={{ paddingLeft: 16, paddingRight: 16, paddingBottom: 40 }}>
      {/* 标题栏 */}
      <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 16 }}>
        <span style={{ fontFamily: "var(--font-bodoni)", fontStyle: "italic", fontSize: 22, fontWeight: 400, color: "#f5f0e8" }}>
          Community
        </span>
        <span style={{ fontFamily: "var(--font-jost)", fontSize: 12, color: "rgba(245,240,232,0.4)" }}>
          {posts.length} {posts.length === 1 ? "artwork" : "artworks"}
        </span>
      </div>

      {/* 双列瀑布流 — 两列顶部对齐，高度自适应 */}
      <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
        {/* 左列 */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
          {left.map((post) => (
            <div key={post.id} style={{ width: "100%", borderRadius: 16, overflow: "hidden", backgroundColor: "#111111", position: "relative" }}>
              <img
                src={post.imageUrl}
                alt={post.artistName}
                style={{ width: "100%", height: "auto", display: "block", verticalAlign: "top" }}
                onError={e => { (e.target as HTMLImageElement).style.display = "none" }}
              />
              {/* 底部渐变 + 画家信息 */}
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 100%)", padding: "18px 10px 10px" }}>
                <p style={{ margin: 0, fontFamily: "var(--font-bodoni)", fontStyle: "italic", fontSize: 13, color: "#fff", lineHeight: 1.2 }}>{post.artistName}</p>
                <p style={{ margin: 0, fontFamily: "var(--font-jost)", fontSize: 10, color: "rgba(255,255,255,0.65)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{post.style}</p>
              </div>
            </div>
          ))}
        </div>
        {/* 右列 */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
          {right.map((post) => (
            <div key={post.id} style={{ width: "100%", borderRadius: 16, overflow: "hidden", backgroundColor: "#111111", position: "relative" }}>
              <img
                src={post.imageUrl}
                alt={post.artistName}
                style={{ width: "100%", height: "auto", display: "block", verticalAlign: "top" }}
                onError={e => { (e.target as HTMLImageElement).style.display = "none" }}
              />
              {/* 底部渐变 + 画家信息 */}
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 100%)", padding: "18px 10px 10px" }}>
                <p style={{ margin: 0, fontFamily: "var(--font-bodoni)", fontStyle: "italic", fontSize: 13, color: "#fff", lineHeight: 1.2 }}>{post.artistName}</p>
                <p style={{ margin: 0, fontFamily: "var(--font-jost)", fontSize: 10, color: "rgba(255,255,255,0.65)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{post.style}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ScreenHome({
  onUpload,
}: {
  onUpload: (file: File, url: string) => void
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    onUpload(file, URL.createObjectURL(file))
  }, [onUpload])

  return (
    <div style={{ backgroundColor: "#000000", minHeight: "100dvh", overflowY: "auto", overflowX: "hidden", paddingBottom: 100 }}>
      <GrainOverlay />

      <div style={{ paddingTop: 80, paddingLeft: 24, paddingRight: 24 }}>

        {/* 四张倾斜画作卡片 — 整体居中堆叠，卡片互相重叠 */}
        <div style={{ position: "relative", height: 90, marginBottom: 24 }}>
        {(() => {
          // 卡片宽 70，相邻间距只有 22px（大幅重叠），整组宽 = 70 + 22*3 = 136px，居中从 left=(100%-136px)/2 开始
          const startX = "calc(50% - 68px)"
          const cards = [
            { url: GRID_IMAGES[0].url, rotate: -14, offsetX:  0,  y: 8,  z: 1 },
            { url: GRID_IMAGES[1].url, rotate:  -5, offsetX: 40,  y: 0,  z: 2 },
            { url: GRID_IMAGES[2].url, rotate:   5, offsetX: 80,  y: 3,  z: 2 },
            { url: GRID_IMAGES[3].url, rotate:  14, offsetX: 120, y: 9,  z: 1 },
          ]
          return cards.map(({ url, rotate, offsetX, y, z }, i) => (
            <div key={i} style={{
              position: "absolute",
              left: `calc(50% - 95px + ${offsetX}px)`,
              top: y,
              width: 70,
              height: 75,
              transform: `rotate(${rotate}deg)`,
              transformOrigin: "center center",
              clipPath: "inset(0 0 0 0 round 8px)",
              zIndex: z,
            }}>
              <img src={url} alt={`artwork-${i}`}
                style={{ width: "100%", height: "100%", objectFit: "fill", display: "block" }}
                onError={e => { (e.target as HTMLImageElement).style.display = "none" }} />
            </div>
          ))
        })()}
        </div>

        {/* Hero 文字 */}
        <h1 style={{ fontFamily: "var(--font-bodoni), serif", textAlign: "center", lineHeight: 1.15, color: "#f5f0e8", margin: 0 }}>
          <span style={{ fontSize: 20, fontStyle: "italic", fontWeight: 400, display: "block" }}>Your Photo,</span>
          <span style={{ fontSize: 38, fontStyle: "italic", fontWeight: 700, display: "block" }}>Reimagined.</span>
        </h1>

        <p style={{ fontFamily: "var(--font-jost), sans-serif", fontSize: 15, color: "rgba(245,240,232,0.5)", textAlign: "center", margin: "16px 0 0 0", lineHeight: 1.65 }}>
          Upload a photo. Choose a master.<br />Receive a masterpiece.
        </p>

        {/* input 藏在这里，由底部 floating 按钮触发 */}
        <input ref={fileInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleFileChange} />
      </div>

      {/* Community 紧跟副标题 */}
      <div style={{ marginTop: 28 }}>
        <CommunityFeed />
      </div>

      {/* Floating 底部上传按钮 */}
      <div style={{
        position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
        width: "100%", maxWidth: 390,
        padding: "12px 24px 28px",
        zIndex: 20,
        pointerEvents: "none",
      }}>
        <button
          onClick={() => fileInputRef.current?.click()}
          style={{
            display: "block", width: "100%", height: 52,
            borderRadius: 999, backgroundColor: "#DAFED8",
            border: "none", cursor: "pointer",
            fontFamily: "var(--font-jost), sans-serif", fontSize: 17, fontWeight: 600,
            color: "#000000", letterSpacing: "0.02em",
            boxShadow: "none",
            pointerEvents: "auto",
          }}
        >
          Reimagine Your Photo
        </button>
      </div>
    </div>
  )
}

export function AtelierApp() {
  const [screen, setScreen]                   = useState<Screen>("home")
  const [uploadedUrl, setUploadedUrl]         = useState("")
  const [uploadedFile, setUploadedFile]       = useState<File | null>(null)
  const [selectedArtist, setSelectedArtist]   = useState<Artist | null>(null)
  const [resultImageUrl, setResultImageUrl]   = useState("")
  const [initialArtistId, setInitialArtistId] = useState<string | undefined>()

  const handleUpload = useCallback((file: File, url: string) => {
    setUploadedUrl(url); setUploadedFile(file)
    setInitialArtistId(undefined); setScreen("select")
  }, [])

  const handleArtistConfirm = useCallback((artist: Artist) => {
    setSelectedArtist(artist); setScreen("loading")
  }, [])

  const handleLoadingComplete = useCallback((resultUrl: string) => {
    setResultImageUrl(resultUrl); setScreen("result")
  }, [])

  const handleGoHome = useCallback(() => {
    setUploadedUrl(""); setUploadedFile(null)
    setSelectedArtist(null); setResultImageUrl("")
    setInitialArtistId(undefined); setScreen("home")
  }, [])

  const handleGoSelect = useCallback(() => {
    setSelectedArtist(null); setResultImageUrl(""); setScreen("select")
  }, [])

  return (
    <div style={{ maxWidth: 390, minHeight: "100dvh", margin: "0 auto", position: "relative", overflow: "hidden", backgroundColor: "#000000" }}>
      {screen === "home"    && <ScreenHome onUpload={handleUpload} />}
      {screen === "select"  && <ScreenSelect uploadedUrl={uploadedUrl} onConfirm={handleArtistConfirm} onBack={handleGoHome} initialArtistId={initialArtistId} />}
      {screen === "loading" && <ScreenLoading uploadedFile={uploadedFile} artist={selectedArtist!} onComplete={handleLoadingComplete} />}
      {screen === "result"  && <ScreenResult uploadedUrl={uploadedUrl} resultImageUrl={resultImageUrl} artist={selectedArtist!} onGoHome={handleGoHome} onGoSelect={handleGoSelect} />}
    </div>
  )
}
