# Kubernetic Landing Page

The marketing site and checkout flow for [kubernetic.com](https://www.kubernetic.com/).

Built with [Next.js](https://nextjs.org/) (Pages Router) and [Tailwind CSS](https://tailwindcss.com/),
deployed on [Cloudflare](https://workers.cloudflare.com/) (see Deployment).

## Requirements

* [Bun](https://bun.sh/) — used for both dependency installation and running scripts.

## Run locally

```shell
bun install
bun run start   # dev server on http://localhost:3000
```

Other scripts:

| Script            | Purpose                                                  |
| ----------------- | -------------------------------------------------------- |
| `bun run start`   | Start the Next.js dev server                              |
| `bun run build`   | Production build, followed by sitemap generation          |
| `bun run lint`    | Run ESLint via `next lint`                                |
| `bun run test`    | Test and type-check the Worker and the scripts            |
| `bun run active-installs` | Estimate a month's active installs (see Active installs) |

## Configuration

Environment is set per Next.js mode in the committed `.env.*` files. Only
`NEXT_PUBLIC_*` values live here — they are shipped to the browser, so nothing
secret belongs in them.

| Variable                             | Purpose                                                     |
| ------------------------------------ | ----------------------------------------------------------- |
| `NEXT_PUBLIC_DESKTOP_PAYMENT_LINK`   | Stripe Payment Link for the Desktop license                  |
| `NEXT_PUBLIC_TEAM_PAYMENT_LINK`      | Stripe Payment Link for the Team subscription                |
| `NEXT_PUBLIC_TRIAL_URL`              | `kubernetic-admin` endpoint that records a Team trial request |
| `SITE_URL`                           | Base URL used by `next-sitemap` during `postbuild`           |

`.env.development` points the trial form at a `kubernetic-admin` running locally
on `http://localhost:8080`, and the Buy buttons at test-mode Payment Links.
Use `.env.local` (git-ignored) to override without committing.

## Checkout

Both Buy buttons go straight to Stripe through a Payment Link, one per product.
Nothing is created on our side first: quantity, name, billing address, VAT ID
and the resulting tax are collected by Stripe on its page and read back off the
completed session by `kubernetic-admin`'s webhook, which issues the licenses.
The click is reported to Plausible as the `Checkout` event (with the product
as `type`) so the admin's funnel can lay clicks next to the sessions Stripe
reports back.

The Payment Links carry the checkout configuration, so a new one must be made
the same way. In the Stripe dashboard (or with the CLI, see `kubernetic-admin`'s
PR history) each link needs: the product price with adjustable quantity,
billing address collection **required**, tax ID collection on, automatic tax
on, customer creation **always** (one-time price only), promotion codes
allowed, and after completion a redirect to
`https://kubernetic.com/payment/success?session_id={CHECKOUT_SESSION_ID}`.

## Downloads

The Desktop edition's installers are the files attached to its GitHub Release
in [kubernetichq/kubernetic](https://github.com/kubernetichq/kubernetic/releases)
(`make release` there): the macOS `.dmg`, the two Windows `.exe`s and the two
Linux binaries. They are served by GitHub, so Plausible only sees them through the
`Download` event the download buttons fire, with the platform as `os` (`mac`,
`windows`, `linux`), the CPU as `arch` for Windows and Linux (`amd64`, `arm64`) and the
release as `version`. `Download` has to exist as a goal on the kubernetic.com
site in Plausible to show up on its dashboard.

A new release needs no change here. The links (`components/downloads.ts`) are
paths of the site, `/download/mac`, `/download/windows-arm64` and so on, which
the Worker sends to the latest release's files (see Deployment). The version
shown beside them, and in the event, is read from `/desktop/latest.json`: on
the landing page only once a visitor reaches for the button, so the event has
none when the click came first.

## Active installs

Every install of Kubernetic asks `/desktop/latest.json` for a newer version at
most once a day, saying only its version, edition and platform. The Worker
writes one [Analytics Engine](https://developers.cloudflare.com/analytics/analytics-engine/)
data point per check with just that (`worker/checks.ts`): no identifier, no IP
address, nothing else of the request. The site's own reads of the file say
none of it and aren't counted.

```shell
bun run active-installs            # last month
bun run active-installs 2027-01    # that month; the current one, so far
```

It prints the month's checks and an estimate of the active installs, by
edition, version and OS, reading Cloudflare as whoever `wrangler login` signed
in (or by `CLOUDFLARE_API_TOKEN`, with Account Analytics: Read).

**It is an estimate: say so wherever the number is shown.** With no identifier,
it is checks ÷ days, the installs active on an average day. An install used
once a week counts as a seventh, one with checks turned off not at all (the
Portal edition's are off unless its config sets `updates.check`), and a check
someone asks for, or a restart of the Portal edition, counts again. Versions
before 5.1.1 don't check. Only whole days (UTC) are counted, so the
first month's number covers only the days since counting started.

Cloudflare keeps data points for three months: note a month's number before
then to keep it.

## Country

A country is an ISO 3166-1 alpha-2 code (`ES`, not `Spain`) — that is what the
trial form submits to `kubernetic-admin`. The list lives in
`components/checkout/countries.ts`.

The field is prefilled from the browser's IANA timezone (`Europe/Madrid` → `ES`),
falling back to the region of the browser's locale. This is synchronous and
offline — see `utils/geo/getInitialCountry.ts`.

It is only a guess (a VPN or a traveller will defeat it) and the field is
validated on submit, so a wrong or missing guess never produces a bad order.

## Backend

Checkout and trial requests are handled by **`kubernetic-admin`**, a Go service.
The site is a static frontend: it POSTs the form to `kubernetic-admin`, which
creates the Stripe Checkout session (or issues the trial licence) and returns
the session id for the browser to redirect with.

This replaced the previous Firebase/Firestore setup — the site no longer talks
to Firebase, and no Firebase SDK is bundled.

## Layout

```
components/   UI components; checkout/ holds the payment form pieces
content/      Blog posts as Markdown, rendered by pages/blog/[slug].tsx
lib/          Markdown loading and rendering helpers
pages/        Routes (Pages Router)
public/       Static assets
scripts/      The landing page's screenshot script
styles/       Global CSS and Tailwind entry points
types/        Shared TypeScript types
utils/        Service clients (kubernetic-admin, Stripe) and helpers
worker/       The Worker script on the paths that change without a deploy
```

## Deployment

The site is a static export (`output: 'export'` → `out/`) served by Cloudflare
Workers static assets, configured in `wrangler.jsonc`.

One Worker script, `worker/index.ts`, runs on the paths `run_worker_first`
names, and only there, for what must change without a deploy:

- `/changelog`: the page Next built (`pages/changelog.tsx`), filled with
  every release's notes from the `CHANGELOG.md` attached to the latest
  `kubernetichq/kubernetic` release (`worker/changelog.ts`). It is rendered at
  most every 10 minutes, and the last one rendered is kept while GitHub
  doesn't answer, so a new tag shows within 10 minutes.
- `/desktop/latest.json`: the `latest.json` attached to the latest
  `kubernetichq/kubernetic` release, which every v5 install checks for a newer
  version (`worker/latest.ts`). Same 10 minutes, and the last good one is kept
  while GitHub doesn't answer or answers with what isn't one; a 503 while
  there is none at all. Each check is counted (see Active installs).
- `/download/<name>`: the download links, a redirect to that platform's file
  as the same `latest.json` names it (`downloadUrl` in `worker/latest.ts`), or
  to the latest release's page while there is none.

The site links to its pages among these paths as whole page loads, never Next client-side
navigations, which would render the page as built without the Worker's
content: list each in `WORKER_PATHS` (`components/site.ts`) too.

`bun run test` tests and type-checks it, against the Workers runtime's
types from `@cloudflare/workers-types`. Its bindings are the `Env` in
`worker/index.ts`: add one there with its entry in `wrangler.jsonc`.

`.github/workflows/ci.yml` builds every pull request and push; a push to `main`
also runs `wrangler deploy` to https://www.kubernetic.com/. It needs the repo
secrets `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit, plus Zone: Workers
Routes: Edit on `kubernetic.com`) and `CLOUDFLARE_ACCOUNT_ID`.

Redirects live in `public/_redirects` — Next's `redirects()` does not apply to
a static export. Environment comes only from the committed `.env.production`.

Preview the production build locally:

```shell
bun run build
bunx wrangler dev   # http://localhost:8787
```

## Look

The site is dark, in the app's own style: the same Geist font, the same three
neutral surfaces, hairline borders and indigo accent as Kubernetic's dark mode,
as Tailwind colors (`ground`, `raised`, `panel`, `line`, `ink`, `muted`,
`primary`) in `styles/index.css`.

The logo is the K-245 mark: `public/brand/kubernetic-mark-{white,black}.svg`,
white on the dark site, with the name in Geist Semibold (`components/Logo.tsx`).
`public/favicon.svg` follows the browser's theme; `favicon.ico`, `logo192.png`,
`logo512.png` and `apple-touch-icon.png` are the app icon.

## Links

Where the site sends people (the GitHub repo, the docs, the Discord, the
booking page) lives in `components/site.ts`. `DISCORD_URL` is empty until the
Discord exists, and every Discord link is hidden while it is.

## Assets

The landing page's screenshots (`public/images/v5`) are the v5 app itself, from
the demo build in `node_modules`. After bumping `@kubernetichq/kubernetic-demo`,
retake them with:

```shell
./scripts/screenshots.sh   # needs Chrome, python3 and cwebp
```

The Open Graph image, `public/images/og-image.jpg`, is the Overview screenshot
cropped to 1200x630.


