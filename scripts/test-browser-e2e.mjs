import assert from 'node:assert/strict'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { createServer as createViteServer } from 'vite'
import { createGuideServer } from '../server/app.mjs'

import { createRequire } from 'node:module'
import { execSync } from 'node:child_process'

const require = createRequire(import.meta.url)
let playwrightMod
try {
  playwrightMod = await import('playwright')
} catch {
  const globalRoot = execSync('npm root -g').toString().trim()
  playwrightMod = await import(pathToFileURL(path.join(globalRoot, 'playwright', 'index.mjs')).href)
}
const { chromium } = playwrightMod.default ?? playwrightMod

const root = process.cwd()
const distDir = path.join(root, 'dist')
assert.ok(fs.existsSync(path.join(distDir, 'index.html')), 'dist/index.html is missing — run npm run build before browser E2E')

const snapshot = JSON.parse(fs.readFileSync(path.join(root, 'server/data/verified-snapshot.json'), 'utf8'))
const admissions = await import(path.join(root, 'server/dist/admissions.mjs'))

const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
}
const startStaticServer = () => new Promise((resolve) => {
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent((req.url || '/').split('?')[0])
    let file = path.join(distDir, pathname === '/' ? 'index.html' : pathname)
    if (!file.startsWith(distDir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(distDir, 'index.html')
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' })
    fs.createReadStream(file).pipe(res)
  })
  server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` }))
})

const staticWeb = await startStaticServer()
const allowed = []
const modelPrompts = []
const aiApi = createGuideServer({
  snapshot, admissions, apiKey: 'E2E_SECRET_KEY',
  allowedOrigins: allowed,
  fetchImpl: async (url, init) => {
    assert.ok(url.endsWith('/responses'), 'Browser Guide integration must exercise the Responses API')
    const body = JSON.parse(init.body)
    modelPrompts.push(body.instructions + '\n' + JSON.stringify(body.input))
    assert.equal(body.store, false, 'Guide Responses API storage must be disabled')
    return { ok: true, json: async () => ({
      output_text: 'Grounded E2E model answer: compare the published subject minimums and confirm them on the official programme source.',
    }) }
  },
})
await new Promise((resolve) => aiApi.listen(0, '127.0.0.1', resolve))
const aiApiUrl = `http://127.0.0.1:${aiApi.address().port}`

process.env.VITE_GUIDE_API_URL = aiApiUrl
const vite = await createViteServer({
  configFile: path.join(root, 'vite.config.ts'),
  root,
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false },
})
await vite.listen()
const devUrl = `http://127.0.0.1:${vite.httpServer.address().port}`
allowed.push(devUrl, staticWeb.url)

const defaultExecutable = chromium.executablePath()
const fallbackExecutables = [defaultExecutable, process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || '', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'].filter(Boolean)
const executablePath = fallbackExecutables.find((candidate) => fs.existsSync(candidate))
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'], ...(executablePath && executablePath !== defaultExecutable ? { executablePath } : {}) })
const failures = []
const attachErrorTracking = (page, label, bucket = []) => {
  page.route('https://fonts.googleapis.com/**', (route) => route.fulfill({ status: 200, contentType: 'text/css', body: '/* fonts served by fallback stacks in offline test */' })).catch(() => {})
  page.route('https://fonts.gstatic.com/**', (route) => route.fulfill({ status: 200, contentType: 'font/woff2', body: Buffer.alloc(0) })).catch(() => {})
  page.on('pageerror', (error) => bucket.push(`${label} pageerror: ${error.message}`))
  page.on('console', (msg) => { if (msg.type() === 'error') bucket.push(`${label} console.error: ${msg.text()}`) })
  page.on('response', (response) => {
    const url = response.url()
    if (response.status() >= 400 && (url.startsWith(staticWeb.url) || url.startsWith(devUrl) || url.startsWith(aiApiUrl))) {
      bucket.push(`${label} HTTP ${response.status()} for ${url}`)
    }
  })
  return bucket
}
const shotDir = '/tmp/bokamoso-e2e-screenshots'
fs.mkdirSync(shotDir, { recursive: true })

try {
  // ── 1. Live-Guide browser session: wizard gates, storage safety, live AI + consent ──
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
  const page = await ctx.newPage()
  const consoleErrors = attachErrorTracking(page, 'live-dev', failures)
  await page.goto(devUrl, { waitUntil: 'networkidle' })

  const mainNav = page.getByRole('navigation', { name: 'Main navigation' })
  for (const label of ['Home', 'Our story', 'APS & universities', 'Explore options', 'My plan']) {
    const navBtn = mainNav.getByRole('button', { name: label, exact: true })
    assert.ok(await navBtn.isVisible(), `Nav button ${label} visible`)
    const box = await navBtn.boundingBox()
    assert.ok(box.height >= 44, `Nav button ${label} has >=44px touch height`)
  }

  await mainNav.getByRole('button', { name: 'Our story', exact: true }).click()
  assert.equal(new URL(page.url()).hash, '#story', 'Story and gallery have their own page')
  await page.getByRole('heading', { name: 'Every future starts somewhere.' }).waitFor()
  await mainNav.getByRole('button', { name: 'APS & universities', exact: true }).click()
  assert.equal(new URL(page.url()).hash, '#apply', 'Admissions workspace has its own navigable page state')
  await page.getByRole('button', { name: 'Continue →' }).click()
  assert.equal(await page.locator('input[type="range"]').count(), 0, 'Marks are entered with simple percentage fields, not competing slider controls')
  const institutionsTab = page.getByRole('tab', { name: 'Institutions' })
  assert.equal(await institutionsTab.isDisabled(), true, 'Cannot jump straight to Institutions from marks step')

  // Two marks including English must NOT pass the wizard gate (Issue #8 regression).
  await page.getByLabel('English Home Language mark in percent').fill('80')
  await page.getByLabel('Mathematics mark in percent').fill('70')
  assert.equal(await page.getByRole('button', { name: 'Continue →' }).isDisabled(), true, 'Two-mark profile cannot continue')
  assert.equal(await institutionsTab.isDisabled(), true)

  // Invalid marks (-1, 101) are rejected; 0 and 100 are accepted.
  await page.getByLabel('Mathematics mark in percent').fill('101')
  await page.getByText(/must be entered as a percentage from 0 to 100/).first().waitFor()
  await page.getByLabel('Mathematics mark in percent').fill('-1')
  await page.getByText(/must be entered as a percentage from 0 to 100/).first().waitFor()
  await page.getByLabel('Mathematics mark in percent').fill('0')
  await page.getByText(/Enter at least 6 different subjects including English/).waitFor()
  await page.getByLabel('Life Orientation mark in percent').fill('100')

  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: '+ Add a subject' }).click()
  const markInputs = page.locator('input[aria-label$="mark in percent"]')
  assert.equal(await markInputs.count(), 6)
  for (let i = 0; i < 6; i++) await markInputs.nth(i).fill('75')
  assert.equal(await page.getByRole('button', { name: 'Continue →' }).isEnabled(), true)

  // Backwards navigation allowed; forward tab navigation works one step at a time.
  await institutionsTab.click()
  await page.getByRole('heading', { name: 'Institutions', exact: true }).waitFor()
  await page.getByRole('button').filter({ has: page.getByText('University of Fort Hare', { exact: true }) }).click() // add a newly configured university
  await page.getByRole('button', { name: '← Back' }).click()
  await page.getByRole('button', { name: 'Continue →' }).click()
  await page.getByRole('button', { name: 'See my results →' }).click()
  await page.locator('#results').waitFor({ state: 'visible' })
  await page.getByText('out of 52').first().waitFor()
  await page.screenshot({ path: `${shotDir}/desktop-results.png` })

  // Save a programme from Results -> shortlist updates Planner.
  // Do this before changing marks: a mark edit can legitimately change the
  // eligible programme set, so the save-flow assertion should use the baseline.
  const firstSector = page.locator('#results details[data-course-sector]').first()
  await firstSector.waitFor({ state: 'visible' })
  const firstCourseCard = firstSector.locator('button[aria-expanded]').first()
  assert.equal(await firstCourseCard.isVisible(), false, 'Individual programmes stay hidden until a sector is opened')
  await firstSector.locator('summary').click()
  await firstCourseCard.waitFor({ state: 'visible' })
  await firstCourseCard.click()
  const saveBtn = page.getByRole('button', { name: '+ Save programme to my plan' }).first()
  await saveBtn.click()
  await page.getByRole('button', { name: /Saved to my plan/ }).first().waitFor()

  // Quick mark editing is available directly beside Results; no wizard restart
  // is required, and profile persistence follows the same saved mark state.
  await page.getByRole('button', { name: 'Edit marks', exact: true }).click()
  const quickMarks = page.locator('#quick-marks-editor')
  await quickMarks.waitFor({ state: 'visible' })
  const quickMathsMark = quickMarks.getByLabel('Mathematics mark in percent')
  await quickMathsMark.fill('82')
  assert.equal(await quickMathsMark.inputValue(), '82', 'Inline mark editing must immediately accept the revised Mathematics result')
  await page.getByRole('button', { name: 'Done', exact: true }).click()
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('bokamoso-profile-v1') || '{}')
    if (saved.subjects?.find((subject) => subject.subject === 'maths')?.mark !== 82) {
      throw new Error('Inline mark edits must update the locally saved learner profile')
    }
  })

  // Reload persistence: entered marks survive a reload.
  await page.reload({ waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Continue →' }).click()
  assert.equal(await page.getByLabel('Mathematics mark in percent').inputValue(), '82', 'Inline mark changes must survive a reload')

  // Malformed/corrupt localStorage never crashes the app or trusts invalid marks.
  await page.evaluate(() => localStorage.setItem('bokamoso-profile-v1', JSON.stringify({ subjects: [{ subject: 'maths', mark: 120 }, { subject: 'maths', mark: 50 }, { subject: 'fake-subject', mark: 90 }], interests: ['Bad interest'] })))
  await page.reload({ waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Continue →' }).click()
  assert.equal(await page.getByLabel('Mathematics mark in percent').inputValue(), '50', 'Corrupt 120 dropped; first valid 50 salvaged; duplicates ignored')
  assert.equal(await page.getByText(/must be entered as a percentage/).count(), 0)

  // Storage unavailable / quota exceeded: page remains functional and error-free.
  const quotaCtx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' })
  const quotaPage = await quotaCtx.newPage()
  const quotaErrors = attachErrorTracking(quotaPage, 'quota', failures)
  await quotaCtx.addInitScript(() => {
    Storage.prototype.getItem = function () { throw new DOMException('Blocked storage', 'SecurityError') }
    Storage.prototype.setItem = function () { throw new DOMException('Quota full', 'QuotaExceededError') }
  })
  await quotaPage.goto(devUrl, { waitUntil: 'networkidle' })
  await quotaPage.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: 'APS & universities', exact: true }).click()
  await quotaPage.getByRole('button', { name: 'Continue →' }).click()
  await quotaPage.getByLabel('English Home Language mark in percent').fill('85')
  assert.equal(await quotaPage.getByLabel('English Home Language mark in percent').inputValue(), '85')
  assert.deepEqual(quotaErrors, [], `Storage failure must not produce uncaught errors: ${quotaErrors.join('; ')}`)
  await quotaCtx.close()

  // Live Guide: default consent OFF must exclude marks from model context; toggle ON sends marks.
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: 'Guide', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Bokamoso guide chat' })
  await dialog.waitFor()
  const desktopGuideBounds = await dialog.evaluate((element) => {
    const rect = element.getBoundingClientRect()
    return { width: rect.width, height: rect.height, right: rect.right, bottom: rect.bottom }
  })
  assert.ok(desktopGuideBounds.width <= 380 && desktopGuideBounds.height <= 540, 'Guide chat opens as a compact floating panel on desktop')
  assert.ok(desktopGuideBounds.right <= 1440 && desktopGuideBounds.bottom <= 900, 'Guide panel remains within the desktop viewport')
  await dialog.locator('details > summary').click()
  const consentBox = dialog.getByRole('checkbox')
  assert.equal(await consentBox.isChecked(), false, 'Guide marks consent is off by default')
  await dialog.getByLabel('Message the guide').fill('How does APS work at UP?')
  await dialog.getByRole('button', { name: 'Send message' }).click()
  await page.getByText(/Grounded E2E model answer/).waitFor({ timeout: 15000 })
  assert.ok(modelPrompts.length >= 1, 'Browser reached the live Guide API server')
  assert.ok(!modelPrompts[0].includes('75%') && !modelPrompts[0].includes('"mark":75'), 'Marks omitted from AI context without consent')

  await consentBox.check()
  await dialog.getByLabel('Message the guide').fill('Explain my marks for UP')
  await dialog.getByRole('button', { name: 'Send message' }).click()
  await page.getByText(/Grounded E2E model answer/).nth(1).waitFor({ timeout: 15000 })
  assert.ok(modelPrompts.at(-1).includes('50'), 'Current profile marks included in AI context after explicit consent')
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden', timeout: 5000 })

  // Reset to a clean, complete 7-subject learner profile for NSC and downstream checks.
  await page.evaluate(() => localStorage.setItem('bokamoso-profile-v1', JSON.stringify({
    name: 'Thabo', grade: '12', province: 'Gauteng', schoolQuintile: 'unknown', interests: [],
    subjects: [
      { subject: 'english-hl', mark: 75 }, { subject: 'sepedi-hl', mark: 72 }, { subject: 'maths', mark: 80 },
      { subject: 'physical-sciences', mark: 70 }, { subject: 'accounting', mark: 68 }, { subject: 'geography', mark: 66 },
      { subject: 'life-orientation', mark: 85 },
    ],
  })))
  await page.reload({ waitUntil: 'networkidle' })

  // Career Explorer search, pathway expansion, source links and clear filter.
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: 'Explore options', exact: true }).click()
  await page.getByLabel('Search careers').fill('electrician')
  const careerCard = page.locator('article').filter({ has: page.getByRole('heading', { name: 'Electrician (Electrical Trade Artisan)' }) })
  await careerCard.waitFor()
  await careerCard.getByRole('button', { name: 'Explore pathway' }).click()
  await careerCard.getByText('Alternative / articulation routes').waitFor()
  assert.ok(await careerCard.locator('a[href^="https://"]').count() >= 3, 'Career card links to official sources')
  await page.screenshot({ path: `${shotDir}/careers-electrician.png` })
  await page.getByRole('button', { name: 'Clear career filters' }).click()

  // NSC estimator requires explicit LOIT and respects 7-subject package cap.
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: 'My plan', exact: true }).click()
  await page.locator('#nsc-planner').getByText(/does not assume English/).first().waitFor()
  await page.locator('#nsc-loit').selectOption('english-hl')
  await page.locator('#nsc-planner').getByRole('heading', { name: 'Bachelor’s Degree' }).waitFor()

  // TVET search and province filter return official source links.
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: 'Explore options', exact: true }).click()
  await page.getByLabel('Filter TVET by province').selectOption('KwaZulu-Natal')
  await page.getByLabel('Search TVET programmes by name or field').fill('electrical')
  await page.getByLabel('Search TVET programmes by name or field').press('Tab')
  await page.locator('#tvet').getByText(/matching listings across/).waitFor()
  assert.ok(await page.locator('#tvet a[href^="https://"]').count() > 0, 'TVET section renders official HTTPS links')

  assert.deepEqual(consoleErrors, [], `Unexpected console/page/network errors in live session:\n${consoleErrors.join('\n')}`)
  await ctx.close()

  // ── 2. Static production build fallback + responsive breakpoints ──
  for (const width of [375, 768, 1024, 1440]) {
    const rctx = await browser.newContext({ viewport: { width, height: width === 375 ? 812 : 900 }, serviceWorkers: 'block', reducedMotion: 'reduce' })
    const rpage = await rctx.newPage()
    const errs = attachErrorTracking(rpage, `static-${width}`, failures)
    await rpage.goto(staticWeb.url, { waitUntil: 'networkidle' })
    const overflow = await rpage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    assert.ok(overflow <= 1, `No horizontal overflow at ${width}px (overflow=${overflow}px)`)
    const responsiveNav = rpage.getByRole('navigation', { name: 'Main navigation' })
    for (const label of ['Home', 'Our story', 'APS & universities', 'Explore options', 'My plan']) {
      const btn = responsiveNav.getByRole('button', { name: label, exact: true })
      assert.ok(await btn.isVisible(), `${label} nav reachable on ${width}px screen`)
      const box = await btn.boundingBox()
      assert.ok(box.height >= 44, `Nav touch target >=44px on ${width}px screen`)
    }
    if (width === 375) {
      const mobileHero = rpage.locator('.approved-home-mobile__hero')
      await mobileHero.waitFor({ state: 'visible' })
      assert.equal(await rpage.locator('.approved-home-desktop').isVisible(), false, 'Desktop artwork is replaced by the purpose-built phone layout')
      assert.equal(await mobileHero.locator('h1').isVisible(), true, 'Mobile hero wordmark is fully rendered')
      assert.equal(await mobileHero.getByRole('button', { name: /Start planning/i }).isVisible(), true, 'Mobile primary hero action is visible')
      const mobileArtwork = rpage.locator('.approved-home-mobile__artwork img')
      const artworkStyle = await mobileArtwork.evaluate((element) => ({
        filter: getComputedStyle(element).filter,
        opacity: getComputedStyle(element).opacity,
        width: element.getBoundingClientRect().width,
        height: element.getBoundingClientRect().height,
      }))
      assert.equal(artworkStyle.filter, 'none', 'Phone artwork must not be blurred or filtered')
      assert.equal(artworkStyle.opacity, '1', 'Phone artwork must not be dimmed by image opacity')
      assert.ok(artworkStyle.width >= 320 && artworkStyle.height >= 500, 'Phone mountain artwork fills the hero backdrop')
      await rpage.screenshot({ path: `${shotDir}/mobile-375-home.png`, fullPage: false })

      // The persistent shortcuts must reach both document edges on a real 375px browser viewport.
      await rpage.getByRole('button', { name: 'Scroll to bottom' }).click()
      await rpage.waitForTimeout(80)
      const bottomScroll = await rpage.evaluate(() => window.scrollY)
      const maxScroll = await rpage.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)
      assert.ok(bottomScroll >= maxScroll - 3, 'Bottom shortcut reaches the document end')
      await rpage.getByRole('button', { name: 'Scroll to top' }).click()
      await rpage.waitForTimeout(80)
      assert.ok(await rpage.evaluate(() => window.scrollY <= 1), 'Top shortcut returns to the document start')

      // The footer name must remain completely inside the phone viewport.
      const signature = rpage.locator('.thamsanqa-signature')
      await signature.scrollIntoViewIfNeeded()
      const signatureBounds = await signature.evaluate((element) => {
        const rect = element.getBoundingClientRect()
        return { left: rect.left, right: rect.right, width: rect.width, viewport: window.innerWidth, text: element.innerText }
      })
      assert.ok(signatureBounds.left >= 0 && signatureBounds.right <= signatureBounds.viewport, 'Creator signature fits inside the phone screen')
      assert.match(signatureBounds.text.replaceAll(' ', '').replaceAll('\n', ''), /THAMSANQATHAMINTLATHI/, 'Full creator name remains present and readable')

      // Entered percentages are visible both in the field and as a clear confirmation beneath it.
      await responsiveNav.getByRole('button', { name: 'APS & universities', exact: true }).click()
      await rpage.getByRole('button', { name: 'Continue →' }).click()
      const englishMark = rpage.getByLabel('English Home Language mark in percent')
      await englishMark.fill('83')
      await rpage.getByText('Entered: 83%', { exact: true }).waitFor()
      const markStyle = await englishMark.evaluate((element) => ({
        value: element.value,
        color: getComputedStyle(element).color,
        textFill: getComputedStyle(element).webkitTextFillColor,
      }))
      assert.deepEqual(markStyle, { value: '83', color: 'rgb(23, 37, 84)', textFill: 'rgb(23, 37, 84)' }, 'Learner mark is visible with strong dark-text contrast')

      // On a phone, the subject selector must take its own row so the mark field
      // stays visible instead of being squeezed off the right side of the card.
      const mobileMarkInputs = rpage.locator('#wizard input[aria-label$="mark in percent"]')
      while (await mobileMarkInputs.count() < 6) {
        await rpage.getByRole('button', { name: '+ Add a subject' }).click()
      }
      for (let index = 0; index < await mobileMarkInputs.count(); index++) {
        await mobileMarkInputs.nth(index).fill('83')
      }
      const mobileMarkLayout = await englishMark.evaluate((element) => {
        const card = element.closest('.rounded-2xl.border')
        const subject = card?.querySelector('select')?.getBoundingClientRect()
        const mark = element.getBoundingClientRect()
        const bounds = card?.getBoundingClientRect()
        return {
          cardRight: bounds?.right ?? 0,
          subjectRight: subject?.right ?? 0,
          markRight: mark.right,
          subjectWidth: subject?.width ?? 0,
          markWidth: mark.width,
          subjectTop: subject?.top ?? 0,
          markTop: mark.top,
        }
      })
      assert.ok(mobileMarkLayout.subjectWidth >= 250, 'Phone subject selector uses a full, readable row')
      assert.ok(mobileMarkLayout.markWidth >= 70, 'Phone mark field remains large enough to read and enter a percentage')
      assert.ok(mobileMarkLayout.subjectRight <= mobileMarkLayout.cardRight + 1, 'Subject selector stays inside its card')
      assert.ok(mobileMarkLayout.markRight <= mobileMarkLayout.cardRight + 1, 'Mark field stays inside its card')
      assert.ok(mobileMarkLayout.markTop > mobileMarkLayout.subjectTop, 'Phone mark field sits below the subject selector')

      // Complete the six-subject gate and confirm selected university names are
      // prominent, high-contrast and still visible on a narrow phone viewport.
      await rpage.getByRole('button', { name: 'Continue →' }).click()
      await rpage.getByRole('heading', { name: 'Institutions', exact: true }).waitFor()
      const ufhCard = rpage.getByRole('button').filter({ has: rpage.getByText('University of Fort Hare', { exact: true }) })
      await ufhCard.click()
      assert.equal(await ufhCard.getAttribute('aria-pressed'), 'true', 'University can be selected on a phone')
      const universityTypography = await ufhCard.evaluate((card) => {
        const shortName = card.querySelector('.font-display')
        const fullName = [...card.querySelectorAll('p')].find((node) => node.textContent?.trim() === 'University of Fort Hare')
        return {
          shortSize: shortName ? parseFloat(getComputedStyle(shortName).fontSize) : 0,
          shortWeight: shortName ? getComputedStyle(shortName).fontWeight : '0',
          fullSize: fullName ? parseFloat(getComputedStyle(fullName).fontSize) : 0,
          fullWeight: fullName ? getComputedStyle(fullName).fontWeight : '0',
          fullColor: fullName ? getComputedStyle(fullName).color : '',
          fullName: fullName?.textContent?.trim() ?? '',
        }
      })
      assert.ok(universityTypography.shortSize >= 28 && Number(universityTypography.shortWeight) >= 700, 'University short name is larger and bold')
      assert.ok(universityTypography.fullSize >= 16 && Number(universityTypography.fullWeight) >= 700, 'Full university name is larger and bold')
      assert.equal(universityTypography.fullColor, 'rgb(23, 37, 84)', 'Selected university name uses readable dark text')
      await responsiveNav.getByRole('button', { name: 'Home', exact: true }).click()

      await responsiveNav.getByRole('button', { name: 'My plan', exact: true }).click()
      await rpage.locator('#nsc-loit').evaluate((el) => { el.scrollIntoView({ block: 'start', behavior: 'instant' }) })
      await rpage.screenshot({ path: `${shotDir}/mobile-375-nsc.png` })
      await responsiveNav.getByRole('button', { name: 'Explore options', exact: true }).click()
      await rpage.getByLabel('Search careers').fill('electrician')
      await rpage.waitForTimeout(100)
      await rpage.locator('#careers h2').evaluate((el) => { el.scrollIntoView({ block: 'start', behavior: 'instant' }) })
      await rpage.screenshot({ path: `${shotDir}/mobile-375-careers.png` })
      assert.equal(await rpage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth <= 1), true)

      // Download a self-contained BOKAMOSO-branded plan and verify its print-ready design.
      await responsiveNav.getByRole('button', { name: 'My plan', exact: true }).click()
      const downloadButton = rpage.getByRole('button', { name: 'Download my BOKAMOSO plan' })
      await downloadButton.waitFor({ state: 'visible' })
      const [planDownload] = await Promise.all([rpage.waitForEvent('download'), downloadButton.click()])
      assert.ok(planDownload.suggestedFilename().startsWith('BOKAMOSO-My-Plan-') && planDownload.suggestedFilename().endsWith('.html'), 'Download uses a dated BOKAMOSO plan filename')
      const downloadedPlanPath = await planDownload.path()
      assert.ok(downloadedPlanPath, 'Branded plan file is available after download')
      const downloadedPlanHtml = fs.readFileSync(downloadedPlanPath, 'utf8')
      assert.ok(downloadedPlanHtml.includes('<title>BOKAMOSO | My Plan</title>'), 'Download includes BOKAMOSO branding')
      assert.ok(downloadedPlanHtml.includes('Print / Save as PDF'), 'Download includes a print-to-PDF action')
      assert.match(downloadedPlanHtml, /not an admission offer/i, 'Download preserves the admission disclaimer')
      assert.match(downloadedPlanHtml, /--purple:/, 'Download contains the project colour system')
      // Static build without VITE_GUIDE_API_URL falls back honestly with sources.
      await responsiveNav.getByRole('button', { name: 'Guide', exact: true }).click()
      const mobileGuide = rpage.getByRole('dialog', { name: 'Bokamoso guide chat' })
      const mobileGuideBounds = await mobileGuide.evaluate((element) => {
        const rect = element.getBoundingClientRect()
        return { width: rect.width, height: rect.height, left: rect.left, right: rect.right, bottom: rect.bottom, viewportWidth: window.innerWidth, viewportHeight: window.innerHeight }
      })
      assert.ok(mobileGuideBounds.width <= 355 && mobileGuideBounds.height <= mobileGuideBounds.viewportHeight * 0.63, 'Guide chat stays compact on a phone')
      assert.ok(mobileGuideBounds.left >= 0 && mobileGuideBounds.right <= mobileGuideBounds.viewportWidth && mobileGuideBounds.bottom <= mobileGuideBounds.viewportHeight, 'Phone Guide panel stays inside the screen')
      await mobileGuide.locator('details > summary').click()
      assert.equal(await mobileGuide.getByRole('checkbox').isChecked(), false, 'Guide mark-sharing consent remains off by default')
      await mobileGuide.getByLabel('Message the guide').fill('What is happening with my UFH APS?')
      await mobileGuide.getByRole('button', { name: 'Send message' }).click()
      await rpage.getByText('Verified-data fallback').first().waitFor({ timeout: 15000 })
      await rpage.getByText(/unverified|not configured|not connected|could not be reached|server availability/i).first().waitFor()
    }
    assert.deepEqual(errs, [], `Static ${width}px errors: ${errs.join('; ')}`)
    await rctx.close()
  }

  console.log('Browser E2E checks passed: five-page navigation, sequential 6-subject/English wizard gate, 0/100 valid vs -1/101 rejected, compact responsive Guide panel and consent gate, sector-first university course browsing, configured UFH APS card, Results -> Planner save & reload persistence, corrupt localStorage sanitisation, blocked/quota storage resilience, live Guide AI consent-on/off prompt boundary and Escape-to-close, career search/pathway/sources, NSC LOIT gate, TVET filters, static-build Guide fallback and zero overflow/console errors at 375/768/1024/1440px.')
} finally {
  await browser.close()
  await vite.close()
  await new Promise((resolve) => aiApi.close(resolve))
  await new Promise((resolve) => staticWeb.server.close(resolve))
}
