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
    searchCollegeOfferings,
  } = await server.ssrLoadModule('/src/data/tvet.ts')

  assert.equal(TVET_COLLEGES.length, 50, 'The national public-college directory must contain all 50 colleges')
  assert.ok(TVET_COLLEGES.every((college) => college.website?.startsWith('https://')),
    'Every public college must have a direct HTTPS website link')
  const tshwaneNorthDirectoryEntry = TVET_COLLEGES.find((college) => college.name === 'Tshwane North TVET College')
  assert.equal(tshwaneNorthDirectoryEntry?.website, 'https://www.tnc.edu.za',
    'Tshwane North must link to its current official .edu.za college website')
  const lephalale = TVET_COLLEGES.find((college) => college.name === 'Lephalale TVET College')
  assert.equal(lephalale?.website, 'https://www.dhet.gov.za/SitePages/L.aspx',
    'Lephalale must link to the current DHET institutional contact listing while its former college domain is unavailable')
  assert.ok(lephalale?.websiteLabel?.includes('DHET'),
    'Lephalale must not mislabel the DHET contact page as the college website')
  assert.equal(TVET_COLLEGE_OFFERINGS.length, 376,
    'The current college-page catalogue must contain 376 source-linked programme listings across seventeen colleges')
  assert.ok(TVET_COLLEGE_OFFERINGS.every((offering) =>
    offering.sourceUrl.startsWith('https://') &&
    offering.sourceCheckedAt === (
      offering.college === 'Orbit TVET College' ? '2026-12-26'
        : offering.college === 'Sedibeng TVET College' ? '2026-12-16'
          : ['Ekurhuleni West TVET College', 'Tshwane North TVET College'].includes(offering.college) ? '2026-12-19'
            : ['Ekurhuleni East TVET College', 'Central Johannesburg TVET College', 'College of Cape Town', 'False Bay TVET College', 'Northlink TVET College'].includes(offering.college) ? '2026-12-15' : '2026-12-14'
    ),
  ), 'Every college-page course listing must carry an official source URL and its college-specific review date')
  assert.ok(TVET_COLLEGE_OFFERINGS.every((offering) =>
    TVET_COLLEGES.some((college) => college.name === offering.college),
  ), 'Every college-page offering must reference a canonical public-college directory entry')
  assert.ok(TVET_COLLEGE_OFFERINGS.every((offering) =>
    ['NC(V)', 'NATED / Report 191', 'Occupational qualification'].includes(offering.system) && offering.levelLabel.length >= 6,
  ), 'Each college-page listing must identify its qualification system and level information or source omission')

  assert.equal(offeringsForCollege('Capricorn TVET College').length, 30,
    'Capricorn College should expose the 30 programme entries transcribed from its business and engineering course pages')
  assert.equal(offeringsForCollege('Waterberg TVET College').length, 22,
    'Waterberg College should expose the 22 entries grouped by official centre/campus pages')
  assert.equal(offeringsForCollege('Sekhukhune TVET College').length, 19,
    'Sekhukhune College should expose the 19 current NC(V) and NATED entries transcribed from its programme pages')
  const tshwaneNorth = offeringsForCollege('Tshwane North TVET College')
  assert.equal(tshwaneNorth.length, 9,
    'Tshwane North should expose the nine occupational qualifications explicitly listed for 2027')
  assert.ok(tshwaneNorth.every((offering) =>
    offering.system === 'Occupational qualification' &&
    offering.sourceUrl === 'https://www.tnc.edu.za/programmes' &&
    offering.sourceCheckedAt === '2026-12-19',
  ), 'Tshwane North 2027 routes must remain occupational-only and link to the official page with the source-check date')
  assert.ok(tshwaneNorth.some((offering) => offering.programme === 'OC: Welder' && offering.campus === 'Mamelodi Campus' && offering.levelLabel === 'NQF Level 4 · 373 credits'),
    'TNC Welder must preserve the 2027 NQF level, credits and Mamelodi campus')
  assert.ok(tshwaneNorth.some((offering) => offering.programme === 'OC: FITTER & TURNER' && offering.campus === 'Temba Campus' && offering.levelLabel === 'NQF Level 4 · 548 credits'),
    'TNC Fitter and Turner must preserve the published Temba campus and credits')
  assert.ok(tshwaneNorth.some((offering) => offering.programme === 'OC: Plumbing' && offering.campus === 'Soshanguve North Campus'),
    'TNC Plumbing must preserve the published Soshanguve North campus')
  const orbit = offeringsForCollege('Orbit TVET College')
  assert.equal(orbit.length, 31,
    'Orbit must expose the source-backed 2026 NC(V), Report 191 and occupational catalogue tranche')
  assert.equal(orbit.filter((offering) => offering.system === 'NC(V)').length, 10,
    'Orbit must retain ten NC(V) programme-family routes from its official 2026 information sheet')
  assert.equal(orbit.filter((offering) => offering.system === 'NATED / Report 191').length, 11,
    'Orbit must retain eleven N4–N6 Report 191 programmes from its official 2026 route tables')
  assert.equal(orbit.filter((offering) => offering.system === 'Occupational qualification').length, 10,
    'Orbit must retain ten QCTO occupational qualification rows with the published SAQA identifiers')
  assert.ok(orbit.every((offering) => offering.sourceYear === 2026 && offering.sourceCheckedAt === '2026-12-26'),
    'Every Orbit entry must distinguish the 2026 source edition from the 26 December 2026 source-check date')
  assert.ok(orbit.every((offering) => offering.sourceUrl.startsWith('https://www.orbitcollege.co.za/') || offering.sourceUrl.startsWith('https://orbitcollege.co.za/')),
    'Every Orbit row must link to a source hosted by Orbit College')
  const orbitEngineeringNated = orbit.filter((offering) =>
    offering.system === 'NATED / Report 191' && ['Mechanical Engineering', 'Electrical Engineering'].includes(offering.programme),
  )
  assert.equal(orbitEngineeringNated.length, 2,
    'The 2026 Report 191 table must retain both N4–N6 Engineering routes')
  assert.ok(orbitEngineeringNated.every((offering) =>
    offering.levelLabel.includes('1 trimester per level') &&
    offering.campus === 'Brits, Mankwe and Rustenburg Campuses' &&
    offering.statusNote?.includes('NATED N1–N6 programmes are being phased out') &&
    offering.statusSourceUrl?.includes('2026%20Info%20Sheet') &&
    offering.entryRequirements?.includes('Mathematics and Physical Science') &&
    offering.entryRequirements?.includes('not Mathematical Literacy'),
  ), 'N4–N6 engineering rows must retain the specific Report 191 table and separately flag the 2026 Info Sheet transition statement')
  assert.ok(orbit.filter((offering) => offering.system === 'NATED / Report 191').every((offering) =>
    offering.statusNote?.includes('new enrolments will transition to occupational programmes') &&
    offering.statusSourceUrl === 'https://www.orbitcollege.co.za/2026%20Info%20Sheet%20(Website).pdf',
  ), 'Every NATED row must show the conflict between the broad transition statement and specific Report 191 listings')
  const orbitNcVRobotics = orbit.find((offering) => offering.id === 'orbit-ncv-programming-robotics')
  assert.equal(orbitNcVRobotics?.campus, 'Brits, Mankwe and Rustenburg Campuses',
    'Orbit Programming and Robotics is listed across all three campuses in the 2026 fee structure')
  const orbitSdd = orbit.find((offering) => offering.id === 'orbit-ncv-ict-computer-science')
  assert.ok(orbitSdd?.programme.includes('Software Design and Development') && orbitSdd.campus === 'Rustenburg Campus',
    'The NC(V) software route must be labelled separately from Programming and Robotics')
  assert.ok(orbitSdd?.entryRequirements?.includes('does not publish a separate pure-Mathematics threshold') &&
    orbitSdd.entryRequirements.includes('rule for Engineering NC(V) programmes'),
    'The Engineering pure-Mathematics restriction must not be applied to the separate ICT Software Design route')
  const orbitRobotics = orbit.find((offering) => offering.id === 'orbit-ncv-programming-robotics')
  assert.ok(orbitRobotics?.entryRequirements?.includes('does not publish a separate pure-Mathematics threshold') &&
    orbitRobotics.entryRequirements.includes('rule for Engineering NC(V) programmes'),
    'The Engineering pure-Mathematics restriction must not be applied to the separate ICT Programming and Robotics route')
  const orbitEngineeringDesign = orbit.find((offering) => offering.id === 'orbit-ncv-engineering-related-design')
  assert.ok(orbitEngineeringDesign?.programme.includes('Engineering Fabrication') &&
    orbitEngineeringDesign.entryRequirements?.includes('pure Mathematics (not Mathematical Literacy)'),
    'Engineering and Related Design must preserve the source-listed specialisation and the Engineering Mathematics rule')
  const orbitNcvOtherRoutes = orbit.filter((offering) =>
    offering.system === 'NC(V)' && ![
      'orbit-ncv-engineering-related-design',
      'orbit-ncv-electrical-infrastructure-construction',
      'orbit-ncv-civil-engineering-building-construction',
    ].includes(offering.id),
  )
  assert.ok(orbitNcvOtherRoutes.every((offering) =>
    offering.entryRequirements?.includes('Grade 9, 10 or 11') &&
    offering.entryRequirements?.includes('placement-assessment criteria'),
  ), 'Non-engineering NC(V) routes must preserve the published Grade 9/10/11 or NQF Level 1 admission wording and placement assessment')
  const orbitBusinessRoute = orbit.find((offering) => offering.id === 'orbit-ncv-finance-economics-accounting')
  assert.ok(orbitBusinessRoute?.entryRequirements?.includes('Mathematics or Mathematical Literacy'),
    'Bokamoso must not apply the engineering-only pure Mathematics rule to business NC(V) programmes')
  const orbitCarpenter = orbit.find((offering) => offering.id === 'orbit-occupational-carpenter-joiner')
  const orbitBoilermaker = orbit.find((offering) => offering.id === 'orbit-occupational-boilermaker')
  assert.equal(orbitCarpenter?.saqaId, '93626')
  assert.equal(orbitBoilermaker?.saqaId, '93626')
  assert.ok(orbitBoilermaker?.statusNote?.includes('same ID'),
    'The source-published duplicate Carpenter/Boilermaker SAQA ID must remain visible for confirmation')
  const orbitQctoSearch = searchCollegeOfferings('93626')
  assert.deepEqual(
    orbitQctoSearch.filter((offering) => offering.college === 'Orbit TVET College').map((offering) => offering.id).sort(),
    ['orbit-occupational-boilermaker', 'orbit-occupational-carpenter-joiner'],
    'The duplicate SAQA ID must be searchable and return the two source-published occupational records')
  assert.ok(searchCollegeOfferings('118792').some((offering) =>
    offering.id === 'orbit-occupational-ai-software-developer'),
    'Search must find a college offering by its SAQA identifier')
  assert.ok(searchCollegeOfferings('2,670 workplace hours').some((offering) =>
    offering.id === 'orbit-nated-mechanical') &&
    searchCollegeOfferings('2,670 workplace hours').some((offering) =>
    offering.id === 'orbit-nated-electrical'),
    'Search must include the published workplace-hour requirement for N4–N6 engineering routes')
  assert.ok(searchCollegeOfferings('Technical Mathematics at 40%').some((offering) =>
    offering.id === 'orbit-occupational-electrician'),
    'Search must include source-backed programme-specific entry requirements')
  assert.equal(searchCollegeOfferings('NATED N1–N6').filter((offering) =>
    offering.college === 'Orbit TVET College').length, 11,
    'Search must return every Orbit NATED listing when the transition warning is queried')
  assert.equal(offeringsForCollege('Buffalo City TVET College').length, 0,
    'An untranscribed college must not receive invented NC(V) or NATED programme listings')
  assert.equal(offeringsForCollege('Letaba TVET College').length, 13,
    'Letaba should expose 13 NC(V) and NATED routes from its official programme pages')
  assert.equal(offeringsForCollege('Vhembe TVET College').length, 56,
    'Vhembe should expose 56 campus-specific routes transcribed from official campus pages')
  assert.equal(offeringsForCollege('Mopani South East TVET College').length, 19,
    'Mopani should expose five NC(V) and six NATED routes at Phalaborwa and five NC(V) and three NATED routes at Sir Val Duncan')
  assert.equal(offeringsForCollege('Mopani TVET College').length, 19,
    'The historical Mopani TVET College alias should resolve to the canonical directory entry')
  assert.ok(TVET_COLLEGE_OFFERINGS.every((offering) =>
    TVET_COLLEGES.some((college) => college.name === offering.college),
  ), 'Every programme listing must store its college under the canonical directory name')
  assert.equal(new Set(TVET_COLLEGE_OFFERINGS.map((offering) => offering.college)).size, 17,
    'The source-backed college-page tranche must span seventeen public TVET colleges after the Orbit programme addition')


  const cjc = offeringsForCollege('Central Johannesburg TVET College')
  assert.equal(cjc.length, 27,
    'Central Johannesburg must expose the 16 NATED and 11 NC(V) headings on its current course index')
  assert.equal(cjc.filter((offering) => offering.system === 'NATED / Report 191').length, 16,
    'CJC NATED course-index headings must remain separate from NC(V) routes')
  assert.equal(cjc.filter((offering) => offering.system === 'NC(V)').length, 11,
    'CJC NC(V) course-index headings must retain the eleven routes shown')
  assert.ok(cjc.every((offering) => offering.sourceCheckedAt === '2026-12-15' &&
    offering.sourceUrl.startsWith('https://cjc.edu.za/')),
    'CJC listings must link to official pages and carry the 15 December 2026 review date')
  assert.ok(cjc.some((offering) => offering.programme === 'Mechanical Engineering' &&
    offering.campus === 'Alexandra Campus, Ellis Park Campus, Riverlea Campus'),
    'CJC Mechanical Engineering must preserve all campuses named on its course index')
  assert.ok(cjc.some((offering) => offering.programme === 'Information & Communication Technology' &&
    offering.levelLabel === 'NC(V) Levels 2–4' && offering.campus === 'Troyeville Campus'),
    'CJC ICT must preserve the separately verified NC(V) level range and Troyeville location')
  assert.ok(cjc.filter((offering) => offering.system === 'NATED / Report 191')
    .every((offering) => offering.levelLabel.includes('stage not specified')),
    'CJC course index does not establish NATED stages for every route; do not infer N4–N6')
  assert.ok(cjc.filter((offering) => offering.system === 'NC(V)' && offering.programme !== 'Information & Communication Technology')
    .every((offering) => offering.levelLabel.includes('level not specified')),
    'CJC course index does not state levels for the other NC(V) headings; do not assume them')
  assert.ok(searchCollegeOfferings('music performance', 'Gauteng')
    .some((offering) => offering.college === 'Central Johannesburg TVET College'),
    'CJC programme search must respect Gauteng while finding CJC course-index listings')
  assert.equal(searchCollegeOfferings('music performance', 'Limpopo').length, 0,
    'CJC listings must not leak into another province')


  const cct = offeringsForCollege('College of Cape Town')
  assert.equal(cct.length, 7,
    'College of Cape Town must expose its seven currently listed NC(V) qualifications')
  assert.ok(cct.every((offering) =>
    offering.system === 'NC(V)' &&
    offering.levelLabel === 'NC(V) Levels 2–4' &&
    offering.sourceCheckedAt === '2026-12-15' &&
    offering.sourceUrl.startsWith('https://cct.edu.za/qualifications/vocational-studies/'),
  ), 'College of Cape Town entries must preserve the currently listed NC(V) level range and direct official qualification pages')
  assert.deepEqual(
    cct.map((offering) => offering.campus).sort(),
    ['City Campus', 'City Campus', 'City Campus', 'Crawford Campus', 'Crawford Campus', 'Pinelands Campus', 'Pinelands Campus'].sort(),
    'College of Cape Town must preserve the published delivery-site allocation for all seven NC(V) routes',
  )
  const cctPrimaryHealth = cct.find((offering) => offering.programme === 'Primary Health')
  assert.ok(cctPrimaryHealth?.statusNote?.includes('not a professional nursing qualification') &&
    cctPrimaryHealth.statusSourceUrl === 'https://cct.edu.za/qualifications/vocational-studies/115-ncv-primary-health-l2-4',
    'CCT Primary Health must clearly state that the NC(V) route is not a professional nursing qualification and link the official caution')
  assert.ok(cct.some((offering) => offering.programme === 'Programming and Robotics' && offering.campus === 'Pinelands Campus'),
    'College of Cape Town Programming and Robotics must remain distinct and mapped to Pinelands')
  assert.ok(searchCollegeOfferings('primary health', 'Western Cape')
    .some((offering) => offering.college === 'College of Cape Town'),
    'College of Cape Town Primary Health must be discoverable in Western Cape search')
  const gautengPrimaryHealth = searchCollegeOfferings('primary health', 'Gauteng')
  assert.ok(gautengPrimaryHealth.some((offering) => offering.college === 'South West Gauteng TVET College'),
    'The existing Gauteng Primary Health offering must remain discoverable')
  assert.ok(gautengPrimaryHealth.every((offering) => offering.college !== 'College of Cape Town'),
    'College of Cape Town results must not leak outside the selected province')


  const falseBay = offeringsForCollege('False Bay TVET College')
  assert.equal(falseBay.length, 8,
    'False Bay must expose the eight current NC(V) course-matrix routes transcribed')
  assert.ok(falseBay.every((offering) =>
    offering.system === 'NC(V)' &&
    offering.levelLabel === 'NC(V) Levels 2–4' &&
    offering.sourceCheckedAt === '2026-12-15' &&
    offering.statusNote?.includes('August 2027') &&
    offering.statusNote.includes('January 2028') &&
    offering.statusSourceUrl === 'https://falsebaycollege.co.za/study-here/modes-of-study/full-time/',
  ), 'False Bay records must preserve NC(V) levels, source review date and the official next-intake timetable caveat')
  assert.ok(falseBay.some((offering) =>
    offering.programme === 'Engineering & Related Design: Fitting & Turning' &&
    offering.campus === 'Westlake Campus',
  ), 'False Bay Fitting and Turning must retain its dedicated-page Westlake campus evidence')
  assert.ok(falseBay.some((offering) =>
    offering.programme === 'Safety in Society' && offering.campus === 'Westlake Campus',
  ), 'False Bay Safety in Society must retain its dedicated-page Westlake campus evidence')
  assert.ok(falseBay.some((offering) =>
    offering.programme === 'Programming and Robotics' && offering.campus === 'Fish Hoek Campus',
  ), 'False Bay Programming and Robotics must retain the course-matrix Fish Hoek allocation')
  assert.ok(searchCollegeOfferings('January 2028', 'Western Cape')
    .some((offering) => offering.college === 'False Bay TVET College'),
    'False Bay next-intake notices must be discoverable in Western Cape search')
  assert.equal(searchCollegeOfferings('January 2028', 'Gauteng')
    .some((offering) => offering.college === 'False Bay TVET College'), false,
    'False Bay programme notices must not leak outside Western Cape province filtering')


  const northlink = offeringsForCollege('Northlink TVET College')
  assert.equal(northlink.length, 6,
    'Northlink must expose the six routes on its current NC(V) index page')
  assert.ok(northlink.every((offering) =>
    offering.system === 'NC(V)' &&
    offering.levelLabel === 'NC(V) Levels 2–4' &&
    offering.sourceCheckedAt === '2026-12-15' &&
    offering.sourceUrl.startsWith('https://www.northlink.co.za/'),
  ), 'Northlink NC(V) listings must preserve the current index, level range and direct official course sources')
  assert.equal(northlink.find((offering) => offering.programme === 'Engineering & Related Design')?.campus,
    'Wingfield Campus',
    'Northlink Engineering & Related Design must retain the Wingfield campus explicitly named by its course page')
  assert.ok(northlink.every((offering) =>
    offering.programme === 'Engineering & Related Design' || offering.campus === undefined,
  ), 'Northlink listings must not infer campus assignments where the course page does not name one')
  assert.ok(searchCollegeOfferings('primary health', 'Western Cape')
    .some((offering) => offering.college === 'Northlink TVET College'),
    'Northlink Primary Health must be discoverable in Western Cape search')
  assert.ok(searchCollegeOfferings('primary health', 'Gauteng')
    .every((offering) => offering.college !== 'Northlink TVET College'),
    'Northlink offerings must respect the selected province')

  const sedibeng = offeringsForCollege('Sedibeng TVET College')
  assert.equal(sedibeng.length, 26,
    'Sedibeng must expose nine NC(V) programme families and seventeen college-published occupational qualifications')
  assert.equal(sedibeng.filter((offering) => offering.system === 'NC(V)').length, 9,
    'Sedibeng NC(V) listings must include the five engineering routes and four business routes shown across its campus pages')
  assert.equal(sedibeng.filter((offering) => offering.system === 'Occupational qualification').length, 17,
    'Sedibeng occupational listings must preserve the seventeen distinct programme rows on its consolidated programme page')
  assert.equal(sedibeng.filter((offering) => offering.system === 'NATED / Report 191').length, 0,
    'Sedibeng must not receive inferred NATED routes from a linked teach-out circular')
  assert.ok(sedibeng.every((offering) =>
    offering.sourceCheckedAt === '2026-12-16' && offering.sourceUrl.includes('sedcol.co.za/'),
  ), 'Sedibeng listings must carry official college URLs and the 16 December 2026 review date')
  const sedibengNcvNames = sedibeng.filter((offering) => offering.system === 'NC(V)')
    .map((offering) => offering.programme).sort()
  assert.deepEqual(sedibengNcvNames, [
    'Civil Engineering & Building Construction',
    'Electrical Infrastructure Construction',
    'Emanagement',
    'Engineering & Related Design',
    'Hospitality',
    'Information Technology & Computer Science',
    'Marketing',
    'Mechatronics',
    'Office Admin',
  ].sort(), 'Sedibeng NC(V) route names must match the current official campus pages')
  assert.equal(sedibeng.find((offering) => offering.programme === 'Occupational Certificate: Electrician')?.campus,
    'Vereeniging, Sebokeng and Heidelberg Campuses',
    'Sedibeng Electrician must preserve all three campuses on the official programme page')
  assert.equal(sedibeng.find((offering) => offering.programme === 'Occupational Certificate: Office Administrator')?.campus,
    'Sebokeng and Heidelberg Campuses',
    'Sedibeng Office Administrator must preserve its two published campuses')
  assert.equal(sedibeng.find((offering) => offering.programme === 'Occupational Certificate: Marketing Coordinator')?.campus,
    'Vanderbijlpark and Sebokeng Campuses',
    'Sedibeng Marketing Coordinator must preserve its two published campuses')
  assert.ok(searchCollegeOfferings('Electrician', 'Gauteng')
    .some((offering) => offering.college === 'Sedibeng TVET College'),
    'Sedibeng occupational routes must be searchable in Gauteng')
  assert.ok(searchCollegeOfferings('Electrician', 'Western Cape')
    .every((offering) => offering.college !== 'Sedibeng TVET College'),
    'Sedibeng routes must not leak into another province filter')

  const letaba = offeringsForCollege('Letaba TVET College')
  assert.ok(letaba.some((offering) =>
    offering.programme === 'NCV Office Administration' &&
    offering.levelLabel === 'NC(V) Levels 2–4' &&
    offering.campus === 'Giyani Campus / Tzaneen Campus',
  ), 'Letaba Office Administration must preserve the named campuses and levels')
  assert.ok(letaba.some((offering) =>
    offering.programme === 'Business Management' &&
    offering.levelLabel === 'NATED N4–N6' &&
    offering.campus.includes('Maake'),
  ), 'Letaba Business Management must preserve its three named campuses')
  const vhembe = offeringsForCollege('Vhembe TVET College')
  assert.ok(vhembe.some((offering) =>
    offering.campus === 'Makwarela Campus' && offering.programme === 'Process Plant Operations',
  ), 'Vhembe Makwarela must retain Process Plant Operations')
  assert.ok(vhembe.some((offering) =>
    offering.campus === 'Thengwe Campus' && offering.programme === 'Civil Engineering – Plumbing',
  ), 'Vhembe Thengwe must retain Civil Engineering–Plumbing')
  assert.ok(vhembe.some((offering) =>
    offering.campus === 'Mashamba Campus' && offering.programme === 'Primary Agriculture',
  ), 'Vhembe Mashamba must retain Primary Agriculture')
  assert.equal(vhembe.filter((offering) => offering.campus === 'Musina Campus').length, 3,
    'Vhembe Musina must preserve three NATED Engineering routes from its campus page')
  const mopani = offeringsForCollege('Mopani South East TVET College')
  assert.ok(mopani.some((offering) => offering.campus === 'Phalaborwa Campus' && offering.programme === 'Finance, Economics and Accounting' && offering.system === 'NC(V)'),
    'Mopani Phalaborwa must retain its NC(V) FEA route')
  assert.ok(mopani.some((offering) => offering.campus === 'Sir Val Duncan Campus' && offering.programme === 'Information Technology and Computer Science (Programming and Robotics)'),
    'Mopani Sir Val Duncan must retain the Robotics NC(V) option')
  assert.ok(mopani.some((offering) => offering.campus === 'Phalaborwa Campus' && offering.programme === 'Human Resource Management' && offering.levelLabel === 'NATED N5–N6 new-entrant stages; N4 teach-out only for 2026 repeaters'),
    'Mopani Phalaborwa must retain its NATED HR route and flag the Business Studies N4 teach-out')
  const mopaniBusiness = mopani.find((offering) => offering.id === 'mopani-nated-phal-business')
  assert.equal(mopaniBusiness?.levelLabel, 'NATED N5–N6 new-entrant stages; N4 teach-out only for 2026 repeaters',
    'Mopani NATED Business Management must warn that N4 is a teach-out stage, not a new-student entry route')
  assert.ok(mopaniBusiness?.statusNote?.includes('not offered to new students in 2026') &&
    mopaniBusiness.statusNote.includes('Semester 2, 2027') &&
    mopaniBusiness.statusNote.includes('Semester 2, 2028') &&
    mopaniBusiness.statusSourceUrl?.includes('2026-2027-PROSPECTUS.pdf'),
    'Mopani Business Management must link the N4/N5/N6 phase-out timetable to the 2026/2027 prospectus')
  const mopaniBusinessRoutes = mopani.filter((offering) =>
    offering.system === 'NATED / Report 191' && offering.campus === 'Phalaborwa Campus',
  )
  assert.equal(mopaniBusinessRoutes.length, 6, 'Mopani Phalaborwa must retain its six listed Business Studies NATED routes')
  assert.ok(mopaniBusinessRoutes.every((offering) =>
    offering.levelLabel === 'NATED N5–N6 new-entrant stages; N4 teach-out only for 2026 repeaters' &&
    offering.statusNote?.includes('not offered to new students in 2026') &&
    offering.statusSourceUrl === mopaniBusiness.statusSourceUrl,
  ), 'All Mopani Business Studies routes must show the same prospectus-backed teach-out notice')
  const mopaniEngineeringRoutes = mopani.filter((offering) =>
    offering.system === 'NATED / Report 191' && offering.campus === 'Sir Val Duncan Campus',
  )
  assert.equal(mopaniEngineeringRoutes.length, 3, 'Mopani Sir Val Duncan must retain three NATED Engineering routes')
  assert.ok(mopaniEngineeringRoutes.every((offering) =>
    offering.levelLabel === 'NATED N5–N6 progression; N4 final national examination in 2026' &&
    offering.statusNote?.includes('Trimester 3, 2026') &&
    offering.statusNote.includes('Trimester 1, 2027') &&
    offering.statusNote.includes('Trimester 3, 2027') &&
    offering.statusSourceUrl === mopaniBusiness.statusSourceUrl,
  ), 'Mopani Engineering routes must show their separate prospectus transition timetable')
  assert.equal(offeringsForCollege('Ekurhuleni West TVET College').length, 23,
    'Ekurhuleni West should expose 13 NC(V) and 10 NATED programme-family listings from its current official programmes page')
  const ewc = offeringsForCollege('Ekurhuleni West TVET College')
  assert.equal(ewc.filter((offering) => offering.system === 'NC(V)').length, 13,
    'Ekurhuleni West should expose its 13 NC(V) routes, including four Business Studies routes and Education & Development')
  assert.equal(ewc.filter((offering) => offering.system === 'NATED / Report 191').length, 10,
    'Ekurhuleni West should expose five Engineering and five Business NATED programme-family listings')
  assert.ok(ewc.every((offering) => offering.sourceCheckedAt === '2026-12-19'),
    'All EWC programme rows must carry the 19 December 2026 source recheck date')
  assert.equal(ewc.filter((offering) => offering.system === 'Occupational qualification').length, 0,
    'The generic Occupational Ministerial Programmes heading must not be converted into named qualification listings')
  const ewcPartTime = ewc.find((offering) => offering.id === 'ewc-nated-part-time-engineering')
  assert.ok(ewcPartTime?.statusNote?.includes('N4–N6') && ewcPartTime.statusNote.includes('N2–N6') && ewcPartTime.statusSourceUrl === 'https://www.ewc.edu.za/programmes.html',
    'The Part-Time Engineering programme index / linked-stage conflict must remain visible to learners')
  assert.ok(ewc.some((offering) => offering.programme === 'Mechatronics' && offering.campus === 'Germiston Campus'),
    'Ekurhuleni West must retain the Mechatronics campus')
  assert.ok(ewc.some((offering) => offering.programme === 'Civil Engineering and Building Construction' && offering.campus === 'Tembisa Campus'),
    'Ekurhuleni West must retain the Civil Engineering and Building Construction campus')
  assert.ok(ewc.filter((offering) => offering.system === 'NC(V)').every((offering) => offering.levelLabel === 'NC(V) Levels 2–4'),
    'Ekurhuleni West programme page identifies the NC(V) Level 2–4 range')
  assert.equal(offeringsForCollege('Ekurhuleni East TVET College').length, 24,
    'Ekurhuleni East should expose twelve NC(V) and twelve NATED routes from its official courses page')
  const eec = offeringsForCollege('Ekurhuleni East TVET College')
  assert.ok(eec.every((offering) => offering.sourceCheckedAt === '2026-12-15'),
    'Ekurhuleni East programme rows must record the 15 December 2026 official-page recheck')
  assert.equal(eec.filter((offering) => offering.system === 'NC(V)').length, 12,
    'Ekurhuleni East current courses page lists twelve NC(V) programme families')
  assert.equal(eec.filter((offering) => offering.system === 'NATED / Report 191').length, 12,
    'Ekurhuleni East current courses page lists twelve NATED programme families')
  assert.ok(eec.every((offering) => offering.campus === undefined),
    'Ekurhuleni East course index does not assign individual campuses; do not infer one')
  assert.ok(eec.some((offering) => offering.programme === 'Process Plant Operations' && offering.levelLabel.startsWith('NC(V) Levels 2–4')),
    'Ekurhuleni East must preserve Process Plant Operations at NC(V) Levels 2–4')
  assert.ok(eec.some((offering) => offering.programme === 'Electrical Engineering – Light Current' && offering.levelLabel.startsWith('NATED N4–N6')),
    'Ekurhuleni East must distinguish Electrical Engineering Light Current from Heavy Current')
  assert.ok(eec.some((offering) => offering.programme === 'Mechanical Engineering (N1–N3)' && offering.levelLabel.startsWith('NATED N1–N3')),
    'Ekurhuleni East must preserve the separate Mechanical Engineering N1–N3 route')
  assert.ok(searchCollegeOfferings('Process Plant Operations', 'Gauteng').some((offering) =>
    offering.college === 'Ekurhuleni East TVET College',
  ), 'Ekurhuleni East listings must appear in province-filtered TVET search')
  assert.equal(offeringsForCollege('South West Gauteng TVET College').length, 31,
    'SWGC should expose 16 NC(V) and 15 NATED listings from its current official programme pages')
  const swgc = offeringsForCollege('South West Gauteng TVET College')
  assert.equal(swgc.filter((offering) => offering.system === 'NC(V)').length, 16,
    'SWGC current NCV page should retain its 15 named programme families')
  assert.equal(swgc.filter((offering) => offering.system === 'NATED / Report 191').length, 15,
    'SWGC current Report 191 page should retain its 15 NATED programme families')
  assert.ok(swgc.every((offering) => offering.campus === undefined),
    'SWGC web programme pages do not state a campus for each individual route; do not infer one')
  assert.ok(swgc.some((offering) => offering.programme === 'Fundamentals' && offering.system === 'NC(V)'),
    'SWGC programme directory lists Fundamentals Levels 2–4')
  assert.ok(swgc.some((offering) => offering.programme === 'Transport and Logistics' && offering.system === 'NC(V)'),
    'SWGC programme directory separately lists Transport and Logistics Levels 2–4')
  assert.ok(swgc.some((offering) => offering.programme === 'Water and Waste – Water Treatment Practice' && offering.levelLabel === 'NATED N1–N3'),
    'SWGC Water and Waste treatment route must preserve its distinct N1–N3 range')
  const coastalProvinceSearch = searchCollegeOfferings('N4', 'KwaZulu-Natal')
  assert.ok(coastalProvinceSearch.length > 0, 'A province-filtered N4 search should return matching local college listings')
  assert.ok(coastalProvinceSearch.every((offering) =>
    TVET_COLLEGES.find((college) => college.name === offering.college)?.province === 'KwaZulu-Natal',
  ), 'College-published search results must respect the chosen province')
  assert.ok(coastalProvinceSearch.some((offering) => offering.college === 'Coastal KZN TVET College'),
    'The Coastal KZN NATED entries should appear in a KwaZulu-Natal search')
  assert.equal(searchCollegeOfferings('Mopani', 'KwaZulu-Natal').length, 0,
    'A Limpopo college must not leak into a KwaZulu-Natal search result')
  const mopaniTransitionSearch = searchCollegeOfferings('not offered to new students', 'Limpopo')
  assert.ok(mopaniTransitionSearch.length > 0 &&
    mopaniTransitionSearch.every((offering) =>
      TVET_COLLEGES.find((college) => college.name === offering.college)?.province === 'Limpopo',
    ), 'Learners must be able to search the NATED teach-out warning and still respect their province')
  assert.equal(searchCollegeOfferings('', 'KwaZulu-Natal').length, 0,
    'An empty query must not display every college-published course as a search match')

  const coastal = offeringsForCollege('Coastal KZN TVET College')
  assert.equal(coastal.length, 25,
    'Coastal KZN should expose 12 NC(V) and 13 NATED programme-family listings from its official course pages')
  assert.equal(coastal.filter((offering) => offering.system === 'NC(V)').length, 12,
    'Coastal KZN NC(V) listings must match the 12 programme families on its official NC(V) page')
  assert.equal(coastal.filter((offering) => offering.system === 'NATED / Report 191').length, 13,
    'Coastal KZN NATED listings must preserve six Business Studies and seven stage-specific Engineering routes')
  assert.ok(coastal.every((offering) =>
    offering.sourceUrl.startsWith('https://www.coastalkzn.co.za/') &&
    offering.sourceCheckedAt === '2026-12-14',
  ), 'Coastal KZN listings must retain official source links and the verification date')
  assert.ok(coastal.some((offering) =>
    offering.programme === 'Management' && offering.campus === 'Durban Campus',
  ), 'Coastal KZN NC(V) Management must retain the named Durban campus')
  assert.ok(coastal.some((offering) =>
    offering.programme === 'Office Administration' &&
    offering.campus?.includes('As-Salaam') &&
    offering.campus.includes('Ubuhle-Bogu'),
  ), 'Coastal KZN Office Administration must preserve the campuses listed on its course page')
  assert.ok(coastal.some((offering) =>
    offering.programme === 'Electrical Infrastructure Construction' &&
    offering.campus?.includes('Swinton'),
  ), 'Coastal KZN NC(V) Electrical Infrastructure Construction must preserve its named campus options')
  assert.ok(coastal.some((offering) =>
    offering.programme === 'Hospitality' && offering.campus === 'Appelsbosch, Swinton and Umbumbulu Campuses',
  ), 'Coastal KZN Hospitality must preserve its three named campus options')
  assert.ok(coastal.some((offering) =>
    offering.programme === 'Public Management' && offering.campus === 'Appelsbosch, Umbumbulu and As-Salaam Campuses',
  ), 'Coastal KZN Public Management must preserve its three named campuses')
  assert.ok(coastal.some((offering) =>
    offering.programme === 'Civil Engineering' && offering.levelLabel === 'NATED N1–N3' &&
    offering.campus === 'Swinton and Umlazi-V Campuses',
  ), 'Coastal KZN Civil Engineering must keep its N1–N3 route separate')
  assert.ok(coastal.some((offering) =>
    offering.programme === 'Civil Engineering' && offering.levelLabel === 'NATED N4–N6' &&
    offering.campus === 'Umlazi-V Campus',
  ), 'Coastal KZN Civil Engineering must retain its separately published N4–N6 route')
  assert.ok(coastal.some((offering) =>
    offering.programme === 'Electrical Engineering' && offering.levelLabel === 'NATED N4–N6' &&
    offering.campus?.includes('Appelsbosch') && offering.campus.includes('Umlazi-V'),
  ), 'Coastal KZN Electrical Engineering N4–N6 must preserve its four named campus options')
  assert.ok(coastal.some((offering) =>
    offering.programme === 'Mechanical Engineering' && offering.levelLabel === 'NATED N4–N6' &&
    offering.campus === 'Durban and Swinton Campuses',
  ), 'Coastal KZN Mechanical Engineering N4–N6 must preserve its named campuses')
  assert.equal(coastal.filter((offering) =>
    offering.programme === 'Multi Disciplinary Drawing Office Practice / Draughting',
  ).length, 1, 'Coastal KZN MDDOP must be listed once without an inferred campus')
  assert.equal(coastal.find((offering) =>
    offering.programme === 'Multi Disciplinary Drawing Office Practice / Draughting',
  )?.campus, undefined, 'Coastal KZN MDDOP source page does not state a campus; do not invent one')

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

  console.log('TVET directory checks passed: 50 public college destinations; 376 college-page programme listings across seventeen colleges including Orbit (31 NC(V)/NATED/occupational routes), Tshwane North (9 2027 occupational routes), Ekurhuleni West (13 NC(V), 10 NATED) and Sedibeng (9 NC(V), 17 occupational routes); 43 DHET occupational/provider records remain separately sourced.')
} finally {
  await server.close()
}
