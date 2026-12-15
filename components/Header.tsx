import Link from 'next/link'
import React, { useEffect, useState } from "react"
import { useRouter } from 'next/router'
import Logo from './Logo'
import { DiscordIcon, GitHubIcon } from './Icons'
import { DISCORD_URL, GITHUB_URL } from './site'

type HeaderLinkProps = { to: string, title: string, icon?: React.ReactNode }

// No docs.kubernetic.com until the docs are rewritten for v5 (K-273): the repo and the Discord instead.
const links: HeaderLinkProps[] = [
  { to: "/pricing", title: "Pricing" },
  { to: "/blog", title: "Blog" },
  { to: GITHUB_URL, title: "GitHub", icon: <GitHubIcon className="h-4 w-4" /> },
  ...(DISCORD_URL ? [{ to: DISCORD_URL, title: "Discord", icon: <DiscordIcon className="h-4 w-4" /> }] : []),
]

const isExternal = (to: string) => to.startsWith("http")

/** The site's one header, dark like the app, on every page. */
export default function Header() {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  // Close the panel on navigation and on escape
  useEffect(() => {
    const close = () => setOpen(false)
    router.events.on('routeChangeStart', close)
    router.events.on('hashChangeStart', close)
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => {
      router.events.off('routeChangeStart', close)
      router.events.off('hashChangeStart', close)
      window.removeEventListener('keydown', onKey)
    }
  }, [router.events])

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ground/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center">
        <Logo />
        <div className="grow" />
        <nav className="hidden md:flex items-center gap-7">
          {links.map(l => <HeaderLink key={l.to} {...l} />)}
          <DownloadButton />
        </nav>
        <button
          type="button"
          className="md:hidden -mr-2 p-2 text-ink rounded-md hover:bg-white/10 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-white/60 transition"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(!open)}
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            {open
              ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav id="mobile-menu" className="md:hidden absolute top-full inset-x-0 border-b border-line bg-ground shadow-xl">
          <ul className="px-4 py-3">
            {links.map(l => (
              <li key={l.to}>
                <Link
                  href={l.to}
                  onClick={() => setOpen(false)}
                  {...(isExternal(l.to) && { target: "_blank", rel: "noopener noreferrer" })}
                  className="flex items-center gap-2 w-full px-3 py-3 rounded-md text-base font-medium text-ink hover:bg-white/5 hover:text-ink transition"
                >
                  {l.icon}{l.title}
                </Link>
              </li>
            ))}
          </ul>
          <div className="px-4 pb-5">
            <Link href="/#download" onClick={() => setOpen(false)}
              className="flex w-full items-center justify-center rounded-lg bg-primary hover:bg-primary-hover px-4 py-3 font-semibold text-white hover:text-white">
              Download
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}

/** The same header: kept for the pages that import it by this name. */
export const HeaderSolid = Header

function DownloadButton() {
  return (
    <Link href="/#download" className="rounded-lg bg-primary hover:bg-primary-hover px-4 py-2 text-sm font-semibold text-white hover:text-white transition-colors">
      Download
    </Link>
  )
}

function HeaderLink({ to, title, icon }: HeaderLinkProps) {
  return (
    <Link href={to}
      {...(isExternal(to) && { target: "_blank", rel: "noopener noreferrer" })}
      className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-muted hover:text-ink transition-colors">
      {icon}{title}
    </Link>
  )
}
