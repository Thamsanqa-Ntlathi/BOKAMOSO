import fs from 'node:fs/promises'
import { createServer } from 'vite'

const server = await createServer({ configFile: './vite.config.ts', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] }, logLevel: 'error' })
try {
  const { UNIVERSITIES } = await server.ssrLoadModule('/src/data/universities.ts')
  const { COURSES } = await server.ssrLoadModule('/src/data/courses.ts')
  const { TVET_COLLEGES } = await server.ssrLoadModule('/src/data/tvet.ts')
  const { ALL_TVET_OFFERINGS } = await server.ssrLoadModule('/src/data/tvetExpanded.ts')
  const registry = []
  const add = (id, kind, institution, url, extra = {}) => {
    if (url && url.startsWith('https://') && !registry.some((item) => item.url === url)) registry.push({ id: id.slice(0, 100), kind, institution, url, ...extra })
  }
  for (const uni of UNIVERSITIES) add(`uni-${uni.id}`, 'university-admissions', uni.name, uni.website, { methodStatus: uni.method })

  // Curated official evidence sources for the seven pending university APS methods.
  // Source and intake years are included only where the source itself states them.
  const pendingApsSources = [
    { id: 'mut-admissions-requirements', institution: 'MUT', url: 'https://www.mut.ac.za/prospective-students/study-at-mut/admission-requirements/', evidenceStatus: 'live-undated-general-rule' },
    { id: 'mut-first-year-prospectus-2026', institution: 'MUT', url: 'https://www.mut.ac.za/wp-content/uploads/2026/05/MUT-First-Year-Prospectus-2026.pdf', sourceYear: 2026, evidenceStatus: 'historical-prospectus' },
    { id: 'mut-ict-requirements', institution: 'MUT', url: 'https://www.mut.ac.za/faculty-of-applied-and-health-sciences/department-of-information-and-communication-technology/', evidenceStatus: 'live-undated-course-rule' },
    { id: 'smu-undergraduate-hub-2026-2027', institution: 'SMU', url: 'https://www.smu.ac.za/students/apply/undergraduate-students/', intakeYear: 2027, evidenceStatus: '2026-2027-prospectus-index' },
    { id: 'smu-prospectus-viewer-2026-2027', institution: 'SMU', url: 'https://www.smu.ac.za/3d-flip-book/smu-prospectus-2026_2027/', intakeYear: 2027, evidenceStatus: '2026-2027-prospectus-viewer' },
    { id: 'smu-medicine-admissions', institution: 'SMU', url: 'https://www.smu.ac.za/schools/medicine/medicine-undergraduate-admission-requirements/', evidenceStatus: 'live-undated-school-rule' },
    { id: 'smu-pharmacy-admissions', institution: 'SMU', url: 'https://www.smu.ac.za/schools/pharmacy/pharmacy-undergraduate-admission-requirements/', evidenceStatus: 'live-undated-school-rule' },
    { id: 'smu-health-care-admissions', institution: 'SMU', url: 'https://www.smu.ac.za/schools/health-care-sciences/health-care-sciences-undergraduate-admission-requirements/', evidenceStatus: 'live-undated-school-rule' },
    { id: 'smu-science-technology-admissions', institution: 'SMU', url: 'https://www.smu.ac.za/schools/science-and-technology/science-and-technology-undergraduate-admission-requirements/', evidenceStatus: 'live-undated-school-rule' },
    { id: 'smu-dentistry-admissions', institution: 'SMU', url: 'https://www.smu.ac.za/schools/oral-health-sciences/oral-health-sciences-undergraduate-admission-requirements/', evidenceStatus: 'live-undated-school-rule' },
    { id: 'spu-undergraduate-prospectus-2026', institution: 'SPU', url: 'https://www.spu.ac.za/wp-content/uploads/2025/04/2026-Undergraduate-Prospectus.pdf', sourceYear: 2026, evidenceStatus: 'historical-prospectus' },
    { id: 'spu-prospectus-index-latest-link', institution: 'SPU', url: 'https://www.spu.ac.za/index.php/prospectus-2026/', evidenceStatus: 'latest-undergraduate-prospectus-index-target-unverified' },
    { id: 'spu-application-cycle-2027', institution: 'SPU', url: 'https://www.spu.ac.za/index.php/how-to-apply/', intakeYear: 2027, evidenceStatus: '2027-application-window' },
    { id: 'ufh-production-admissions-2027', institution: 'UFH', url: 'https://www.ufh.ac.za/admission', intakeYear: 2027, evidenceStatus: '2027-production-calculator' },
    { id: 'ufh-development-admissions-2027', institution: 'UFH', url: 'https://dev.ufh.ac.za/admission/', intakeYear: 2027, evidenceStatus: '2027-development-calculator-copy' },
    { id: 'ufh-study-guide-2027', institution: 'UFH', url: 'https://dev.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf', sourceYear: 2027, intakeYear: 2027, evidenceStatus: '2027-study-guide' },
    { id: 'ufh-general-prospectus-2026', institution: 'UFH', url: 'https://dev.ufh.ac.za/wp-content/uploads/2026/01/GENERAL-PROSPECTUS-2026.pdf', sourceYear: 2026, evidenceStatus: 'historical-prospectus' },
    { id: 'ump-almanac-2026', institution: 'UMP', url: 'https://www.ump.ac.za/getattachment/Study-with-us/Almanac/UMP-Almanac-2026.pdf.aspx?lang=en-US', sourceYear: 2026, evidenceStatus: 'historical-almanac' },
    { id: 'ump-bed-foundation-phase', institution: 'UMP', url: 'https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Education/School-of-Foundation-Phase-Teaching/Bachelor-of-Education-in-Foundation-Phase-Teaching', evidenceStatus: 'live-undated-programme-rule' },
    { id: 'ump-bcom-requirements', institution: 'UMP', url: 'https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Economics,-Development-and-Business-Sci/School-of-Development-Studies/Bachelor-of-Commerce', evidenceStatus: 'live-undated-programme-threshold' },
    { id: 'ump-application-cycle-2027', institution: 'UMP', url: 'https://www.ump.ac.za/Study-with-us/Application-Process/Online-Applications', intakeYear: 2027, evidenceStatus: '2027-application-window' },
    { id: 'unizulu-registrar-admissions', institution: 'UNIZULU', url: 'https://www.unizulu.ac.za/office-of-the-registrar/admissions/', evidenceStatus: 'live-undated-admissions-index' },
    { id: 'unizulu-undergraduate-brochure-2026', institution: 'UNIZULU', url: 'https://www.unizulu.ac.za/wp-content/uploads/2025/02/2026-Brochure-for-undergraduate.pdf', sourceYear: 2026, evidenceStatus: 'historical-brochure' },
    { id: 'unizulu-education-handbook-2026', institution: 'UNIZULU', url: 'https://reg.unizulu.ac.za/wp-content/uploads/2026/01/FEDU-Undergraduate-Handbook-2026.pdf', sourceYear: 2026, evidenceStatus: 'historical-faculty-handbook' },
    { id: 'unizulu-fsae-handbook-2026', institution: 'UNIZULU', url: 'https://www.unizulu.ac.za/wp-content/uploads/2026/01/FSAE-Undergraduate-Handbook-2026.cleaned.pdf', sourceYear: 2026, evidenceStatus: 'historical-faculty-handbook' },
    { id: 'unizulu-computer-science-programmes', institution: 'UNIZULU', url: 'https://www.science.unizulu.ac.za/undergrad-programmes/', evidenceStatus: 'live-undated-programme-page' },
    { id: 'unizulu-education-undergraduate-current', institution: 'UNIZULU', url: 'https://www.education.unizulu.ac.za/undergraduate/', evidenceStatus: 'live-undated-faculty-aps-rule' },
    { id: 'unizulu-education-degrees-offered-current', institution: 'UNIZULU', url: 'https://www.education.unizulu.ac.za/degrees-offered/', evidenceStatus: 'live-undated-faculty-aps-rule' },
    { id: 'vut-fms-prospectus-2027', institution: 'VUT', url: 'https://vut.ac.za/wp-content/uploads/2026/11/FMS-Prospectus-2027-Approved-at-Senate-06-Nov-2026.pdf', sourceYear: 2027, intakeYear: 2027, evidenceStatus: '2027-senate-approved-faculty-prospectus' },
    { id: 'vut-facs-prospectus-2027', institution: 'VUT', url: 'https://vut.ac.za/wp-content/uploads/2026/12/FACS-Prospectus-Computer-Sciences-2026-for-1-December-2027.pdf', sourceYear: 2027, intakeYear: 2027, evidenceStatus: '2027-faculty-prospectus' },
    { id: 'vut-minimum-admission-requirements-2027', institution: 'VUT', url: 'https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf', sourceYear: 2027, intakeYear: 2027, evidenceStatus: '2027-general-minimum-requirements' },
    { id: 'vut-facs-live-programmes', institution: 'VUT', url: 'https://vut.ac.za/applied-and-computer-sciences-programme/', evidenceStatus: 'live-undated-faculty-programme-page' },
    { id: 'vut-human-sciences-prospectus-2026', institution: 'VUT', url: 'https://vut.ac.za/wp-content/uploads/2026/01/Faculty-of-Human-Sciences-Prospectus-info-2026.pdf', sourceYear: 2026, evidenceStatus: 'historical-faculty-prospectus' },
  ]
  for (const source of pendingApsSources) {
    const { id, institution, url, ...metadata } = source
    add(id, 'university-aps-evidence', institution, url, { methodStatus: 'pending', ...metadata })
  }
  for (const course of COURSES) if (course.programmeSourceUrl) add(`course-source-${course.uni}-${course.programmeSourceUrl}`, 'university-programme-source', course.uni, course.programmeSourceUrl, { sourceYear: course.sourceYear, programmeCode: course.programmeCode })
  for (const offering of ALL_TVET_OFFERINGS) if (offering.listingStatus !== 'discovery-lead') add(`tvet-source-${offering.college}-${offering.sourceUrl}`, 'tvet-programme-source', offering.college, offering.sourceUrl, { sourceYear: offering.sourceYear, lastVerifiedDate: offering.sourceCheckedAt })
  for (const college of TVET_COLLEGES) add(`tvet-home-${college.name}`, 'tvet-institution-site', college.name, college.website)
  await fs.mkdir('docs/research', { recursive: true })
  await fs.writeFile('docs/research/source-registry.json', JSON.stringify({ version: 1, purpose: 'Monitoring register; entries are discovery URLs and do not all represent 2027 requirements', entries: registry }))
  console.log(`Built source monitoring registry with ${registry.length} unique official HTTPS URLs.`)
} finally { await server.close() }
