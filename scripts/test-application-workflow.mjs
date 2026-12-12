import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import ts from 'typescript'

// Exercise the production workflow module directly; type-only imports are erased.
const source = readFileSync(new URL('../src/lib/application-workflow.ts', import.meta.url), 'utf8')
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText
const cjsModule = { exports: {} }
new Function('require', 'module', 'exports', compiled)((id) => {
  throw new Error(`Unexpected application workflow runtime dependency: ${id}`)
}, cjsModule, cjsModule.exports)

const {
  validateApplicationDraft,
  createSubmissionApproval,
  isApprovalCurrent,
  transitionApplication,
} = cjsModule.exports

const draft = (overrides = {}) => ({
  learnerId: 'learner-001',
  institutionId: 'uct',
  programmeId: 'bsc-example',
  academicYear: 2027,
  version: 1,
  fields: { email: 'learner@example.test', consent: true },
  requiredFields: ['email', 'consent'],
  documents: [{ documentType: 'identity_document', fileName: 'id.pdf' }],
  requiredDocumentTypes: ['identity_document'],
  ...overrides,
})

const application = (overrides = {}) => ({
  id: 'application-001',
  status: 'awaiting_learner_approval',
  draft: draft(),
  events: [],
  ...overrides,
})

const event = (toStatus, overrides = {}) => ({
  id: 'event-001',
  applicationId: 'application-001',
  type: `status_changed_to_${toStatus}`,
  toStatus,
  actor: 'learner',
  source: 'learner_entry',
  occurredAt: '2026-12-12T12:00:00.000Z',
  ...overrides,
})

test('a complete draft passes institution-declared field and document checks', () => {
  assert.deepEqual(validateApplicationDraft(draft()), { valid: true, errors: [] })
})

test('blank required values and missing documents block approval', () => {
  const result = validateApplicationDraft(draft({
    fields: { email: '   ' },
    documents: [],
  }))
  assert.equal(result.valid, false)
  assert.ok(result.errors.some((message) => message.includes('email')))
  assert.ok(result.errors.some((message) => message.includes('identity_document')))
})

test('invalid academic year, version and negative fee are rejected', () => {
  const result = validateApplicationDraft(draft({
    academicYear: 2019,
    version: 0,
    applicationFeeAmount: -1,
  }))
  assert.equal(result.valid, false)
  assert.equal(result.errors.length, 3)
})

test('approval cannot be created for an incomplete draft', () => {
  assert.throws(
    () => createSubmissionApproval(draft({ requiredFields: ['missing'] }), '2026-12-12T12:00:00.000Z'),
    /not ready for approval/,
  )
})

test('approval is bound to the learner and exact draft version', () => {
  const currentDraft = draft()
  const approval = createSubmissionApproval(currentDraft, '2026-12-12T12:00:00.000Z')
  assert.equal(isApprovalCurrent(currentDraft, approval), true)
  assert.equal(isApprovalCurrent({ ...currentDraft, version: 2 }, approval), false)
  assert.equal(isApprovalCurrent({ ...currentDraft, learnerId: 'another-learner' }, approval), false)
})

test('submission cannot begin without a current learner approval', () => {
  assert.throws(
    () => transitionApplication(application(), {
      nextStatus: 'approved_for_submission',
      event: event('approved_for_submission'),
    }),
    /current learner approval/,
  )
})

test('confirmed submission requires official evidence and an allowed source', () => {
  const approvedDraft = draft()
  const approval = createSubmissionApproval(approvedDraft, '2026-12-12T12:00:00.000Z')
  const submitted = application({
    status: 'submitted_unconfirmed',
    draft: approvedDraft,
    approval,
  })
  assert.throws(
    () => transitionApplication(submitted, {
      nextStatus: 'submitted_confirmed',
      event: event('submitted_confirmed'),
    }),
    /evidence/,
  )
  assert.throws(
    () => transitionApplication(submitted, {
      nextStatus: 'submitted_confirmed',
      event: event('submitted_confirmed', {
        evidenceReference: 'receipt-123',
        actor: 'learner',
        source: 'learner_entry',
      }),
    }),
    /institutional integration or official document/,
  )
  const confirmed = transitionApplication(submitted, {
    nextStatus: 'submitted_confirmed',
    event: event('submitted_confirmed', {
      evidenceReference: 'https://university.example/receipt/123',
      actor: 'institution',
      source: 'official_document',
    }),
  })
  assert.equal(confirmed.status, 'submitted_confirmed')
  assert.equal(confirmed.events.length, 1)
  assert.equal(confirmed.events[0].fromStatus, 'submitted_unconfirmed')
})

test('invalid transitions and mismatched event metadata are rejected', () => {
  assert.throws(
    () => transitionApplication(application({ status: 'closed' }), {
      nextStatus: 'drafting',
      event: event('drafting'),
    }),
    /Invalid application status transition/,
  )
  assert.throws(
    () => transitionApplication(application(), {
      nextStatus: 'drafting',
      event: event('ready_for_review'),
    }),
    /does not match/,
  )
})

test('audit events require an ID, type, valid timestamp and matching actor/source', () => {
  const invalidEventCases = [
    { id: ' ', type: 'status_changed', occurredAt: '2026-12-12T12:00:00.000Z', actor: 'learner', source: 'learner_entry' },
    { id: 'event-2', type: ' ', occurredAt: '2026-12-12T12:00:00.000Z', actor: 'learner', source: 'learner_entry' },
    { id: 'event-3', type: 'status_changed', occurredAt: 'not-a-date', actor: 'learner', source: 'learner_entry' },
    { id: 'event-4', type: 'status_changed', occurredAt: '2026-12-12T12:00:00.000Z', actor: 'institution', source: 'learner_entry' },
  ]
  for (const invalid of invalidEventCases) {
    assert.throws(
      () => transitionApplication(application(), {
        nextStatus: 'drafting',
        event: event('drafting', invalid),
      }),
      /required|timestamp|actor does not match/,
    )
  }
})

test('only a learner-entry event can record submission approval', () => {
  const approvedDraft = draft()
  const approval = createSubmissionApproval(approvedDraft, '2026-12-12T12:00:00.000Z')
  assert.throws(
    () => transitionApplication(application({ draft: approvedDraft, approval }), {
      nextStatus: 'approved_for_submission',
      event: event('approved_for_submission', { actor: 'system', source: 'system' }),
    }),
    /learner action/,
  )
})
