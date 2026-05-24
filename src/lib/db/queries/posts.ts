import { db } from "@/lib/db/client"
import { posts } from "@/lib/db/schema"
import { desc } from "drizzle-orm"

export async function getAllPosts() {
  return db.select().from(posts).orderBy(desc(posts.createdAt))
}

export async function createPost(data: {
  artistId: string
  artistName: string
  style: string
  imageUrl: string
}) {
  const [post] = await db.insert(posts).values(data).returning()
  return post
}
