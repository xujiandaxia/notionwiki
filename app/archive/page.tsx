import Link from "next/link";
import dayjs from "dayjs";
import { getAllPosts } from "@/lib/notion";

export const revalidate = 60;

export default async function ArchivePage() {
  const posts = await getAllPosts();
  const groups = posts.reduce<Record<string, typeof posts>>((acc, post) => {
    const year = post.publishedAt ? dayjs(post.publishedAt).format("YYYY") : "未分类";
    if (!acc[year]) acc[year] = [];
    acc[year].push(post);
    return acc;
  }, {});

  const years = Object.keys(groups).sort((a, b) => {
    if (a === "未分类") return 1;
    if (b === "未分类") return -1;
    return Number(b) - Number(a);
  });

  return (
    <main className="container page-simple">
      <h1>归档</h1>
      {years.map((year) => (
        <section key={year} className="archive-year">
          <h2>{year}</h2>
          <ul>
            {groups[year].map((post) => (
              <li key={post.id}>
                <span>{post.publishedAt ? dayjs(post.publishedAt).format("MM-DD") : "--"}</span>
                <Link href={`/posts/${post.slug}`}>{post.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {posts.length === 0 ? <p className="empty">暂无文章。</p> : null}
    </main>
  );
}
