import { SearchPanel } from "@/components/search-panel";
import { getAllPosts } from "@/lib/notion";

export const revalidate = 60;

export default async function SearchPage() {
  const posts = await getAllPosts();

  return (
    <main className="container page-simple">
      <h1>搜索</h1>
      <SearchPanel
        posts={posts.map((post) => ({
          slug: post.slug,
          title: post.title,
          summary: post.summary,
          tags: post.tags,
          publishedAt: post.publishedAt
        }))}
      />
    </main>
  );
}
