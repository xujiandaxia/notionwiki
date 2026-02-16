import Link from "next/link";
import dayjs from "dayjs";
import { NotionRenderer } from "@/components/notion-renderer";
import { getAllPosts, getPostBlocksBySlug, getPostBySlug } from "@/lib/notion";

export const revalidate = 60;

type PageProps = {
  params: {
    slug: string;
  };
};

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export default async function PostPage({ params }: PageProps) {
  const post = await getPostBySlug(params.slug);

  if (!post) {
    return (
      <main className="container">
        <p>文章不存在。</p>
        <Link href="/">返回首页</Link>
      </main>
    );
  }

  const blocks = await getPostBlocksBySlug(params.slug);

  return (
    <main className="container post-page">
      <Link href="/" className="back-link">
        ← 返回首页
      </Link>
      <header className="post-header">
        <h1>{post.title}</h1>
        <p>{post.publishedAt ? dayjs(post.publishedAt).format("YYYY-MM-DD") : "未设置日期"}</p>
      </header>
      <NotionRenderer blocks={blocks} />
    </main>
  );
}
