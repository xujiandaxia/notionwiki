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

function getListClass(type: string) {
  return type === "bulleted_list_item" ? "bullet" : "number";
}

export function NotionRenderer({ blocks }: Props) {
  return (
    <article className="notion-content">
      {blocks.map((block) => {
        switch (block.type) {
          case "heading_1":
            return <h1 key={block.id}>{renderRichText(block.heading_1.rich_text)}</h1>;
          case "heading_2":
            return <h2 key={block.id}>{renderRichText(block.heading_2.rich_text)}</h2>;
          case "heading_3":
            return <h3 key={block.id}>{renderRichText(block.heading_3.rich_text)}</h3>;
          case "paragraph":
            return <p key={block.id}>{renderRichText(block.paragraph.rich_text)}</p>;
          case "quote":
            return <blockquote key={block.id}>{renderRichText(block.quote.rich_text)}</blockquote>;
          case "divider":
            return <hr key={block.id} />;
          case "code":
            return (
              <pre key={block.id}>
                <code>{renderRichText(block.code.rich_text)}</code>
              </pre>
            );
          case "bulleted_list_item":
          case "numbered_list_item":
            return (
              <li key={block.id} className={getListClass(block.type)}>
                {renderRichText(block[block.type].rich_text)}
              </li>
            );
          case "to_do":
            return (
              <label key={block.id} className="todo">
                <input checked={block.to_do.checked} readOnly type="checkbox" />
                <span>{renderRichText(block.to_do.rich_text)}</span>
              </label>
            );
          case "image": {
            const src = block.image.type === "external" ? block.image.external.url : block.image.file.url;
            return <img key={block.id} src={src} alt="notion image" className="post-image" />;
          }
          default:
            return null;
        }
      })}
    </article>
  );
}
