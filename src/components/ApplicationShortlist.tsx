import { COURSES } from '@/data/courses'
import { UNIVERSITY_MAP } from '@/data/universities'

interface Props {
  programmeIds: string[]
  onRemove: (programmeId: string) => void
}

export default function ApplicationShortlist({ programmeIds, onRemove }: Props) {
  const items = programmeIds
    .map((id) => COURSES.find((course) => course.id === id))
    .filter((course) => Boolean(course))

  if (items.length === 0) return null

  return (
    <section id="application-shortlist" className="section-tint-contact border-y">
      <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
        <p className="label-caps">Application planning</p>
        <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight md:text-5xl">
          Your programme shortlist
        </h2>
        <p className="mt-4 max-w-3xl text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
          Save programmes you want to investigate. This is a planning list, not an application or an admission offer.
          Confirm the current campus, intake, entry requirements, documents, fees and closing date with the institution.
        </p>
        <div className="mt-7 grid gap-3 lg:grid-cols-2">
          {items.map((course) => {
            if (!course) return null
            const university = UNIVERSITY_MAP[course.uni]
            return (
              <article key={course.id} className="rounded-2xl border bg-white/80 p-5" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-semibold">{course.name}</h3>
                    <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                      {university?.name ?? course.uni} · {course.faculty}
                    </p>
                  </div>
                  <span className="rounded-full px-3 py-1 text-[11px] font-bold" style={{ background: 'rgba(220,170,70,0.18)', color: 'var(--ok-ink)' }}>
                    Planning only
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  {university?.website ? (
                    <a href={university.website} target="_blank" rel="noreferrer" className="text-sm font-semibold underline underline-offset-4" style={{ color: 'var(--ok-indigo)' }}>
                      Check official institution information
                    </a>
                  ) : <span className="text-xs" style={{ color: 'var(--ok-ink-soft)' }}>Official source link needs verification</span>}
                  <button onClick={() => onRemove(course.id)} className="cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold" style={{ borderColor: 'rgba(0,0,0,0.16)' }}>
                    Remove
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
