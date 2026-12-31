import { useMemo, useState } from 'react'
import type { LearnerProfile, SubjectMark, University } from '@/types'
import { SUBJECTS, PROVINCES, INTERESTS, subjectLabel } from '@/data/subjects'
import { getProfileInputIssue } from '@/lib/aps'
import { UNIVERSITIES } from '@/data/universities'

interface Props {
  profile: LearnerProfile
  update: (patch: Partial<LearnerProfile>) => void
  selected: string[]
  setSelected: (ids: string[]) => void
  onComplete: () => void
}

const STEPS = ['About you', 'Your marks', 'Institutions'] as const

export default function Wizard({ profile, update, selected, setSelected, onComplete }: Props) {
  const [step, setStep] = useState(0)

  const hasEnteredMark = (mark: number | '') =>
    typeof mark === 'number' && Number.isFinite(mark) && mark >= 0 && mark <= 100
  const marksCount = profile.subjects.filter((s) => hasEnteredMark(s.mark)).length
  const hasEnglish = profile.subjects.some(
    (s) => (s.subject === 'english-hl' || s.subject === 'english-fal') && hasEnteredMark(s.mark),
  )
  const profileInputIssue = getProfileInputIssue(profile)

  const canNext = useMemo(() => {
    if (step === 0) return true
    if (step === 1) return !profileInputIssue && marksCount >= 6 && hasEnglish
    return selected.length > 0
  }, [step, marksCount, hasEnglish, selected.length, profileInputIssue])

  const setSubject = (index: number, patch: Partial<SubjectMark>) => {
    const subjects = profile.subjects.map((s, i) => (i === index ? { ...s, ...patch } : s))
    update({ subjects })
  }

  const addSubject = () => {
    const used = new Set(profile.subjects.map((s) => s.subject))
    const next = SUBJECTS.find((s) => !used.has(s.key))
    if (next) update({ subjects: [...profile.subjects, { subject: next.key, mark: '' }] })
  }

  const removeSubject = (index: number) => {
    update({ subjects: profile.subjects.filter((_, i) => i !== index) })
  }

  const toggleUni = (id: string) =>
    setSelected(selected.includes(id) ? selected.filter((u) => u !== id) : [...selected, id])

  const stepTint = ['section-tint-edu', 'section-tint-admit', 'section-tint-support'][step]

  return (
    <section id="wizard" className={`${stepTint} scroll-mt-6 border-y`} style={{ borderColor: 'transparent' }}>
      <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label-caps">Step {step + 1} of 3</p>
            <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight md:text-5xl">
              {STEPS[step]}
            </h2>
          </div>
          <div className="flex gap-2" role="tablist" aria-label="Progress">
            {STEPS.map((label, i) => {
              const canOpenStep = i <= step || (i === step + 1 && canNext)
              return (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={i === step}
                  aria-label={label}
                  aria-disabled={!canOpenStep}
                  disabled={!canOpenStep}
                  onClick={() => canOpenStep && setStep(i)}
                  className="h-2.5 cursor-pointer rounded-full transition-all disabled:cursor-not-allowed disabled:opacity-40"
                  style={{
                    width: i === step ? 32 : 12,
                    background: i <= step ? 'var(--ok-ink)' : 'var(--ok-border)',
                  }}
                />
              )
            })}
          </div>
        </div>

        {/* ── Step 0: About you ── */}
        {step === 0 && (
          <div className="animate-rise mt-10 grid gap-8 md:grid-cols-2">
            <div className="space-y-6">
              <div>
                <label htmlFor="w-name" className="label-caps">
                  First name (optional)
                </label>
                <input
                  id="w-name"
                  value={profile.name}
                  onChange={(e) => update({ name: e.target.value })}
                  placeholder="What should we call you?"
                  className="mt-2 w-full rounded-xl border bg-white/70 px-4 py-3 text-base outline-none focus:border-[var(--ok-indigo)]"
                  style={{ borderColor: 'var(--ok-border)' }}
                />
              </div>
              <p
                role="note"
                className="rounded-xl border px-4 py-3 text-xs leading-relaxed"
                style={{ borderColor: 'rgba(86,51,110,0.20)', background: 'rgba(234,223,237,0.95)', color: 'var(--ok-ink-soft)' }}
              >
                Your profile, including your marks, is saved in this browser on this device. It is not synced to a Bokamoso account. Use “Start over” to clear the saved profile, and avoid saving your marks on a shared device.
              </p>
              <div>
                <span className="label-caps">Which results are you entering?</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(
                    [
                      ['11', 'Grade 11 final — for provisional offers'],
                      ['12', 'Grade 12 (current)'],
                      ['matriculated', 'Matric results, done'],
                    ] as const
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      onClick={() => update({ grade: value })}
                      aria-pressed={profile.grade === value}
                      className="cursor-pointer rounded-full border-2 px-5 py-2.5 text-sm font-medium transition-colors"
                      style={{
                        borderColor: profile.grade === value ? 'var(--ok-ink)' : 'transparent',
                        background: profile.grade === value ? 'var(--ok-ink)' : 'rgba(255,255,255,0.6)',
                        color: profile.grade === value ? 'var(--ok-cream)' : 'var(--ok-ink)',
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
                  Universities make provisional offers on final Grade 11 marks — enter those if you’re in Grade 11.
                </p>
              </div>
              <div>
                <label htmlFor="w-province" className="label-caps">
                  Province (optional)
                </label>
                <select
                  id="w-province"
                  value={profile.province}
                  onChange={(e) => update({ province: e.target.value })}
                  className="mt-2 w-full cursor-pointer rounded-xl border bg-white/70 px-4 py-3 text-base outline-none"
                  style={{ borderColor: 'var(--ok-border)' }}
                >
                  <option value="">Choose your province…</option>
                  {PROVINCES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <details className="rounded-2xl border bg-white/45 p-4" style={{ borderColor: 'var(--ok-border)' }}>
                <summary className="cursor-pointer text-sm font-semibold">Optional: extra admission information</summary>
                <div className="mt-4">
                  <label htmlFor="w-school-quintile" className="label-caps">Public school quintile</label>
                  <select
                    id="w-school-quintile"
                    value={profile.schoolQuintile ?? 'unknown'}
                    onChange={(e) => update({ schoolQuintile: e.target.value as LearnerProfile['schoolQuintile'] })}
                    className="mt-2 w-full cursor-pointer rounded-xl border bg-white px-4 py-3 text-base outline-none"
                    style={{ borderColor: 'var(--ok-border)' }}
                  >
                    <option value="unknown">I’m not sure / Skip this</option>
                    <option value="q1-q3">Public school — Quintile 1, 2 or 3</option>
                    <option value="q4-q5">Public school — Quintile 4 or 5</option>
                    <option value="private-or-other">Independent school / other</option>
                  </select>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
                    This is only used for a specific NMU Applicant Score adjustment. If you are unsure, leave the default.
                  </p>
                </div>
              </details>
            </div>
            <div>
              <span className="label-caps">What excites you? (pick any)</span>
              <div className="mt-3 flex flex-wrap gap-2">
                {INTERESTS.map((interest) => {
                  const active = profile.interests.includes(interest)
                  return (
                    <button
                      key={interest}
                      onClick={() =>
                        update({
                          interests: active
                            ? profile.interests.filter((i) => i !== interest)
                            : [...profile.interests, interest],
                        })
                      }
                      aria-pressed={active}
                      className="cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition-all hover:-translate-y-0.5"
                      style={{
                        borderColor: active ? 'var(--ok-teal-deep)' : 'rgba(0,0,0,0.15)',
                        background: active ? 'var(--ok-teal)' : 'rgba(255,255,255,0.6)',
                        color: active ? '#fff' : 'var(--ok-ink)',
                      }}
                    >
                      {interest}
                    </button>
                  )
                })}
              </div>
              <p className="mt-4 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
                Your interests nudge course suggestions — everything stays editable.
              </p>
            </div>
          </div>
        )}

        {/* ── Step 1: Marks ── */}
        {step === 1 && (
          <div className="animate-rise mt-10">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4" style={{ background: 'rgba(255,255,255,.72)', border: '1px solid var(--ok-border)' }}>
              <div>
                <p className="text-sm font-semibold">Your subject results</p>
                <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>Choose each subject and type the percentage from your report.</p>
              </div>
              <span className="rounded-full px-3 py-1.5 text-xs font-bold" style={{ background: 'var(--ok-ink)', color: 'var(--ok-paper)' }}>{marksCount} / 6 marks entered</span>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {profile.subjects.map((row, i) => (
                <div key={row.subject} className="min-w-0 rounded-2xl border bg-white/80 p-3 shadow-sm sm:p-4" style={{ borderColor: 'var(--ok-border)' }}>
                  <label htmlFor={`subject-${i}`} className="mb-2 block text-xs font-semibold" style={{ color: 'var(--ok-ink-soft)' }}>Subject {i + 1}</label>
                  <div className="flex min-w-0 flex-col gap-2 md:flex-row md:items-center">
                    <select
                      aria-label={`Subject ${i + 1}`}
                      value={row.subject}
                      onChange={(e) => setSubject(i, { subject: e.target.value })}
                      className="w-full min-w-0 flex-1 rounded-xl border bg-white px-3 py-3 text-base font-semibold outline-none"
                      style={{ borderColor: 'var(--ok-border)', color: '#172554' }}
                    >
                      {SUBJECTS.filter((subject) => subject.key === row.subject || !profile.subjects.some((r, j) => j !== i && r.subject === subject.key)).map((subject) => (
                        <option key={subject.key} value={subject.key}>{subject.label}</option>
                      ))}
                    </select>
                    <div className="flex min-w-0 items-center gap-2">
                      <div className="flex w-32 shrink-0 items-center rounded-xl border bg-white px-3 shadow-sm focus-within:ring-2 focus-within:ring-[var(--ok-indigo)] md:w-28" style={{ borderColor: 'var(--ok-border)' }}>
                        <input
                          id={`subject-${i}`}
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={100}
                          step={1}
                          aria-label={`${subjectLabel(row.subject)} mark in percent`}
                          value={row.mark === '' ? '' : row.mark}
                          placeholder="—"
                          autoComplete="off"
                          onChange={(e) => {
                            const value = e.target.value
                            setSubject(i, { mark: value === '' ? '' : Number(value) })
                          }}
                          className="min-w-0 w-full border-0 bg-transparent px-0 py-3 text-center text-xl font-extrabold outline-none"
                          style={{ color: '#172554', WebkitTextFillColor: '#172554', caretColor: '#172554', backgroundColor: 'transparent' }}
                        />
                        <span className="pl-2 text-sm font-extrabold" style={{ color: '#56336E' }}>%</span>
                      </div>
                      {profile.subjects.length > 1 && (
                        <button type="button" onClick={() => removeSubject(i)} aria-label={`Remove ${subjectLabel(row.subject)}`} className="rounded-full px-2 py-2 text-lg hover:bg-black/5" style={{ color: 'var(--ok-ink-soft)' }}>×</button>
                      )}
                    </div>
                  </div>
                  {row.mark !== '' && (
                    <p className="mt-2 text-xs font-bold" style={{ color: '#287C70' }} aria-live="polite">
                      Entered: {row.mark}%
                    </p>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>Tip: enter a whole percentage from 0 to 100. Life Orientation is included because some institutions count it and others do not.</p>
            {profile.subjects.length < SUBJECTS.length && (
              <button
                onClick={addSubject}
                className="mt-4 cursor-pointer rounded-full border-2 border-dashed px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-white/60"
                style={{ borderColor: 'rgba(0,0,0,0.2)', color: 'var(--ok-ink)' }}
              >
                + Add a subject
              </button>
            )}
            {profileInputIssue ? (
              <p role="alert" className="mt-3 text-sm font-medium" style={{ color: 'var(--ok-coral)' }}>
                {profileInputIssue} Correct this entry before continuing. A genuine 0% is valid.
              </p>
            ) : !canNext ? (
              <p className="mt-3 text-sm font-medium" style={{ color: 'var(--ok-coral)' }}>
                Enter at least 6 different subjects including English to continue. You currently have {marksCount} valid marks; 0% and 100% are both valid.
              </p>
            ) : null}
          </div>
        )}

        {/* ── Step 2: Universities ── */}
        {step === 2 && (
          <div className="animate-rise mt-10">
            <p className="max-w-2xl" style={{ color: 'var(--ok-ink-soft)' }}>
              Pick the universities you’re considering — your marks will be scored{' '}
              <strong>their</strong> way. Select as many as you like to compare.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {UNIVERSITIES.map((uni: University) => {
                const active = selected.includes(uni.id)
                return (
                  <button
                    key={uni.id}
                    onClick={() => toggleUni(uni.id)}
                    aria-pressed={active}
                    className="cursor-pointer rounded-2xl border-2 p-5 text-left transition-all hover:-translate-y-1"
                    style={{
                      borderColor: active ? 'var(--ok-teal-deep)' : 'rgba(0,0,0,0.08)',
                      background: active ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.55)',
                      boxShadow: active ? '0 12px 30px -12px rgba(36,21,47,0.18)' : 'none',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-3xl font-extrabold leading-tight" style={{ color: '#172554' }}>{uni.short}</span>
                      <span
                        className="rounded-full px-2.5 py-1 text-xs font-bold"
                        style={{
                          background: active ? 'var(--ok-teal)' : 'rgba(0,0,0,0.06)',
                          color: active ? '#fff' : 'var(--ok-ink-soft)',
                        }}
                      >
                        {uni.scaleLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-base font-bold leading-snug" style={{ color: '#172554' }}>{uni.name}</p>
                    <p className="mt-1 text-sm font-semibold" style={{ color: '#475569' }}>
                      {uni.city} · {uni.province}
                    </p>
                    <p className="mt-3 text-sm font-medium leading-relaxed" style={{ color: '#475569' }}>
                      {uni.vibe}
                    </p>
                  </button>
                )
              })}
            </div>
            <div className="mt-6 rounded-2xl bg-black/[0.04] p-5 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
              <strong style={{ color: 'var(--ok-ink)' }}>TVET routes:</strong> Explore the public TVET college directory below. University APS and TVET entry requirements are assessed differently.
            </div>
          </div>
        )}

        {/* Nav */}
        <div className="mt-10 flex items-center justify-between">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="cursor-pointer rounded-full px-6 py-3 text-sm font-semibold transition-opacity disabled:opacity-0"
            style={{ color: 'var(--ok-ink-soft)' }}
          >
            ← Back
          </button>
          {step < 2 ? (
            <button
              onClick={() => canNext && setStep((s) => s + 1)}
              disabled={!canNext}
              className="cursor-pointer rounded-full px-8 py-3.5 text-sm font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
              style={{ background: 'var(--ok-ink)' }}
            >
              Continue →
            </button>
          ) : (
            <button
              onClick={() => canNext && onComplete()}
              disabled={!canNext}
              className="cursor-pointer rounded-full px-8 py-3.5 text-sm font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
              style={{ background: 'linear-gradient(120deg, var(--ok-amber-deep), var(--ok-coral))' }}
            >
              See my results →
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
