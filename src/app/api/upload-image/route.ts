import { NextRequest, NextResponse } from "next/server"
import { storage } from "@eazo/sdk"

export async function POST(req: NextRequest) {
  try {
    const { base64, mimeType } = await req.json()
    if (!base64 || !mimeType) {
      return NextResponse.json({ error: "Missing base64 or mimeType" }, { status: 400 })
    }

    // base64 → Buffer → Blob
    const buffer = Buffer.from(base64, "base64")
    const blob   = new Blob([buffer], { type: mimeType })
    const ext    = mimeType === "image/png" ? "png" : "jpg"
    const path   = `artworks/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

    // 上传到 Eazo Object Storage，返回永久 CDN URL
    const result = await storage.upload(path, blob, { contentType: mimeType })

    return NextResponse.json({ url: result.url })
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error"
    console.error("[upload-image]", message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
