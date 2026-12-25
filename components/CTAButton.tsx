import { type ReactNode, useEffect, useRef, useState } from "react"
import { DOWNLOAD_EVENT, trackEvent } from "@utils/analytics/plausible"
import { CHECKSUMS_URL, DESKTOP_VERSION, LINUX, MAC, RELEASE_URL, WINDOWS, downloadProps, type Installer } from "./downloads"
import { AppleIcon, DropdownIcon, LinuxIcon, WinIcon } from "./Icons"

const OTHERS: { installer: Installer, icon: ReactNode }[] = [
  ...WINDOWS.map(installer => ({ installer, icon: <WinIcon /> })),
  ...LINUX.map(installer => ({ installer, icon: <LinuxIcon /> })),
]

/** The Desktop edition's download: macOS first, the other platforms behind the arrow. */
export default function CTAButton() {
  const [isOpen, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Close the menu on a click outside it
  useEffect(() => {
    if (!isOpen) return
    const onClick = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [isOpen])

  return (
    <div ref={ref} className="relative inline-flex rounded-lg shadow-lg shadow-primary/20">
      <a href={MAC.url} onClick={() => trackEvent(DOWNLOAD_EVENT, downloadProps(MAC))}
        className="inline-flex items-center rounded-l-lg bg-primary hover:bg-primary-hover px-5 py-3 font-semibold text-white hover:text-white transition-colors">
        <AppleIcon />
        {MAC.label}
      </a>
      <button aria-label="Other platforms" aria-expanded={isOpen} onClick={() => setOpen(!isOpen)}
        className="inline-flex items-center rounded-r-lg border-l border-white/20 bg-primary hover:bg-primary-hover px-3 text-white cursor-pointer transition-colors">
        <DropdownIcon />
      </button>
      {isOpen && (
        <div className="absolute left-0 top-full z-20 mt-2 w-full min-w-64 rounded-lg border border-line bg-panel p-1.5 text-left shadow-xl">
          <ul aria-label="Other platforms">
            {OTHERS.map(({ installer, icon }) => (
              <li key={installer.url}>
                <a href={installer.url} onClick={() => trackEvent(DOWNLOAD_EVENT, downloadProps(installer))}
                  className="flex items-center w-full rounded-md px-3 py-2 text-sm font-medium text-ink hover:bg-white/10 hover:text-ink transition-colors">
                  {icon}
                  {installer.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-1 border-t border-line px-3 pt-2 pb-1 text-xs leading-5 text-muted">
            Version {DESKTOP_VERSION}. Linux needs GTK 4 and WebKitGTK 6.0.{" "}
            <a href={RELEASE_URL} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">Release notes</a>
            {" · "}
            <a href={CHECKSUMS_URL} className="underline hover:text-ink">Checksums</a>
          </p>
        </div>
      )}
    </div>
  )
}
