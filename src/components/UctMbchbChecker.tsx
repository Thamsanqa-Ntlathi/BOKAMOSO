import { useMemo, useState } from 'react'
import type { LearnerProfile } from '@/types'
import { UNIVERSITY_MAP } from '@/data/universities'
import { calculateUctFacultyScore } from '@/lib/uct-scoring'
import { evaluateUct2027Mbchb } from '@/lib/uct-mbchb-selection'
import type { UctNbtLevel, UctRedressCategory, UctSelectionBand } from '@/lib/uct-mbchb-selection'

interface Props { profile: LearnerProfile }

const levels: UctNbtLevel[] = ['basic', 'intermediate', 'proficient']
const fieldClass = 'mt-1 w-full rounded-xl border bg-white px-3 py-2 text-sm'

function NumberField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className="block text-xs font-semibold">{label}<input className={fieldClass} type="number" min="0" max="100" value={value} onChange={(event) => onChange(event.target.value)} placeholder="0–100" /></label>
}

export default function UctMbchbChecker({ profile }: Props) {
  const [band, setBand] = useState<UctSelectionBand>('A')
  const [bandConfirmed, setBandConfirmed] = useState(false)
  const [academicLiteracy, setAcademicLiteracy] = useState('')
  const [quantitativeLiteracy, setQuantitativeLiteracy] = useState('')
  const [nbtMathematics, setNbtMathematics] = useState('')
  const [alLevel, setAlLevel] = useState<UctNbtLevel | ''>('')
  const [qlLevel, setQlLevel] = useState<UctNbtLevel | ''>('')
  const [mathsLevel, setMathsLevel] = useState<UctNbtLevel | ''>('')
  const [factor, setFactor] = useState('')
  const [redressCategory, setRedressCategory] = useState<UctRedressCategory | ''>('')
  const [redressConfirmed, setRedressConfirmed] = useState(false)

  const hasNbtPercentages = academicLiteracy.trim() !== '' && quantitativeLiteracy.trim() !== '' && nbtMathematics.trim() !== ''
  const score = useMemo(() => calculateUctFacultyScore(
    UNIVERSITY_MAP.uct,
    profile,
    'health-sciences',
    ['maths', 'physical-sciences'],
    {
      ...(hasNbtPercentages ? { nbt: {
        academicLiteracy: Number(academicLiteracy),
        quantitativeLiteracy: Number(quantitativeLiteracy),
        mathematics: Number(nbtMathematics),
      } } : {}),
      ...(factor.trim() !== '' ? { disadvantageFactor: Number(factor) } : {}),
    },
  ), [profile, academicLiteracy, quantitativeLiteracy, nbtMathematics, factor, hasNbtPercentages])

  const result = useMemo(() => evaluateUct2027Mbchb({
    profile,
    scores: score,
    band,
    ...(alLevel && qlLevel && mathsLevel ? { nbtLevels: { academicLiteracy: alLevel, quantitativeLiteracy: qlLevel, mathematics: mathsLevel } } : {}),
    ...(band === 'C' && redressConfirmed && redressCategory ? { officiallyConfirmedRedressCategory: redressCategory } : {}),
  }), [profile, score, band, alLevel, qlLevel, mathsLevel, redressConfirmed, redressCategory])

  const statusLabel = !bandConfirmed ? 'Confirm selection band' : result.status === 'meets_published_minimums'
    ? 'All entered published minimums met'
    : result.status === 'does_not_meet_published_minimums'
      ? 'One or more published minimums not met'
      : 'More information required'

  return (
    <section className="mt-6 rounded-2xl border bg-white/80 p-5" style={{ borderColor: 'rgba(0,0,0,0.1)' }}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="label-caps">Programme-specific screening</p><h4 className="font-display mt-1 text-xl font-semibold">UCT MBChB · 2027 criteria</h4></div>
        <span className="rounded-full px-3 py-1 text-xs font-bold" style={{ background: result.status === 'meets_published_minimums' ? 'rgba(71,160,160,0.15)' : 'rgba(0,0,0,0.06)' }}>{statusLabel}</span>
      </div>
      <p className="mt-2 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>Enter NBT component percentages and proficiency levels from the official NBT statement. Select a band only if it has been confirmed by UCT.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="block text-xs font-semibold">Selection band<select className={fieldClass} value={band} onChange={(event) => setBand(event.target.value as UctSelectionBand)}><option value="A">Band A</option><option value="B">Band B</option><option value="C">Band C</option></select><span className="mt-2 flex items-start gap-2 font-normal"><input type="checkbox" checked={bandConfirmed} onChange={(event) => setBandConfirmed(event.target.checked)} /><span>I confirm this selection band was communicated by UCT.</span></span></label>
        <NumberField label="NBT Academic Literacy (%)" value={academicLiteracy} onChange={setAcademicLiteracy} />
        <NumberField label="NBT Quantitative Literacy (%)" value={quantitativeLiteracy} onChange={setQuantitativeLiteracy} />
        <NumberField label="NBT Mathematics (%)" value={nbtMathematics} onChange={setNbtMathematics} />
        {([
          ['Academic Literacy level', alLevel, setAlLevel],
          ['Quantitative Literacy level', qlLevel, setQlLevel],
          ['NBT Mathematics level', mathsLevel, setMathsLevel],
        ] as const).map(([label, value, setter]) => (
          <label key={label} className="block text-xs font-semibold">{label}<select className={fieldClass} value={value} onChange={(event) => setter(event.target.value as UctNbtLevel | '')}><option value="">Select from NBT statement</option>{levels.map((level) => <option key={level} value={level}>{level}</option>)}</select></label>
        ))}
        <NumberField label="Official UCT disadvantage factor (%) — optional" value={factor} onChange={setFactor} />
      </div>
      {band === 'C' && (
        <div className="mt-4 rounded-xl bg-black/[0.035] p-3">
          <label className="block text-xs font-semibold">UCT-confirmed redress category<select className={fieldClass} value={redressCategory} onChange={(event) => { setRedressCategory(event.target.value as UctRedressCategory | ''); setRedressConfirmed(false) }}><option value="">Not confirmed</option><option value="1">Category 1</option><option value="2">Category 2</option><option value="3-4">Category 3–4</option></select></label>
          <label className="mt-3 flex items-start gap-2 text-xs"><input type="checkbox" checked={redressConfirmed} onChange={(event) => setRedressConfirmed(event.target.checked)} /><span>I confirm this category was formally communicated by UCT. BOKAMOSO does not determine redress categories.</span></label>
        </div>
      )}
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl bg-black/[0.035] p-3 text-sm"><span className="text-xs" style={{ color: 'var(--ok-ink-soft)' }}>Calculated FPS</span><p className="font-display text-2xl font-semibold">{score.fps ?? 'Incomplete'} / 900</p></div>
        <div className="rounded-xl bg-black/[0.035] p-3 text-sm"><span className="text-xs" style={{ color: 'var(--ok-ink-soft)' }}>Calculated WPS</span><p className="font-display text-2xl font-semibold">{score.wps ?? 'Not supplied'} / 900</p></div>
      </div>
      {!bandConfirmed ? <p className="mt-4 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>Confirm the selection band with UCT before interpreting programme thresholds.</p> : <ul className="mt-4 space-y-2 text-sm">
        {result.checks.map((check) => <li key={check.label} className="flex gap-2"><span aria-hidden="true">{check.passed === null ? '○' : check.passed ? '✓' : '×'}</span><span><strong>{check.label}</strong><span className="block text-xs" style={{ color: 'var(--ok-ink-soft)' }}>{check.detail}</span></span></li>)}
      </ul>}
      <p className="mt-4 border-t pt-3 text-xs leading-relaxed" style={{ color: 'var(--ok-ink-soft)', borderColor: 'rgba(0,0,0,0.08)' }}>{result.warning}</p>
    </section>
  )
}
