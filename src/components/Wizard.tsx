import { useMemo, useState } from 'react'
import type { LearnerProfile, SubjectMark, University } from '@/types'
import { SUBJECTS, PROVINCES, INTERESTS, subjectLabel } from '@/data/subjects'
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

  const markedNscSubjects = profile.subjects.filter(
    (s) => !s.subject.startsWith('ap-') && typeof s.mark === 'number' && s.mark >= 0,
  )
  const marksCount = new Set(markedNscSubjects.map((s) => s.subject)).size
  const selectedNscCertificateSubjects = new Set(
    (profile.nscCertificateSubjects ?? []).filter((key) => markedNscSubjects.some((s) => s.subject === key)),
  )
  const hasEnglish = profile.subjects.some(
    (s) => (s.subject === 'english-hl' || s.subject === 'english-fal') && typeof s.mark === 'number' && s.mark >= 0,
  )

  const toggleNscCertificateSubject = (key: string) => {
    const next = new Set(selectedNscCertificateSubjects)
    if (next.has(key)) {
      next.delete(key)
    } else if (next.size < 7) {
      next.add(key)
    }
    update({ nscCertificateSubjects: Array.from(next) })
  }

  const canNext = useMemo(() => {
    if (step === 0) return true
    if (step === 1) return marksCount >= 2 && hasEnglish
    return selected.length > 0
  }, [step, marksCount, hasEnglish, selected.length])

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
            {STEPS.map((label, i) => (
              <button
                key={label}
                role="tab"
                aria-selected={i === step}
                aria-label={label}
                onClick={() => setStep(i)}
                className="h-2.5 cursor-pointer rounded-full transition-all"
                style={{
                  width: i === step ? 32 : 12,
                  background: i <= step ? 'var(--ok-ink)' : 'var(--ok-border, #ddd6c6)',
                }}
              />
            ))}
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
                  style={{ borderColor: 'var(--ok-border, #ddd6c6)' }}
                />
              </div>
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
                  Province
                </label>
                <select
                  id="w-province"
                  value={profile.province}
                  onChange={(e) => update({ province: e.target.value })}
                  className="mt-2 w-full cursor-pointer rounded-xl border bg-white/70 px-4 py-3 text-base outline-none"
                  style={{ borderColor: 'var(--ok-border, #ddd6c6)' }}
                >
                  <option value="">Choose your province…</option>
                  {PROVINCES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <div className="mt-6">
                <label htmlFor="w-school-quintile" className="label-caps">
                  Public school quintile (optional)
                </label>
                <select
                  id="w-school-quintile"
                  value={profile.schoolQuintile ?? ''}
                  onChange={(e) => update({ schoolQuintile: e.target.value as LearnerProfile['schoolQuintile'] })}
                  className="mt-2 w-full cursor-pointer rounded-xl border bg-white/70 px-4 py-3 text-base outline-none"
                  style={{ borderColor: 'var(--ok-border, #ddd6c6)' }}
                >
                  <option value="">Not sure / prefer not to say</option>
                  {(['1', '2', '3', '4', '5'] as const).map((q) => (
                    <option key={q} value={q}>Quintile {q}</option>
                  ))}
                </select>
                <p className="mt-2 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
                  Only used for university calculations that publish a school-quintile adjustment. You can leave this blank.
                </p>
              </div>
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
            <p className="max-w-2xl" style={{ color: 'var(--ok-ink-soft)' }}>
              Enter your NSC subject percentages as they appear on your report. Include Life Orientation — some
              universities count it. English is required for the university comparisons.
            </p>
            <p className="mt-2 max-w-2xl text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
              IEB Further Studies results (Afrikaans, English, Mathematics or Physics) are separate from your seven NSC subjects.
              They may count towards Wits APS, but they never replace an NSC subject or count towards your NSC certificate-pass estimate.
            </p>
            <div className="mt-6 space-y-3">
              {profile.subjects.map((row, i) => (
                <div
                  key={i}
                  className="flex flex-col gap-3 rounded-2xl bg-white/70 p-4 shadow-sm sm:flex-row sm:items-center"
                >
                  <select
                    aria-label="Subject"
                    value={row.subject}
                    onChange={(e) => setSubject(i, { subject: e.target.value })}
                    className="min-w-0 flex-1 cursor-pointer rounded-lg border bg-white px-3 py-2.5 text-sm outline-none sm:text-base"
                    style={{ borderColor: 'var(--ok-border, #ddd6c6)' }}
                  >
                    {SUBJECTS.filter(
                      (s) => s.key === row.subject || !profile.subjects.some((r, j) => j !== i && r.subject === s.key),
                    ).map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      aria-label={`${subjectLabel(row.subject)} mark`}
                      value={typeof row.mark === 'number' ? row.mark : 0}
                      onChange={(e) => setSubject(i, { mark: Number(e.target.value) })}
                      className="w-32 accent-[#47A0A0] sm:w-40"
                    />
                    <div className="relative w-24">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        aria-label={`${subjectLabel(row.subject)} mark in percent`}
                        value={row.mark === '' ? '' : row.mark}
                        placeholder="—"
                        onChange={(e) => {
                          const v = e.target.value
                          setSubject(i, { mark: v === '' ? '' : Math.min(100, Math.max(0, Number(v))) })
                        }}
                        className="w-full rounded-lg border bg-white px-3 py-2.5 text-center text-sm outline-none"
                        style={{ borderColor: 'var(--ok-border, #ddd6c6)' }}
                      />
                      <span className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                        %
                      </span>
                    </div>
                    {profile.subjects.length > 1 && (
                      <button
                        onClick={() => removeSubject(i)}
                        aria-label={`Remove ${subjectLabel(row.subject)}`}
                        className="cursor-pointer rounded-full p-2 text-lg leading-none transition-colors hover:bg-black/10"
                        style={{ color: 'var(--ok-ink-soft)' }}
                      >
                        ×
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {markedNscSubjects.length > 7 && (
              <div className="mt-6 rounded-2xl border bg-white/75 p-5" style={{ borderColor: 'var(--ok-border, #ddd6c6)' }}>
                <p className="label-caps">Confirm your NSC certificate subjects</p>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
                  You entered {markedNscSubjects.length} NSC subjects. Select the seven subjects registered for your NSC certificate package.
                  Additional subjects can still be considered by universities where their published scoring rules allow them.
                </p>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {markedNscSubjects.map((subject) => {
                    const checked = selectedNscCertificateSubjects.has(subject.subject)
                    const atLimit = selectedNscCertificateSubjects.size >= 7
                    return (
                      <label key={subject.subject} className="flex cursor-pointer items-center gap-3 rounded-xl bg-white px-3 py-2.5 text-sm">
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={!checked && atLimit}
                          onChange={() => toggleNscCertificateSubject(subject.subject)}
                          className="h-4 w-4 accent-[#47A0A0]"
                        />
                        <span className="flex-1">{subjectLabel(subject.subject)}</span>
                        <span className="text-xs" style={{ color: 'var(--ok-ink-soft)' }}>{subject.mark}%</span>
                      </label>
                    )
                  })}
                </div>
                <p className="mt-3 text-sm font-semibold" style={{ color: selectedNscCertificateSubjects.size === 7 ? 'var(--ok-teal-deep)' : 'var(--ok-coral)' }}>
                  {selectedNscCertificateSubjects.size} of 7 certificate subjects selected
                </p>
                <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                  Select exactly the seven on your official NSC registration or statement of results. Bokamoso will not guess the certificate package.
                </p>
              </div>
            )}
            {profile.subjects.length < SUBJECTS.length && (
              <button
                onClick={addSubject}
                className="mt-4 cursor-pointer rounded-full border-2 border-dashed px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-white/60"
                style={{ borderColor: 'rgba(0,0,0,0.2)', color: 'var(--ok-ink)' }}
              >
                + Add a subject
              </button>
            )}
            {!canNext && (
              <p className="mt-3 text-sm font-medium" style={{ color: 'var(--ok-coral)' }}>
                Add English plus at least one more subject mark to continue.
              </p>
            )}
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
                      boxShadow: active ? '0 12px 30px -12px rgba(36,37,31,0.35)' : 'none',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-2xl font-semibold">{uni.short}</span>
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
                    <p className="mt-1 text-sm font-medium">{uni.name}</p>
                    <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>
                      {uni.city} · {uni.province}
                    </p>
                    <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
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
