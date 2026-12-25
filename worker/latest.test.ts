import { describe, expect, test } from "bun:test"
import { CHECKSUMS_URL, LINUX, MAC, WINDOWS } from "../components/downloads"
import { checkLatest, downloadUrl, isDownload } from "./latest"

describe("checkLatest", () => {
  test("a release's latest.json, passed on as GitHub has it", () => {
    const source = `{
  "version": "5.2.0",
  "notes": "### Fixed\\n\\n- A fix.",
  "platforms": {
    "darwin-arm64": { "url": "https://example.com/k", "sha256": "ab12", "minimumOs": "12.0" }
  }
}
`
    expect(checkLatest(source)).toBe(source)
  })

  test("never what isn't one", () => {
    expect(checkLatest("Not Found")).toBeNull()
    expect(checkLatest("<!DOCTYPE html><html></html>")).toBeNull()
    expect(checkLatest("")).toBeNull()
    expect(checkLatest("null")).toBeNull()
    expect(checkLatest("[]")).toBeNull()
    expect(checkLatest("{}")).toBeNull()
    expect(checkLatest('{"version": 5}')).toBeNull()
    expect(checkLatest('{"version": "latest"}')).toBeNull()
  })
})

describe("downloadUrl", () => {
  const files = "https://github.com/kubernetichq/kubernetic/releases/download/v5.2.0/Kubernetic-5.2.0"
  const page = "https://github.com/kubernetichq/kubernetic/releases/latest"
  const platforms = {
    "darwin-amd64": { url: `${files}.dmg` },
    "darwin-arm64": { url: `${files}.dmg` },
    "windows-amd64": { url: `${files}-windows-amd64.exe` },
    "windows-arm64": { url: `${files}-windows-arm64.exe` },
    "linux-amd64": { url: `${files}-linux-amd64` },
    "linux-arm64": { url: `${files}-linux-arm64` },
  }
  const source = JSON.stringify({ version: "5.2.0", platforms })
  const name = (url: string) => url.replace("/download/", "")

  test("every link of the site leads to its file of the release", () => {
    const links = [MAC.url, ...WINDOWS.map(i => i.url), ...LINUX.map(i => i.url), CHECKSUMS_URL].map(name)
    expect(links.every(isDownload)).toBe(true)
    expect(links.map(l => downloadUrl(l, source))).toEqual([
      `${files}.dmg`,
      `${files}-windows-amd64.exe`, `${files}-windows-arm64.exe`,
      `${files}-linux-amd64`, `${files}-linux-arm64`,
      `${files}-checksums.txt`,
    ])
  })

  test("the latest release's page when there is no file to name", () => {
    expect(downloadUrl("mac", null)).toBe(page)
    expect(downloadUrl("checksums", null)).toBe(page)
    expect(downloadUrl("mac", '{"version": "5.2.0"}')).toBe(page)
    expect(downloadUrl("mac", '{"version": "5.2.0", "platforms": {"darwin-arm64": {"url": "https://example.com/k"}}}')).toBe(page)
  })

  test("no other name is a download", () => {
    expect(["", "windows", "constructor", "mac.dmg"].some(isDownload)).toBe(false)
  })
})
