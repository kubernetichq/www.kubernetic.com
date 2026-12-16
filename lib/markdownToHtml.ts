import rehypePrettyCode from 'rehype-pretty-code'
import rehypeSlug from 'rehype-slug'
import html from 'rehype-stringify'
import emoji from 'remark-emoji'
import markdown from 'remark-parse'
import remark2rehype from 'remark-rehype'
import { unified } from 'unified'
import extractToc from "remark-extract-toc";

export default async function markdownToHtml(text: string) {
  const result = await unified()
    .use(markdown)
    .use(emoji)
    .use(remark2rehype)
    .use(rehypeSlug)
    .use(rehypePrettyCode, {
      theme: 'github-dark',
      keepBackground: true,
    })
    .use(html)
    .process(text);

  return result.toString()
}

// The titles of the top-level headings. remark-extract-toc 2 is a compiler:
// the headings are the processed file's result, each with its children.
export async function markdownToToc(text: string): Promise<string[]> {
  const file = unified().use(markdown).use(extractToc).processSync(text);
  return (file.result as { value: string }[]).map((h) => h.value);
}
