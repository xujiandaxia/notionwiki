export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  cover?: string;
  publishedAt?: string;
  lastEditedAt?: string;
};
