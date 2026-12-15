import { useEffect, useRef, useState } from "react"
import type { Demo } from "@kubernetichq/kubernetic-demo"

/** A tour stop: a button beside the demo that opens one screen in it. */
export type Stop = { label: string, hint: string, path: string, user?: string, press?: string }

type PortalDemoProps = {
  stops: Stop[]
  onStop?: (stop: Stop) => void
  /** The app's theme; by default it follows the visitor's system. */
  theme?: "dark" | "light"
  /** Load the demo (a few MB) only when its box nears the viewport, not with the page. */
  lazy?: boolean
}

/**
 * The Portal edition's demo, on its in-memory fake backend, with buttons that
 * take a cold visitor to the screens worth seeing. The package touches the DOM
 * when mounted, so it is imported on the client only.
 */
export default function PortalDemo({ stops, onStop, theme, lazy }: PortalDemoProps) {
  const box = useRef<HTMLDivElement>(null)
  const demo = useRef<Demo>(undefined)
  const [current, setCurrent] = useState<string>()
  const [near, setNear] = useState(!lazy)

  useEffect(() => {
    if (near || !box.current) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px 0px" })
    io.observe(box.current)
    return () => io.disconnect()
  }, [near])

  useEffect(() => {
    if (!near) return
    let cancelled = false
    import("@kubernetichq/kubernetic-demo").then(({ mount }) => {
      if (!cancelled && box.current) demo.current = mount(box.current, { path: "/p/home", theme })
    })
    return () => {
      cancelled = true
      demo.current?.unmount()
      demo.current = undefined
    }
  }, [near, theme])

  const open = (stop: Stop) => {
    setCurrent(stop.path)
    demo.current?.navigate(stop.path, { user: stop.user, press: stop.press })
    onStop?.(stop)
  }

  // The stops are a column on the demo's left on a wide screen; on a narrow one, a row above it that
  // scrolls sideways, edge to edge, so the demo keeps the whole width.
  return (
    <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-4">
      <div className="flex gap-2 overflow-x-auto pb-3 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:flex-col lg:overflow-visible lg:p-0 lg:m-0">
        {stops.map((stop) => (
          <button key={stop.path} onClick={() => open(stop)} aria-pressed={current === stop.path}
            className={`shrink-0 w-52 lg:w-auto text-left rounded-lg border px-4 py-3 transition-colors cursor-pointer ${current === stop.path
              ? "border-white/40 bg-white/10"
              : "border-white/10 bg-white/5 hover:border-white/30"}`}>
            <div className="font-semibold text-white">{stop.label}</div>
            <div className="text-sm text-white/60">{stop.hint}</div>
          </button>
        ))}
      </div>
      <div ref={box} className="h-[80vh] min-h-[560px] max-h-[860px] rounded-xl overflow-hidden border border-panel shadow-2xl" />
    </div>
  )
}
