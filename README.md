# Notion 个人博客（可上线）

这是一个 `Next.js + Notion API` 的博客模板，支持：
- 首页文章列表
- 文章详情页（从 Notion block 渲染）
- 基础 SEO
- Vercel 一键部署

## 1. Notion 数据库字段约定
请在 Notion 建一个 Database，并保证这些字段存在：
- `Title`：Title
- `Slug`：Rich text（唯一，建议英文短链）
- `Summary`：Rich text
- `Tags`：Multi-select
- `Published`：Date
- `Status`：Status（含 `Published` 状态）

## 2. 集成 Notion
1. 在 Notion 创建 integration，拿到 token。
2. 把数据库分享给该 integration。
3. 复制数据库 ID（链接中的 32 位字符串）。

## 3. 配置环境变量
复制一份：

```bash
cp .env.example .env.local
```

填入：
- `NOTION_TOKEN`
- `NOTION_DATABASE_ID`
- 站点信息变量（`NEXT_PUBLIC_*`）

## 4. 本地启动
```bash
npm install
npm run dev
```

## 5. 上线（Vercel）
1. 把仓库推到 GitHub。
2. 在 Vercel 导入仓库。
3. 在 Vercel 项目环境变量中设置 `.env.local` 同名变量。
4. Deploy。

## 6. 参考站风格对齐建议
当前模板已是简洁阅读风格。你可以进一步对齐：
- 字体与字重
- 文章卡片密度与边距
- 导航结构（归档、关于页）
- 深色模式
