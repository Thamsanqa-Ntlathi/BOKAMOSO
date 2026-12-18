export interface UpMark {
  subject: string
  mark: number
}

export interface UpApsCalculation {
  total: number
  counted: { subject: string; mark: number; points: number }[]
  excluded: { subject: string; mark: number; reason: string }[]
}

const band7 = (pct: number): number =>
  pct >= 80 ? 7 : pct >= 70 ? 6 : pct >= 60 ? 5 : pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : 1

/**
 * UP 2027: six highest recognised 20-credit subjects on the NSC 1–7 scale.
 * Life Orientation (10 credits) and AP subjects are excluded.
 * Required programme subjects are evaluated separately by course matching.
 */
export function calculateUpAps(marks: UpMark[]): UpApsCalculation {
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
        ? 'Life Orientation is a 10-credit subject and is excluded at UP'
        : mark.subject.startsWith('ap-')
          ? 'Advanced Programme subjects are excluded at UP'
          : 'Outside the six highest recognised 20-credit subjects',
    }))

  return {
    total: counted.reduce((sum, item) => sum + item.points, 0),
    counted,
    excluded,
  }
}
