/*
  latest.json, as kubernetichq/kubernetic attaches it to each GitHub Release:
  the release every v5 install checks for a newer version (K-290). It holds
  the version, its notes (that version's CHANGELOG.md section) and, per
  platform, the download URL, SHA-256 and minimum OS. The Worker passes it on
  as GitHub has it, once it has checked it is one: a file that isn't must not
  replace the last good one every install reads.
*/
import { REPO_URL } from "./changelog"

/** The file attached to the latest release: a prerelease is never "latest". */
export const LATEST_URL = `${REPO_URL}/releases/latest/download/latest.json`

/** The file as GitHub has it when it is a release's latest.json, else null. */
export function checkLatest(source: string): string | null {
  let latest: unknown
  try {
    latest = JSON.parse(source)
  } catch {
    return null
  }
  if (typeof latest !== "object" || latest === null || Array.isArray(latest)) return null
  const { version } = latest as { version?: unknown }
  if (typeof version !== "string" || !/^\d+\.\d+\.\d+/.test(version)) return null
  return source
}

/** The site's /download/<name> links, and the platform each is in latest.json (the Mac's is universal). */
const PLATFORMS: Record<string, string> = {
  "mac": "darwin-arm64",
  "windows-amd64": "windows-amd64",
  "windows-arm64": "windows-arm64",
  "linux-amd64": "linux-amd64",
  "linux-arm64": "linux-arm64",
}

/** Whether /download/<name> is one of the site's links. */
export const isDownload = (name: string) => name === "checksums" || Object.hasOwn(PLATFORMS, name)

/**
 * Where /download/<name> leads: that file of the release a (checked)
 * latest.json is of, or the latest release's page where it names none, or
 * there is no latest.json. Never anywhere but our own releases.
 */
export function downloadUrl(name: string, source: string | null): string {
  const files = `${REPO_URL}/releases/download/`
  if (source !== null) {
    const { version, platforms } = JSON.parse(source) as { version: string, platforms?: Record<string, { url?: unknown } | undefined> }
    const url = name === "checksums"
      ? `${files}v${version}/Kubernetic-${version}-checksums.txt`
      : platforms?.[PLATFORMS[name]]?.url
    if (typeof url === "string" && url.startsWith(files)) return url
  }
  return `${REPO_URL}/releases/latest`
}
