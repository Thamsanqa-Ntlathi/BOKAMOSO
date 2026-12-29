import assert from 'node:assert/strict'
import fs from 'node:fs'
import { build } from 'esbuild'

const bundled = await build({ entryPoints: ['src/data/bokamosoExperience.ts'], bundle: true, platform: 'node', format: 'esm', write: false })
const {
  BOKAMOSO_STORY,
  SPIRAL_ITEMS,
  CAREER_SPIRAL_ITEMS,
  UNIVERSITY_SPIRAL_ITEMS,
} = await import(`data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].text).toString('base64')}`)

// Feature 7: exact 8-letter B-O-K-A-M-O-S-O sequence and approved story lines.
assert.equal(BOKAMOSO_STORY.length, 8)
assert.deepEqual(BOKAMOSO_STORY.map((row) => row.letter).join(''), 'BOKAMOSO')
const expectedTitles = ['Begin with a Dream', 'Open Your Mind', 'Know Your Potential', 'Access Opportunities', 'Make Informed Choices', 'Organise Your Future', 'Step Forward', 'Own Your Future']
const expectedStories = [
  'Every great future starts with a dream.',
  'Discover possibilities you may never have considered.',
  'Understand your strengths, subjects and academic results.',
  'Explore universities, TVET colleges and qualifications.',
  'Compare courses, requirements and career pathways.',
  'Build a personalised study and application plan.',
  'Take action towards your educational and career goals.',
  'Turn your ambitions into opportunities.',
]
assert.deepEqual(BOKAMOSO_STORY.map((row) => row.title), expectedTitles)
assert.deepEqual(BOKAMOSO_STORY.map((row) => row.story), expectedStories)
assert.equal(new Set(BOKAMOSO_STORY.map((row) => row.key)).size, 8, 'Unique keys despite repeated O letters')
assert.equal(new Set(BOKAMOSO_STORY.map((row) => row.image)).size, 8, 'Distinct imagery for all 8 story stages')

// Previous experience data remains valid for any earlier links.
assert.ok(SPIRAL_ITEMS.length >= 10)
assert.ok(SPIRAL_ITEMS.some((row) => row.kind === 'University') && SPIRAL_ITEMS.some((row) => row.kind === 'Career') && SPIRAL_ITEMS.some((row) => row.kind === 'TVET route'))

// The new homepage showcases use the complete structured catalogues.
assert.ok(CAREER_SPIRAL_ITEMS.length >= 35, 'Every structured career should appear in the career spiral')
assert.ok(UNIVERSITY_SPIRAL_ITEMS.length === 26, 'All 26 public universities should appear in the university spiral')
assert.equal(new Set(CAREER_SPIRAL_ITEMS.map((row) => row.id)).size, CAREER_SPIRAL_ITEMS.length)
assert.equal(new Set(CAREER_SPIRAL_ITEMS.map((row) => row.image)).size, CAREER_SPIRAL_ITEMS.length, 'Every career must have its own image; careers must never share a photo')
assert.equal(new Set(CAREER_SPIRAL_ITEMS.map((row) => row.imageAlt)).size, CAREER_SPIRAL_ITEMS.length, 'Every career has its own descriptive image text')
const careerPhotoIds = CAREER_SPIRAL_ITEMS.map((row) => row.image.match(/\/photos\/(\d+)\//)?.[1])
assert.ok(careerPhotoIds.every(Boolean), 'Every career photo has a distinct Pexels asset ID')
assert.equal(new Set(careerPhotoIds).size, CAREER_SPIRAL_ITEMS.length, 'No two careers can point to the same underlying photograph')
assert.ok(CAREER_SPIRAL_ITEMS.every((row) => row.image.startsWith('https://images.pexels.com/photos/') && row.imageAlt?.length > 25 && row.imageSourceUrl?.startsWith('https://www.pexels.com/photo/')), 'Each career uses a specific Pexels photo, descriptive alt text and a source page')
assert.equal(new Set(UNIVERSITY_SPIRAL_ITEMS.map((row) => row.id)).size, UNIVERSITY_SPIRAL_ITEMS.length)
assert.ok(CAREER_SPIRAL_ITEMS.every((row) => row.kind === 'Career' && row.targetId === 'careers'))
assert.ok(UNIVERSITY_SPIRAL_ITEMS.every((row) => row.kind === 'University' && row.targetId === 'wizard'))
assert.ok(UNIVERSITY_SPIRAL_ITEMS.every((row) => row.logo?.startsWith('https://www.universityandcollegeapp.co.za/Icons/University%20logos/')), 'Every university slide has an institutional logo asset')
assert.equal(new Set(UNIVERSITY_SPIRAL_ITEMS.map((row) => row.logo)).size, 26, 'All 26 universities use distinct logo assets')

for (const item of [...SPIRAL_ITEMS, ...UNIVERSITY_SPIRAL_ITEMS, ...BOKAMOSO_STORY]) {
  assert.ok(['wizard', 'careers', 'tvet', 'nsc-planner', 'planner', 'spiral', 'story'].includes(item.targetId), `Target #${item.targetId} is a mounted section`)
  assert.ok(item.image.startsWith('https://images.unsplash.com/'), 'Existing non-career gallery content keeps its image URL')
}

// Reduced-motion, desktop keyboard and mobile swipe/touch paths must remain in the UI.
const helixSource = fs.readFileSync('src/components/SpiralGallery.tsx', 'utf8')
const accordionSource = fs.readFileSync('src/components/BokamosoAccordion.tsx', 'utf8')
const cssSource = fs.readFileSync('src/index.css', 'utf8')
assert.ok(helixSource.includes('prefers-reduced-motion') && helixSource.includes('ArrowRight'))
assert.ok(helixSource.includes('onPointerDown') && helixSource.includes('onPointerUp'), 'Mobile galleries support swipe navigation')
assert.ok(helixSource.includes('max-width: 1023px'), 'Phone and tablet layouts use a compact carousel')
assert.ok(helixSource.includes('Career options') && helixSource.includes('Universities'), 'Two distinct galleries are presented')
assert.ok(helixSource.includes('UniversityLogo') && helixSource.includes('logo unavailable'), 'University slides render accessible logos with a text fallback')
assert.ok(accordionSource.includes('aria-expanded') && accordionSource.includes('ArrowRight') && accordionSource.includes('BOKAMOSO is more than a platform.'))
assert.ok(cssSource.includes('--spiral-midnight: #32163F') && cssSource.includes('--spiral-cloud: #FFF7EA'), 'Spiral galleries use the Japanese Swiss plum and warm ivory palette')
assert.ok(cssSource.includes('.spiral-gallery-mobile-card'), 'Mobile carousel styles are present')
const footerSource = fs.readFileSync('src/components/Sections.tsx', 'utf8')
assert.ok(footerSource.includes("signaturePhase === 'scattering'") && footerSource.includes("signaturePhase === 'reassembling'") && footerSource.includes('activateSignature'), 'Footer exposes and triggers both animation phases through its button state')
assert.ok(footerSource.includes("prefers-reduced-motion: reduce") && footerSource.includes('disabled={signaturePhase !== \'idle\'}'), 'Footer interaction respects reduced-motion settings and prevents repeat activation')
assert.ok(cssSource.includes('@keyframes signature-disassemble') && cssSource.includes('@keyframes signature-reassemble'), 'Footer signature can scatter apart and reassemble')
assert.ok(cssSource.includes('prefers-reduced-motion: reduce') && cssSource.includes('signature-letter'), 'Signature animation respects reduced-motion preferences')

console.log('Experience checks passed: BOKAMOSO story, separate career/university spirals, all 26 universities, mobile swipe controls, keyboard access and reduced-motion support.')
