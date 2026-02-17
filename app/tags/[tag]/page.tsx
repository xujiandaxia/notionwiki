import Link from "next/link";
import dayjs from "dayjs";
import { getAllPosts } from "@/lib/notion";

export const revalidate = 60;

type Props = {
  params: {
    tag: string;
  };
};

export default async function TagDetailPage({ params }: Props) {
  const tag = decodeURIComponent(params.tag);
  const posts = await getAllPosts();
  const filtered = posts.filter((post) => post.tags.includes(tag));

  return (
    <main className="container page-simple">
      <h1>标签：#{tag}</h1>
      {filtered.length === 0 ? (
        <p className="empty">该标签下暂无文章。</p>
      ) : (
        <ul className="tag-post-list">
          {filtered.map((post) => (
            <li key={post.id}>
              <Link href={`/posts/${post.slug}`}>{post.title}</Link>
              <span>{post.publishedAt ? dayjs(post.publishedAt).format("YYYY-MM-DD") : ""}</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
