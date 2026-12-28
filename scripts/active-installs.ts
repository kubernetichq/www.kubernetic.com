/*
  How many Kubernetic installs were active in a month, estimated from the
  update checks the Worker counts (worker/checks.ts):

    bun run active-installs            # last month
    bun run active-installs 2027-01    # that month; the current one, so far

  An install checks at most once a day and sends no identifier, so the number
  is checks ÷ days: how many were active on an average day. It is an estimate,
  and whatever shows it says so.

  It reads Cloudflare as whoever wrangler is signed in as (`wrangler login`),
  or by CLOUDFLARE_API_TOKEN (Account Analytics: Read).
*/
import { execFileSync } from "node:child_process"
import { checksQuery } from "../worker/checks"

export type Row = { day: string, edition: string, version: string, os: string, checks: number }

const DAY_MS = 24 * 60 * 60 * 1000
const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10)

/** The month before today's, as YYYY-MM. */
export function lastMonth(today: string): string {
  return isoDay(Date.parse(`${today.slice(0, 7)}-01`) - DAY_MS).slice(0, 7)
}

/** The first day of the month after `month`. */
function monthEnd(month: string): string {
  const [year, m] = month.split("-").map(Number)
  return isoDay(Date.UTC(year, m, 1))
}

/** Where to stop reading: the month's end, or today, which isn't over. */
export function endOf(month: string, today: string): string {
  const end = monthEnd(month)
  return end < today ? end : today
}

/**
 * The days of the month whose checks were all counted: none before the first
 * day there is anything of, nor that day itself, which is rarely whole
 * (counting started, or what Cloudflare still keeps starts, during it).
 */
export function countedDays(rows: Row[], month: string, end: string): string[] {
  if (rows.length === 0) return []
  const first = rows.reduce((min, r) => (r.day < min ? r.day : min), rows[0].day)
  const days: string[] = []
  for (let ms = Date.parse(`${month}-01`); isoDay(ms) < end; ms += DAY_MS) {
    if (isoDay(ms) > first) days.push(isoDay(ms))
  }
  return days
}

const number = (n: number, digits = 0) => n.toLocaleString("en-US", { maximumFractionDigits: digits })
/** Under 10 a day, a decimal says more than a rounded number. */
const perDay = (checks: number, days: number) => number(checks / days, checks / days < 10 ? 1 : 0)

/** The month's report, as text. */
export function report(all: Row[], month: string, today: string): string {
  const end = endOf(month, today)
  const days = countedDays(all, month, end)
  if (days.length === 0) return `No whole day of update checks is kept for ${month}.`
  const counted = new Set(days)
  const rows = all.filter(r => counted.has(r.day))
  const sum = (of: Row[]) => of.reduce((n, r) => n + r.checks, 0)
  const by = (key: "day" | "edition" | "version" | "os") => {
    const groups = new Map<string, number>()
    for (const r of rows) groups.set(r[key], (groups.get(r[key]) ?? 0) + r.checks)
    return [...groups].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  }
  const total = sum(rows)
  const [busiest] = by("day")
  const whole = days.length === Number(isoDay(Date.parse(monthEnd(month)) - DAY_MS).slice(8))

  const lines = [
    `Kubernetic installs in ${month}, estimated from their update checks`,
    whole ? `All ${days.length} days (UTC)` : `Only ${days.length} of its days, ${days[0]} to ${days[days.length - 1]} (UTC)`,
    "",
    `Active on an average day   ~${perDay(total, days.length)}   (${number(total)} checks ÷ ${days.length} days)`,
  ]
  if (busiest) lines.push(`Active on the busiest day  ~${number(busiest[1])}   (${busiest[0]})`)
  for (const [title, key] of [["Edition", "edition"], ["Version", "version"], ["OS", "os"]] as const) {
    lines.push("", `${title.padEnd(20)}${"Checks".padStart(10)}${"Installs/day".padStart(15)}${"Share".padStart(8)}`)
    for (const [name, checks] of by(key)) {
      lines.push(`${name.padEnd(20)}${number(checks).padStart(10)}${`~${perDay(checks, days.length)}`.padStart(15)}${`${Math.round((checks / total) * 100)}%`.padStart(8)}`)
    }
  }
  lines.push(
    "",
    "An estimate: installs send no identifier. Each checks at most once a day, on the",
    "days it runs, so one used once a week counts as a seventh, and one with checks",
    "turned off not at all. A check someone asks for, or a restart of the Portal",
    "edition, counts again.",
  )
  return lines.join("\n")
}

const wrangler = (...args: string[]) => JSON.parse(execFileSync("wrangler", [...args, "--json"], { encoding: "utf8" }))

async function fetchRows(before: string): Promise<Row[]> {
  const { token } = wrangler("auth", "token") as { token?: string }
  if (!token) throw new Error("wrangler has no token: run `bunx wrangler login`, or set CLOUDFLARE_API_TOKEN")
  let account = process.env.CLOUDFLARE_ACCOUNT_ID
  if (!account) {
    const { accounts } = wrangler("whoami") as { accounts: { id: string }[] }
    if (accounts.length !== 1) throw new Error(`wrangler reaches ${accounts.length} accounts: say which in CLOUDFLARE_ACCOUNT_ID`)
    account = accounts[0].id
  }
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/analytics_engine/sql`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: checksQuery(before),
  })
  if (!response.ok) throw new Error(`Cloudflare's SQL API: ${response.status} ${await response.text()}`)
  const { data } = await response.json() as { data: (Omit<Row, "checks"> & { checks: string | number })[] }
  // A 64-bit count comes as a string.
  return data.map(r => ({ ...r, checks: Number(r.checks) }))
}

async function main() {
  const today = isoDay(Date.now())
  const month = process.argv[2] ?? lastMonth(today)
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || month > today.slice(0, 7)) {
    throw new Error(`${month}: not a month so far, as YYYY-MM`)
  }
  console.log(report(await fetchRows(endOf(month, today)), month, today))
}

if (import.meta.main) {
  main().catch(err => {
    console.error(err instanceof Error ? err.message : err)
    process.exit(1)
  })
}
