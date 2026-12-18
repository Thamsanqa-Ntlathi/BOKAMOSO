import assert from 'node:assert/strict'
import test from 'node:test'
import { band7, band8, uwcScale, witsScale } from '../src/lib/aps-scales.ts'

test('standard seven-point band transitions are inclusive at the lower boundary', () => {
  const cases = [[0,1],[29,1],[30,2],[39,2],[40,3],[49,3],[50,4],[59,4],[60,5],[69,5],[70,6],[79,6],[80,7],[100,7]]
  for (const [mark, expected] of cases) assert.equal(band7(mark), expected, `mark ${mark}`)
})

test('eight-point band awards the eighth point only from 90%', () => {
  assert.equal(band8(89), 7)
  assert.equal(band8(90), 8)
  assert.equal(band8(100), 8)
})

test('Wits point columns preserve core, other-subject and LO boundaries', () => {
  assert.equal(witsScale(59, 'core'), 4)
  assert.equal(witsScale(60, 'core'), 7)
  assert.equal(witsScale(90, 'core'), 10)
  assert.equal(witsScale(39, 'other'), 0)
  assert.equal(witsScale(40, 'other'), 3)
  assert.equal(witsScale(90, 'other'), 8)
  assert.equal(witsScale(59, 'lo'), 0)
  assert.equal(witsScale(60, 'lo'), 1)
  assert.equal(witsScale(90, 'lo'), 4)
})

test('UWC weighted columns preserve low-band and 90% boundaries', () => {
  assert.equal(uwcScale(19, 'core'), 0)
  assert.equal(uwcScale(20, 'core'), 1)
  assert.equal(uwcScale(50, 'core'), 7)
  assert.equal(uwcScale(90, 'core'), 15)
  assert.equal(uwcScale(49, 'other'), 3)
  assert.equal(uwcScale(50, 'other'), 4)
  assert.equal(uwcScale(90, 'other'), 8)
  assert.equal(uwcScale(19, 'lo'), 0)
  assert.equal(uwcScale(20, 'lo'), 1)
  assert.equal(uwcScale(90, 'lo'), 3)
})
