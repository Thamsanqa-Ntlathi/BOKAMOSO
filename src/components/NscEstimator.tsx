import { useMemo, useState } from 'react'
import type { LearnerProfile } from '@/types'
import { SUBJECTS, subjectLabel } from '@/data/subjects'
import { estimateNscPatterns } from '@/lib/nsc'

const STATUS_STYLE = {
  'pattern-met': { label: 'Mark pattern met', bg: 'rgba(71,160,160,0.18)', fg: 'var(--ok-teal-deep)' },
  'review-required': { label: 'Review SBA / evidence', bg: 'rgba(220,170,70,0.22)', fg: 'var(--ok-ink)' },
  'pattern-not-met': { label: 'Not yet met on entered marks', bg: 'rgba(0,0,0,0.06)', fg: 'var(--ok-ink-soft)' },
}

export default function NscEstimator({ profile }: { profile: LearnerProfile }) {
  const markedLanguages = profile.subjects
    .filter((row) => typeof row.mark === 'number' && (row.subject.endsWith('-hl') || row.subject.endsWith('-fal')))
    .map((row) => row.subject)
  const markedKeys = useMemo(
    () => [...new Set(profile.subjects.filter((row) => typeof row.mark === 'number').map((row) => row.subject))],
    [profile.subjects],
  )
  const [loitSubject, setLoitSubject] = useState('')
  const [selected, setSelected] = useState<string[]>(() => markedKeys.slice(0, 7))

  const activeSelected = selected.filter((subject) => markedKeys.includes(subject))
  const effectiveSelected = activeSelected
  const toggle = (key: string) => {
    setSelected((current) => {
      const clean = current.filter((subject) => markedKeys.includes(subject))
      if (clean.includes(key)) return clean.filter((subject) => subject !== key)
      if (clean.length >= 7) return [...clean.slice(1), key]
      return [...clean, key]
    })
  }
  const result = useMemo(
    () => estimateNscPatterns(profile, { loitSubject, packageSubjects: effectiveSelected }),
    [profile, loitSubject, effectiveSelected],
  )

  return (
    <section id="nsc-planner" className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
      <p className="label-caps">National NSC planner</p>
      <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight md:text-5xl">Certificate &amp; endorsement patterns — separate from APS</h2>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
        This estimates national Higher Certificate, Diploma and Bachelor’s admission patterns from the official DBE rules. Each university still applies its own APS/AP/AS formula, compulsory subjects, NBTs and selection rules.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-3xl bg-white/80 p-6" style={{ border: '1px solid rgba(0,0,0,0.08)' }}>
          <label htmlFor="nsc-loit" className="block text-sm font-semibold">Language of learning and teaching at your intended institution (LOIT)</label>
          <p className="mt-1 text-xs" style={{ color: 'var(--ok-ink-soft)' }}>Choose this explicitly — English is not assumed. Your chosen LOIT must be inside the selected seven subjects.</p>
          <select id="nsc-loit" value={loitSubject} onChange={(e) => setLoitSubject(e.target.value)} className="mt-3 w-full rounded-xl border bg-white px-4 py-3 text-sm">
            <option value="">Choose your LOIT explicitly…</option>
            {markedLanguages.map((key) => <option key={key} value={key}>{subjectLabel(key)} ({profile.subjects.find((row) => row.subject === key)?.mark}%)</option>)}
          </select>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold">Seven-subject NSC package ({effectiveSelected.length}/7 selected)</p>
            <button type="button" onClick={() => setSelected(markedKeys.slice(0, 7))} className="text-xs font-semibold underline" style={{ color: 'var(--ok-indigo)' }}>Use first seven marked</button>
          </div>
          {markedKeys.length > 7 && <p className="mt-1 text-xs" style={{ color: 'var(--ok-amber-deep)' }}>You entered more than seven subjects. Selecting an eighth replaces the earliest selected row; confirm your actual NSC package with your school.</p>}
          <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
            {SUBJECTS.filter((subject) => markedKeys.includes(subject.key)).map((subject) => {
              const checked = effectiveSelected.includes(subject.key)
              return (
                <label key={subject.key} className="flex cursor-pointer items-center justify-between rounded-xl border bg-white px-3 py-2 text-sm">
                  <span className="flex items-center gap-2">
                    <input type="checkbox" checked={checked} onChange={() => toggle(subject.key)} />
                    {subject.label}
                  </span>
                  <span className="font-semibold">{profile.subjects.find((row) => row.subject === subject.key)?.mark}%</span>
                </label>
              )
            })}
          </div>
        </div>

        <div className="space-y-3" aria-live="polite">
          <div className="rounded-2xl bg-black/[0.04] p-4 text-sm font-semibold">{result.highestPattern}{result.provisional ? ' · Provisional school marks' : ''}</div>
          {result.categories.length > 0 ? result.categories.map((category) => {
            const style = STATUS_STYLE[category.status]
            return (
              <article key={category.id} className="rounded-2xl border bg-white/80 p-5" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold">{category.label}</h3>
                  <span className="rounded-full px-3 py-1 text-xs font-bold" style={{ background: style.bg, color: style.fg }}>{style.label}</span>
                </div>
                <ul className="mt-3 space-y-1 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
                  {category.reasons.map((reason) => <li key={reason}>• {reason}</li>)}
                </ul>
              </article>
            )
          }) : (
            <div className="rounded-2xl bg-white/80 p-5 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
              {result.notices[0]}
            </div>
          )}
          {result.validation === 'review-required' && result.notices[0] && result.categories.length === 0 && (
            <p className="rounded-xl bg-amber-50 p-3 text-xs">{result.notices[1]}</p>
          )}
          <div className="rounded-2xl bg-white/70 p-4 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)' }}>
            {result.notices.map((notice) => <p key={notice} className="mt-1 first:mt-0">{notice}</p>)}
            <div className="mt-3 flex flex-wrap gap-4 font-semibold" style={{ color: 'var(--ok-indigo)' }}>
              <a href={result.sources.dbe2024Report} target="_blank" rel="noreferrer" className="underline">DBE 2024 NSC Examination Report ↗</a>
              <a href={result.sources.policy} target="_blank" rel="noreferrer" className="underline">Minimum Admission Requirements policy ↗</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
