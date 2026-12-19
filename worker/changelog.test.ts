import { describe, expect, test } from "bun:test"
import { parseVersions, renderChangelog } from "./changelog"

const SAMPLE = `# Changelog

What changes.

## [Unreleased]

- Not out yet.

## [5.2.0] - 2026-12-20

### Fixed

- A fix with \`code\` and a [link](https://example.com).

## [5.1.0] - 2026-12-15

The first public release.

### Added

- **Two editions.**
- <script>alert(1)</script> Raw HTML is dropped.

[Unreleased]: https://github.com/kubernetichq/kubernetic/compare/v5.2.0...HEAD
[5.2.0]: https://github.com/kubernetichq/kubernetic/compare/v5.1.0...v5.2.0
[5.1.0]: https://github.com/kubernetichq/kubernetic/releases/tag/v5.1.0
`

describe("parseVersions", () => {
  test("released versions only, newest first, link definitions left out", () => {
    const versions = parseVersions(SAMPLE)
    expect(versions.map(v => [v.version, v.date])).toEqual([["5.2.0", "2026-12-20"], ["5.1.0", "2026-12-15"]])
    expect(versions[1].body.startsWith("The first public release.")).toBe(true)
    expect(versions[1].body).not.toContain("releases/tag")
  })

  test("nothing released", () => {
    expect(parseVersions("# Changelog\n\n## [Unreleased]\n\n- Soon.\n")).toEqual([])
    expect(renderChangelog("not a changelog")).toBeNull()
  })
})

describe("renderChangelog", () => {
  const html = renderChangelog(SAMPLE)!

  test("a section per version, its date and its Release", () => {
    expect(html).toContain('<section id="v5.2.0"><h2><a href="#v5.2.0">5.2.0</a></h2>')
    expect(html).toContain('<time datetime="2026-12-15">December 15, 2026</time>')
    expect(html).toContain('href="https://github.com/kubernetichq/kubernetic/releases/tag/v5.1.0"')
    expect(html.indexOf("5.2.0")).toBeLessThan(html.indexOf("5.1.0"))
  })

  test("the notes as HTML", () => {
    expect(html).toContain("<h3>Added</h3>")
    expect(html).toContain("<strong>Two editions.</strong>")
    expect(html).toContain('<code>code</code> and a <a href="https://example.com">link</a>')
  })

  test("never what isn't released, nor raw HTML", () => {
    expect(html).not.toContain("Not out yet")
    expect(html).not.toContain("<script>")
  })
})
