import test from 'node:test'
import assert from 'node:assert/strict'
import { matricPassType } from '../src/lib/nscPass.ts'

const multipleHomeLanguageProfile = (reverse = false) => {
  const subjects = [
    { subject: 'english-hl', mark: 30 },
    { subject: 'sepedi-hl', mark: 40 },
    { subject: 'setswana-fal', mark: 40 },
    { subject: 'maths', mark: 40 },
    { subject: 'life-orientation', mark: 30 },
    { subject: 'life-sciences', mark: 30 },
    { subject: 'geography', mark: 29 },
  ]
  return {
    name: 'Learner',
    grade: '12',
    admissionYear: '2027',
    province: 'Gauteng',
    interests: [],
    subjects: reverse ? [...subjects].reverse() : subjects,
  }
}

test('NSC estimate accepts multiple Home Languages when at least one reaches 40%', () => {
  const result = matricPassType(multipleHomeLanguageProfile())
  assert.equal(result.type, 'Review SBA evidence')
  assert.equal(result.qualifies, false)
  assert.match(result.detail, /cannot verify SBA evidence/)
})

test('NSC multiple-Home-Language estimate is independent of subject entry order', () => {
  const first = matricPassType(multipleHomeLanguageProfile())
  const reordered = matricPassType(multipleHomeLanguageProfile(true))
  assert.equal(reordered.type, first.type)
  assert.equal(reordered.qualifies, first.qualifies)
  assert.equal(reordered.detail, first.detail)
})

test('NSC estimate still requires a Home Language mark of at least 40%', () => {
  const profile = multipleHomeLanguageProfile()
  profile.subjects = profile.subjects.map((row) => (
    row.subject.endsWith('-hl') ? { ...row, mark: 39 } : row
  ))
  const result = matricPassType(profile)
  assert.equal(result.type, 'Not yet meeting NSC pass pattern')
  assert.equal(result.qualifies, false)
})

test('NSC estimate asks for Home Language identification when no Home Language is entered', () => {
  const profile = multipleHomeLanguageProfile()
  profile.subjects = profile.subjects.map((row) => (
    row.subject.endsWith('-hl') ? { ...row, subject: row.subject.replace('-hl', '-fal') } : row
  ))
  const result = matricPassType(profile)
  assert.equal(result.type, 'Review required')
  assert.match(result.detail, /at least one official-language subject taken at Home Language level/)
})
