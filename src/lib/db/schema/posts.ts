import type { InferSelectModel } from "drizzle-orm";
import { bigserial, index, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const posts = pgTable(
  "posts",
  {
    id:         bigserial("id", { mode: "number" }).primaryKey(),
    artistId:   varchar("artist_id",   { length: 64 }).notNull(),
    artistName: varchar("artist_name", { length: 128 }).notNull(),
    style:      varchar("style",       { length: 128 }).notNull(),
    imageUrl:   text("image_url").notNull(),        // base64 data URL or CDN URL
    createdAt:  timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    createdAtIdx: index("posts_created_at_idx").on(t.createdAt),
  })
);

export type Post = InferSelectModel<typeof posts>;
