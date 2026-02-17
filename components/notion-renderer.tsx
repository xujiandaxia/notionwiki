import type { BlockObjectResponse, RichTextItemResponse } from "@notionhq/client/build/src/api-endpoints";
import type { ReactNode } from "react";

type Props = {
  blocks: BlockObjectResponse[];
};

function renderRichText(richText: RichTextItemResponse[]) {
  return richText.map((part, index) => {
    const content = part.plain_text;

    let node: ReactNode = content;
    if (part.annotations.code) node = <code>{node}</code>;
    if (part.annotations.bold) node = <strong>{node}</strong>;
    if (part.annotations.italic) node = <em>{node}</em>;
    if (part.annotations.strikethrough) node = <s>{node}</s>;

    if (part.href) {
      node = (
        <a href={part.href} target="_blank" rel="noreferrer noopener">
          {node}
        </a>
      );
    }

    return <span key={`${content}-${index}`}>{node}</span>;
  });
}

export function NotionRenderer({ blocks }: Props) {
  const content: ReactNode[] = [];
  let index = 0;

  while (index < blocks.length) {
    const block = blocks[index];

    if (block.type === "bulleted_list_item" || block.type === "numbered_list_item") {
      const listType = block.type;
      const items: BlockObjectResponse[] = [];

      while (index < blocks.length && blocks[index].type === listType) {
        items.push(blocks[index]);
        index += 1;
      }

      const Tag = listType === "bulleted_list_item" ? "ul" : "ol";
      content.push(
        <Tag key={items[0].id}>
          {items.map((item) => {
            const blockAny = item as any;
            const richText =
              listType === "bulleted_list_item"
                ? blockAny.bulleted_list_item.rich_text
                : blockAny.numbered_list_item.rich_text;
            return <li key={item.id}>{renderRichText(richText)}</li>;
          })}
        </Tag>
      );
      continue;
    }

    switch (block.type) {
      case "heading_1":
        content.push(<h1 key={block.id}>{renderRichText(block.heading_1.rich_text)}</h1>);
        break;
      case "heading_2":
        content.push(<h2 key={block.id}>{renderRichText(block.heading_2.rich_text)}</h2>);
        break;
      case "heading_3":
        content.push(<h3 key={block.id}>{renderRichText(block.heading_3.rich_text)}</h3>);
        break;
      case "paragraph":
        content.push(<p key={block.id}>{renderRichText(block.paragraph.rich_text)}</p>);
        break;
      case "quote":
        content.push(<blockquote key={block.id}>{renderRichText(block.quote.rich_text)}</blockquote>);
        break;
      case "divider":
        content.push(<hr key={block.id} />);
        break;
      case "code":
        content.push(
          <pre key={block.id}>
            <code>{renderRichText(block.code.rich_text)}</code>
          </pre>
        );
        break;
      case "to_do":
        content.push(
          <label key={block.id} className="todo">
            <input checked={block.to_do.checked} readOnly type="checkbox" />
            <span>{renderRichText(block.to_do.rich_text)}</span>
          </label>
        );
        break;
      case "image": {
        const src = block.image.type === "external" ? block.image.external.url : block.image.file.url;
        content.push(<img key={block.id} src={src} alt="notion image" className="post-image" />);
        break;
      }
      default:
        break;
    }

    index += 1;
  }

  return (
    <article className="notion-content">{content}</article>
  );
}
