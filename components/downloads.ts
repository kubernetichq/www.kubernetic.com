/**
 * The Desktop edition's installers: the files attached to a Kubernetic
 * release on GitHub (`make release` in kubernetichq/kubernetic). A new
 * release is one change, `DESKTOP_VERSION`: it names the release's tag, its
 * files, and tags the Download event.
 */
import { GITHUB_URL } from "./site"

export const DESKTOP_VERSION = "5.1.1"

/** The release's page, and where its files are served from. */
export const RELEASE_URL = `${GITHUB_URL}/releases/tag/v${DESKTOP_VERSION}`
const FILES_URL = `${GITHUB_URL}/releases/download/v${DESKTOP_VERSION}`

export type Installer = {
  /** The Download event's `os`. */
  os: "mac" | "windows" | "linux"
  /** The Download event's `arch`, where one OS has more than one file. */
  arch?: "amd64" | "arm64"
  label: string
  url: string
}

/** Universal (Apple silicon and Intel), signed and notarized. It replaces Kubernetic 4.x in place. */
export const MAC: Installer = { os: "mac", label: "Download for Mac", url: `${FILES_URL}/Kubernetic-${DESKTOP_VERSION}.dmg` }

/** Signed, one per CPU; needs WebView2, which current Windows has. */
export const WINDOWS: Installer[] = [
  { os: "windows", arch: "amd64", label: "Download for Windows (x64)", url: `${FILES_URL}/Kubernetic-${DESKTOP_VERSION}-windows-amd64.exe` },
  { os: "windows", arch: "arm64", label: "Download for Windows (Arm)", url: `${FILES_URL}/Kubernetic-${DESKTOP_VERSION}-windows-arm64.exe` },
]

/** A single binary each; needs GTK 4 and WebKitGTK 6.0 (Ubuntu 26.04 or newer). */
export const LINUX: Installer[] = [
  { os: "linux", arch: "amd64", label: "Download for Linux (x64)", url: `${FILES_URL}/Kubernetic-${DESKTOP_VERSION}-linux-amd64` },
  { os: "linux", arch: "arm64", label: "Download for Linux (Arm)", url: `${FILES_URL}/Kubernetic-${DESKTOP_VERSION}-linux-arm64` },
]

/** SHA-256 of every installer above. */
export const CHECKSUMS_URL = `${FILES_URL}/Kubernetic-${DESKTOP_VERSION}-checksums.txt`

/** The Download event's props for an installer. */
export const downloadProps = (i: Installer) => ({ os: i.os, version: DESKTOP_VERSION, ...(i.arch && { arch: i.arch }) })
