import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { createServer } from 'vite'

const outputPath = 'docs/admissions/programme-catalogue-completeness.md'
const checkOnly = process.argv.includes('--check')
const verifyOnly = process.argv.includes('--verify')
const server = await createServer({ configFile: './vite.config.ts', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] }, logLevel: 'error' })

try {
  const { COURSES } = await server.ssrLoadModule('/src/data/active-courses.ts')
  const { UNIVERSITIES } = await server.ssrLoadModule('/src/data/universities.ts')

  assert.equal(new Set(COURSES.map((course) => course.id)).size, COURSES.length, 'Programme IDs must be unique')
  const keys = COURSES.map((course) => [course.uni, course.name, course.programmeCode || '', course.pathway ? 'alternative' : 'main'].join('|'))
  assert.equal(new Set(keys).size, keys.length, 'Duplicate programme identity keys found')
  assert.equal(new Set(UNIVERSITIES.map((university) => university.id)).size, UNIVERSITIES.length, 'University IDs must be unique')

  const universityById = new Map(UNIVERSITIES.map((university) => [university.id, university]))
  const unknownUniversities = [...new Set(COURSES.map((course) => course.uni).filter((id) => !universityById.has(id)))]
  assert.deepEqual(unknownUniversities, [], 'Every programme must reference a university in the public directory')

  const UP_2027_ADMISSIONS_URL = 'https://drupalwebprod-files.up.ac.za/Public/2026-03/UP_DESA_Application%20requirements%20tables_2027_web.pdf?VersionId=vw30gCBk2BMAXzOhFSBflmkFOHOMFOoa'
  const upProgrammes = COURSES.filter((course) => course.uni === 'up')
  assert.equal(upProgrammes.length, 27, 'UP catalogue sample must retain its 27 separately modelled programme routes')
  assert.ok(upProgrammes.every((course) => course.sourceYear === 2027), 'Every UP route covered by the official 2027 requirements tables must be dated 2027')
  assert.ok(upProgrammes.every((course) => course.supportingSources?.some((source) => source.url === UP_2027_ADMISSIONS_URL)), 'Every UP route must retain its official 2027 admissions-table source link')

  const has = (fn) => COURSES.filter(fn).length
  const rows = [
    ['Programme records', COURSES.length],
    ['Official programme code recorded', has((course) => Boolean(course.programmeCode))],
    ['SAQA ID recorded', has((course) => Boolean(course.saqaId))],
    ['Numeric APS minimum (scored routes)', has((course) => course.scoreType !== 'not-calculated' && course.minAps > 0)],
    ['Non-APS / not-calculated routes explicitly flagged', has((course) => course.scoreType === 'not-calculated' || Boolean(course.thresholdDescription))],
    ['Dated sourceYear recorded', has((course) => Boolean(course.sourceYear))],
    ['Application closing date recorded', has((course) => Boolean(course.applicationDeadline))],
    ['Direct programmeSourceUrl recorded (others may have supporting sources)', has((course) => Boolean(course.programmeSourceUrl))],
    ['Supporting official source list recorded', has((course) => Boolean(course.supportingSources?.length))],
    ['At least one official programme/supporting source link recorded', has((course) => Boolean(course.programmeSourceUrl || course.supportingSources?.length))],
    ['Campus list recorded', has((course) => Boolean(course.campuses?.length))],
    ['NSC endorsement baseline encoded', has((course) => Boolean(course.nscEndorsement))],
    ['Alternative entry routes encoded separately', has((course) => Boolean(course.admissionAlternatives?.length))],
    ['Explicit admissionReview flag recorded', has((course) => Boolean(course.admissionReview))],
  ]

  const institutionRows = UNIVERSITIES
    .map((university) => {
      const courses = COURSES.filter((course) => course.uni === university.id)
      const count = (predicate) => courses.filter(predicate).length
      return {
        short: university.short,
        name: university.name,
        total: courses.length,
        codes: count((course) => Boolean(course.programmeCode)),
        saqa: count((course) => Boolean(course.saqaId)),
        sourceYear: count((course) => Boolean(course.sourceYear)),
        directUrl: count((course) => Boolean(course.programmeSourceUrl)),
        supportingSources: count((course) => Boolean(course.supportingSources?.length)),
        anySource: count((course) => Boolean(course.programmeSourceUrl || course.supportingSources?.length)),
        campus: count((course) => Boolean(course.campuses?.length)),
        alternatives: count((course) => Boolean(course.admissionAlternatives?.length)),
        reviews: count((course) => Boolean(course.admissionReview)),
      }
    })
    .sort((a, b) => a.short.localeCompare(b.short))

  assert.equal(institutionRows.length, 26, 'The institution breakdown must include all 26 public universities')
  assert.equal(institutionRows.reduce((sum, row) => sum + row.total, 0), COURSES.length, 'Institution programme totals must reconcile to the live catalogue')
  for (const row of institutionRows) {
    assert.ok(row.total >= 0, `${row.short} programme count must be non-negative`)
    assert.ok(row.codes <= row.total && row.saqa <= row.total && row.sourceYear <= row.total, `${row.short} metadata counts cannot exceed its programme count`)
  }

  const institutionTable = [
    '| University | Programme records | Codes | SAQA IDs | Source year | Direct programme URLs | Supporting-source lists | Any source link | Campuses | Alternative routes | Review flags |',
    '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
    ...institutionRows.map((row) =>
      `| ${row.short} | ${row.total} | ${row.codes} | ${row.saqa} | ${row.sourceYear} | ${row.directUrl} | ${row.supportingSources} | ${row.anySource} | ${row.campus} | ${row.alternatives} | ${row.reviews} |`,
    ),
  ].join('\n')

  const unrecordedFields = institutionRows.map((row) => ({
    short: row.short,
    total: row.total,
    noCode: row.total - row.codes,
    noSaqa: row.total - row.saqa,
    noSourceYear: row.total - row.sourceYear,
    noDirectUrl: row.total - row.directUrl,
    noCampus: row.total - row.campus,
  }))
  const researchQueue = unrecordedFields
    .filter((row) => row.total > 0)
    .sort((a, b) =>
      (b.noCode + b.noSaqa + b.noSourceYear + b.noDirectUrl + b.noCampus) -
      (a.noCode + a.noSaqa + a.noSourceYear + a.noDirectUrl + a.noCampus),
    )
    .slice(0, 10)
  const researchTable = [
    '| University | Records | Code not captured | SAQA ID not captured | Source year not captured | Direct programme URL not captured | Campus list not captured |',
    '|---|---:|---:|---:|---:|---:|---:|',
    ...researchQueue.map((row) =>
      `| ${row.short} | ${row.total} | ${row.noCode} | ${row.noSaqa} | ${row.noSourceYear} | ${row.noDirectUrl} | ${row.noCampus} |`,
    ),
  ].join('\n')

  const markdown = `# University programme catalogue completeness snapshot

Generated by \`node scripts/report-programme-completeness.mjs\` from the runtime \`COURSES\` registry and the 26-entry public-university directory.

## National coverage

| Field / integrity measure | Records |
|---|---:|
${rows.map(([label, value]) => `| ${label} | ${value} |`).join('\n')}

## Institution-by-institution coverage

The institution totals below reconcile to the live catalogue. They show which metadata fields are present in Bokamoso's current records; a blank field means the value has not been captured in this registry, **not** that the institution does not publish it.

${institutionTable}

## Evidence-research queue

The following institutions have the largest combined number of catalogue fields not yet captured across programme code, SAQA ID, source year, direct programme URL and campus list. This is a research-prioritisation aid, not a claim that every field is published or mandatory for every qualification.

${researchTable}

## Interpretation and verification rules

- These ${COURSES.length} records are a source-backed national catalogue sample, **not** a complete transcription of every prospectus qualification and specialisation in South Africa. Missing fields are not guessed.
- A value shown as “not captured” must be checked against the applicable official prospectus or programme page. It must not be filled from a third-party listing or assumed from a programme title.
- Records without a numeric APS floor are never displayed as “APS 0”; non-APS selection routes and institution/programme review cases remain review-only.
- \`programmeSourceUrl\` is the direct programme-level source field. Other records may carry \`supportingSources\`; those links should not be treated as identical to a programme-specific source.
- Before adding a route, transcribe the exact qualification title and code where published, source edition/year, campus, subject thresholds, mainstream/ECP distinction and alternative entry routes. Record application dates only where an official intake notice explicitly publishes them.
- Duration and last-verified-on are not yet universal fields in the TypeScript Course interface; they are not backfilled from assumptions.
`

  if (checkOnly) {
    const existing = await fs.readFile(outputPath, 'utf8')
    assert.equal(existing, markdown, `${outputPath} is stale. Run npm run report:catalogue and commit the generated snapshot.`)
    console.log(`Programme catalogue snapshot is current: ${COURSES.length} records across ${UNIVERSITIES.length} universities.`)
  } else if (verifyOnly) {
    assert.ok(rows.every(([, value]) => Number.isInteger(value) && value >= 0), 'National catalogue coverage counts must be non-negative integers')
    assert.equal(institutionRows.reduce((sum, row) => sum + row.codes, 0), rows.find(([label]) => label === 'Official programme code recorded')[1])
    assert.equal(institutionRows.reduce((sum, row) => sum + row.saqa, 0), rows.find(([label]) => label === 'SAQA ID recorded')[1])
    assert.equal(institutionRows.reduce((sum, row) => sum + row.sourceYear, 0), rows.find(([label]) => label === 'Dated sourceYear recorded')[1])
    assert.equal(institutionRows.reduce((sum, row) => sum + row.directUrl, 0), rows.find(([label]) => label.startsWith('Direct programmeSourceUrl'))[1])
    assert.equal(institutionRows.reduce((sum, row) => sum + row.supportingSources, 0), rows.find(([label]) => label === 'Supporting official source list recorded')[1])
    assert.equal(institutionRows.reduce((sum, row) => sum + row.anySource, 0), rows.find(([label]) => label === 'At least one official programme/supporting source link recorded')[1])
    assert.equal(institutionRows.reduce((sum, row) => sum + row.campus, 0), rows.find(([label]) => label === 'Campus list recorded')[1])
    assert.ok(researchQueue.length <= 10, 'Research queue must be capped at ten institutions')
    console.log('BEGIN_PROGRAMME_CATALOGUE_AUDIT')
    console.log(markdown)
    console.log('END_PROGRAMME_CATALOGUE_AUDIT')
    console.log(`Programme catalogue checks passed: ${COURSES.length} records across all ${UNIVERSITIES.length} universities; per-institution metadata totals reconcile.`)
  } else {
    await fs.writeFile(outputPath, markdown)
    console.log(`Programme completeness report written; ${COURSES.length} records reconciled across ${UNIVERSITIES.length} universities.`)
  }
} finally {
  await server.close()
}
