import { ReaderView } from "@/components/reader-view";
import { getReaderArticles } from "@/lib/reader";

export const revalidate = 60;

export default async function HomePage() {
  const articles = await getReaderArticles();

  if (!articles.length) {
    return <main className="reader-empty">暂无文章，请先配置 Notion 数据库内容。</main>;
  }

  return <ReaderView articles={articles} />;
}
