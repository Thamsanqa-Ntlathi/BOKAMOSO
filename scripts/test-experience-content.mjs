import assert from 'node:assert/strict'
import fs from 'node:fs'
import { build } from 'esbuild'

const bundled = await build({ entryPoints: ['src/data/bokamosoExperience.ts'], bundle: true, platform: 'node', format: 'esm', write: false })
const { BOKAMOSO_STORY, SPIRAL_ITEMS } = await import(`data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].text).toString('base64')}`)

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
assert.equal(new Set(BOKAMOSO_STORY.map((row) => row.image)).size, 8, 'Distinct verified imagery for all 8 stages')

// Feature 5: spiral gallery items link to real mounted sections and carry images and metrics.
assert.ok(SPIRAL_ITEMS.length >= 10, 'Spiral gallery has a rich showcase set')
assert.ok(SPIRAL_ITEMS.some((row) => row.kind === 'University') && SPIRAL_ITEMS.some((row) => row.kind === 'Career') && SPIRAL_ITEMS.some((row) => row.kind === 'TVET route'))
for (const item of [...SPIRAL_ITEMS, ...BOKAMOSO_STORY]) {
  assert.ok(['wizard', 'careers', 'tvet', 'nsc-planner', 'planner', 'spiral', 'story'].includes(item.targetId), `Target #${item.targetId} is a mounted section`)
  assert.ok(item.image.startsWith('https://images.unsplash.com/'), 'Uses HTTPS image URLs')
}

// Reduced-motion support and keyboard handlers present in the components.
const helixSource = fs.readFileSync('src/components/SpiralGallery.tsx', 'utf8')
const accordionSource = fs.readFileSync('src/components/BokamosoAccordion.tsx', 'utf8')
assert.ok(helixSource.includes('prefers-reduced-motion') && helixSource.includes('ArrowRight'))
assert.ok(accordionSource.includes('aria-expanded') && accordionSource.includes('ArrowRight') && accordionSource.includes('BOKAMOSO is more than a platform.'))

console.log('Experience checks passed: exact B-O-K-A-M-O-S-O titles/stories, unique keys and imagery, valid spiral targets, keyboard and reduced-motion hooks.')
