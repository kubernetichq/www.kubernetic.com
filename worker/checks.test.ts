import { afterEach, describe, expect, test } from "bun:test"
import { checkPoint, checksQuery, DATASET } from "./checks"
import worker from "./index"

const URL_ = "https://www.kubernetic.com/desktop/latest.json"
const CHECK = `${URL_}?edition=desktop&platform=darwin-arm64&version=5.1.1`
const point = (query: string) => checkPoint(new URL(`${URL_}${query}`))

describe("checkPoint", () => {
  test("what an install says of itself, and nothing else", () => {
    expect(checkPoint(new URL(CHECK))).toEqual({ indexes: ["desktop"], blobs: ["desktop", "5.1.1", "darwin", "arm64"] })
    expect(point("?edition=portal&platform=linux-amd64&version=5.2.0-rc.1&extra=x"))
      .toEqual({ indexes: ["portal"], blobs: ["portal", "5.2.0-rc.1", "linux", "amd64"] })
  })

  test("nothing no install would say", () => {
    expect(point("")).toBeNull() // The site's own pages.
    expect(point("?edition=desktop&platform=darwin-arm64")).toBeNull()
    expect(point("?edition=other&platform=darwin-arm64&version=5.1.1")).toBeNull()
    expect(point("?edition=desktop&platform=plan9-arm64&version=5.1.1")).toBeNull()
    expect(point("?edition=desktop&platform=darwin-arm64&version=dev")).toBeNull()
    expect(point(`?edition=desktop&platform=darwin-arm64&version=5.1.1-${"x".repeat(100)}`)).toBeNull()
  })
})

test("wrangler.jsonc binds the dataset the query reads", async () => {
  const config = await Bun.file(`${import.meta.dir}/../wrangler.jsonc`).text()
  expect(config).toContain(`{ "binding": "UPDATE_CHECKS", "dataset": "${DATASET}" }`)
  expect(checksQuery("2027-01-01")).toContain(`FROM ${DATASET}\nWHERE timestamp < toDateTime('2027-01-01 00:00:00')`)
})

describe("/desktop/latest.json", () => {
  const real = { fetch: globalThis.fetch, caches: globalThis.caches }
  afterEach(() => { Object.assign(globalThis, real) })

  // The Worker with GitHub answering `github`, and what it counted.
  async function ask(request: Request, github = () => new Response('{"version": "5.1.1"}')) {
    const points: unknown[] = []
    Object.assign(globalThis, {
      fetch: async () => github(),
      caches: { default: { match: async () => undefined, put: async () => {} } },
    })
    const env = { UPDATE_CHECKS: { writeDataPoint: (p: unknown) => { points.push(p) } } }
    const response = await worker.fetch(request as never, env as never, { waitUntil() {} } as never)
    return { response, points }
  }

  test("an install's check is counted once, and answered", async () => {
    const { response, points } = await ask(new Request(CHECK, { headers: { "CF-Connecting-IP": "192.0.2.1" } }))
    expect(await response.json()).toEqual({ version: "5.1.1" })
    expect(points).toEqual([{ indexes: ["desktop"], blobs: ["desktop", "5.1.1", "darwin", "arm64"] }])
  })

  test("counted too while there is nothing to answer: the install is there, and asks again only tomorrow", async () => {
    const error = console.error
    console.error = () => {}
    const { response, points } = await ask(new Request(CHECK), () => new Response(null, { status: 502 }))
    console.error = error
    expect(response.status).toBe(503)
    expect(points).toHaveLength(1)
  })

  test("the site's own reads, and what isn't a GET, are not", async () => {
    expect((await ask(new Request(URL_))).points).toEqual([])
    expect((await ask(new Request(CHECK, { method: "HEAD" }))).points).toEqual([])
    expect((await ask(new Request(CHECK, { method: "POST" }))).points).toEqual([])
  })
})
