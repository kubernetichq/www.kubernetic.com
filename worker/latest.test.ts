import { describe, expect, test } from "bun:test"
import { checkLatest } from "./latest"

describe("checkLatest", () => {
  test("a release's latest.json, passed on as GitHub has it", () => {
    const source = `{
  "version": "5.2.0",
  "notes": "### Fixed\\n\\n- A fix.",
  "platforms": {
    "darwin-arm64": { "url": "https://example.com/k", "sha256": "ab12", "minimumOs": "12.0" }
  }
}
`
    expect(checkLatest(source)).toBe(source)
  })

  test("never what isn't one", () => {
    expect(checkLatest("Not Found")).toBeNull()
    expect(checkLatest("<!DOCTYPE html><html></html>")).toBeNull()
    expect(checkLatest("")).toBeNull()
    expect(checkLatest("null")).toBeNull()
    expect(checkLatest("[]")).toBeNull()
    expect(checkLatest("{}")).toBeNull()
    expect(checkLatest('{"version": 5}')).toBeNull()
    expect(checkLatest('{"version": "latest"}')).toBeNull()
  })
})
