import { NextRequest, NextResponse } from "next/server"
import { createPost } from "@/lib/db/queries/posts"

export async function POST(req: NextRequest) {
  try {
    const { artistId, artistName, style, imageUrl } = await req.json()
    if (!artistId || !artistName || !style || !imageUrl) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 })
    }
    // 只接受 https:// CDN URL，拒绝 base64（防止 DB 存大量二进制数据）
    if (!imageUrl.startsWith("https://")) {
      return NextResponse.json({ error: "imageUrl must be a CDN URL, not base64" }, { status: 400 })
    }
    const post = await createPost({ artistId, artistName, style, imageUrl })
    return NextResponse.json({ post })
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
