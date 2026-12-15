import Footer from "@components/Footer";
import { HeaderSolid } from "@components/Header";
import Layout from "@components/layouts/Layout";
import PostBody from "@components/posts/PostBody";
import { getAllPosts } from "lib/api";
import markdownToHtml, { markdownToToc } from "lib/markdownToHtml";
import ErrorPage from "next/error";
import Link from "next/link";
import { useRouter } from "next/router";
import PostType from "types/post";


type Props = {
    post: PostType;
    previous?: PostType;
    next?: PostType;
    toc: string[];
};

const Post = ({ post, previous, next, toc }: Props) => {
    const router = useRouter();
    if (!router.isFallback && !post?.slug) {
        return <ErrorPage statusCode={404} />;
    }
    return (
        <Layout title={post.title} description={post.excerpt}>
            <div className="min-h-screen bg-ground text-muted antialiased">
                <HeaderSolid />
                <article className="max-w-3xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-24 sm:pb-32">
                    <PostBody post={post} />
                    <MorePosts previous={previous} next={next} />
                </article>
                <Footer />
            </div>
        </Layout>
    );
};

/** The posts before and after this one, oldest on the left as on a timeline. */
type MorePostsProps = { previous?: PostType, next?: PostType }
function MorePosts({ previous, next }: MorePostsProps) {
    if (!previous && !next) return null
    return (
        <nav className="mt-20 grid gap-4 sm:grid-cols-2 border-t border-line pt-10">
            {previous ? <PostLink post={previous} label="← Older" /> : <div />}
            {next && <PostLink post={next} label="Newer →" className="sm:text-right" />}
        </nav>
    )
}

type PostLinkProps = { post: PostType, label: string, className?: string }
function PostLink({ post, label, className = "" }: PostLinkProps) {
    return (
        <Link href={`/blog/${post.slug}`}
            className={`block rounded-xl border border-line bg-white/[0.03] p-5 hover:border-white/25 transition-colors ${className}`}>
            <span className="text-sm text-muted">{label}</span>
            <span className="mt-1 block font-semibold text-ink text-balance">{post.title}</span>
        </Link>
    )
}


export default Post;

type Params = {
    params: {
        slug: string;
    };
};

export async function getStaticProps({ params }: Params) {
    const posts = getAllPosts();
    const index = posts.findIndex(post => post.slug === params.slug)
    const post = posts[index]
    const content = await markdownToHtml(post.content || "");
    const next = index > 0 && posts[index - 1]
    const previous = index < posts.length && posts[index + 1]
    const toc = await markdownToToc(post.content || "");

    return {
        props: {
            post: {
                ...post,
                content,
            },
            next: next || null,
            previous: previous || null,
            toc,
        },
    };
}

export async function getStaticPaths() {
    const posts = getAllPosts();

    return {
        paths: posts.map((posts) => {
            return {
                params: {
                    slug: posts.slug,
                },
            };
        }),
        fallback: false,
    };
}
