"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type SearchPost = {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  publishedAt?: string;
};

type Props = {
  posts: SearchPost[];
};

export function SearchPanel({ posts }: Props) {
  const [keyword, setKeyword] = useState("");

  const results = useMemo(() => {
    const value = keyword.trim().toLowerCase();
    if (!value) return posts;

    return posts.filter((post) => {
      const source = `${post.title} ${post.summary} ${post.tags.join(" ")}`.toLowerCase();
      return source.includes(value);
    });
  }, [keyword, posts]);

  return (
    <section>
      <input
        value={keyword}
        onChange={(event) => setKeyword(event.target.value)}
        placeholder="搜索标题、摘要、标签"
        className="search-input"
      />
      <div className="search-stats">共 {results.length} 篇匹配</div>
      <div className="post-list">
        {results.map((post) => (
          <article key={post.slug} className="post-card">
            <h2>
              <Link href={`/posts/${post.slug}`}>{post.title}</Link>
            </h2>
            {post.summary ? <p className="summary">{post.summary}</p> : null}
          </article>
        ))}
      </div>
    </section>
  );
}
