import assert from 'node:assert/strict'
import test from 'node:test'
import { selectBestOtherSubjects, selectDistinctLanguageSubjects } from '../src/lib/aps-baskets.ts'

const LANGUAGES = ['english-hl','english-fal','afrikaans-hl','afrikaans-fal','sepedi-hl','sepedi-fal']

test('language basket never counts Home Language and FAL variants as separate languages', () => {
  const marks = [
    { subject: 'english-hl', mark: 91 },
    { subject: 'english-fal', mark: 88 },
    { subject: 'afrikaans-fal', mark: 76 },
    { subject: 'sepedi-hl', mark: 70 },
  ]
  assert.deepEqual(
    selectDistinctLanguageSubjects(marks, LANGUAGES, 2).map((item) => item.subject),
    ['english-hl','afrikaans-fal'],
  )
})

test('language basket selects the best available distinct languages, not input order', () => {
  const marks = [
    { subject: 'sepedi-hl', mark: 61 },
    { subject: 'afrikaans-fal', mark: 84 },
    { subject: 'english-fal', mark: 79 },
  ]
  assert.deepEqual(
    selectDistinctLanguageSubjects(marks, LANGUAGES, 2).map((item) => item.subject),
    ['afrikaans-fal','english-fal'],
  )
})

test('three-other-subject basket excludes required slots and does not duplicate a subject key', () => {
  const marks = [
    { subject: 'maths', mark: 95 },
    { subject: 'life-sciences', mark: 90 },
    { subject: 'physical-sciences', mark: 85 },
    { subject: 'accounting', mark: 80 },
    { subject: 'geography', mark: 70 },
    { subject: 'history', mark: 65 },
  ]
  const fixed = [{ subject: 'maths', mark: 95 }]
  assert.deepEqual(
    selectBestOtherSubjects(marks, fixed, 3).map((item) => item.subject),
    ['life-sciences','physical-sciences','accounting'],
  )
})
