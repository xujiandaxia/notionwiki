# 阿饭的宝藏风格阅读站（Notion 后端）

本项目已支持两种 Notion 数据源：
- `page`：父页面下的子页面（推荐你当前需求）
- `database`：Notion 数据库（适合需要更多结构化字段）

## 1. 环境变量
复制模板：

```bash
cp .env.example .env.local
```

编辑 `/Users/afnos/Documents/New project/.env.local`：

```env
NOTION_TOKEN=ntn_xxx
NOTION_SOURCE_MODE=page
NOTION_ROOT_PAGE_ID=你的父页面ID
NOTION_DATABASE_ID=
NOTION_USE_MOCK=false
NOTION_ALLOW_DEV_MOCK_FALLBACK=false

NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## 2. 详细配置（页面模式）

### 第一步：创建 Notion Integration（拿到 Token）
1. 打开 Notion -> Settings -> Connections。
2. 点击 New integration。
3. 复制 `Internal Integration Token`，填到 `NOTION_TOKEN`。

### 第二步：准备你的“父页面”
1. 新建一个 Notion 页面，例如：`我的阅读库`。
2. 在这个父页面下，每篇文章都建成一个子页面。
3. 站点会自动读取这些子页面并展示为卡片。

### 第三步：把 Integration 授权给父页面
1. 打开父页面。
2. 右上角 `...` -> `Connections`。
3. 选择你刚创建的 Integration。

### 第四步：获取 `NOTION_ROOT_PAGE_ID`
父页面 URL 末尾通常有 32 位 ID，例如：

- `https://www.notion.so/workspace/My-Reader-2fef957e06f580cfb165e346fbae9184`

这里的 ID 是：`2fef957e06f580cfb165e346fbae9184`

你可以直接填 32 位，代码会自动转为带连字符格式。

## 3. 子页面内容如何映射到前端

在 `page` 模式下，每个子页面会这样取值：
- 标题：子页面标题
- 摘要：正文里第一段可读文本
- 封面图：优先页面 Cover，否则正文第一张图片
- 来源链接：正文里第一个 Bookmark / Link Preview
- 渐变色：按页面 ID 自动生成（保证每篇稳定）

建议每篇子页面至少包含：
1. 一段摘要文本（放在最前面）
2. 一张封面图（页面 Cover 或正文首图）
3. 一个来源链接（可选）

## 4. 本地启动

```bash
npm install
npm run dev
```

访问：
- http://localhost:3000

## 5. 常见问题

### Q1: 页面为空 / 还是 mock 数据
检查：
1. `NOTION_USE_MOCK=false`
2. `NOTION_TOKEN` 是否正确
3. 父页面是否已连接 Integration
4. `NOTION_ROOT_PAGE_ID` 是否是父页面 ID

### Q2: 有标题但没有封面
- 给子页面设置 Cover，或在正文开头放一张图片。

### Q3: 子页面没被读取
- 父页面必须已授权给 Integration（最常见问题）。
- 现在支持递归抓取嵌套结构（Toggle/Callout 下的子页面、子数据库、链接数据库）。
- 如果你不想看到 mock 数据，确保 `NOTION_ALLOW_DEV_MOCK_FALLBACK=false`。

## 6. 如果改回数据库模式
把 `.env.local` 改成：

```env
NOTION_SOURCE_MODE=database
NOTION_DATABASE_ID=你的数据库ID
NOTION_ROOT_PAGE_ID=
```

数据库模式下可使用字段：
- `Title/标题`
- `Lead/Summary/摘要`
- `Author/作者`
- `Topic/主题`
- `Screenshot/Cover/封面`
- `GradientStart/GradientEnd`
- `Source/来源`
- `Url/Link/链接`
