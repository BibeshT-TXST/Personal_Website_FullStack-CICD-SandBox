// shortcut: temporary test bed for the overlay (step 2d); replaced by the real page in step 3. Placeholder copy.
import { SpecOverlay } from "@/components/spec-overlay"
import { frame } from "@/lib/utils"

const ongoing = [
  { name: "InferenceX", line: "An inference engine for an 8GB laptop GPU.", span: "lg:col-span-3" },
  {
    name: "TOPS Asset Management",
    line: "The library's asset system, rebuilt behind campus sign-on.",
    span: "lg:col-span-6",
    wide: true,
  },
  { name: "SightX", line: "Screens retinal photos for diabetic eye disease.", span: "lg:col-span-3" },
]
const completed = [
  { name: "HPC on Stampede3", line: "Matrix multiply on an H100, 8,200× faster than serial.", year: "2026" },
  { name: "ScrubX", line: "Ask AI about a patient without naming them.", year: "2026" },
  { name: "GitGud", line: "Where I learned to take security personally.", year: "2026" },
]

export default function Specimen() {
  return (
    <main className={`${frame} pt-26 pb-26`}>
      <header className="grid grid-cols-4 gap-x-6 sm:grid-cols-12">
        <h1
          data-spec="text"
          data-note="Name first, at the largest size on the page. It is the one thing a visitor should leave with."
          className="col-span-4 text-name font-semibold sm:col-span-10"
        >
          Bibesh Timalsina
        </h1>
        <p data-spec="text" data-gap className="col-span-4 mt-4 text-muted-foreground sm:col-span-12">
          Profession · student description
        </p>
        <p
          data-spec="text"
          data-gap
          data-note="One sentence at reading size, about 60 characters a line, so it reads in a single pass."
          className="col-span-4 mt-10 max-w-[38ch] text-lede sm:col-span-8"
        >
          One sentence about who I am and what I build goes here. Placeholder until the copy pass.
        </p>
      </header>

      <section className="mt-26">
        <h2
          data-spec="text"
          data-note="Ongoing before completed: what I am doing now says more than what I finished."
          className="text-title font-semibold"
        >
          Ongoing
        </h2>
        <div data-gap className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {ongoing.map((p) => (
            <article key={p.name} className={`flex flex-col border ${p.span}`}>
              <div
                data-spec="box"
                data-note={p.wide ? "Twice the width: it is the production system real staff use." : undefined}
                data-note-when="(min-width: 1024px)"
                className={
                  p.wide
                    ? "aspect-video bg-secondary lg:aspect-auto lg:flex-1"
                    : "aspect-video bg-secondary lg:aspect-[4/5]"
                }
              />
              <div className="border-t p-6">
                <h3 className="text-title font-semibold">{p.name}</h3>
                <p className="mt-2 text-small text-muted-foreground">{p.line}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <h2
          data-spec="text"
          data-note="Completed work is denser on purpose: proof, not the headline."
          className="text-title font-semibold"
        >
          Completed
        </h2>
        <ul data-gap className="mt-6 grid grid-cols-1 border-t sm:grid-cols-3">
          {completed.map((p) => (
            <li key={p.name} className="border-b py-6 sm:pr-6">
              <h3 className="font-semibold">{p.name}</h3>
              <p className="mt-2 text-small text-muted-foreground">{p.line}</p>
              <p className="mt-4 text-small text-muted-foreground tabular-nums">{p.year}</p>
            </li>
          ))}
        </ul>
      </section>

      <SpecOverlay />
    </main>
  )
}
