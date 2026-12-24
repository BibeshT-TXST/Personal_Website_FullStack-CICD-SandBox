"use client"

import { useEffect, useState } from "react"

import { cn, frame } from "@/lib/utils"

// Opt in with attributes:
//   data-spec="text" | "box"   outline + computed type spec, or size and ratio
//   data-gap                   measure the gap from the previous sibling
//   data-note="why"            a design note
//   data-note-when="(query)"   only show the note while this media query matches, so notes stay true per breakpoint

type Mark = {
  x: number
  y: number
  w: number
  h: number
  label: string
  note?: string
  n?: number
  noteAt: "inside" | "right" | "caption"
  room: number // free width to the right, so a margin note beside a short heading can stay on one line
  gap?: { x: number; y: number; h: number }
}

const MARGIN_NOTE = 340 // free space a margin note needs to the right; otherwise it becomes a caption

// Values come from the live layout (computed style + rects), so the redlines can't drift from the design.
function measure(): Mark[] {
  let n = 0
  return [...document.querySelectorAll<HTMLElement>("[data-spec], [data-gap]")].map((el) => {
    const block = el.getBoundingClientRect()
    // Text gets a tight box around its glyphs, so notes can sit beside the words instead of on top of them.
    const range = document.createRange()
    range.selectNodeContents(el)
    const r = el.dataset.spec === "text" ? range.getBoundingClientRect() : block
    const cs = getComputedStyle(el)
    const family = cs.fontFamily
      .split(",")[0]
      .replace(/['"]/g, "")
      .replace(/^_+|_[0-9a-f]+$/g, "")
      .replace(/_/g, " ")
    const lh = parseFloat(cs.lineHeight)
    const label = !el.dataset.spec
      ? ""
      : el.dataset.spec === "box"
        ? `${Math.round(r.width)} × ${Math.round(r.height)} · ${(r.width / r.height).toFixed(2)}`
        : `${family} ${cs.fontWeight} · ${parseFloat(cs.fontSize)}/${Number.isNaN(lh) ? "normal" : Math.round(lh)}`
    // Gaps are measured between layout blocks, which is what the spacing scale governs.
    const prev = el.previousElementSibling
    const prevBottom = prev?.getBoundingClientRect().bottom ?? 0
    const gap =
      "gap" in el.dataset && prev
        ? {
            x: block.left + scrollX + block.width * 0.66,
            y: prevBottom + scrollY,
            h: Math.round(block.top - prevBottom),
          }
        : undefined
    const when = el.dataset.noteWhen
    const note = el.dataset.note && (!when || matchMedia(when).matches) ? el.dataset.note : undefined
    return {
      x: r.left + scrollX,
      y: r.top + scrollY,
      w: r.width,
      h: r.height,
      label,
      note,
      n: note ? ++n : undefined,
      noteAt:
        el.dataset.spec === "box"
          ? "inside"
          : r.right + MARGIN_NOTE < document.documentElement.clientWidth
            ? "right"
            : "caption",
      gap,
      room: document.documentElement.clientWidth - r.right - 40,
    }
  })
}

export function SpecOverlay() {
  const [on, setOn] = useState(false)
  const [marks, setMarks] = useState<Mark[]>([])
  const [active, setActive] = useState<number>()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return setOn(false)
      if (e.key.toLowerCase() !== "d" || e.metaKey || e.ctrlKey || e.altKey) return
      if ((e.target as HTMLElement).closest("input, textarea, select, [contenteditable]")) return
      setOn((v) => !v)
    }
    addEventListener("keydown", onKey)
    return () => removeEventListener("keydown", onKey)
  }, [])

  useEffect(() => {
    if (!on) return
    // ResizeObserver fires once on observe, so this also takes the first measurement.
    const ro = new ResizeObserver(() => setMarks(measure()))
    ro.observe(document.body)
    return () => ro.disconnect()
  }, [on])

  // Caption notes: show the one whose element is nearest the middle of the viewport.
  useEffect(() => {
    const captions = marks.filter((m) => m.note && m.noteAt === "caption")
    if (!on || !captions.length) return
    const pick = () => {
      const top = scrollY
      const mid = top + innerHeight / 2
      const visible = captions.filter((m) => m.y + m.h > top && m.y < top + innerHeight)
      visible.sort((a, b) => Math.abs(a.y + a.h / 2 - mid) - Math.abs(b.y + b.h / 2 - mid))
      setActive(visible[0]?.n)
    }
    const frameId = requestAnimationFrame(pick)
    addEventListener("scroll", pick, { passive: true })
    return () => {
      cancelAnimationFrame(frameId)
      removeEventListener("scroll", pick)
    }
  }, [on, marks])

  const caption = marks.find((m) => m.noteAt === "caption" && m.n === active)

  return (
    <>
      <button
        type="button"
        aria-pressed={on}
        onClick={() => setOn((v) => !v)}
        className="fixed right-4 bottom-4 z-50 flex items-center gap-3 border border-foreground bg-background px-4 py-2.5 text-small font-medium focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {on ? "Hide the work" : "Show the work"}
        <kbd className="border border-border px-1.5 py-0.5 font-mono text-spec text-muted-foreground">D</kbd>
      </button>

      {on && (
        <>
          {/* The redlines are visual; screen readers get the notes as a list instead. */}
          <ol aria-label="Design notes" className="sr-only">
            {marks.map((m) => m.note && <li key={m.n}>{m.note}</li>)}
          </ol>

          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-40">
            <div className="fixed inset-0">
              <div className={`${frame} grid h-full grid-cols-4 gap-6 sm:grid-cols-12`}>
                {Array.from({ length: 12 }, (_, i) => (
                  <span key={i} className="bg-redline/[0.06] max-sm:[&:nth-child(n+5)]:hidden" />
                ))}
              </div>
            </div>

            {marks.map(
              (m, i) =>
                m.gap &&
                m.gap.h > 0 && (
                  <span
                    key={`gap${i}`}
                    className="absolute border-l border-redline"
                    style={{ left: m.gap.x, top: m.gap.y, height: m.gap.h }}
                  >
                    <span className="absolute top-1/2 left-1.5 -translate-y-1/2 font-mono text-spec text-redline">
                      {m.gap.h}
                    </span>
                  </span>
                ),
            )}

            {marks.map((m, i) => (
              <div
                key={i}
                className={m.label ? "absolute outline outline-1 outline-redline" : "absolute"}
                style={{ left: m.x, top: m.y, width: m.w, height: m.h }}
              >
                {m.label && (
                  <span className="absolute bottom-full left-0 mb-px bg-redline px-1 py-0.5 font-mono text-spec whitespace-nowrap text-white">
                    {m.label}
                  </span>
                )}
                {m.note && m.noteAt === "caption" && (
                  <span
                    className={cn(
                      "absolute -top-2 -right-2 grid size-5 place-items-center rounded-full border border-redline font-mono text-spec",
                      m.n === active ? "bg-redline text-white" : "bg-background text-redline",
                    )}
                  >
                    {m.n}
                  </span>
                )}
                {m.note && m.noteAt !== "caption" && (
                  <p
                    className={cn(
                      "absolute border-l-2 border-redline bg-background/95 py-1 pr-2 pl-2 text-small text-redline",
                      m.noteAt === "inside" && "top-2 left-2 max-w-72",
                      m.noteAt === "right" && "top-0 left-full ml-4 w-max",
                    )}
                    style={m.noteAt === "right" ? { maxWidth: Math.min(m.room, 640) } : undefined}
                  >
                    {m.note}
                  </p>
                )}
              </div>
            ))}
          </div>

          {caption && (
            <p
              aria-hidden
              className="fixed inset-x-4 bottom-18 z-50 flex gap-3 border border-redline bg-background px-3 py-2.5 text-small text-redline sm:right-auto sm:max-w-md"
            >
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-redline font-mono text-spec text-white">
                {caption.n}
              </span>
              {caption.note}
            </p>
          )}
        </>
      )}
    </>
  )
}
