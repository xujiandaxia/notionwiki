import { Client } from "@notionhq/client";
import type {
  BlockObjectResponse,
  PageObjectResponse,
  QueryDatabaseResponse
} from "@notionhq/client/build/src/api-endpoints";
import { notFound } from "next/navigation";
import type { BlogPost } from "@/lib/types";

const notionToken = process.env.NOTION_TOKEN;
const databaseId = process.env.NOTION_DATABASE_ID;
const forceMock = process.env.NOTION_USE_MOCK === "true";
const canFallbackToMock = forceMock || process.env.NODE_ENV !== "production";

export const notion = new Client({ auth: notionToken });

const MOCK_POSTS: BlogPost[] = [
  {
    id: "mock-post-1",
    slug: "welcome-to-afan-blog",
    title: "欢迎来到阿饭的宝藏",
    summary: "这是本地预览模式下的示例文章。配置好 Notion 后会自动展示你的真实内容。",
    tags: ["站点", "教程"],
    publishedAt: "2026-02-17",
    lastEditedAt: "2026-02-17"
  },
  {
    id: "mock-post-2",
    slug: "how-to-connect-notion",
    title: "如何连接 Notion 作为博客后端",
    summary: "创建 Integration、授权数据库、填写环境变量，三步即可打通。",
    tags: ["Notion", "建站"],
    publishedAt: "2026-02-16",
    lastEditedAt: "2026-02-16"
  }
];

const MOCK_BLOCKS: Record<string, BlockObjectResponse[]> = {
  "welcome-to-afan-blog": [
    {
      id: "mock-b1",
      object: "block",
      type: "heading_2",
      heading_2: {
        rich_text: [
          {
            type: "text",
            plain_text: "你好，世界",
            annotations: { bold: false, italic: false, strikethrough: false, underline: false, code: false, color: "default" },
            href: null,
            text: { content: "你好，世界", link: null }
          }
        ],
        color: "default",
        is_toggleable: false
      }
    } as unknown as BlockObjectResponse,
    {
      id: "mock-b2",
      object: "block",
      type: "paragraph",
      paragraph: {
        rich_text: [
          {
            type: "text",
            plain_text: "你正在看到的是本地 mock 预览内容，说明网站结构已经正常运行。",
            annotations: { bold: false, italic: false, strikethrough: false, underline: false, code: false, color: "default" },
            href: null,
            text: { content: "你正在看到的是本地 mock 预览内容，说明网站结构已经正常运行。", link: null }
          }
        ],
        color: "default"
      }
    } as unknown as BlockObjectResponse,
    {
      id: "mock-b3",
      object: "block",
      type: "bulleted_list_item",
      bulleted_list_item: {
        rich_text: [
          {
            type: "text",
            plain_text: "首页、归档、标签、搜索、关于已可访问",
            annotations: { bold: false, italic: false, strikethrough: false, underline: false, code: false, color: "default" },
            href: null,
            text: { content: "首页、归档、标签、搜索、关于已可访问", link: null }
          }
        ],
        color: "default"
      }
    } as unknown as BlockObjectResponse,
    {
      id: "mock-b4",
      object: "block",
      type: "bulleted_list_item",
      bulleted_list_item: {
        rich_text: [
          {
            type: "text",
            plain_text: "切换暗色模式可立即生效",
            annotations: { bold: false, italic: false, strikethrough: false, underline: false, code: false, color: "default" },
            href: null,
            text: { content: "切换暗色模式可立即生效", link: null }
          }
        ],
        color: "default"
      }
    } as unknown as BlockObjectResponse
  ],
  "how-to-connect-notion": [
    {
      id: "mock-c1",
      object: "block",
      type: "heading_2",
      heading_2: {
        rich_text: [
          {
            type: "text",
            plain_text: "接入步骤",
            annotations: { bold: false, italic: false, strikethrough: false, underline: false, code: false, color: "default" },
            href: null,
            text: { content: "接入步骤", link: null }
          }
        ],
        color: "default",
        is_toggleable: false
      }
    } as unknown as BlockObjectResponse,
    {
      id: "mock-c2",
      object: "block",
      type: "numbered_list_item",
      numbered_list_item: {
        rich_text: [
          {
            type: "text",
            plain_text: "在 Notion 创建 Integration 并复制 token",
            annotations: { bold: false, italic: false, strikethrough: false, underline: false, code: false, color: "default" },
            href: null,
            text: { content: "在 Notion 创建 Integration 并复制 token", link: null }
          }
        ],
        color: "default"
      }
    } as unknown as BlockObjectResponse,
    {
      id: "mock-c3",
      object: "block",
      type: "numbered_list_item",
      numbered_list_item: {
        rich_text: [
          {
            type: "text",
            plain_text: "将数据库通过 Connections 授权给该 Integration",
            annotations: { bold: false, italic: false, strikethrough: false, underline: false, code: false, color: "default" },
            href: null,
            text: { content: "将数据库通过 Connections 授权给该 Integration", link: null }
          }
        ],
        color: "default"
      }
    } as unknown as BlockObjectResponse,
    {
      id: "mock-c4",
      object: "block",
      type: "numbered_list_item",
      numbered_list_item: {
        rich_text: [
          {
            type: "text",
            plain_text: "把 NOTION_TOKEN / NOTION_DATABASE_ID 写入 .env.local",
            annotations: { bold: false, italic: false, strikethrough: false, underline: false, code: false, color: "default" },
            href: null,
            text: { content: "把 NOTION_TOKEN / NOTION_DATABASE_ID 写入 .env.local", link: null }
          }
        ],
        color: "default"
      }
    } as unknown as BlockObjectResponse
  ]
};

function getMockBlocksBySlug(slug: string): BlockObjectResponse[] {
  return MOCK_BLOCKS[slug] || [];
}

function getTextFromRichText(richText: Array<{ plain_text: string }>): string {
  return richText.map((item) => item.plain_text).join("").trim();
}

function mapPageToPost(page: PageObjectResponse): BlogPost {
  const props = page.properties;

  const titleProp = props.Title;
  const slugProp = props.Slug;
  const summaryProp = props.Summary;
  const tagsProp = props.Tags;
  const publishDateProp = props.Published;

  const title =
    titleProp && titleProp.type === "title"
      ? getTextFromRichText(titleProp.title)
      : "Untitled";

  const slugRaw =
    slugProp && slugProp.type === "rich_text"
      ? getTextFromRichText(slugProp.rich_text)
      : "";

  const slug = slugRaw || page.id.replace(/-/g, "");

  const summary =
    summaryProp && summaryProp.type === "rich_text"
      ? getTextFromRichText(summaryProp.rich_text)
      : "";

  const tags =
    tagsProp && tagsProp.type === "multi_select"
      ? tagsProp.multi_select.map((tag) => tag.name)
      : [];

  const publishedAt =
    publishDateProp && publishDateProp.type === "date"
      ? publishDateProp.date?.start
      : undefined;

  return {
    id: page.id,
    slug,
    title,
    summary,
    tags,
    cover: page.cover?.type === "external" ? page.cover.external.url : undefined,
    publishedAt,
    lastEditedAt: page.last_edited_time
  };
}

function isPageObject(result: QueryDatabaseResponse["results"][number]): result is PageObjectResponse {
  return result.object === "page";
}

export async function getAllPosts(): Promise<BlogPost[]> {
  if (forceMock) return MOCK_POSTS;
  if (!databaseId || !notionToken) return canFallbackToMock ? MOCK_POSTS : [];

  try {
    const response = await notion.databases.query({
      database_id: databaseId,
      sorts: [{ property: "Published", direction: "descending" }],
      filter: {
        property: "Status",
        status: {
          equals: "Published"
        }
      }
    });

    return response.results.filter(isPageObject).map(mapPageToPost);
  } catch (error) {
    if (canFallbackToMock) {
      console.warn("Notion request failed, fallback to mock posts:", error);
      return MOCK_POSTS;
    }
    throw error;
  }
}

export async function getPostBySlug(slug: string): Promise<BlogPost | undefined> {
  const posts = await getAllPosts();
  return posts.find((post) => post.slug === slug);
}

export async function getPostBlocksBySlug(slug: string): Promise<BlockObjectResponse[]> {
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  if (post.id.startsWith("mock-")) {
    return getMockBlocksBySlug(slug);
  }

  const blocks: BlockObjectResponse[] = [];
  let cursor: string | undefined;

  try {
    while (true) {
      const response = await notion.blocks.children.list({
        block_id: post.id,
        page_size: 100,
        start_cursor: cursor
      });

      for (const block of response.results) {
        if (block.object === "block") {
          blocks.push(block as BlockObjectResponse);
        }
      }

      if (!response.has_more || !response.next_cursor) {
        break;
      }

      cursor = response.next_cursor;
    }

    return blocks;
  } catch (error) {
    if (canFallbackToMock) {
      console.warn("Notion block request failed, fallback to mock blocks:", error);
      return getMockBlocksBySlug(slug);
    }
    throw error;
  }
}
