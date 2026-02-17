import type { Metadata } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "阿饭的宝藏",
    template: "%s"
  },
  description: "阿饭的宝藏、AI内容精选、构建系统、持续写作创作、一人公司、自由职业。",
  applicationName: "阿饭的宝藏",
  authors: [{ name: "阿饭的宝藏" }],
  keywords: ["阿饭的宝藏", "AI内容精选", "构建系统", "持续写作创作", "一人公司", "自由职业"],
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/img/fav.png?v=2", type: "image/png" }],
    shortcut: "/img/fav.png?v=2",
    apple: [{ url: "/img/fav.png?v=2", type: "image/png" }]
  },
  alternates: {
    canonical: siteUrl
  },
  robots: {
    index: true,
    follow: true
  },
  openGraph: {
    title: "阿饭的宝藏",
    description: "阿饭的宝藏、AI内容精选、构建系统、持续写作创作、一人公司、自由职业。",
    type: "website",
    url: siteUrl,
    siteName: "阿饭的宝藏",
    locale: "zh_CN",
    images: [
      {
        url: "/img/logo.svg",
        alt: "阿饭的宝藏"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "阿饭的宝藏",
    description: "阿饭的宝藏、AI内容精选、构建系统、持续写作创作、一人公司、自由职业。",
    images: ["/img/logo.svg"]
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <h1 className="visually-hidden">阿饭的宝藏</h1>
        {children}
      </body>
    </html>
  );
}
