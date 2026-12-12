import { COURSES } from '@/data/courses'
import { UNIVERSITY_MAP } from '@/data/universities'
import type { ApplicationDraft } from '@/types'
import { getApplicationSchemaReadiness } from '@/data/applicationSchemas'

interface Props {
  programmeIds: string[]
  drafts: ApplicationDraft[]
  onRemove: (programmeId: string) => void
  onCreateDraft: (institutionId: string, programmeId: string, academicYear: number) => void
  onRemoveDraft: (draftId: string) => void
  onUpdateDraft: (draftId: string, changes: { fields: Record<string, string | number | boolean | null> }) => void
}

export default function ApplicationShortlist({
  programmeIds, drafts, onRemove, onCreateDraft, onRemoveDraft, onUpdateDraft,
}: Props) {
  const items = programmeIds
    .map((id) => COURSES.find((course) => course.id === id))
    .filter((course) => Boolean(course))

  if (items.length === 0 && drafts.length === 0) return null

  return (
    <section id="application-shortlist" className="section-tint-contact border-y">
      <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
        <p className="label-caps">Application planning</p>
        <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight md:text-5xl">
          Your application workspace
        </h2>
        <p className="mt-4 max-w-3xl text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
          Shortlist programmes, then create a local preparation draft. Drafts are not submitted applications or admission offers.
          Confirm the current campus, intake, entry requirements, documents, fees and closing date with the institution.
        </p>

        {items.length > 0 && (
          <>
            <h3 className="mt-8 font-display text-xl font-semibold">Saved programmes</h3>
            <div className="mt-4 grid gap-3 lg:grid-cols-2">
              {items.map((course) => {
                if (!course) return null
                const university = UNIVERSITY_MAP[course.uni]
                const hasDraft = drafts.some((draft) => draft.programmeId === course.id)
                return (
                  <article key={course.id} className="rounded-2xl border bg-white/80 p-5" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h4 className="font-display text-lg font-semibold">{course.name}</h4>
                        <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                          {university?.name ?? course.uni} · {course.faculty}
                        </p>
                      </div>
                      <span className="rounded-full px-3 py-1 text-[11px] font-bold" style={{ background: 'rgba(220,170,70,0.18)', color: 'var(--ok-ink)' }}>
                        Planning only
                      </span>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      {university?.website ? (
                        <a href={university.website} target="_blank" rel="noreferrer" className="text-sm font-semibold underline underline-offset-4" style={{ color: 'var(--ok-indigo)' }}>
                          Official institution website
                        </a>
                      ) : <span className="text-xs" style={{ color: 'var(--ok-ink-soft)' }}>Official source link needs verification</span>}
                      <button
                        type="button"
                        disabled={hasDraft}
                        onClick={() => onCreateDraft(course.uni, course.id, new Date().getFullYear() + 1)}
                        className="cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                        style={{ background: 'var(--ok-ink)' }}
                      >
                        {hasDraft ? 'Draft created' : 'Create preparation draft'}
                      </button>
                      <button onClick={() => onRemove(course.id)} className="cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold" style={{ borderColor: 'rgba(0,0,0,0.16)' }}>
                        Remove
                      </button>
                    </div>
                    {course.needsVerification && (
                      <p className="mt-3 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                        Programme-specific admission information still needs official verification.
                      </p>
                    )}
                  </article>
                )
              })}
            </div>
          </>
        )}

        {drafts.length > 0 && (
          <div className="mt-10">
            <h3 className="font-display text-xl font-semibold">Preparation drafts</h3>
            <div className="mt-4 grid gap-3 lg:grid-cols-2">
              {drafts.map((draft) => {
                const course = COURSES.find((item) => item.id === draft.programmeId)
                const university = UNIVERSITY_MAP[draft.institutionId]
                const schemaReadiness = getApplicationSchemaReadiness(
                  draft.institutionId,
                  draft.programmeId,
                  draft.academicYear,
                )
                return (
                  <article key={draft.id} className="rounded-2xl border bg-white p-5" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
                    <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ok-indigo)' }}>Local draft · Not submitted</p>
                    <h4 className="mt-2 font-display text-lg font-semibold">{course?.name ?? draft.programmeId}</h4>
                    <p className="mt-1 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
                      {university?.name ?? draft.institutionId} · Intake year {draft.academicYear}
                    </p>
                    <div className="mt-3 rounded-xl border p-3 text-xs" style={{ borderColor: 'rgba(0,0,0,0.12)', background: 'rgba(220,170,70,0.10)', color: 'var(--ok-ink)' }}>
                      <strong>
                        {schemaReadiness.status === 'verified'
                          ? 'Official application schema verified'
                          : schemaReadiness.status === 'needs_review'
                            ? 'Institution requirements need review'
                            : 'Institution requirements not yet verified'}
                      </strong>
                      <p className="mt-1">{schemaReadiness.status === 'verified'
                        ? `Source checked: ${schemaReadiness.schema.sourceTitle} · ${schemaReadiness.schema.checkedAt}`
                        : schemaReadiness.reason}</p>
                      {schemaReadiness.status === 'verified' && (
                        <a href={schemaReadiness.schema.sourceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block font-semibold underline underline-offset-4">
                          Open verified institutional source
                        </a>
                      )}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        disabled
                        title="Submission review will be enabled only after the verified application form and learner-approval workflow are implemented."
                        className="cursor-not-allowed rounded-full border px-3 py-1.5 text-xs font-semibold opacity-60"
                        style={{ borderColor: 'rgba(0,0,0,0.18)' }}
                      >
                        Submission review locked
                      </button>
                      <span className="text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                        No application is sent and no admission decision is implied.
                      </span>
                    </div>
                    <label className="mt-4 block text-xs font-semibold" htmlFor={`draft-notes-${draft.id}`}>Preparation notes (non-sensitive only)</label>
                    <textarea
                      id={`draft-notes-${draft.id}`}
                      value={String(draft.fields.preparationNotes ?? '')}
                      onChange={(event) => onUpdateDraft(draft.id, { fields: { ...draft.fields, preparationNotes: event.target.value } })}
                      rows={3}
                      maxLength={1200}
                      placeholder="Record questions to ask admissions, or steps you still need to complete..."
                      className="mt-2 w-full rounded-xl border bg-white p-3 text-sm"
                      style={{ borderColor: 'rgba(0,0,0,0.16)' }}
                    />
                    <div className="mt-3 rounded-xl p-3 text-xs" style={{ background: 'rgba(220,170,70,0.12)', color: 'var(--ok-ink)' }}>
                      <strong>Review checklist</strong>
                      <ul className="mt-2 list-disc space-y-1 pl-5">
                        <li>Confirm the exact qualification and campus on the institution's official website.</li>
                        <li>Verify current entry requirements and closing date.</li>
                        <li>Check required documents and application fees directly with admissions.</li>
                        <li>Keep identity documents and portal login details out of these notes.</li>
                      </ul>
                    </div>
                    <button onClick={() => onRemoveDraft(draft.id)} className="mt-4 cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold" style={{ borderColor: 'rgba(0,0,0,0.16)' }}>
                      Delete local draft
                    </button>
                  </article>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
