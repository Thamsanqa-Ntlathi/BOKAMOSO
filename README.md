# Bokamoso

**Bokamoso** is a South African post-school planning tool. It helps learners explore university and TVET routes, understand how university Admission Point Scores (APS) are calculated, compare selected course prerequisites, and discover career fields.

The guiding principle is simple: show learners useful possibilities without presenting an estimate as an admission offer.

## What is in the app

### University planning

- UNISA's official 2027 general admission guidance uses the six highest recognised 20-credit subjects on the NSC 1–7 scale (maximum 42), excluding 10-credit Life Orientation. Qualification-specific APS thresholds and subject prerequisites remain separate; meeting the general APS does not guarantee a place.
- NWU follows its Council-approved 2025 Admissions Policy: its eight-point NSC scale uses two different official languages, Mathematics or Mathematical Literacy, and the next three best eligible subjects (maximum 48); Life Orientation is excluded. Bokamoso separately checks the four-subject 50% bachelor baseline and flags the language-of-education condition for manual confirmation because the profile does not identify it.
- A directory of South Africa's 26 public universities.
- **VUT 2027:** 46 source-linked programme research leads across Applied and Computer Sciences, Management Sciences, Human Sciences, and Engineering and Technology. VUT's APS calculation remains disabled until its incomplete scoring scale and faculty-wide subject-counting rules are clarified.
- APS / Applicant Score calculators for 19 institutions with implemented methods: UCT, Wits, UP, UJ, UKZN, NWU, UWC, Stellenbosch, Cape Peninsula University of Technology (CPUT), Central University of Technology (CUT), Nelson Mandela University (NMU), UFS, Rhodes, University of Mpumalanga (UMP), Walter Sisulu University, the University of Venda and the University of Limpopo, the University of South Africa (UNISA), and Tshwane University of Technology (TUT). TUT's 2027 programme data now includes 47 routes across Arts and Design, Economics and Finance, Engineering and the Built Environment, and Science, with source year, APS minimums, subject thresholds and published campus information.
- Institution-specific subject counting, including course-required subjects where the published APS method requires them.
- [Wits 2027 admissions audit](docs/admissions/2027-wits-programme-audit.md): 17 source-linked programme references, programme-specific 2027 thresholds, official course codes, closed-cycle dates, and safeguards against displaying a Wits APS for Health Sciences.
- Course matching that shows missing requirements, checks recorded WSU/UNIVEN NSC endorsement rules, and only uses a narrow "close" label when the learner is genuinely near the listed thresholds.
- The working university programme registry contains **485 records across all 26 public universities**, including **19 source-linked MUT 2027 programme routes** (eleven with explicit CAO minimum points and eight with descriptive entry requirements but no numeric points total; all remain review-only because the institutional APS method is pending), **19 source-linked UNIZULU 2027 CAO programme references** (nine Handbook routes with detailed subject requirements and ten additional Education specialisations listed by CAO whose detailed requirements are not displayed in the index), **9 source-linked UNISA 2027 routes** (BCom General, BBA, Financial Accounting, Foundation Phase BEd, Diploma in Information Technology and four Higher Certificates), **23 source-linked DUT 2027 programme routes** (7 Applied Sciences flyer routes, 8 Engineering and Built Environment ECP routes, and 8 additional CAO Handbook routes), 8 NMU Applicant Score routes, 13 CPUT routes using programme-specific APS methods, **17 source-linked Wits 2027 programme references** (13 APS-based routes and four Health Sciences routes using a non-APS Composite Index that Bokamoso does not calculate), 9 CUT routes, 6 UMP routes, 18 WSU, 29 UNIVEN and 28 University of Limpopo routes. UNISA's programme prerequisites are checked separately from its six-subject APS; a prerequisite is not automatically forced into the APS slots. DUT remains pending because current route leaflets use different rules: Financial Information Systems ranks the six best subjects excluding LO, while Surveying doubles Mathematics and Physical Sciences for a 28-point conditional score; neither establishes a common university formula. The additional CAO routes preserve two fixed points values (25 and 28), one 24–25 points-considered note without a fixed threshold, and five routes without a numeric points total. Its Applied Sciences extension closed 31 October 2026, while its Engineering and Built Environment ECP flyer gives 31 December 2026; these are dated faculty notices, not a live CAO capacity feed. The catalogue also includes **46 VUT 2027 programme leads**, **41 UFH 2027 programme leads** and **19 SMU 2026-referenced programme leads** with official programme requirements and source metadata. All four groups (DUT, VUT, UFH, SMU) remain unscored research leads where the institution-wide score method is pending. VUT's 2027 brochure omits the 0–39% bands and does not establish a university-wide subject-counting rule (the six-subject/LO-exclusion note is shown under Information Technology); UFH's live 2027 page shows seven calculator fields and describes the method as using the NSC seven-point scale. Its 2026 General Prospectus has a distinct University APS conversion (including 8 points for 90–100% and a 4-point LO cap), but the 2027 sources do not confirm that prior-year conversion; UFH therefore remains unscored pending clarification of the 2027 scale and the handling of additional subjects; SMU's current school pages use different APS conversions and faculty-specific subject baskets. Bokamoso does not calculate APS totals or assess eligibility for institutions with pending methods. This is not a complete national prospectus catalogue. Seven universities remain pending for APS/AP/AS calculation, and Bokamoso deliberately does not invent scores. SPU's 2027 prospectus copy surfaced on a third-party host and reproduces its official 2026 score table, but the copy's provenance and full 2027 subject-slot/bonus rules are not confirmed through an SPU-controlled source, so the app keeps SPU unscored. MUT's 19 and UNIZULU's 19 CAO 2027 programme references expand discovery only; they do not activate either institutional calculator. Ten additional UNIZULU Education specialisations are catalogue-only leads because the CAO index does not display their detailed minimum entry requirements.

- CPUT's APS is not a single university-wide number. Its 2027 prospectus has three methods: Method 1 uses the six highest eligible subject percentages; Method 2 counts English plus double Mathematics, double Physical Sciences and one other subject; Method 3 counts English plus the next subject places, with pure Mathematics (not Mathematical Literacy) and Accounting receiving double weight when present. The 2027 Accountancy entries permit one of Mathematics, Mathematical Literacy or Accounting to satisfy the course subject condition. Where an alternative omits one of the doubled subjects, Bokamoso flags the APS formula for confirmation with CPUT instead of presenting the estimate as fully verified. Life Orientation is excluded. Course cards calculate the formula specified for that qualification, and the institution card deliberately says the score varies by programme.

- [UNIZULU additional 2027 CAO Education listings](docs/admissions/2027-unizulu-additional-cao-programmes-audit.md): ten four-year BEd specialisations shown on the CAO additions page; the index does not expose detailed entry requirements, so they are catalogue-only leads.

### TVET planning

- [2026 TVET curriculum source register](docs/tvet/2026-curriculum-source-register.md): official DHET references and safeguards distinguishing curriculum documents from actual campus-level programme availability.
- [Coastal KZN college-page programme audit](docs/tvet/2026-coastal-kzn-offerings-audit.md): source URLs, the 12 NC(V) and 13 NATED programme families, named campus evidence, and intake limitations.
- [Ekurhuleni East TVET College programme audit](docs/tvet/2026-ekurhuleni-east-offerings-audit.md): 24 course-page listing rows, the NC(V)/NATED count discrepancy, campus-source limits, and separately listed artisan/occupational routes.
- [Central Johannesburg TVET College programme audit](docs/tvet/2026-central-johannesburg-offerings-audit.md): 27 current course-index rows (16 NATED headings and 11 NC(V) headings), published campus labels, the one independently verified NC(V) level range, and stage/intake limitations.
- [College of Cape Town programme audit](docs/tvet/2026-college-of-cape-town-offerings-audit.md): seven current NC(V) routes at Levels 2–4, programme-specific official URLs and delivery-site allocations; legacy Report 191 transition is kept distinct from new NC(V) intake data.
- [False Bay TVET College programme audit](docs/tvet/2026-false-bay-offerings-audit.md): eight source-linked NC(V) course-matrix routes at Levels 2–4, campus details where individually confirmed, and the official August 2027 application / January 2028 NC(V) intake timetable.
- [Northlink College programme audit](docs/tvet/2026-northlink-offerings-audit.md): six current college-index NC(V) routes at Levels 2–4, with Wingfield retained only where expressly stated.
- [Sedibeng TVET College programme audit](docs/tvet/2026-sedibeng-offerings-audit.md): nine NC(V) routes and seventeen college-published occupational qualifications, campus evidence across four sites, and the separate DHET NATED teach-out caution.
- A province-filterable directory of 50 public TVET colleges, with direct official college websites where currently accessible and a DHET institutional contact listing where the college domain is unavailable.
- A searchable set of occupational qualification/provider entries drawn from DHET's 2026 published list.
- **321 college-page programme listing rows** across fifteen TVET colleges: Capricorn (30), Waterberg (22), Sekhukhune (19), Letaba (13), Vhembe (56), Mopani (19), Ekurhuleni East (24), Ekurhuleni West (8), South West Gauteng (31), Coastal KZN (25), Central Johannesburg (27), College of Cape Town (7), False Bay (8), Northlink (6) and Sedibeng (26: nine NC(V) and seventeen occupational qualification listings). Ekurhuleni East's official course index shows 12 NC(V) and 12 NATED route headings; its separate About page gives different programme-family totals, documented in the audit. The records preserve campuses and levels only where official college pages state them; omitted details are not guessed.
- College cards that show mapped DHET occupational qualifications, SAQA identifiers, the college-published NC(V), NATED / Report 191 and occupational programme listings transcribed so far, and a direct route to the college's own current prospectus and admissions notices.
- Mopani's 2026/2027 prospectus records that Business Studies N4 was not offered to new students in 2026 (N4 remained a teach-out route for repeaters), with the first N5 and N6 opportunities scheduled later. Its Engineering N4-to-N5/N6 transition is separately dated. Bokamoso surfaces these official transition notices instead of presenting N4–N6 as one uninterrupted new-entrant route.
- Coastal KZN's official programme pages list 12 NC(V) programme families and 13 NATED listings, including separate N1–N3 and N4–N6 routes where the college describes them separately. Individual pages name campuses for some routes but not all; where a campus is omitted, Bokamoso does not infer one. These evergreen pages do not establish that a 2027 intake is open.
- Direct links to DHET's NC(V) curriculum library, 2026 NC(V) Level 3 textbook catalogue, 2026 NATED / Report 191 textbook catalogue and occupational provider register. These are reference documents, not proof of a current college intake.
- Separate explanations of NC(V), NATED / Report 191, and occupational or artisan routes.

The DHET occupational programme list is a dated source snapshot, not a guarantee that a qualification is currently open at a particular campus. The 321 college-page programme listings are a fifteen-college tranche, not national coverage; 35 other public colleges still need equivalent official-page transcription, and source pages may omit levels, delivery campuses or intake dates. Sedibeng's seventeen college-published occupational routes are separate from the DHET 2026 provider snapshot. Its current programme pages do not provide a NATED route list; a linked DHET NATED teach-out circular is not evidence of a Sedibeng campus offering. Lephalale's DHET-listed website currently resolves to an unavailable/parked domain, so its college card links to the current DHET contact listing instead; no Lephalale programme routes are transcribed until a current official college programme page is accessible. Neither dataset is a complete catalogue of all NC(V), NATED, short-course or apprenticeship offerings. Learners should check the current college prospectus and contact the campus before making decisions.

### Career exploration
- Broad study fields and related career ideas.
- These are discovery prompts, not confirmed programme offerings or admission requirements at a named institution.

## Data and admissions safeguards

- APS is not one national formula. Each institution's rules must be read separately.
- Meeting a published minimum does not guarantee admission. Selection may also depend on capacity, faculty-specific rules, NBTs, portfolios, interviews or other criteria.
- Stellenbosch and several other universities may use faculty-specific selection marks that differ from a general APS or average.
- The result screen provides planning guidance; it is not an NSC certificate endorsement or an official admissions decision.
- WSU's 2027 APS counts English and one other language in Category 1, plus the best four remaining subjects in Category 2. Programme-required subjects must be included in those four. English also has a separate 30% minimum for general admission. Life Orientation is normally excluded, but selected teaching programmes add it separately as Category 3. The printed conversion table overlaps at exactly 30% (Level 1 shows 00–30 and Level 2 shows 30–39); Bokamoso currently assigns 2 points using the Level 2 row and flags this edge for WSU confirmation.
- UNIVEN's 2027 APS uses the best seven subjects, excludes Life Orientation, and does not score a selected subject below 40%. Included marks are divided by ten. In the audited science and health routes, Life Sciences and Physical Sciences are separate prerequisites; Agricultural Sciences is accepted only where a programme explicitly lists it as an alternative, such as Nutrition.
- WSU general entry requires the relevant NSC diploma/bachelor endorsement and four recognised 20-credit subjects at the required level; UNIVEN degree entry also has a four-subject requirement and a minimum general APS of 26. UL requires English and Life Orientation at 40% or higher and four recognised 20-credit subjects at 50% or higher for degree entry (or four at 40% for diploma entry); Life Orientation is excluded from its six-subject APS. The course matcher checks the relevant baseline rules for the programmes where they are recorded.
- A current official UNIVEN programme-page cross-check found unresolved differences for BCom Human Resource Management (2027 prospectus versus current page) and a faculty-approved alternative-subject clause on three BSc pages. These four records are shown as **Confirm with institution**, not as confirmed matches; Bokamoso does not guess the unpublished alternative-subject list.
- UL's 2027 NSC APS adds the achievement levels of six recognised 20-credit subjects selected according to each programme's faculty requirements; Life Orientation is excluded. The published NSC table lists 80–99% as 7 points but does not specify exactly 100%. Bokamoso provisionally uses 7 and flags a selected 100% mark for confirmation. Six Health Sciences programme records are also flagged because the prospectus lists two additional subjects without naming the accepted subject group.
- CUT's current NSC method counts the best six academic subjects plus a one-point Life Orientation component. Its 2026 Calendar does not state a points value below 30%; Bokamoso provisionally gives zero and flags a selected mark below 30%. The catalogue includes nine current programme routes; CUT English discretion (40–49% with 27+ points) and CAPS IT/Computer Science subject wording are shown for confirmation rather than treated as guaranteed matches.
- UMP's 2026 Almanac identifies four compulsory NSC subjects (Life Orientation, Mathematics or Mathematical Literacy, and two languages including English), with the other three subjects selected by the learner. Its current Foundation Phase BEd page publishes the seven-subject APS scale and says Life Orientation's points are divided by two. Bokamoso now uses that method (maximum 45.5) and adds six official-source undergraduate routes. The ICT diploma's Technical Mathematics route is flagged because its programme page and general APS wording need reconciliation.
- WSU ICT diploma records select the correct published APS minimum for Mathematics (22) versus Mathematical Literacy (24). The Foundation Phase BEd now models its additional Life Orientation Category 3 score and its two-other-subject combined APS threshold. The working WSU catalogue includes main-stream records; several extended-curriculum variants still need separate modelling.
- UFH's 2027 programme guide entries are source-linked but remain unscored research leads: the live 2027 calculator confirms an NSC seven-point scale and seven named fields, while the 2027 guide only confirms the Level 4 Life Orientation cap for Management and Commerce degrees and does not establish a common subject-selection/LO rule across all faculties. The 41 entries preserve published qualification codes, SAQA IDs and separate ECP routes where listed; the guide does not map every route to a delivery campus, so Bokamoso does not infer one. The guide also states that international applicants are not eligible for its extended programmes.
- UWC's current South African APS calculator confirms seven components: English, an additional language, Mathematics or Mathematical Literacy, Life Orientation and the three best other subjects. Pure Mathematics receives the dedicated 15-point column; Mathematical Literacy is scored in All Other Subjects (maximum 8). Bokamoso now calculates the profile-specific ceiling as 65 for the pure Mathematics route or 58 when Mathematical Literacy is the only mathematics route, and tests the published weighted bands at every boundary.
- SMU has 19 source-linked school-specific programme leads across Medicine, Dentistry, Pharmacy, Health Care Sciences and Science and Technology. They remain review-only and unscored. Medicine and Dentistry share an NSC 1–7 conversion, but their APS minima (38 and 37) differ from separate pre-selection scores (29 and 23). Pharmacy publishes an 8-point conversion only from 50–100%, leaving 0–49% undefined, and its BPharm code differs between two official pages (BPRA01/BPHA01). Health Care Sciences uses programme-specific point constructions, including Nursing APS 25 or a combined first-four score of 16, while its separate programme page describes a different 21-point route. The linked prospectus is 2026/2027, but the live school pages do not establish one common 2027 APS method. The MBChB ECP has no separate current NSC entry threshold on its admissions page, so none is inferred.
- Confirm current requirements, application dates, fees, funding rules and campus availability on the institution's official website.
- Learner marks are stored locally in the browser using local storage. Do not use a shared or public device to store personal results.

## Technology

- React 19
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui and Radix UI components
- GitHub Pages deployment through GitHub Actions

## Run locally

Requirements: Node.js 20 or later and npm.

```bash
npm ci
npm run dev
```

Validate registry consistency, exercise the admission calculations, lint the code and build the app:

```bash
npm run validate:data
npm run test:admissions
npm run lint
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Project structure

- `src/components/` — learner flow, results, guide, and page sections
- `src/data/universities.ts` — public university directory and APS-method status
- `src/data/courses.ts` — university programme and subject-requirement records
- `src/data/tvet.ts` — public TVET college directory and occupational programme/provider data
- `src/lib/aps.ts` — APS calculation logic
- `src/lib/matching.ts` — course prerequisite and near-match logic
- `src/lib/chat.ts` — in-app learner guide

## Source references

- University of South Africa: [2027 application information](https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Whats-new-for-2027) and [official general admission requirements / APS method](https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/General-admission-requirements/?P_XSLFile=unisa%2Flms.xsl)
- Department of Higher Education and Training (DHET): [official TVET college links directory](https://www.dhet.gov.za/SitePages/TVETlinks.aspx) and [2026 occupational programmes at public TVET colleges](https://www.dhet.gov.za/Technical%20and%20Vocational%20Education%20and%20Training%20Co/List%20of%20Occupational%20Programmes%20updated%20for%202026%20for%20website.pdf).
- Capricorn TVET College: [business programme listings](https://capricornonline.co.za/business-courses/) and [engineering programme listings](https://capricornonline.co.za/engineering-courses/).
- Waterberg TVET College: [study materials and college programme listings](https://www.waterbergcollege.co.za/study_materials.php).
- Sekhukhune TVET College: [NC(V) programme listings](https://www.sekhukhunetvet.edu.za/courses/ncv-programmes.html) and [NATED programme listings](https://www.sekhukhunetvet.edu.za/forms/enrollment/courses-full-time/nated-programmes.html).
- Letaba TVET College: [NC(V) Office Administration](https://dev.letcol.co.za/programs/ncv-office-administration-l2-l4), [NC(V) Tourism](https://dev.letcol.co.za/programs/ncv-tourism-l2-l4), [NATED Business Management](https://www.dev.letcol.co.za/programs/business-management-nated) and the [official course index](https://dev.letcol.co.za/about/courses-offered).
- Vhembe TVET College: [Makwarela Campus](https://www.vhembecollege.edu.za/makwarela/), [Thengwe Campus](https://www.vhembecollege.edu.za/thengwe-campus/), [Tshisimani Campus](https://www.vhembecollege.edu.za/tshisimani-campus/), [Mavhoi Campus](https://www.vhembecollege.edu.za/mavhoi-campus/) and [Mashamba Campus](https://www.vhembecollege.edu.za/mashamba-campus/) and [Musina Campus](https://www.vhembecollege.edu.za/musina-campus/).
- Mopani South East TVET College: [NC(V) programme listings](https://mopanicollege.edu.za/national-certificate-vocational/) and [NATED / Report 191 programme listings](https://mopanicollege.edu.za/nated-report-191-programmes/). Its 2026/2027 prospectus says Business Studies N4 is a teach-out stage for repeaters, not a new-entrant intake in 2026; the programme card retains that qualification caveat.
- Ekurhuleni West TVET College: [current programme listings](https://www.ewc.edu.za/programmes.html).
- South West Gauteng TVET College: [NC(V) programme families](https://www.swgc.co.za/ncv/) and [Report 191 / NATED N1–N6](https://www.swgc.co.za/report-191-nated-n1-n6/). The live pages list programme categories and levels, but do not assign every route to a campus.
- University of Pretoria: [2027 undergraduate prospectus](https://drupalwebprod-files.up.ac.za/Public/2026-03/UP_DESA_Application%20requirements%20tables_2027_web.pdf?VersionId=vw30gCBk2BMAXzOhFSBflmkFOHOMFOoa)
- University of Johannesburg: [2027 undergraduate prospectus](https://www.uj.ac.za/wp-content/uploads/2026/06/uj_undergrad_prospectus2027.pdf)
- NWU: [2027 undergraduate prospectus](https://studies.nwu.ac.za/sites/studies.nwu.ac.za/files/files/2027%20Prospectus/2027%20Undergraduate%20Prospectus.pdf)
- UFS: [2027 undergraduate prospectus](https://www.ufs.ac.za/docs/librariesprovider44/undergraduate/ufs---ug-prospectus-2027---jan.pdf)
- Rhodes: [2027 undergraduate prospectus copy](https://cdn.matric2campus.com/universities/prospectuses/ru/2027.pdf) and [official entry requirements](https://www.ru.ac.za/admissiongateway/application/entryrequirements/)
- Wits: [Undergraduate entry requirements](https://www.wits.ac.za/undergraduate/entry-requirements/)
- UWC: [South African APS calculator](https://www.uwc.ac.za/admission-point-score-calculator/south-african-aps-calculator), [2027 admission criteria PDF](https://www.uwc.ac.za/files/files/SEMU-8-Panel-Print-Admissions-2027.pdf)
- UKZN: [Prospectus and admission information](https://www.ukzn.ac.za/undergraduate/)
- Walter Sisulu University: [2027 information brochure and admission requirements](https://www.wsu.ac.za/media/attachments/2026/05/27/2027-information-brochure-admission-requirements.pdf)
- University of Venda: [2027 undergraduate prospectus](https://www.univen.ac.za/wp-content/uploads/2026/03/2027-Univen-Undergraduate-Prospectus.pdf)
- University of Limpopo: [2027 undergraduate prospectus](https://www.ul.ac.za/wp-content/uploads/2025/03/Undergraduate-Prospectus-2027.pdf) and [current undergraduate admission requirements](https://www.ul.ac.za/admissions/undergraduate-studies/)
- Tshwane University of Technology: [official 2027 First Year Course Information prospectus](https://devwww.tut.ac.za/media/tshwane-interim/site-content/documents/First-Year-Course_Information.pdf)
- Vaal University of Technology: [official 2027 Undergraduate Minimum Admission Requirements](https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf) and [current how-to-apply / intake status](https://vut.ac.za/how-to-apply/). The APS method remains pending because the published score and subject-count rules are incomplete.
- Cape Peninsula University of Technology: [official 2027 prospectus and qualification requirements](https://www.cput.ac.za/component/content/article/step-1-choose-a-qualification?Itemid=0&catid=69), [official CPUT programme detail — Mechanical Engineering Diploma](https://prospectus.cput.ac.za/index.php/course-details?q=D3MCHE), [Industrial Engineering Diploma](https://prospectus.cput.ac.za/index.php/course-details?q=D3INDS), [Electrical Engineering Diploma](https://prospectus.cput.ac.za/index.php/course-details?q=D2ETEE), [Chemical Engineering Diploma](https://prospectus.cput.ac.za/index.php/course-details?q=D3CHMX), [Electrical Engineering BEngTech](https://prospectus.cput.ac.za/index.php/course-details?q=BPETEE), and [Computer Engineering BEngTech](https://prospectus.cput.ac.za/index.php/course-details?q=BPETCE), [Diploma in Accountancy](https://prospectus.cput.ac.za/index.php/course-details?f=60&q=D3ACCY), and [Diploma in Accountancy (Extended)](https://prospectus.cput.ac.za/index.php/course-details?f=60&q=D3ACCX). The official 2027 prospectus, including the Method 3 example and Accountancy requirements, is [available here](https://assets.apply.org.za/u-files/Prospectuses/CPUT2027.pdf).
- [2027 CPUT admissions audit](docs/admissions/2027-cput-audit.md)
- [2027 university APS verification register](docs/admissions/2027-university-aps-verification-register.md)
- [2027 UWC APS calculation audit](docs/admissions/2027-uwc-aps-audit.md)
- [2027 VUT programme requirements audit](docs/admissions/2027-vut-audit.md)
- Central University of Technology: [current Admission Points page](https://www.cut.ac.za/admission-points-ap), [2026 Calendar](https://cms.cut.ac.za/Files/Froala/eb2a99cd-f346-42c9-9aae-3598ecd7dfab.pdf), [Mechanical Engineering BEngTech](https://www.cut.ac.za/programmes/bachelor-eng-tech-mechanical-engineering), [Electrical Engineering BEngTech](https://www.cut.ac.za/programmes/bachelor-eng-tech-electrical-engineer), [Mechanical Engineering Diploma](https://www.cut.ac.za/programmes/dip-eng-tech-mechanical-engineering), [Electrical Engineering Diploma](https://www.cut.ac.za/programmes/dp-engineering-technology-in-electrical-engineer), [Computer Networking Diploma](https://www.cut.ac.za/programmes/dip-computer-networking), [Information Technology Diploma](https://www.cut.ac.za/programmes/dp-information-technology), and [Radiography in Diagnostics](https://www.cut.ac.za/programmes/radiography-in-diagnostics).
- [2026 Central University of Technology admissions audit](docs/admissions/2026-cut-audit.md)
- University of Mpumalanga: [2026 University Almanac](https://www.ump.ac.za/getattachment/Study-with-us/Almanac/UMP-Almanac-2026.pdf.aspx?lang=en-US), [Foundation Phase BEd](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Education/School-of-Foundation-Phase-Teaching/Bachelor-of-Education-in-Foundation-Phase-Teaching), [ICT Applications Development Diploma](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Agriculture%2C-Health-and-Natural-Science/School-of-Computing-and-Mathematical-Sciences/Diploma-in-ICT-in-Applications-Development.aspx), [Bachelor of Information and Communication Technology](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Agriculture%2C-Health-and-Natural-Science/School-of-Computing-and-Mathematical-Sciences/Bachelor-of-Information-and-Communication-Technolo.aspx), [BSc Forestry](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Agriculture-and-Natural-Sciences/School-of-Agricultural-Sciences/Bachelor-of-Science-in-Forestry), [BSc Environmental Science](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Agriculture-and-Natural-Sciences/School-of-Biology-and-Environmental-Sciences/Bachelor-of-Science-in-Environmental-Science.aspx), and [Bachelor of Administration](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Economics%2C-Development-and-Business-Sci/School-of-Development-Studies/Bachelor-of-Administration-%28BADMIN%29).
- [2026 University of Mpumalanga admissions audit](docs/admissions/2026-ump-audit.md)
- University of Venda current programme pages: [BSc Computer Science](https://www.univen.ac.za/programmes/bsc-computer-science/), [BSc Botany and Zoology](https://www.univen.ac.za/programmes/bsc-botany-and-zoology/), [BSc Mathematics and Physics](https://www.univen.ac.za/programmes/bsc-mathematics-and-physics/), and [BCom Human Resource Management](https://www.univen.ac.za/programmes/bachelor-of-commerce-in-human-resource-management/).
- [2027 WSU and UNIVEN APS audit notes](docs/admissions/2027-wsu-univen-audit.md)
- [2027 University of Limpopo APS and programme audit](docs/admissions/2027-ul-audit.md)

The current UNIVEN programme-page cross-check and four admissions-review records are documented in [the 2027 WSU/UNIVEN audit](docs/admissions/2027-wsu-univen-audit.md). An official page may add a faculty-approved discretionary alternative or conflict with a dated prospectus; Bokamoso displays those cases for manual confirmation rather than inventing a rule.

The Rhodes public admissions page still displays some older faculty wording; the course thresholds above use the 2027 undergraduate prospectus copy and should be checked against the current university admissions office. The source date matters: a 2026 provider register or a 2027 prospectus should not be treated as confirmation of later intakes.


## Dependency security status

The pull-request CI now runs `npm audit --audit-level=high` as a blocking check. High- and critical-severity advisories fail the pipeline instead of being reported as informational warnings. The most recent successful audit reported **zero vulnerabilities**. On 16 December 2026, CI first surfaced a moderate advisory affecting development dependency `semver@6.3.1`; the lockfile was updated to patched `semver@6.3.2`, and the follow-up clean install and audit reported zero vulnerabilities. See the [GitHub advisory](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) for the affected and patched version ranges.

The workflow uses `actions/checkout@v5`, `actions/setup-node@v5` and Node.js 24. The old one-time dependency updater workflow has been removed; the regular CI workflow has read-only repository contents permission and does not push dependency changes.

## Verified release checks

The pull-request CI runs clean dependency installation, a blocking high/critical npm audit, institutional data validation, ESLint, admission/matching regression tests, service-worker offline behavior tests, TypeScript checks and a production build.

The service worker uses network-first navigation and stores the last successful application HTML for later offline launches. This is a last-known-good fallback after at least one successful online visit; it is not an offline-first first-install experience. Static resources are also cached for network-failure fallback.

The built-in Guide is currently a local, rule-based helper using the profile and admission data in the app. It is not connected to a hosted large language model or a live admissions feed. This distinction is intentional until a secure server-side integration and learner-data privacy controls are designed.

The latest verified branch-head CI run is recorded in the pull request. Production deployment and PR merge remain separate release decisions.
