/**
 * The Desktop edition's installers: the files attached to the latest
 * Kubernetic release on GitHub (`make release` in kubernetichq/kubernetic).
 * Nothing here names a version, so a release needs no change to the site: the
 * links are the Worker's (`downloadUrl` in worker/latest.ts), which sends each
 * to that release's file.
 */
import { useEffect, useState } from "react"
import { GITHUB_URL } from "./site"

/** The latest release's page. */
export const RELEASE_URL = `${GITHUB_URL}/releases/latest`

export type Installer = {
  /** The Download event's `os`. */
  os: "mac" | "windows" | "linux"
  /** The Download event's `arch`, where one OS has more than one file. */
  arch?: "amd64" | "arm64"
  label: string
  url: string
}

/** Universal (Apple silicon and Intel), signed and notarized. It replaces Kubernetic 4.x in place. */
export const MAC: Installer = { os: "mac", label: "Download for Mac", url: "/download/mac" }

/** Signed, one per CPU; needs WebView2, which current Windows has. */
export const WINDOWS: Installer[] = [
  { os: "windows", arch: "amd64", label: "Download for Windows (x64)", url: "/download/windows-amd64" },
  { os: "windows", arch: "arm64", label: "Download for Windows (Arm)", url: "/download/windows-arm64" },
]

/** A single binary each; needs GTK 4 and WebKitGTK 6.0 (Ubuntu 26.04 or newer). */
export const LINUX: Installer[] = [
  { os: "linux", arch: "amd64", label: "Download for Linux (x64)", url: "/download/linux-amd64" },
  { os: "linux", arch: "arm64", label: "Download for Linux (Arm)", url: "/download/linux-arm64" },
]

/** SHA-256 of every installer above. */
export const CHECKSUMS_URL = "/download/checksums"

let latest: Promise<string | undefined> | undefined

/** The latest release's version, asked once a page; asked again only if it failed. */
function fetchLatestVersion() {
  latest ??= fetch("/desktop/latest.json")
    .then(async r => {
      if (!r.ok) throw new Error(`${r.status}`)
      return (await r.json()).version as string
    })
    .catch(() => (latest = undefined))
  return latest
}

/**
 * The version the links lead to, once known. Asked only when `wanted`: each
 * ask is a Worker request, which the free plan counts, so the landing page
 * waits until a visitor reaches for the button.
 */
export function useLatestVersion(wanted = true) {
  const [version, setVersion] = useState<string>()
  useEffect(() => {
    if (!wanted) return
    let gone = false
    fetchLatestVersion().then(v => { if (!gone) setVersion(v) })
    return () => { gone = true }
  }, [wanted])
  return version
}

/** The Download event's props for an installer; the version where it is known by then. */
export const downloadProps = (i: Installer, version?: string) => ({ os: i.os, ...(version && { version }), ...(i.arch && { arch: i.arch }) })
