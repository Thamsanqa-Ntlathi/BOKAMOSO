const ITEMS = [
  '26 public universities · 26 configured APS/AP methods',
  'University & faculty rules clearly scoped — never guessed',
  'UCT counts every percentage',
  'Wits includes LO in its seven-subject score',
  'UKZN & NWU award 8 points for 90%+',
  'CUT and UFS add a Life Orientation component',
  'TVET routes across all 50 public colleges',
]

export default function Marquee() {
  const row = [...ITEMS, ...ITEMS]
  return (
    <div
      aria-hidden
      className="overflow-hidden py-3"
      style={{ background: 'linear-gradient(90deg, var(--ok-ink), var(--ok-teal-deep) 55%, var(--ok-ink))' }}
    >
      <div className="animate-marquee flex w-max items-center gap-10">
        {row.map((item, i) => (
          <span
            key={i}
            className="whitespace-nowrap text-sm font-semibold uppercase tracking-[0.14em]"
            style={{ color: 'var(--ok-paper)' }}
          >
            {item}
            <span className="mx-5" style={{ color: 'var(--ok-amber)' }}>
              ✦
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}
