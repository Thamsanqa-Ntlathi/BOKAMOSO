/** Keep wizard navigation sequential and prevent progress tabs bypassing validation. */
export function canNavigateToStep(
  currentStep: number,
  targetStep: number,
  canAdvance: boolean,
): boolean {
  if (!Number.isInteger(currentStep) || !Number.isInteger(targetStep)) return false
  if (currentStep < 0 || currentStep > 2 || targetStep < 0 || targetStep > 2) return false
  if (targetStep <= currentStep) return true
  if (targetStep !== currentStep + 1) return false
  return canAdvance
}

/** Six distinct marks including English are the minimum to enter institution selection. */
export function canContinueFromMarks(
  completedSubjectCount: number,
  hasEnglish: boolean,
  profileValid: boolean,
): boolean {
  return profileValid && hasEnglish && Number.isInteger(completedSubjectCount) && completedSubjectCount >= 6
}
