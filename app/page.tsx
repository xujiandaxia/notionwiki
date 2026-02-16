import Link from "next/link";
import dayjs from "dayjs";
import { getAllPosts } from "@/lib/notion";

export const revalidate = 60;

export default async function HomePage() {
  const posts = await getAllPosts();
  const blogTitle = process.env.NEXT_PUBLIC_BLOG_TITLE || "My Notion Blog";
  const blogSubtitle = process.env.NEXT_PUBLIC_BLOG_SUBTITLE || "思考与记录";

  return (
    <main className="container">
      <header className="hero">
        <p className="eyebrow">PERSONAL BLOG</p>
        <h1>{blogTitle}</h1>
        <p>{blogSubtitle}</p>
      </header>

      <section className="post-list">
        {posts.length === 0 ? (
          <p className="empty">还没有可发布文章。请先在 Notion 中新增并设置 `Status=Published`。</p>
        ) : (
          posts.map((post) => (
            <article key={post.id} className="post-card">
              <h2>
                <Link href={`/posts/${post.slug}`}>{post.title}</Link>
              </h2>
              <p className="meta">
                {post.publishedAt ? dayjs(post.publishedAt).format("YYYY-MM-DD") : "未设置日期"}
              </p>
              {post.summary ? <p className="summary">{post.summary}</p> : null}
              {post.tags.length > 0 ? (
                <ul className="tags">
                  {post.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              ) : null}
            </article>
          ))
        )}
      </section>
    </main>
  );
}
