import Footer from "@components/Footer";
import { HeaderSolid } from "@components/Header";
import Layout from "@components/layouts/Layout";
import { PROSE } from "@components/posts/PostBody";
import { GITHUB_URL } from "@components/site";
import { getAllPosts } from "lib/api";
import Link from "next/link";
import { CHANGELOG_URL, renderChangelog } from "../worker/changelog";

type OlderRelease = { slug: string, title: string, date: string };

interface Props {
  older: OlderRelease[];
  /** The entries, rendered by the dev server only: in the build, the Worker's. */
  devEntries: string | null;
}

/*
  The changelog (K-301): every release's notes, newest first. Next builds
  this page once, with #changelog holding only a link to GitHub's Releases;
  the Worker (worker/index.ts) fills it on every request with the
  CHANGELOG.md attached to the latest release, so the page follows each tag
  without a deploy and search engines read the notes. The 4.x release posts
  stay on the blog, listed under it.
*/
const ENTRIES = [
  PROSE,
  "[&_section]:scroll-mt-24 [&_section+section]:mt-16 [&_section+section]:border-t [&_section+section]:border-line [&_section+section]:pt-12",
  "[&_section>h2]:mt-0 [&_section>h2]:mb-1 [&_section>h2_a]:text-ink",
  "[&_.changelog-meta]:mt-0 [&_.changelog-meta]:text-sm",
].join(" ");

/** What #changelog holds when the Worker has no notes to fill it with: GitHub's Releases. */
const FALLBACK = `<p>The release notes are on <a href="${GITHUB_URL}/releases">GitHub</a>.</p>`;

/*
  #changelog's content is never React's: dangerouslySetInnerHTML, which
  hydration leaves as served, so the Worker's entries stay. The page is
  always loaded whole from the server, never by a client-side navigation
  (WORKER_PATHS in components/site.ts), so the entries come in the HTML and
  nothing is inserted after the page shows: no text below them moves.
*/
function Entries({ html }: { html: string | null }) {
  return (
    <div id="changelog" className={`mt-12 ${ENTRIES}`}
      dangerouslySetInnerHTML={{ __html: html ?? FALLBACK }} suppressHydrationWarning />
  );
}

const Changelog = ({ older, devEntries }: Props) => (
  <Layout title="Changelog" description="What changes in Kubernetic, release by release: new features, changes and fixes in the desktop apps, the CLI and the Portal edition.">
    <div className="min-h-screen bg-ground text-muted antialiased">
      <HeaderSolid />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-24 sm:pb-32">
        <p className="text-sm font-medium text-primary-hover">Changelog</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-semibold leading-tight tracking-tight text-ink text-balance">
          What&apos;s new in Kubernetic
        </h1>
        <p className="mt-4 text-lg text-pretty">
          Every release, newest first. One version covers the desktop apps, the CLI and the Portal edition.
        </p>

        <Entries html={devEntries} />

        {older.length > 0 && (
          <section className="mt-20 border-t border-line pt-10">
            <h2 className="text-lg font-semibold text-ink">Kubernetic 4.x and earlier</h2>
            <p className="mt-2 text-sm">The releases of the former desktop app, as the blog announced them.</p>
            <ul className="mt-6 space-y-3">
              {older.map(post => (
                <li key={post.slug} className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <Link href={`/blog/${post.slug}`} className="text-ink hover:text-primary-hover transition-colors">
                    {post.title}
                  </Link>
                  <time dateTime={post.date} className="text-sm">{post.date}</time>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <Footer />
    </div>
  </Layout>
);

export const getStaticProps = async () => {
  const older: OlderRelease[] = getAllPosts()
    .filter(post => post.slug.startsWith("release-"))
    .map(({ slug, title, date }) => ({ slug, title, date }));
  return { props: { older, devEntries: await devChangelog() } };
};

/*
  The dev server (bun run start) has no Worker, but runs getStaticProps on
  every request: it renders the entries itself, as the Worker does, so the
  page reads as deployed. The build leaves them out (null), for the Worker.
*/
async function devChangelog(): Promise<string | null> {
  if (process.env.NODE_ENV !== "development") return null;
  try {
    const source = await fetch(CHANGELOG_URL);
    return source.ok ? renderChangelog(await source.text()) : null;
  } catch {
    return null;
  }
}

export default Changelog;
