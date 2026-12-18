import test from 'node:test'
import assert from 'node:assert/strict'
import { matricPassType } from '../src/lib/nscPass.ts'

const profileWith = (marks) => ({
  name: 'Learner',
  grade: '12',
  admissionYear: '2027',
  province: 'Gauteng',
  interests: [],
  subjects: [
    { subject: 'english-hl', mark: marks[0] },
    { subject: 'sepedi-fal', mark: marks[1] },
    { subject: 'maths', mark: marks[2] },
    { subject: 'life-orientation', mark: marks[3] },
    { subject: 'life-sciences', mark: marks[4] },
    { subject: 'physical-sciences', mark: marks[5] },
    { subject: 'geography', mark: marks[6] },
  ],
})

test('NSC estimate links to the official DBE explanation when the mark pattern is met', () => {
  const result = matricPassType(profileWith([40, 40, 40, 30, 30, 30, 30]))
  assert.equal(result.type, 'NSC pass pattern met')
  assert.equal(result.qualifies, true)
  assert.equal(result.sourceUrl, 'https://www.education.gov.za/Curriculum/NationalSeniorCertificate%28NSC%29Examinations/FAQsonExams.aspx')
})

test('NSC estimate does not confirm a pass when one subject is below 30% and SBA cannot be checked', () => {
  const result = matricPassType(profileWith([40, 40, 40, 30, 30, 30, 29]))
  assert.equal(result.type, 'Review SBA evidence')
  assert.equal(result.qualifies, false)
  assert.ok(result.sourceUrl.startsWith('https://www.education.gov.za/'))
})

test('NSC estimate retains its official source when learner marks are invalid', () => {
  const profile = profileWith([40, 40, 40, 30, 30, 30, 30])
  profile.subjects[0].mark = 101
  const result = matricPassType(profile)
  assert.equal(result.type, 'Check your marks')
  assert.equal(result.qualifies, false)
  assert.ok(result.sourceUrl.startsWith('https://www.education.gov.za/'))
})
