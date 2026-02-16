import type { Metadata } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const blogTitle = process.env.NEXT_PUBLIC_BLOG_TITLE || "My Notion Blog";
const blogDescription = process.env.NEXT_PUBLIC_BLOG_DESCRIPTION || "A blog powered by Notion";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: blogTitle,
    template: `%s | ${blogTitle}`
  },
  description: blogDescription,
  openGraph: {
    title: blogTitle,
    description: blogDescription,
    type: "website",
    url: siteUrl
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="site-shell">{children}</div>
      </body>
    </html>
  );
}
