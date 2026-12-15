import { BOOK_CALL_URL, GITHUB_URL } from "@components/site";
import Link from "next/link";
import { useState } from "react";
import { CheckboxIcon } from "./Icons";

/*
  The pricing page for v5 (K-260): the Desktop edition is free, and the Portal
  edition has two tiers, Free up to 2 clusters and Premium beyond, priced by
  clusters, never by users. Fleets past 25 clusters get volume licensing, a
  band under Premium rather than a third column. Premium's features that are
  not built yet are listed as coming, never as included. Dark like the rest
  of the site (K-273).
*/

/** Premium: a base fee for up to 5 clusters, then a price per extra cluster, up to 25. */
const PREMIUM_BASE = 6000
const PREMIUM_BASE_CLUSTERS = 5
const PREMIUM_PER_CLUSTER = 1000
const PREMIUM_MAX_CLUSTERS = 25

export const premiumPrice = (clusters: number) =>
  PREMIUM_BASE + Math.max(0, clusters - PREMIUM_BASE_CLUSTERS) * PREMIUM_PER_CLUSTER

const euros = (n: number) => `€${n.toLocaleString("en-US")}`

const BUTTON_PRIMARY = "flex w-full items-center justify-center rounded-lg bg-primary hover:bg-primary-hover px-4 py-3 font-semibold text-white hover:text-white transition-colors"
const BUTTON_SECONDARY = "flex w-full items-center justify-center rounded-lg border border-line bg-white/5 px-4 py-3 font-semibold text-ink hover:border-white/25 hover:text-ink transition-colors"

export default function PricingTable() {
  return (
    <div id="pricing" className="scroll-mt-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-24 sm:pb-32">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-medium text-primary-hover">Pricing</p>
          <h1 className="mt-2 text-3xl sm:text-5xl font-semibold leading-tight tracking-tight text-ink text-balance">
            Free on your desktop. Priced by clusters for your team.
          </h1>
          <p className="mt-4 text-lg text-pretty">
            Kubernetic is open source at its core. The Desktop edition is free for everyone. The Portal edition is free up to 2 clusters, and Premium beyond.
          </p>
        </div>

        <Desktop />

        <h2 className="mt-20 text-center text-2xl sm:text-3xl font-semibold tracking-tight text-ink">Portal edition</h2>
        <p className="mt-3 text-center text-pretty">Installed on a hub cluster and shared by your team. Never priced by users.</p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <PortalFree />
          <PortalPremium />
        </div>
        <Volume />

        <Counting />

        <p className="mt-16 text-center text-sm">
          Prices listed in <span aria-label="Euro" data-balloon-pos="up" className="border-b border-white/30 border-dotted">EUR</span>, per year. Taxes may apply. By using Kubernetic you agree to our <a rel="noreferrer" target="_blank" href="https://harbur.io/privacy" className="text-muted hover:text-ink border-b border-white/30 border-dotted transition-colors">terms and policies</a>.
        </p>
      </div>
    </div>
  )
}

/** The Desktop edition: one band across the page, free for everyone. */
function Desktop() {
  return (
    <div className="mt-16 grid gap-8 rounded-xl border border-line bg-raised p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-center">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-ink">Desktop edition</h2>
        <p className="mt-1 text-3xl font-semibold tracking-tight text-ink">Free <span className="text-lg font-medium text-muted">for everyone, companies included</span></p>
        <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
          <Feature title="Any number of clusters">Every kubeconfig context is a cluster.</Feature>
          <Feature title="Your own credentials">It runs locally, with your kubeconfig.</Feature>
          <Feature title="Every page, view and form">With Studio to make your own.</Feature>
          <Feature title="Apache 2.0">Open source, no license key.</Feature>
        </ul>
      </div>
      <div className="md:w-56">
        <Link href="/#download" className={BUTTON_PRIMARY}>Download</Link>
      </div>
    </div>
  )
}

function PortalFree() {
  return (
    <Tier name="Free" price="€0" note="up to 2 clusters"
      description="To run the hub for a small team, with one more cluster beside it."
      action={<a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={BUTTON_SECONDARY}>Get it on GitHub</a>}>
      <ul>
        <Feature title="Up to 2 clusters">The hub and one more.</Feature>
        <Feature title="A self-hosted hub">Your people sign in and act as themselves, under your RBAC.</Feature>
        <Feature title="Pages, Views, Forms and Studio">Profiles, Themes and every built-in page.</Feature>
        <Feature title="Cluster status and metrics">The portal's own, for your Prometheus.</Feature>
        <Feature title="Community support">On GitHub and Discord.</Feature>
      </ul>
    </Tier>
  )
}

function PortalPremium() {
  const [clusters, setClusters] = useState(PREMIUM_BASE_CLUSTERS)
  return (
    <Tier name="Premium" price={euros(PREMIUM_BASE)} note={`/ year, up to ${PREMIUM_BASE_CLUSTERS} clusters`} highlight
      description={`Then ${euros(PREMIUM_PER_CLUSTER)} per extra cluster per year, up to ${PREMIUM_MAX_CLUSTERS}.`}
      action={<a href={BOOK_CALL_URL} target="_blank" rel="noopener noreferrer" className={BUTTON_PRIMARY}>Book a call</a>}>
      <div className="mb-6 rounded-lg border border-line bg-ground/60 p-4">
        <label htmlFor="clusters" className="flex items-baseline justify-between text-sm">
          <span>Clusters</span>
          <span className="font-semibold text-ink tabular-nums">{clusters} clusters: {euros(premiumPrice(clusters))} / year</span>
        </label>
        <input id="clusters" type="range" min={1} max={PREMIUM_MAX_CLUSTERS} value={clusters}
          onChange={e => setClusters(Number(e.target.value))}
          className="mt-3 w-full cursor-pointer accent-primary" />
      </div>
      <ul>
        <Feature title="Everything in Free" />
        <Feature title={`Up to ${PREMIUM_MAX_CLUSTERS} clusters`}>A license counts every cluster, the first 2 included.</Feature>
        <Feature title="Email support">Next business day.</Feature>
      </ul>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted">Coming to Premium</p>
      <ul className="mt-3 space-y-2 text-sm">
        <Coming>The AI assistant on the hub, as each user, every change approved</Coming>
        <Coming>An in-cluster agent for private or unreachable clusters</Coming>
        <Coming>AccessPolicies rendered into RBAC across clusters</Coming>
        <Coming>Your own identity provider and groups</Coming>
        <Coming>Audit log</Coming>
      </ul>
    </Tier>
  )
}

/** Volume licensing: no third column, a band under Premium, with no number. */
function Volume() {
  return (
    <div className="mt-6 flex flex-col gap-4 rounded-xl border border-line p-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h3 className="text-lg font-semibold tracking-tight text-ink">More than {PREMIUM_MAX_CLUSTERS} clusters?</h3>
        <p className="mt-1">Same features as Premium, with volume pricing, an SLA and custom terms.</p>
      </div>
      <a href={BOOK_CALL_URL} target="_blank" rel="noopener noreferrer"
        className="shrink-0 rounded-lg border border-line bg-white/5 px-5 py-3 font-semibold text-ink hover:border-white/25 hover:text-ink transition-colors">
        Contact us
      </a>
    </div>
  )
}

/** What counts as a cluster, and what happens at the limit. */
function Counting() {
  const rules = [
    { title: "What counts", text: "A cluster counts once it is registered with the hub, dev and staging included, and the hub itself. One deleted within 24 hours of registering doesn't count at renewal. Each hub has its own 2 free clusters." },
    { title: "Never by surprise", text: "The hub shows how many clusters you have against your limit before you reach it. A license may go 10% over for up to 30 days, settled at renewal." },
    { title: "Checked offline", text: "The license key is verified in your cluster, never by calling us. Clusters already registered keep working if it lapses: nothing is cut off." },
  ]
  return (
    <div className="mt-20">
      <h2 className="text-center text-2xl sm:text-3xl font-semibold tracking-tight text-ink">How clusters are counted</h2>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {rules.map(r => (
          <div key={r.title} className="rounded-xl border border-line bg-panel/60 p-6">
            <h3 className="text-lg font-semibold tracking-tight text-ink">{r.title}</h3>
            <p className="mt-2 text-sm">{r.text}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

type TierProps = {
  name: string, price: string, note: string, description: string,
  action: React.ReactNode, highlight?: boolean, children: React.ReactNode,
}
function Tier({ name, price, note, description, action, highlight, children }: TierProps) {
  return (
    <div className={`flex flex-col rounded-xl border bg-raised ${highlight ? "border-primary/50" : "border-line"}`}>
      <div className="p-6 sm:p-8 border-b border-line">
        <h3 className="text-xl font-semibold tracking-tight text-ink">{name}</h3>
        <p className="mt-2 text-3xl font-semibold tracking-tight text-ink">{price} <span className="text-base font-medium text-muted">{note}</span></p>
        <p className="mt-3 text-sm text-pretty">{description}</p>
      </div>
      <div className="flex-1 p-6 sm:p-8">{children}</div>
      <div className="p-6 sm:p-8 pt-0 sm:pt-0">{action}</div>
    </div>
  )
}

type FeatureProps = { title: string, children?: React.ReactNode }
function Feature({ title, children }: FeatureProps) {
  return (
    <li className="pb-4 pl-8 relative">
      <CheckboxIcon /> <span className="font-medium text-ink">{title}</span>
      {children && <><br /><span className="text-sm">{children}</span></>}
    </li>
  )
}

function Coming({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-hover" />
      <span>{children}</span>
    </li>
  )
}
