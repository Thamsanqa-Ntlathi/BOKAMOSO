export interface NwuMark {
  subject: string
  mark: number
}

export interface NwuApsCalculation {
  total: number
  counted: { subject: string; mark: number; points: number }[]
  excluded: { subject: string; mark: number; reason: string }[]
}

const band7 = (pct: number): number =>
  pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 1

/**
 * NWU 2027 Grade 12 prospectus: six best NSC subjects, excluding Life Orientation.
 * The programme-specific subject requirements are evaluated separately.
 */
export function calculateNwuAps(marks: NwuMark[]): NwuApsCalculation {
  const eligible = marks
    .filter((mark) => mark.subject !== 'life-orientation' && !mark.subject.startsWith('ap-'))
    .sort((a, b) => b.mark - a.mark)
  const selected = eligible.slice(0, 6)
  const selectedSubjects = new Set(selected.map((mark) => mark.subject))
  const counted = selected.map((mark) => ({
    subject: mark.subject,
    mark: mark.mark,
    points: band7(mark.mark),
  }))
  const excluded = marks
    .filter((mark) => !selectedSubjects.has(mark.subject))
    .map((mark) => ({
      subject: mark.subject,
      mark: mark.mark,
      reason: mark.subject === 'life-orientation'
        ? 'Life Orientation is excluded from NWU APS'
        : mark.subject.startsWith('ap-')
          ? 'Advanced Programme subjects are not part of the six-subject NSC APS in this profile'
          : 'Outside the six highest subjects',
    }))

  return {
    total: counted.reduce((sum, item) => sum + item.points, 0),
    counted,
    excluded,
  }
}
