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

if (!notionToken || !databaseId) {
  // Keep runtime stable in local development before env is set.
  console.warn("Missing NOTION_TOKEN or NOTION_DATABASE_ID");
}

export const notion = new Client({ auth: notionToken });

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
  if (!databaseId) return [];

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
}

export async function getPostBySlug(slug: string): Promise<BlogPost | undefined> {
  const posts = await getAllPosts();
  return posts.find((post) => post.slug === slug);
}

export async function getPostBlocksBySlug(slug: string): Promise<BlockObjectResponse[]> {
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const blocks: BlockObjectResponse[] = [];
  let cursor: string | undefined;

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
}
