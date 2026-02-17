import Link from "next/link";
import { getAllPosts } from "@/lib/notion";

export const revalidate = 60;

export default async function TagsPage() {
  const posts = await getAllPosts();
  const map = new Map<string, number>();

  for (const post of posts) {
    for (const tag of post.tags) {
      map.set(tag, (map.get(tag) || 0) + 1);
    }
  }

  const tags = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);

  return (
    <main className="container page-simple">
      <h1>标签</h1>
      {tags.length === 0 ? (
        <p className="empty">暂无标签。</p>
      ) : (
        <ul className="tag-cloud">
          {tags.map(([tag, count]) => (
            <li key={tag}>
              <Link href={`/tags/${encodeURIComponent(tag)}`}>#{tag}</Link>
              <span>{count}</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
