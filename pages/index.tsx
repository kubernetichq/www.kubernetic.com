import CTAButton from '@components/CTAButton';
import Footer from '@components/Footer';
import Header from '@components/Header';
import { DiscordIcon, GitHubIcon } from '@components/Icons';
import Layout from '@components/layouts/Layout';
import BeforeAfter from '@components/preview/BeforeAfter';
import PortalDemo, { type Stop } from '@components/preview/PortalDemo';
import { BOOK_CALL_URL, DISCORD_URL, GITHUB_URL } from '@components/site';
import Link from 'next/link';
import { useRouter } from 'next/router';
import React, { useEffect } from "react";

/*
  The landing page, dark like the app (K-273). Every picture is the v5 app
  itself, from the demo build (@kubernetichq/kubernetic-demo, dark, 1440x900
  at 2x, saved as WebP in public/images/v5). Nothing here sells: the pricing
  page does, and there is no link to the docs until they cover v5.
*/

const STOPS: Stop[] = [
  { label: "A Page", hint: "Argo CD, as your team sees it", path: "/p/argocd" },
  { label: "A Form", hint: "Deploy a web service", path: "/create/web-service" },
  { label: "Topology", hint: "Everything in a namespace", path: "/r/prod-eu-west-1/core/v1/namespaces/_/payments?tab=topology" },
  // The Metrics tab's id is `view:metrics`: `?tab=metrics` opens the Overview.
  { label: "Metrics", hint: "A Deployment's CPU, memory and network", path: "/r/prod-eu-west-1/apps/v1/deployments/payments/payments-api?tab=view:metrics" },
  { label: "Studio", hint: "Edit a page visually", path: "/studio/home" },
]

const FEATURES = [
  {
    eyebrow: "Pages",
    title: "A page for every team and every tool.",
    text: "Dashboards built from tables, charts and stats over live cluster objects. Argo CD's applications, their health and their sync, across every cluster, on one screen.",
    img: "/images/v5/argocd.webp",
    alt: "The Argo CD page: application counts, health and sync status bars, and the applications across clusters.",
  },
  {
    eyebrow: "Forms",
    title: "Self-service, with the right defaults.",
    text: "Forms for what teams ask for, such as a new web service or a database. Each one creates the right resources with the right defaults, and shows the manifests as you fill it in.",
    img: "/images/v5/form.webp",
    alt: "The New web service form, with the Deployment and Service manifests it will create beside it.",
  },
  {
    eyebrow: "Topology",
    title: "See how it all fits together.",
    text: "What manages an object, one level up, and everything it manages in turn: a namespace's policies, certificates, backups and workloads, on one screen.",
    img: "/images/v5/topology.webp",
    alt: "The topology of the payments namespace: its policies, certificates and their requests.",
  },
  {
    eyebrow: "Metrics",
    title: "Any metric, next to what it measures.",
    text: "Any Prometheus query can be a chart on an object's page or a team's dashboard, written once for every object of its type. Kubernetic comes with charts for workloads, volumes and databases, and you add your own in Studio: a StatefulSet's disk usage, a queue's depth, whatever your Prometheus has.",
    img: "/images/v5/metrics.webp",
    alt: "The payments-api Deployment's Metrics tab: CPU and memory per pod against requests and limits, CPU throttling, and network traffic over the last hour.",
  },
  {
    eyebrow: "Studio",
    title: "Make it yours, in Studio.",
    text: "Studio is the app's visual editor for Pages, Views and Forms. Each one it saves is a Kubernetes resource, so you can also change it with kubectl or keep it in git like everything else.",
    img: "/images/v5/studio.webp",
    alt: "Studio editing the Overview page: widgets to add on the left, the page in the middle, its settings on the right.",
  },
]

const POINTS = [
  { title: "Your RBAC, unchanged", text: "Every request runs as the person who makes it. Kubernetes RBAC decides what they can see and do." },
  { title: "Every cluster", text: "On your desktop, every kubeconfig context is a cluster. In the Portal edition, one hub serves every cluster you connect to it." },
  { title: "Open source", text: "Apache 2.0 at its core. The paid features are source-available, in the same repository." },
]

export const Index = () => {
  const router = useRouter()

  // redirect hash to dedicated pricing page
  useEffect(() => {
    (router.asPath === "/#pricing") && router.push("/pricing")
  }, [router])

  return (
    <Layout title="The Kubernetes-native developer portal">
      <div className="bg-ground text-muted antialiased">
        <Header />
        <Hero />
        <Why />
        <Features />
        <Editions />
        <Community />
        <Footer />
      </div>
    </Layout>
  )
}

export default Index

function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* A faint indigo glow behind the demo: the app's accent, nothing else. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[900px] bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,oklch(0.585_0.233_277.117/0.18),transparent)]" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 text-center">
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-line bg-white/5 px-3.5 py-1.5 text-sm text-ink hover:border-white/25 hover:text-ink transition-colors">
          <GitHubIcon className="h-4 w-4" />
          Kubernetic 5 is open source at its core
          <span aria-hidden className="text-muted">→</span>
        </a>
        <h1 className="mt-8 mx-auto max-w-4xl text-4xl sm:text-6xl font-semibold tracking-tight text-ink text-balance">
          The Kubernetes-native developer portal, for your desktop or your whole team
        </h1>
        <p className="mt-6 mx-auto max-w-2xl text-lg sm:text-xl text-muted text-pretty">
          One portal for every Kubernetes resource, on every cluster. Ready-made pages for each use case, each one yours to change.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <CTAButton />
          <a href="#demo" className="rounded-lg border border-line bg-white/5 px-5 py-3 font-semibold text-ink hover:border-white/25 hover:text-ink transition-colors">
            Try the live demo
          </a>
        </div>
        <p className="mt-4 text-sm">The Desktop edition is free, and runs with your own kubeconfig.</p>
      </div>
      {/*
        The live demo is the hero's picture: it opens on the Overview, so a
        screenshot of it above would show the same screen twice. It is wider
        than the text, so that beside its stops the app still has the room
        its own layout wants.
      */}
      <div className="relative max-w-[96rem] mx-auto px-4 sm:px-6">
        <div id="demo" className="mt-16 sm:mt-20 pb-24 sm:pb-32 scroll-mt-20 text-left">
          <PortalDemo stops={STOPS} theme="dark" />
          <p className="mt-3 text-sm text-center">
            The real app, on a fake backend with six clusters: nothing leaves the page.
            Click inside the demo to use it, and outside to scroll the page again.
          </p>
        </div>
      </div>
    </section>
  )
}

function Why() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-24 sm:pb-32">
      <SectionHeading eyebrow="Why" title="Every tool, every cluster, one place.">
        Argo CD, Flux, Prometheus, Grafana, Istio, Kyverno and the cluster consoles stay where they are. Kubernetic reads what they create, on every cluster, so your teams don't have to find each one.
      </SectionHeading>
      <div className="mt-12">
        <BeforeAfter />
      </div>
    </section>
  )
}

function Features() {
  return (
    <section className="border-t border-line bg-raised">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-24 sm:py-32 space-y-24 sm:space-y-32">
        {FEATURES.map((f, i) => (
          <div key={f.eyebrow} className="grid gap-10 lg:gap-16 lg:grid-cols-5 items-center">
            <div className={`lg:col-span-2 ${i % 2 ? "lg:order-last" : ""}`}>
              <p className="text-sm font-medium text-primary-hover">{f.eyebrow}</p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-semibold leading-tight tracking-tight text-ink text-balance">{f.title}</h2>
              <p className="mt-4 text-lg text-pretty">{f.text}</p>
            </div>
            <Screenshot className="lg:col-span-3" src={f.img} alt={f.alt} />
          </div>
        ))}
        <div className="grid gap-6 md:grid-cols-3">
          {POINTS.map(p => (
            <div key={p.title} className="rounded-xl border border-line bg-panel/60 p-6">
              <h3 className="text-lg font-semibold tracking-tight text-ink">{p.title}</h3>
              <p className="mt-2">{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Editions() {
  return (
    <section id="download" className="max-w-7xl mx-auto px-4 sm:px-6 py-24 sm:py-32 scroll-mt-16">
      <SectionHeading eyebrow="Editions" title="Two editions, one app.">
        Start on your laptop. Share it with your team when you're ready: it's the same app either way.
      </SectionHeading>
      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <div className="flex flex-col rounded-2xl border border-line bg-raised p-8">
          <h3 className="text-xl font-semibold tracking-tight text-ink">Desktop edition</h3>
          <p className="mt-1 text-3xl font-semibold tracking-tight text-ink">Free</p>
          <p className="mt-4 grow">
            The app on your laptop, with your own kubeconfig. Every context is a cluster, every page and form is there, and Studio lets you make your own.
          </p>
          <div className="mt-8">
            <CTAButton />
          </div>
        </div>
        <div className="flex flex-col rounded-2xl border border-line bg-raised p-8">
          <h3 className="text-xl font-semibold tracking-tight text-ink">Portal edition</h3>
          <p className="mt-1 text-3xl font-semibold tracking-tight text-ink">
            Free <span className="text-lg font-medium text-muted">up to 2 clusters</span>
          </p>
          <p className="mt-4 grow">
            Installed on a hub cluster and shared by your team. Everyone signs in with your identity provider and acts as themselves, under the RBAC you already have. Premium, with a license key, goes beyond 2 clusters.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/pricing" className="rounded-lg border border-line bg-white/5 px-5 py-3 font-semibold text-ink hover:border-white/25 hover:text-ink transition-colors">
              See pricing
            </Link>
            <a href={BOOK_CALL_URL} target="_blank" rel="noopener noreferrer"
              className="rounded-lg px-5 py-3 font-semibold text-ink hover:bg-white/5 hover:text-ink transition-colors">
              Book a call
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

function Community() {
  return (
    <section className="border-t border-line">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24 sm:py-32 text-center">
        <img src="/brand/kubernetic-mark-white.svg" alt="" width={48} height={48} className="mx-auto h-12 w-12" />
        <h2 className="mt-6 text-3xl sm:text-4xl font-semibold leading-tight tracking-tight text-ink">Built in the open.</h2>
        <p className="mt-4 text-lg text-pretty">
          Kubernetic's code is on GitHub. Read it, run it, open an issue when something is missing, or send a pull request.
          {DISCORD_URL && " And come tell us how you manage your own clusters on Discord."}
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-ink px-5 py-3 font-semibold text-ground hover:bg-white hover:text-ground transition-colors">
            <GitHubIcon /> Star on GitHub
          </a>
          {DISCORD_URL && (
            <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-white/5 px-5 py-3 font-semibold text-ink hover:border-white/25 hover:text-ink transition-colors">
              <DiscordIcon /> Join the Discord
            </a>
          )}
        </div>
      </div>
    </section>
  )
}

type SectionHeadingProps = { eyebrow: string, title: string, children: React.ReactNode }
function SectionHeading({ eyebrow, title, children }: SectionHeadingProps) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <p className="text-sm font-medium text-primary-hover">{eyebrow}</p>
      <h2 className="mt-2 text-3xl sm:text-4xl font-semibold leading-tight tracking-tight text-ink text-balance">{title}</h2>
      <p className="mt-4 text-lg text-pretty">{children}</p>
    </div>
  )
}

type ScreenshotProps = { src: string, alt: string, className?: string, priority?: boolean }
/** A screenshot of the app, framed like its window: a hairline edge on the dark ground. */
function Screenshot({ src, alt, className = "", priority }: ScreenshotProps) {
  return (
    <div className={`rounded-xl border border-line bg-raised p-1.5 shadow-2xl shadow-black/60 ${className}`}>
      <img src={src} alt={alt} width={2400} height={1500}
        loading={priority ? "eager" : "lazy"} decoding="async"
        className="block w-full h-auto rounded-lg" />
    </div>
  )
}
