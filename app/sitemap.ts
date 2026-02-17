import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/notion";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const posts = await getAllPosts();

  const postEntries = posts.map((post) => ({
    url: `${siteUrl}/posts/${post.slug}`,
    lastModified: post.lastEditedAt || post.publishedAt
  }));

  return [{ url: siteUrl }, ...postEntries];
}
