import Link from 'next/link'
import React from 'react'
import Post from 'types/post'
import { postDateTemplate } from './PostsList'

interface Props { post: Post }
function Title({ post }: Props) {
    return (
        <header>
            <Link href="/blog" className="text-sm font-medium text-muted hover:text-ink transition-colors">
                ← Blog
            </Link>
            <p className="mt-10 text-sm font-medium text-primary-hover">
                <time dateTime={post.date}>{postDateTemplate.render(new Date(post.date))}</time>
            </p>
            <h1 className="mt-2 text-3xl sm:text-5xl font-semibold leading-tight tracking-tight text-ink text-balance">
                {post.title}
            </h1>
        </header>
    )
}

export default Title
