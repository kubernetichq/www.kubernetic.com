/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import React from 'react';
import tinytime from 'tinytime';
import Post from '../../types/post';

export const postDateTemplate = tinytime('{MMMM} {DD}, {YYYY}')

interface Props { posts: Post[] }
function PostsList({ posts }: Props) {
  return (
    <div className="mt-12 divide-y divide-line border-t border-line">
      {posts.map(post => <PostRow key={post.slug} post={post} />)}
    </div>
  )
}

interface PostRowProps { post: Post }
function PostRow({ post }: PostRowProps) {
  const href = `/blog/${post.slug}`
  return (
    <article className="group relative py-10">
      <time dateTime={post.date} className="text-sm">
        {postDateTemplate.render(new Date(post.date))}
      </time>
      <h2 className="mt-2 text-xl sm:text-2xl font-semibold leading-snug tracking-tight text-ink text-balance">
        {/* The title's link covers the whole row, so the row is one target. */}
        <Link href={href} className="text-ink hover:text-ink after:absolute after:inset-0">
          {post.title}
        </Link>
      </h2>
      {post.coverImage && (
        <img src={post.coverImage} alt="" className="mt-5 w-full rounded-xl border border-line" />
      )}
      {post.excerpt && <p className="mt-4 text-pretty">{post.excerpt}</p>}
      <p aria-hidden className="mt-4 text-sm font-medium text-primary-hover">
        Read more <span className="inline-block transition-transform group-hover:translate-x-0.5">→</span>
      </p>
    </article>
  )
}

export default PostsList
