/*
  The site's one Worker script. Everything else is a static asset (free and
  unmetered); this runs only on the paths wrangler.jsonc's run_worker_first
  names, for what must change without a deploy of the site:

  - /changelog: the page Next built (pages/changelog.tsx), filled with every
    release's notes from the CHANGELOG.md attached to the latest GitHub
    Release, so the page follows each tag within minutes (K-301).
  - /desktop/latest.json: the latest.json attached to the latest GitHub
    Release, which every v5 install checks for a newer version (K-290). Each
    check is counted, with no identifier (K-296).
  - /download/<name>: the site's download links, each sent to that file of the
    release latest.json names, so they need no deploy either.

  It reads public download URLs only: no token, no GitHub API, no rate limit.
  A prerelease is never "latest".
*/
import { CHANGELOG_URL, renderChangelog } from "./changelog"
import { checkPoint } from "./checks"
import { checkLatest, downloadUrl, isDownload, LATEST_URL } from "./latest"

/** The bindings wrangler.jsonc gives the Worker: keep them in step. */
interface Env {
  /** The static export (out/), as Cloudflare serves it. */
  ASSETS: Fetcher
  /** Where update checks are counted (worker/checks.ts). */
  UPDATE_CHECKS: AnalyticsEngineDataset
}

/** How long what is made from a release's file is served before GitHub is asked again. */
const FRESH_SECONDS = 10 * 60
/** How long it is kept to fall back on while GitHub doesn't answer. */
const KEEP_SECONDS = 7 * 24 * 60 * 60

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname === "/changelog") return changelogPage(request, env, ctx)
    if (url.pathname === "/desktop/latest.json") return latestJson(request, env, ctx)
    const download = /^\/download\/([^/]+)$/.exec(url.pathname)?.[1]
    if (download && isDownload(download)) return downloadRedirect(download, ctx)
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

  const html = await fromLatestRelease(CHANGELOG_URL, renderChangelog, ctx)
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

async function latestJson(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  // Public, and read from wherever an install runs, a web view included.
  const cors = { "Access-Control-Allow-Origin": "*" }
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { ...cors, Allow: "GET, HEAD" } })
  }
  // Whatever it is answered below: an install that gets no answer asks again
  // only the next day.
  const check = request.method === "GET" ? checkPoint(new URL(request.url)) : null
  if (check) env.UPDATE_CHECKS.writeDataPoint(check)
  const json = await fromLatestRelease(LATEST_URL, checkLatest, ctx)
  if (json === null) {
    return new Response("No latest.json to serve: no release has one, or GitHub isn't answering.\n", {
      status: 503,
      headers: { ...cors, "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "Retry-After": "600" },
    })
  }
  return new Response(request.method === "HEAD" ? null : json, {
    headers: {
      ...cors,
      "Content-Type": "application/json; charset=utf-8",
      // Each check comes here, where the edge cache keeps GitHub to one
      // request per 10 minutes: nothing between the install and here keeps it.
      "Cache-Control": "no-cache",
    },
  })
}

async function downloadRedirect(name: string, ctx: ExecutionContext): Promise<Response> {
  const latest = await fromLatestRelease(LATEST_URL, checkLatest, ctx)
  // Never kept: the next release moves it.
  return new Response(null, { status: 302, headers: { Location: downloadUrl(name, latest), "Cache-Control": "no-store" } })
}

/**
 * What `make` makes of a file attached to the latest release, from the edge
 * cache while it is fresh. Past that GitHub is asked again; if it doesn't
 * answer, or answers with what `make` turns down (null), the last one made is
 * kept. Null when there is none at all.
 */
async function fromLatestRelease(
  url: string,
  make: (source: string) => string | null,
  ctx: ExecutionContext,
): Promise<string | null> {
  const cache = caches.default
  const key = new Request(`${url}#made`)
  const cached = await cache.match(key)
  const madeAt = Number(cached?.headers.get("X-Made-At") ?? 0)
  if (cached && Date.now() - madeAt < FRESH_SECONDS * 1000) return cached.text()

  try {
    const source = await fetch(url, { redirect: "follow" })
    if (!source.ok) throw new Error(`${source.status}`)
    const made = make(await source.text())
    if (made === null) throw new Error("not what a release attaches")
    ctx.waitUntil(cache.put(key, new Response(made, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": `public, max-age=${KEEP_SECONDS}`,
        "X-Made-At": String(Date.now()),
      },
    })))
    return made
  } catch (err) {
    console.error(`${url}:`, err)
    return cached ? cached.text() : null
  }
}
