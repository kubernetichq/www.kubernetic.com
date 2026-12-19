/*
  The site's one Worker script. Everything else is a static asset (free and
  unmetered); this runs only on the paths wrangler.jsonc's run_worker_first
  names, for what must change without a deploy of the site:

  - /changelog: the page Next built (pages/changelog.tsx), filled with every
    release's notes from the CHANGELOG.md attached to the latest GitHub
    Release, so the page follows each tag within minutes (K-301).

  It reads public download URLs only: no token, no GitHub API, no rate limit.
  A prerelease is never "latest".
*/
import { renderChangelog, REPO_URL } from "./changelog"

const CHANGELOG_URL = `${REPO_URL}/releases/latest/download/CHANGELOG.md`

/** The bindings wrangler.jsonc gives the Worker: keep them in step. */
interface Env {
  /** The static export (out/), as Cloudflare serves it. */
  ASSETS: Fetcher
}

/** How long a rendered changelog is served before GitHub is asked again. */
const FRESH_SECONDS = 10 * 60
/** How long one is kept to fall back on while GitHub doesn't answer. */
const KEEP_SECONDS = 7 * 24 * 60 * 60

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname === "/changelog") return changelogPage(request, env, ctx)
    return env.ASSETS.fetch(request)
  },
} satisfies ExportedHandler<Env>

async function changelogPage(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  // The shell whole, never a 304 for it: what is sent isn't the asset.
  const headers = new Headers(request.headers)
  headers.delete("If-None-Match")
  headers.delete("If-Modified-Since")
  const shell = await env.ASSETS.fetch(new Request(request.url, { method: request.method, headers }))
  if (!shell.ok) return shell

  const html = await changelogHtml(ctx)
  const response = new Response(shell.body, shell)
  // Asked again on each visit, as every page of the site is: a page kept
  // longer would name the CSS and scripts of a deploy that is gone.
  response.headers.delete("ETag")
  response.headers.set("Cache-Control", "public, max-age=0, must-revalidate")
  if (html === null) return response // The shell's own: a link to GitHub's Releases.
  return new HTMLRewriter()
    .on("#changelog", { element: e => { e.setInnerContent(html, { html: true }) } })
    .transform(response)
}

/**
 * The rendered changelog, from the edge cache while it is fresh. Past that
 * GitHub is asked again; if it doesn't answer, the last one rendered is kept.
 * Null when there is none at all.
 */
async function changelogHtml(ctx: ExecutionContext): Promise<string | null> {
  const cache = caches.default
  const key = new Request(`${CHANGELOG_URL}#rendered`)
  const cached = await cache.match(key)
  const renderedAt = Number(cached?.headers.get("X-Rendered-At") ?? 0)
  if (cached && Date.now() - renderedAt < FRESH_SECONDS * 1000) return cached.text()

  try {
    const source = await fetch(CHANGELOG_URL, { redirect: "follow" })
    if (!source.ok) throw new Error(`${CHANGELOG_URL}: ${source.status}`)
    const html = renderChangelog(await source.text())
    if (html === null) throw new Error(`${CHANGELOG_URL}: no released version`)
    ctx.waitUntil(cache.put(key, new Response(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": `public, max-age=${KEEP_SECONDS}`,
        "X-Rendered-At": String(Date.now()),
      },
    })))
    return html
  } catch (err) {
    console.error("changelog:", err)
    return cached ? cached.text() : null
  }
}
