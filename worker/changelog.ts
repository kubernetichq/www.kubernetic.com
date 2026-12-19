/*
  CHANGELOG.md, as kubernetichq/kubernetic attaches it to each GitHub Release
  (Keep a Changelog, released versions only), rendered into the HTML the
  /changelog page shows: a section per version, newest first, its date and a
  link to its Release, then what it changed.
*/
import rehypeStringify from "rehype-stringify"
import remarkGfm from "remark-gfm"
import remarkParse from "remark-parse"
import remarkRehype from "remark-rehype"
import { unified } from "unified"

export const REPO_URL = "https://github.com/kubernetichq/kubernetic"

/** The changelog attached to the latest release: a prerelease is never "latest". */
export const CHANGELOG_URL = `${REPO_URL}/releases/latest/download/CHANGELOG.md`

export type Version = { version: string, date: string, body: string }

const HEADING = /^## \[([^\]]+)\](?: - (\d{4}-\d{2}-\d{2}))?\s*$/
const LINK_DEFINITION = /^\[[^\]]+\]: \S+\s*$/

/** The released versions in a changelog, newest first, as the file lists them. */
export function parseVersions(markdown: string): Version[] {
  const versions: Version[] = []
  let current: { version: string, date: string, lines: string[] } | null = null
  const done = () => {
    if (current && current.version !== "Unreleased" && current.date) {
      versions.push({ version: current.version, date: current.date, body: current.lines.join("\n").trim() })
    }
  }
  for (const line of markdown.replace(/\r\n/g, "\n").split("\n")) {
    const heading = HEADING.exec(line)
    if (heading) {
      done()
      current = { version: heading[1], date: heading[2] ?? "", lines: [] }
    } else if (current && !LINK_DEFINITION.test(line)) {
      current.lines.push(line)
    }
  }
  done()
  return versions
}

// Raw HTML in the Markdown is dropped (remark-rehype's default), so nothing
// in the file can put markup of its own on the page.
const markdown = unified().use(remarkParse).use(remarkGfm).use(remarkRehype).use(rehypeStringify)

function escape(text: string) {
  return text.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
}

function longDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
  })
}

/** The page's changelog: each version's section, or null when there is none. */
export function renderChangelog(source: string): string | null {
  const versions = parseVersions(source)
  if (versions.length === 0) return null
  return versions.map(({ version, date, body }) => {
    const id = `v${version}`
    const release = `${REPO_URL}/releases/tag/${encodeURIComponent(id)}`
    return [
      `<section id="${escape(id)}">`,
      `<h2><a href="#${escape(id)}">${escape(version)}</a></h2>`,
      `<p class="changelog-meta"><time datetime="${escape(date)}">${escape(longDate(date))}</time>`,
      ` · <a href="${escape(release)}">Downloads and release on GitHub</a></p>`,
      String(markdown.processSync(body)),
      `</section>`,
    ].join("")
  }).join("\n")
}
