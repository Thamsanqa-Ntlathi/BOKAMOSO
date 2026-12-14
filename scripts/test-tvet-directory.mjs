import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({
  configFile: './vite.config.ts',
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
  logLevel: 'error',
})

try {
  const {
    TVET_COLLEGES,
    TVET_PROGRAMMES,
    TVET_COLLEGE_OFFERINGS,
    offeringsForCollege,
    programmesForCollege,
  } = await server.ssrLoadModule('/src/data/tvet.ts')

  assert.equal(TVET_COLLEGES.length, 50, 'The national public-college directory must contain all 50 colleges')
  assert.ok(TVET_COLLEGES.every((college) => college.website?.startsWith('https://')),
    'Every public college must have a direct HTTPS website link')
  assert.equal(TVET_COLLEGE_OFFERINGS.length, 71,
    'The initial college-page NC(V)/NATED catalogue tranche must contain 71 transcribed listings')
  assert.ok(TVET_COLLEGE_OFFERINGS.every((offering) =>
    offering.sourceUrl.startsWith('https://') && offering.sourceCheckedAt === '2026-12-14',
  ), 'Every college-page course listing must carry an official source URL and review date')
  assert.ok(TVET_COLLEGE_OFFERINGS.every((offering) =>
    TVET_COLLEGES.some((college) => college.name === offering.college),
  ), 'Every college-page offering must reference a canonical public-college directory entry')
  assert.ok(TVET_COLLEGE_OFFERINGS.every((offering) =>
    ['NC(V)', 'NATED / Report 191'].includes(offering.system) && offering.levelLabel.length >= 6,
  ), 'Each college-page listing must identify its qualification system and level information or source omission')

  assert.equal(offeringsForCollege('Capricorn TVET College').length, 30,
    'Capricorn College should expose the 30 programme entries transcribed from its business and engineering course pages')
  assert.equal(offeringsForCollege('Waterberg TVET College').length, 22,
    'Waterberg College should expose the 22 entries grouped by official centre/campus pages')
  assert.equal(offeringsForCollege('Sekhukhune TVET College').length, 19,
    'Sekhukhune College should expose the 19 current NC(V) and NATED entries transcribed from its programme pages')
  assert.equal(offeringsForCollege('Buffalo City TVET College').length, 0,
    'An untranscribed college must not receive invented NC(V) or NATED programme listings')

  const waterberg = offeringsForCollege('Waterberg TVET College')
  assert.ok(waterberg.some((offering) =>
    offering.campus === 'Thabazimbi Campus' && offering.levelLabel === 'NATED N1–N3',
  ), 'Waterberg Millwright N1–N3 must retain its named campus and published level range')
  assert.ok(waterberg.some((offering) =>
    offering.campus === 'Business Studies Centre' && offering.levelLabel === 'NC(V) Levels 2–4',
  ), 'Waterberg business-centre NC(V) levels must remain explicit')
  const capricornUnknownLevels = offeringsForCollege('Capricorn TVET College')
    .filter((offering) => offering.levelLabel.toLowerCase().includes('not specified'))
  assert.equal(capricornUnknownLevels.length, 30,
    'Capricorn programme pages that omit levels must not be given guessed N-levels or NC(V) levels')

  assert.ok(TVET_PROGRAMMES.length >= 40, 'The separate DHET occupational-provider snapshot must remain intact')
  assert.ok(programmesForCollege('Capricorn TVET College').every((programme) =>
    programme.sourceYear === 2026,
  ), 'The DHET occupational-provider table must remain a separate dated source from college-page NC(V)/NATED listings')

  console.log('TVET directory checks passed: 50 college website links; 71 college-published NC(V)/NATED listings across Capricorn, Waterberg and Sekhukhune; 43 DHET occupational/provider records remain separately sourced.')
} finally {
  await server.close()
}
