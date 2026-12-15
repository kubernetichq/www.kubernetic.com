import Footer from "@components/Footer";
import { HeaderSolid } from "@components/Header";
import Layout from "@components/layouts/Layout";
import PostsList from "@components/posts/PostsList";
import { getAllPosts } from "lib/api";
import Post from "types/post";

interface Props {
  posts: Post[];
}

/* The blog's index, dark like the landing page (K-273). */
const Index = ({ posts }: Props) => (
  <Layout title="Blog">
    <div className="min-h-screen bg-ground text-muted antialiased">
      <HeaderSolid />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-24 sm:pb-32">
        <p className="text-sm font-medium text-primary-hover">Blog</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-semibold leading-tight tracking-tight text-ink text-balance">
          News and guides from Kubernetic
        </h1>
        <p className="mt-4 text-lg text-pretty">
          Releases, tutorials and how Kubernetic works.
        </p>
        <PostsList posts={posts} />
      </main>
      <Footer />
    </div>
  </Layout>
);

export const getStaticProps = async () => {
  const posts = getAllPosts();
  return { props: { posts } };
};

export default Index;
