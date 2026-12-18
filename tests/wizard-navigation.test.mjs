import test from 'node:test'
import assert from 'node:assert/strict'
import { canContinueFromMarks, canNavigateToStep } from '../src/lib/wizardNavigation.ts'

test('wizard can move back to earlier steps without validation', () => {
  assert.equal(canNavigateToStep(2, 1, false), true)
  assert.equal(canNavigateToStep(1, 0, false), true)
})

test('wizard only advances one step at a time', () => {
  assert.equal(canNavigateToStep(0, 2, true), false)
  assert.equal(canNavigateToStep(1, 2, true), true)
  assert.equal(canNavigateToStep(0, 1, true), true)
})

test('wizard cannot advance from marks to institutions until validation passes', () => {
  assert.equal(canNavigateToStep(1, 2, false), false)
  assert.equal(canNavigateToStep(1, 2, true), true)
})

test('wizard rejects invalid step indexes', () => {
  assert.equal(canNavigateToStep(-1, 0, true), false)
  assert.equal(canNavigateToStep(0, 3, true), false)
  assert.equal(canNavigateToStep(1.5, 2, true), false)
})

test('marks step requires six distinct valid marked subjects including English', () => {
  assert.equal(canContinueFromMarks(2, true, true), false)
  assert.equal(canContinueFromMarks(5, true, true), false)
  assert.equal(canContinueFromMarks(6, true, true), true)
  assert.equal(canContinueFromMarks(7, true, true), true)
})

test('marks step remains blocked for missing English or invalid profiles', () => {
  assert.equal(canContinueFromMarks(6, false, true), false)
  assert.equal(canContinueFromMarks(6, true, false), false)
  assert.equal(canContinueFromMarks(6.5, true, true), false)
})
