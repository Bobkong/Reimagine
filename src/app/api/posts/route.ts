import { NextResponse } from "next/server"
import { getAllPosts } from "@/lib/db/queries/posts"

export async function GET() {
  try {
    const rows = await getAllPosts()
    return NextResponse.json({ posts: rows })
  } catch (e) {
    console.error("[posts GET]", e)
    return NextResponse.json({ posts: [] })
  }
}
