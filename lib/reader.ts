import { Client } from "@notionhq/client";
import type { BlockObjectResponse, PageObjectResponse, QueryDatabaseResponse } from "@notionhq/client/build/src/api-endpoints";

export type ReaderArticle = {
  id: number;
  title: string;
  lead: string;
  author: string;
  topic: string;
  screenshot: string;
  gradientStart: string;
  gradientEnd: string;
  source: string;
  url: string;
  createdTime: string;
  pageId: string;
};

type PagePreview = {
  lead: string;
  screenshot: string;
  source: string;
};

type RichText = { plain_text: string }[];

const notionToken = process.env.NOTION_TOKEN;
const databaseId = process.env.NOTION_DATABASE_ID;
const sourceMode = (process.env.NOTION_SOURCE_MODE || "").trim().toLowerCase();
const rootPageId = normalizeNotionId(process.env.NOTION_ROOT_PAGE_ID);

const forceMock = process.env.NOTION_USE_MOCK === "true";
const allowDevMockFallback = process.env.NOTION_ALLOW_DEV_MOCK_FALLBACK === "true";
const canFallbackToMock = forceMock || allowDevMockFallback;

const notion = new Client({ auth: notionToken });

const FALLBACK_SCREENSHOT = "/img/placeholder.svg";

const GRADIENT_PALETTE: Array<{ start: string; end: string }> = [
  { start: "#F5B1AA", end: "#165E83" },
  { start: "#E6B422", end: "#00A497" },
  { start: "#E8D3C7", end: "#7EBEAB" },
  { start: "#B8D3E4", end: "#5B7E91" },
  { start: "#F4C2C2", end: "#4D5AAF" },
  { start: "#D9A62E", end: "#43676B" },
  { start: "#E95295", end: "#6C848D" },
  { start: "#F39800", end: "#887938" }
];

const MOCK_ARTICLES: ReaderArticle[] = [
  {
    id: 41,
    title: "Ivan Zhao 论 AI",
    lead:
      "Ivan Zhao discusses the relationship between the universe, life, and artificial intelligence, emphasizing that while the universe is indifferent, life seeks to assert its values.",
    author: "Ivan Zhao",
    topic: "宇宙、生命与人工智能的探索",
    screenshot: "https://flomo-resource.oss-cn-shanghai.aliyuncs.com/pmthinking-history/post-cover/41.png",
    gradientStart: "#F5B1AA",
    gradientEnd: "#165E83",
    source: "https://x.com/ivanhzhao/status/1708553573678932334",
    url: "https://pmthinking.notion.site/Ivan-Zhao-AI-27c2f8e86e1580c29bb5dd590d1b6975",
    createdTime: "2025-09-28T15:30:00.000Z",
    pageId: "27c2f8e8-6e15-80c2-9bb5-dd590d1b6975"
  },
  {
    id: 76,
    title: "一些阅读的观点和分类",
    lead:
      "阅读应视为一条河流而非一个桶，强调选择和接受信息过载的现实。面对无尽的阅读材料，需聚焦于最重要的内容，而非试图清空待读清单。",
    author: "Oliver Burkeman",
    topic: "阅读的层次与信息过滤",
    screenshot: "https://flomo-resource.oss-cn-shanghai.aliyuncs.com/pmthinking-history/post-cover/76.png",
    gradientStart: "#F5B1AA",
    gradientEnd: "#A59ACA",
    source: "https://www.oliverburkeman.com/river",
    url: "https://pmthinking.notion.site/2b42f8e86e15808aaa23ff24358928fc",
    createdTime: "2025-11-23T09:10:00.000Z",
    pageId: "2b42f8e8-6e15-808a-aa23-ff24358928fc"
  },
  {
    id: 522,
    title: "字节的一些分享",
    lead:
      "分享了对中观的思考，强调决策过程和复盘的重要性。对 toC 市场的看法指出市场非理性和项目不确定性。",
    author: "",
    topic: "字节的决策和文化反思",
    screenshot: "https://flomo-resource.oss-cn-shanghai.aliyuncs.com/pmthinking-history/post-cover/522.png",
    gradientStart: "#E6B422",
    gradientEnd: "#00A497",
    source: "https://pmthinking.notion.site/2c42f8e86e158071b75ede3dd98503b0",
    url: "https://pmthinking.notion.site/2c42f8e86e158071b75ede3dd98503b0",
    createdTime: "2025-12-09T09:54:00.000Z",
    pageId: "2c42f8e8-6e15-8071-b75e-de3dd98503b0"
  },
  {
    id: 403,
    title: "迈克尔 · 波特：什么是战略",
    lead:
      "战略应以竞争性定位为核心，通过独特的运营活动组合创造价值。运营效率与战略选择不可替代。",
    author: "",
    topic: "战略与运营效率的关系",
    screenshot: "https://flomo-resource.oss-cn-shanghai.aliyuncs.com/pmthinking-history/post-cover/403.png",
    gradientStart: "#E8D3C7",
    gradientEnd: "#7EBEAB",
    source: "https://pmthinking.notion.site/2c42f8e86e158049971bd959bc583786",
    url: "https://pmthinking.notion.site/2c42f8e86e158049971bd959bc583786",
    createdTime: "2025-12-09T08:32:00.000Z",
    pageId: "2c42f8e8-6e15-8049-971b-d959bc583786"
  }
];

function isPageObject(result: QueryDatabaseResponse["results"][number]): result is PageObjectResponse {
  return result.object === "page";
}

function isFullPageObject(value: unknown): value is PageObjectResponse {
  if (!value || typeof value !== "object") return false;

  const maybePage = value as Record<string, unknown>;
  return maybePage.object === "page" && "properties" in maybePage;
}

function plainText(text: RichText | undefined): string {
  if (!text) return "";
  return text.map((item) => item.plain_text).join("").trim();
}

function getProp(props: PageObjectResponse["properties"], names: string[]): any {
  for (const name of names) {
    const prop = props[name] as any;
    if (prop) return prop;
  }
  return undefined;
}

function textFromProps(props: PageObjectResponse["properties"], names: string[]): string {
  const prop = getProp(props, names);
  if (!prop) return "";
  if (prop.type === "title") return plainText(prop.title as RichText);
  if (prop.type === "rich_text") return plainText(prop.rich_text as RichText);
  if (prop.type === "url") return (prop.url as string) || "";
  return "";
}

function numberFromProps(props: PageObjectResponse["properties"], names: string[]): number | undefined {
  const prop = getProp(props, names);
  if (!prop || prop.type !== "number" || prop.number == null) return undefined;
  return Number(prop.number);
}

function imageFromProps(props: PageObjectResponse["properties"], names: string[]): string {
  const prop = getProp(props, names);
  if (!prop) return "";

  if (prop.type === "files" && prop.files.length > 0) {
    const first = prop.files[0];
    if (first.type === "external") return first.external.url;
    if (first.type === "file") return first.file.url;
  }

  if (prop.type === "url") return prop.url || "";
  if (prop.type === "rich_text") return plainText(prop.rich_text);

  return "";
}

function coverFromPage(page: PageObjectResponse): string {
  if (!page.cover) return "";
  if (page.cover.type === "external") return page.cover.external.url;
  if (page.cover.type === "file") return page.cover.file.url;
  return "";
}

function normalizeNotionId(raw: string | undefined): string | undefined {
  if (!raw) return undefined;

  const value = raw.trim();
  if (!value) return undefined;

  const uuidMatch = value.match(/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/);
  if (uuidMatch) return uuidMatch[0].toLowerCase();

  const hex32Match = value.match(/[0-9a-fA-F]{32}/);
  if (!hex32Match) return undefined;

  const hex = hex32Match[0].toLowerCase();
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function gradientFromSeed(seed: string): { start: string; end: string } {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 2147483647;
  }

  const pair = GRADIENT_PALETTE[Math.abs(hash) % GRADIENT_PALETTE.length];
  return {
    start: pair.start,
    end: pair.end
  };
}

function escapeXml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function normalizeText(input: string): string {
  return input.replace(/\s+/g, " ").trim();
}

function wrapText(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const normalized = normalizeText(text);
  if (!normalized) return [];

  const lines: string[] = [];
  let cursor = "";

  for (const ch of normalized) {
    cursor += ch;
    if (cursor.length >= maxCharsPerLine) {
      lines.push(cursor);
      cursor = "";
      if (lines.length >= maxLines) break;
    }
  }

  if (cursor && lines.length < maxLines) {
    lines.push(cursor);
  }

  if (lines.length === maxLines && normalized.length > lines.join("").length) {
    lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, Math.max(0, maxCharsPerLine - 1))}…`;
  }

  return lines;
}

function buildAutoCoverDataUrl(params: {
  title: string;
  lead: string;
  topic: string;
  gradientStart: string;
  gradientEnd: string;
}): string {
  const titleLines = wrapText(params.title || "Untitled", 16, 3);
  const leadLines = wrapText(params.lead || "暂无摘要", 26, 8);
  const topic = normalizeText(params.topic || "未分类");

  const titleSvg = titleLines
    .map(
      (line, i) =>
        `<text x="92" y="${230 + i * 78}" font-size="64" font-weight="700" fill="#ffffff">${escapeXml(line)}</text>`
    )
    .join("");

  const leadSvg = leadLines
    .map(
      (line, i) =>
        `<text x="92" y="${640 + i * 58}" font-size="40" font-weight="500" fill="rgba(255,255,255,0.95)">${escapeXml(
          line
        )}</text>`
    )
    .join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1480" viewBox="0 0 1200 1480">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${escapeXml(params.gradientStart)}" />
      <stop offset="100%" stop-color="${escapeXml(params.gradientEnd)}" />
    </linearGradient>
    <linearGradient id="mask" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(0,0,0,0.08)" />
      <stop offset="100%" stop-color="rgba(0,0,0,0.48)" />
    </linearGradient>
  </defs>
  <rect width="1200" height="1480" fill="url(#bg)" />
  <rect width="1200" height="1480" fill="url(#mask)" />
  <rect x="64" y="84" width="1072" height="1312" rx="32" fill="rgba(0,0,0,0.14)" stroke="rgba(255,255,255,0.24)" />
  <text x="92" y="144" font-size="28" font-weight="600" fill="rgba(255,255,255,0.92)">阿饭的宝藏</text>
  ${titleSvg}
  ${leadSvg}
  <rect x="92" y="1280" width="210" height="58" rx="29" fill="rgba(255,255,255,0.2)" />
  <text x="118" y="1319" font-size="30" font-weight="600" fill="#ffffff">${escapeXml(topic)}</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function extractLeadFromBlock(block: BlockObjectResponse): string {
  switch (block.type) {
    case "paragraph":
      return plainText(block.paragraph.rich_text as RichText);
    case "quote":
      return plainText(block.quote.rich_text as RichText);
    case "callout":
      return plainText(block.callout.rich_text as RichText);
    case "bulleted_list_item":
      return plainText(block.bulleted_list_item.rich_text as RichText);
    case "numbered_list_item":
      return plainText(block.numbered_list_item.rich_text as RichText);
    case "to_do":
      return plainText(block.to_do.rich_text as RichText);
    case "toggle":
      return plainText(block.toggle.rich_text as RichText);
    case "heading_1":
      return plainText(block.heading_1.rich_text as RichText);
    case "heading_2":
      return plainText(block.heading_2.rich_text as RichText);
    case "heading_3":
      return plainText(block.heading_3.rich_text as RichText);
    default:
      return "";
  }
}

function extractImageFromBlock(block: BlockObjectResponse): string {
  if (block.type !== "image") return "";

  if (block.image.type === "external") return block.image.external.url;
  if (block.image.type === "file") return block.image.file.url;
  return "";
}

function extractSourceFromBlock(block: BlockObjectResponse): string {
  if (block.type === "bookmark") return block.bookmark.url || "";
  if (block.type === "link_preview") return block.link_preview.url || "";
  return "";
}

async function listBlocks(blockId: string): Promise<BlockObjectResponse[]> {
  const blocks: BlockObjectResponse[] = [];
  let cursor: string | undefined;

  while (true) {
    const response = await notion.blocks.children.list({
      block_id: blockId,
      page_size: 100,
      start_cursor: cursor
    });

    for (const block of response.results) {
      if (block.object === "block") {
        blocks.push(block as BlockObjectResponse);
      }
    }

    if (!response.has_more || !response.next_cursor) break;
    cursor = response.next_cursor;
  }

  return blocks;
}

async function queryDatabasePages(databasePageId: string): Promise<PageObjectResponse[]> {
  const pages: PageObjectResponse[] = [];
  let cursor: string | undefined;

  while (true) {
    const response = await notion.databases.query({
      database_id: databasePageId,
      page_size: 100,
      start_cursor: cursor
    });

    pages.push(...response.results.filter(isPageObject));

    if (!response.has_more || !response.next_cursor) break;
    cursor = response.next_cursor;
  }

  return pages;
}

async function collectChildPageIdsFromRoot(rootId: string): Promise<string[]> {
  const ids = new Set<string>();
  const visitedBlocks = new Set<string>();
  const visitedDatabases = new Set<string>();

  const walkBlockChildren = async (blockId: string) => {
    if (visitedBlocks.has(blockId)) return;
    visitedBlocks.add(blockId);

    const blocks = await listBlocks(blockId);

    for (const block of blocks) {
      if (block.type === "child_page") {
        ids.add(block.id);
        continue;
      }

      if (block.type === "child_database") {
        if (visitedDatabases.has(block.id)) continue;
        visitedDatabases.add(block.id);

        const databasePages = await queryDatabasePages(block.id);
        for (const page of databasePages) {
          ids.add(page.id);
        }
        continue;
      }

      if (block.type === "link_to_page") {
        if (block.link_to_page.type === "page_id") {
          ids.add(block.link_to_page.page_id);
        }

        if (block.link_to_page.type === "database_id") {
          const dbId = block.link_to_page.database_id;
          if (!visitedDatabases.has(dbId)) {
            visitedDatabases.add(dbId);
            const databasePages = await queryDatabasePages(dbId);
            for (const page of databasePages) {
              ids.add(page.id);
            }
          }
        }
      }

      if (block.has_children) {
        await walkBlockChildren(block.id);
      }
    }
  };

  await walkBlockChildren(rootId);

  return Array.from(ids);
}

async function getPagePreview(pageId: string): Promise<PagePreview> {
  try {
    const blocks = await listBlocks(pageId);

    let lead = "";
    let screenshot = "";
    let source = "";

    for (const block of blocks) {
      if (!lead) {
        const nextLead = extractLeadFromBlock(block);
        if (nextLead) lead = nextLead;
      }

      if (!screenshot) {
        const nextImage = extractImageFromBlock(block);
        if (nextImage) screenshot = nextImage;
      }

      if (!source) {
        const nextSource = extractSourceFromBlock(block);
        if (nextSource) source = nextSource;
      }

      if (lead && screenshot && source) break;
    }

    return {
      lead,
      screenshot,
      source
    };
  } catch {
    return {
      lead: "",
      screenshot: "",
      source: ""
    };
  }
}

function mapPageToReaderArticle(page: PageObjectResponse, preview?: PagePreview): ReaderArticle {
  const props = page.properties;
  const gradient = gradientFromSeed(page.id);

  const id =
    numberFromProps(props, ["ID", "Id", "id", "序号"]) ||
    Number.parseInt(page.id.replace(/-/g, "").slice(0, 6), 16);

  const title = textFromProps(props, ["Title", "标题", "Name", "名称", "title"]) || "Untitled";
  const lead = textFromProps(props, ["Lead", "Summary", "摘要", "Description", "描述"]) || preview?.lead || "";
  const author = textFromProps(props, ["Author", "作者"]);
  const topic = textFromProps(props, ["Topic", "主题"]);
  const source = textFromProps(props, ["Source", "来源"]) || preview?.source || "";

  const gradientStart = textFromProps(props, ["GradientStart", "gradientStart", "起始色", "ColorStart"]) || gradient.start;
  const gradientEnd = textFromProps(props, ["GradientEnd", "gradientEnd", "结束色", "ColorEnd"]) || gradient.end;

  const autoCover = buildAutoCoverDataUrl({
    title,
    lead,
    topic,
    gradientStart,
    gradientEnd
  });

  const screenshot =
    imageFromProps(props, ["Screenshot", "Cover", "封面", "Image", "图片"]) ||
    coverFromPage(page) ||
    preview?.screenshot ||
    autoCover ||
    FALLBACK_SCREENSHOT;

  const url = textFromProps(props, ["Url", "URL", "Link", "链接"]) || page.url;

  return {
    id,
    title,
    lead,
    author,
    topic,
    screenshot,
    gradientStart,
    gradientEnd,
    source,
    url,
    createdTime: page.created_time,
    pageId: page.id
  };
}

async function getReaderArticlesFromDatabase(): Promise<ReaderArticle[]> {
  if (!databaseId) return [];

  const response = await notion.databases.query({
    database_id: databaseId,
    page_size: 300
  });

  const pages = response.results.filter(isPageObject);
  return pages.map((page) => mapPageToReaderArticle(page));
}

async function getReaderArticlesFromRootPage(): Promise<ReaderArticle[]> {
  if (!rootPageId) return [];

  const childPageIds = await collectChildPageIdsFromRoot(rootPageId);
  if (!childPageIds.length) {
    const rootPage = await notion.pages.retrieve({ page_id: rootPageId });
    if (!isFullPageObject(rootPage)) return [];

    const preview = await getPagePreview(rootPage.id);
    return [mapPageToReaderArticle(rootPage, preview)];
  }

  const pageResults = await Promise.all(
    childPageIds.map(async (pageId) => {
      try {
        return await notion.pages.retrieve({ page_id: pageId });
      } catch {
        return null;
      }
    })
  );

  const pages = pageResults.filter(isFullPageObject);
  pages.sort((a, b) => Date.parse(b.last_edited_time) - Date.parse(a.last_edited_time));

  const previewEntries = await Promise.all(
    pages.map(async (page) => {
      const preview = await getPagePreview(page.id);
      return [page.id, preview] as const;
    })
  );

  const previewMap = new Map<string, PagePreview>(previewEntries);
  return pages.map((page) => mapPageToReaderArticle(page, previewMap.get(page.id)));
}

export async function getReaderArticles(): Promise<ReaderArticle[]> {
  if (forceMock) return MOCK_ARTICLES;
  if (!notionToken) return [];

  const shouldUsePageMode =
    sourceMode === "page" ? Boolean(rootPageId) : Boolean(rootPageId && !databaseId);

  try {
    const articles = shouldUsePageMode
      ? await getReaderArticlesFromRootPage()
      : await getReaderArticlesFromDatabase();

    return articles;
  } catch (error) {
    console.error("Notion request failed:", error);
    if (canFallbackToMock) {
      console.warn("Fallback to mock reader articles because NOTION_ALLOW_DEV_MOCK_FALLBACK/NOTION_USE_MOCK is enabled.");
      return MOCK_ARTICLES;
    }
    return [];
  }
}
