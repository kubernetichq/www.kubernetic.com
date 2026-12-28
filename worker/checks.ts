/*
  The update checks the Worker counts (K-296): one Workers Analytics Engine
  data point for each time an install asks for /desktop/latest.json, holding
  only what the install says of itself: its edition, version and platform.
  Never the IP address, the country or anything else of the request: there is
  no identifier, so installs are only ever estimated
  (scripts/active-installs.ts).
*/

/** The dataset, as wrangler.jsonc's analytics_engine_datasets names it. */
export const DATASET = "kubernetic_update_checks"

const EDITIONS = ["desktop", "portal"]
const VERSION = /^\d{1,5}\.\d{1,5}\.\d{1,5}(-[0-9A-Za-z.-]{1,32})?$/
// GOOS-GOARCH, as latest.json names platforms.
const PLATFORM = /^(darwin|windows|linux)-([a-z0-9]{1,16})$/

/**
 * The data point of the check a request to url is, or null when it is none:
 * the site's own pages read latest.json too, and say nothing of an install.
 * Anyone can send a request, so only what an install could say is counted.
 */
export function checkPoint(url: URL): { indexes: string[], blobs: string[] } | null {
  const edition = url.searchParams.get("edition") ?? ""
  const version = url.searchParams.get("version") ?? ""
  const [, os, arch] = PLATFORM.exec(url.searchParams.get("platform") ?? "") ?? []
  if (!EDITIONS.includes(edition) || !VERSION.test(version) || !os) return null
  // Cloudflare samples by index when much is written: by edition, the few
  // Portal installs aren't lost among the many desktop ones. The order of the
  // blobs is what checksQuery reads: add new ones last, never move one.
  return { indexes: [edition], blobs: [edition, version, os, arch] }
}

/**
 * The checks of each day (UTC) before `before` (YYYY-MM-DD), as far back as
 * Cloudflare keeps them (three months), for its SQL API. A row may stand for
 * several checks where it sampled them: _sample_interval says how many.
 */
export function checksQuery(before: string) {
  return `SELECT formatDateTime(timestamp, '%Y-%m-%d') AS day,
  blob1 AS edition, blob2 AS version, blob3 AS os,
  SUM(_sample_interval) AS checks
FROM ${DATASET}
WHERE timestamp < toDateTime('${before} 00:00:00')
GROUP BY day, edition, version, os
ORDER BY day`
}
