import type { Metadata } from "next";
import { ReaderView } from "@/components/reader-view";
import { getReaderArticles } from "@/lib/reader";

type ReaderPageProps = {
  params: {
    id: string;
  };
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const revalidate = 60;

export async function generateMetadata({ params }: ReaderPageProps): Promise<Metadata> {
  const articles = await getReaderArticles();
  const requested = Number(params.id);
  const article = articles.find((item) => item.id === requested) || articles[0];

  if (!article) {
    return {
      title: "阿饭的宝藏"
    };
  }

  return {
    title: `${article.title} - 阿饭的宝藏`,
    description: article.lead,
    authors: article.author ? [{ name: article.author }] : undefined,
    keywords: ["阿饭的宝藏", "AI内容精选", "构建系统", "持续写作创作", "一人公司", "自由职业"],
    alternates: {
      canonical: `${siteUrl}/p/${article.id}`
    },
    openGraph: {
      title: article.title,
      description: article.lead,
      url: `${siteUrl}/p/${article.id}`,
      siteName: "阿饭的宝藏",
      locale: "zh_CN",
      type: "article",
      images: article.screenshot
        ? [
            {
              url: article.screenshot,
              alt: article.title
            }
          ]
        : []
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.lead,
      images: article.screenshot ? [article.screenshot] : []
    }
  };
}

export default async function ReaderPage({ params }: ReaderPageProps) {
  const articles = await getReaderArticles();

  if (!articles.length) {
    return <main className="reader-empty">暂无文章，请先配置 Notion 数据库内容。</main>;
  }

  const requested = Number(params.id);
  const initialId = articles.some((item) => item.id === requested) ? requested : undefined;

  return <ReaderView articles={articles} initialId={initialId} />;
}
