export interface SubjectCandidate {
  subject: string
  mark: number
}

/** Pick the strongest distinct language subjects without counting HL/FAL variants twice. */
export function selectDistinctLanguageSubjects<T extends SubjectCandidate>(
  marks: readonly T[],
  languageKeys: readonly string[],
  limit = 2,
): T[] {
  const keys = new Set(languageKeys)
  const usedFamilies = new Set<string>()
  const selected: T[] = []
  const ranked = [...marks]
    .filter((mark) => keys.has(mark.subject))
    .sort((a, b) => b.mark - a.mark)

  for (const mark of ranked) {
    const family = mark.subject.replace(/-(hl|fal)$/, '')
    if (usedFamilies.has(family)) continue
    selected.push(mark)
    usedFamilies.add(family)
    if (selected.length >= limit) break
  }
  return selected
}

/** Return the highest-scoring unselected subjects, preserving unique subject keys. */
export function selectBestOtherSubjects<T extends SubjectCandidate>(
  marks: readonly T[],
  alreadySelected: readonly T[],
  limit: number,
): T[] {
  const selected = new Set(alreadySelected.map((mark) => mark.subject))
  const results: T[] = []
  for (const mark of [...marks].sort((a, b) => b.mark - a.mark)) {
    if (selected.has(mark.subject)) continue
    results.push(mark)
    selected.add(mark.subject)
    if (results.length >= limit) break
  }
  return results
}
