import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db/client"
import { posts } from "@/lib/db/schema/posts"
import { lt } from "drizzle-orm"

// 临时清理接口：删除 id < keepId 的记录
export async function POST(req: NextRequest) {
  try {
    const { keepId, secret } = await req.json()
    if (secret !== "atelier-cleanup-2026") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    const result = await db.delete(posts).where(lt(posts.id, keepId))
    return NextResponse.json({ deleted: true, result })
  } catch (e: unknown) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
