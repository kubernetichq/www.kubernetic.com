/**
 * Where the site sends people outside itself. One place, so a link that
 * changes (a repo moving, the Discord opening) is one line.
 */

/** The public repo (K-248: the transferred harbur/kubernetic, now the portal's code). */
export const GITHUB_URL = "https://github.com/kubernetichq/kubernetic"

/**
 * The Discord's permanent invite (K-274). Every Discord link on the site
 * is hidden while it is empty.
 */
export const DISCORD_URL = "https://discord.gg/rwMKFKtCv4"

/** The docs, for v5. */
export const DOCS_URL = "https://docs.kubernetic.com"

/** The 30-minute call: opened in a new tab, so the page stays open. */
export const BOOK_CALL_URL = "https://cal.com/dimitris-kapanidis-exiddk/kubernetic-5-demo"

/**
 * The paths the Worker fills on each request (worker/index.ts): keep them in
 * step with run_worker_first in wrangler.jsonc. The browser must load them as
 * a whole document from the server, never render them itself as a Next
 * client-side navigation would: that is the page as built, without what the
 * Worker puts in it. So they are plain <a> links, not next/link, and Back or
 * Forward onto one reloads it (pages/_app.tsx).
 */
export const WORKER_PATHS: readonly string[] = ["/changelog"]

export const servedByWorker = (path: string) => WORKER_PATHS.includes(path)
