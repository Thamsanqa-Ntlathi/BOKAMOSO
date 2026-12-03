const ITEMS = [
  'Calculate your APS for 8 major universities',
  'UCT counts every percentage',
  'Wits rewards 60%+ in English & Maths',
  'UKZN & NWU award an 8th point for 90%+',
  'Stellenbosch averages your best subjects',
  'LO counts at Wits and UWC — nowhere else',
  'Grade 11 marks earn provisional offers',
]

export default function Marquee() {
  const row = [...ITEMS, ...ITEMS]
  return (
    <div
      aria-hidden
      className="overflow-hidden py-3"
      style={{ background: 'var(--ok-amber)' }}
    >
      <div className="animate-marquee flex w-max items-center gap-10">
        {row.map((item, i) => (
          <span
            key={i}
            className="whitespace-nowrap text-sm font-semibold uppercase tracking-[0.14em]"
            style={{ color: 'var(--ok-ink)' }}
          >
            {item}
            <span className="mx-5" style={{ color: 'var(--ok-ink-soft)' }}>
              ✦
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}
