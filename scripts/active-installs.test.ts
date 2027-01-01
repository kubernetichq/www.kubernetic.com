import { describe, expect, test } from "bun:test"
import { countedDays, endOf, lastMonth, report, type Row } from "./active-installs"

const row = (day: string, checks: number, of: Partial<Row> = {}): Row =>
  ({ day, edition: "desktop", version: "5.1.1", os: "darwin", checks, ...of })

test("months", () => {
  expect(lastMonth("2027-01-29")).toBe("2026-12")
  expect(lastMonth("2027-03-31")).toBe("2027-02")
  expect(endOf("2026-12", "2027-01-29")).toBe("2027-01-01")
  expect(endOf("2027-01", "2027-01-29")).toBe("2027-01-29")
})

describe("countedDays", () => {
  test("a whole month, days with no check included", () => {
    const days = countedDays([row("2026-12-29", 5), row("2027-01-20", 5)], "2027-01", "2027-02-01")
    expect(days).toHaveLength(31)
  })

  test("only the whole days since counting started, and never today", () => {
    expect(countedDays([row("2026-12-29", 5)], "2026-12", "2027-01-01")).toEqual(["2026-12-30", "2026-12-31"])
    expect(countedDays([row("2026-12-29", 5)], "2026-12", "2026-12-30")).toEqual([])
    expect(countedDays([], "2026-12", "2027-01-01")).toEqual([])
  })
})

describe("report", () => {
  const rows = [
    row("2026-12-29", 1000), // The day counting started: not whole.
    row("2027-01-04", 200),
    row("2027-01-04", 50, { edition: "portal", os: "linux" }),
    row("2027-01-05", 60, { version: "5.2.0", os: "windows" }),
  ]

  test("checks ÷ days, the busiest day, and each split", () => {
    const text = report(rows, "2027-01", "2027-02-10")
    expect(text).toContain("All 31 days (UTC)")
    expect(text).toContain("~10   (310 checks ÷ 31 days)")
    expect(text).toContain("~250   (2027-01-04)")
    expect(text).toMatch(/^portal +50 +~1\.6 +16%$/m)
    expect(text).toMatch(/^5\.2\.0 +60 +~1\.9 +19%$/m)
    expect(text).toMatch(/^darwin +200 +~6\.5 +65%$/m)
  })

  test("always says it is an estimate, and which days it covers", () => {
    const text = report(rows, "2027-01", "2027-01-11")
    expect(text).toContain("Only 10 of its days, 2027-01-01 to 2027-01-10 (UTC)")
    expect(text).toContain("~31   (310 checks ÷ 10 days)")
    expect(text).toContain("An estimate: installs send no identifier.")
  })

  test("nothing kept", () => {
    expect(report([], "2027-01", "2027-02-10")).toBe("No whole day of update checks is kept for 2027-01.")
  })
})
