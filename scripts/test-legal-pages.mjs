import assert from 'node:assert/strict'
import fs from 'node:fs'

const privacy = fs.readFileSync('public/privacy.html', 'utf8')
const terms = fs.readFileSync('public/terms.html', 'utf8')
const footer = fs.readFileSync('src/components/Sections.tsx', 'utf8')
const mobile = fs.readFileSync('mobile/shared/src/unifiedApp.tsx', 'utf8')
const policy = fs.readFileSync('docs/PRIVACY_POLICY.md', 'utf8')
const usage = fs.readFileSync('docs/TERMS_OF_USE.md', 'utf8')

for (const [name, html] of [['privacy', privacy], ['terms', terms]]) {
  assert.match(html, /<!doctype html>/i, `${name} page must be a standalone HTML document`)
  assert.match(html, /<html lang="en">/i, `${name} page must declare its language`)
  assert.match(html, /<meta name="viewport"/i, `${name} page must have a mobile viewport`)
  assert.match(html, /Publication status: release draft/i, `${name} page must disclose operator/legal review status`)
  assert.match(html, /BOKAMOSO home/i, `${name} page must link back to the website`)
}
assert.match(privacy, /local storage/i, 'Privacy policy must disclose browser-local storage')
assert.match(privacy, /SecureStore/i, 'Privacy policy must disclose mobile secure storage')
assert.match(privacy, /consent control defaults to off/i, 'Privacy policy must explain optional Guide mark consent')
assert.match(privacy, /Information Officer/i, 'Privacy policy must flag missing operator privacy contact details')
assert.match(privacy, /Do not post learner marks/i, 'Privacy policy must warn against posting marks publicly')
assert.match(terms, /not offers, guarantees of admission/i, 'Terms must distinguish estimates from admission offers')
assert.match(terms, /current official prospectus/i, 'Terms must require official source checks')
assert.match(terms, /operator must complete this section/i, 'Terms must identify unfinished operator legal details')
assert.match(footer, /\.\/privacy\.html/, 'Website footer must link to the privacy policy')
assert.match(footer, /\.\/terms\.html/, 'Website footer must link to terms of use')
assert.match(mobile, /BOKAMOSO\/privacy\.html/, 'Mobile Profile must link to the privacy policy')
assert.match(mobile, /BOKAMOSO\/terms\.html/, 'Mobile Profile must link to terms of use')
assert.match(policy, /release draft/i, 'Repository privacy policy must retain its draft status')
assert.match(usage, /Bokamoso provides South African university/i, 'Repository terms must remain available for review')

console.log('Legal-page checks passed: static pages, draft notices, local-storage/consent disclosures, operator review warnings and website/mobile navigation links.')
