const ITEMS = [
  '26 public universities · 26 configured APS/AP scoring methods',
  'University & faculty rules clearly scoped — never guessed',
  '519 official programme records from university prospectuses',
  'NSC pass estimator · bachelor, diploma & higher certificate',
  'Guidance grounded in official documents, never invented cutoffs',
]

export function Marquee() {
  const row = [...ITEMS, ...ITEMS]
  return (
    <div className="overflow-hidden border-y border-cocoa-700/15 bg-cocoa-800 py-3 text-cream-50" aria-label="Bokamoso data highlights">
      <div className="flex w-max animate-marquee gap-10 whitespace-nowrap px-5 text-xs font-semibold tracking-[0.12em] uppercase">
        {row.map((item, index) => (
          <span key={index} className="inline-flex items-center gap-10">
            <span>{item}</span>
            <span className="text-amber-300" aria-hidden>✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}
