import Post from "types/post"
import Title from "./Title"

type Props = {
  post: Post,
}

/*
  A post on the dark site (K-273): Tailwind Typography inverted, on the
  site's neutral grays, with its links in the accent. Code blocks keep
  rehype-pretty-code's github-dark; inline code is a pill rather than
  backticks; images (mostly light v2–v4 screenshots) get the hairline
  border the landing page's screenshots have.
*/
export const PROSE = [
  "prose prose-neutral prose-invert max-w-none",
  "prose-headings:text-ink prose-headings:font-semibold prose-headings:tracking-tight",
  "prose-p:text-muted prose-li:text-muted prose-strong:text-ink",
  "prose-a:text-primary-hover prose-a:no-underline prose-a:hover:underline",
  "prose-img:rounded-xl prose-img:border prose-img:border-line",
  "prose-pre:rounded-xl prose-pre:border prose-pre:border-line",
  "prose-hr:border-line prose-th:text-ink prose-blockquote:border-line",
  "[&_:not(pre)>code]:rounded-md [&_:not(pre)>code]:bg-white/10 [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5",
  "[&_:not(pre)>code]:font-normal [&_:not(pre)>code]:text-ink",
  "[&_:not(pre)>code]:before:content-none [&_:not(pre)>code]:after:content-none",
].join(" ")

const PostBody = ({ post }: Props) => {
  return (
    <>
      <Title post={post} />
      <div className={`mt-12 ${PROSE}`} dangerouslySetInnerHTML={{ __html: post.content }} />
    </>
  )
}

export default PostBody
