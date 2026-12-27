import Link from "next/link"
import React from "react"
import Logo from "./Logo"
import { DISCORD_URL, DOCS_URL, GITHUB_URL, servedByWorker } from "./site"

type FooterLink = { to: string, title: string }

const COLUMNS: { title: string, links: FooterLink[] }[] = [
  {
    title: "Product",
    links: [
      { to: "/#download", title: "Download" },
      { to: "/#demo", title: "Live demo" },
      { to: "/pricing", title: "Pricing" },
      { to: DOCS_URL, title: "Docs" },
      { to: "/changelog", title: "Changelog" },
    ],
  },
  {
    title: "Community",
    links: [
      { to: GITHUB_URL, title: "GitHub" },
      ...(DISCORD_URL ? [{ to: DISCORD_URL, title: "Discord" }] : []),
      { to: "/blog", title: "Blog" },
    ],
  },
  {
    title: "Company",
    links: [
      { to: "https://harbur.io", title: "Harbur" },
      { to: "https://harbur.io/privacy", title: "Privacy Policy" },
    ],
  },
]

const LINK = "text-sm text-muted hover:text-ink transition-colors"

export default function Footer() {
  return (
    <footer className="bg-ground border-t border-line text-muted">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid gap-10 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="space-y-3">
          <Logo />
          <p className="text-sm max-w-xs">The Kubernetes-native developer portal, for your desktop or your whole team.</p>
        </div>
        {COLUMNS.map(c => (
          <div key={c.title}>
            <h2 className="text-sm leading-6 font-semibold text-ink">{c.title}</h2>
            <ul className="mt-3 space-y-2">
              {c.links.map(l => (
                <li key={l.to}>
                  {servedByWorker(l.to)
                    // A whole page load, so the Worker fills it: see WORKER_PATHS.
                    ? <a href={l.to} className={LINK}>{l.title}</a>
                    : <Link href={l.to} className={LINK}
                        {...(l.to.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}>
                        {l.title}
                      </Link>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <p className="max-w-7xl mx-auto px-4 sm:px-6 py-6 text-xs">© Harbur Cloud Solutions, 2026.</p>
      </div>
    </footer>
  )
}
