# 2027 university APS verification — outstanding institutions

Checked: 18 December 2026  
Scope: public-university NSC scoring methods only. This register distinguishes an official source that states a programme minimum from a source that fully defines a reusable institutional scoring formula.

## University of the Free State (UFS)

**Status: configured from the 2027 undergraduate prospectus, with current faculty rulebook cross-check.** UFS names this an Admission Point (AP) score. Its 2027 undergraduate prospectus says points are awarded for six academic subjects and none below 30%; Life Orientation contributes one additional point at 60% or higher. The conversion is 90–100% = 8, 80–89% = 7, 70–79% = 6, 60–69% = 5, 50–59% = 4, 40–49% = 3, 30–39% = 2, and 0–29% = 0. Maximum general AP = 49.

The 2027 Faculty of Natural and Agricultural Sciences rulebook expressly states that when more than the required seven subjects are presented, the best six plus Life Orientation are selected. Bokamoso applies the six-best-plus-LO basket to the UFS general AP, while programme-specific subject requirements and faculty selection criteria remain separate. A complete AP is withheld if fewer than six recognised academic results or no Life Orientation result is supplied.

Official sources:
- 2027 Undergraduate Prospectus, “Calculation of your Admission Point (AP) Score” (PDF page 50): https://www.ufs.ac.za/docs/librariesprovider44/undergraduate/ufs---ug-prospectus-2027---jan.pdf#page=50
- 2027 Faculty of Natural and Agricultural Sciences Rule Book, Table 5 (PDF page 27): https://www.ufs.ac.za/docs/librariesprovider22/rulebooks/nas-rule-book-2027.pdf?Status=Master#page=27
- UFS 2027 admissions section confirms highest AP applicants are prioritised and programme availability is limited.

## University of South Africa (UNISA)

**Status: configured with a guarded subject-count check.** The published general APS bands and exclusions are explicit; the source does not explain how to choose among more than six eligible results.

UNISA's official 2027 general-admission information says its APS is based on six recognised 20-credit subjects, excludes Life Orientation because it is a 10-credit subject, and uses the NSC achievement levels: 80–100 = 7; 70–79 = 6; 60–69 = 5; 50–59 = 4; 40–49 = 3; 30–39 = 2; 0–29 = 1. Maximum = 42.

- General method source: https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/General-admission-requirements
- Current undergraduate FAQ with the APS band table and the qualification-level minimum-points / spaces explanation: https://unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/FAQs
- General admission requirements for the 2027 academic year: https://unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/General-admission-requirements

Implementation notes:
- Added a dedicated `unisa` method using the published 1–7 bands; Life Orientation is excluded, and only supported NSC subject keys are eligible.
- The calculator returns a score only when exactly six eligible 20-credit results are entered. With fewer than six, it asks for the missing results. With more than six, it withholds the score because the official general-method text does not state which six to select. This avoids silently inventing a best-six rule.
- English and Mathematics are not forced into UNISA's general APS total. Required subjects and minimum percentages belong to each qualification's own admission rules.
- The APS display is labelled as an academic score only. UNISA's official 2027 FAQ says qualification offers depend on statutory/academic admission requirements, the qualification's minimum points score and the number of available spaces; meeting a stated minimum does not guarantee an offer.
- The automated suite contains 27 Node test cases and runs in pull-request CI before lint/build. It covers standard and UFS AP band boundaries; Wits/UWC weighted columns; distinct-language and other-subject basket selection; `computeAps` flows for UNISA, UP, UJ, Wits, UWC, UCT, Stellenbosch and UFS; UFS's 49-point maximum and Life Orientation bonus; guarded pending states for eight institutions; the real UCT BSc Engineering matcher with its forced Physical Sciences subject; the one-band `close` boundary; and protection against duplicate or non-finite subject entries. These are regression checks, not exhaustive validation of every programme rule or every possible mark combination.

## Subject catalogue coverage

The learner subject picker now includes all 11 languages listed for Home Language and First Additional Language, plus the non-language subjects listed in the Department of Basic Education's FET subject material. These subject keys are available to APS calculations. One older subject option, History, remains in the catalogue as well.

Source: https://www.education.gov.za/Curriculum/NCSGradesR12/CAPSFET/tabid/570/Default.aspx

## Stellenbosch NSC average and UCT programme subject requirements (18 December 2026)

**Stellenbosch University — NSC average corrected to six best subjects.** Official current programme materials define the NSC average as the six best subjects excluding Life Orientation; there is no general “best language + five others” requirement for the average. Programme-specific selection calculations can be different. For example, the 2027 Engineering FAQ describes a BEng selection score that combines Mathematics, Physical Sciences and six times the NSC average. Bokamoso labels its general figure “NSC average”, not APS, and does not claim to reproduce each programme's weighted selection score.

Official sources:
- 2027 Engineering FAQ (BEng selection score): https://blogs.sun.ac.za/open-day/files/2026/03/Faculty-FAQ-Eng.pdf
- Actuarial Science admission requirements: https://statistics-and-actuarial-science.sun.ac.za/programmes/actuarial-science/
- EMS brochure defining the six-subject average: https://blogs.sun.ac.za/open-day/files/2025/03/SU_EMS_FACULTY_BROCHURE_ENGLISH_2025_DIGITAL_AW.pdf

**UCT:** UCT's official admissions calculator states that the six counted subjects include English and subjects required by the chosen programme; Life Orientation and Advanced Programme subjects are excluded. Bokamoso now passes the best entered result for each course-required subject into the UCT APS calculation, so a required subject is not silently replaced by a higher mark in an unrelated subject.

Official source: https://www.teach.uct.ac.za/students/applications-admission-requirements/eligibility-admission

## APS method corrections — Wits and UWC (18 December 2026)

**Wits:** The live official entry-requirements page says the score uses the best seven subjects, including Life Orientation; course/faculty-specific subjects must be included; Further Studies subjects are also included. The point table distinguishes English and Mathematics from Life Orientation and other subjects. Bokamoso now uses Life Orientation plus the six highest-scoring eligible subjects, allows Further Studies candidates into the pool, and forces known course-required subjects into the basket when evaluating an individual course. If the learner has fewer than seven eligible subjects, the APS is withheld.

Official source: https://www.wits.ac.za/undergraduate/entry-requirements/

**UWC:** The official 2027 APS calculator defines seven components: English, an additional language, Mathematics or Mathematical Literacy, Life Orientation, and the three best other subjects. Its current points table gives English and Mathematics their weighted column, Life Orientation its own column, and Mathematical Literacy the other-subject column. Bokamoso now uses those seven components, selects one additional language and three best remaining subjects, and withholds the total if a required component is missing.

Official sources:
- https://www.uwc.ac.za/admission-point-score-calculator/south-african-aps-calculator
- https://www.uwc.ac.za/files/files/SEMU-8-Panel-Print-Admissions-2027.pdf

The previous implementation summed every subject entered for Wits and UWC, which could overstate a learner's score when more than seven subjects were supplied. The updated implementation avoids that overcount and makes the incomplete state explicit.

## UP, UJ, NWU and UKZN follow-up verification (18 December 2026)

**University of Pretoria (UP) — configured as six best recognised subjects.** UP's applicant information says its APS is based on six recognised 20-credit subjects, including non-designated subjects, and excludes Life Orientation as a 10-credit subject. Programme-specific English/Mathematics requirements are separate from this general basket. Bokamoso now selects the six highest eligible recognised subjects and no longer forces English and Mathematics into the general APS.

Official source: https://www.up.ac.za/media/shared/434/ZP_Files/become-a-proud-tuks-student.zp70841.pdf

**University of Johannesburg (UJ) — configured from its official calculator fields.** UJ's live calculator asks for first language, second language, Mathematics or Mathematical Literacy, and three other subjects; it states that only marks above 10% are included. Bokamoso now selects two different language subjects, one mathematics option and three other eligible subjects, and withholds the result when any required slot is missing. The exact language-level interpretation of the calculator fields is not specified on the public calculator page, so the implementation treats distinct language subject entries as the two language fields.

Official source: https://ulink.uj.ac.za/apscalc/index.html

**North-West University (NWU) — pending, with the subject basket verified but the current NSC points table incomplete.** The 2027 Grade 12 prospectus states that the six best Grade 11 or Grade 12 subjects count and excludes Life Orientation. Its worked South African NSC example maps 72% to 6, 69% to 5, and 85%/82% to 7. However, that section does not publish the full percentage-to-point table or clarify how a 90–100% NSC mark is scored. Older NWU prospectuses publish an 8-point NSC scale (90–100% = 8). Because the current-year prospectus does not confirm whether that upper band remains, Bokamoso records the six-best/exclude-LO basket but keeps the calculator disabled until NWU's current conversion table is verified.

Official sources:
- 2027 Grade 12 prospectus, APS section (printed page 6): https://studies.nwu.ac.za/sites/studies.nwu.ac.za/files/files/undergrad/2027-Grade-12-prospectus.pdf
- Current APS calculator page: https://studies.nwu.ac.za/studies/aps-calculator
- Older official APS conversion table (not used as current-year authority): https://studies.nwu.ac.za/sites/studies.nwu.ac.za/files/files/undergrad/Grade-12-prospectus.pdf

**University of KwaZulu-Natal (UKZN) — moved back to pending clarification.** The 2027 prospectus says in prose that a subject at 90–100% earns eight points, but the adjacent table assigns seven points to the 80–100% band and contains no separate 8-point row. The same prospectus says the ordinary APS adds the other six subjects excluding Life Orientation and provides a different basket when more than seven subjects were taken. Because the official points information is internally inconsistent, Bokamoso deliberately does not calculate or display a UKZN score until the university clarifies the 90–100% value. The previously configured generic eight-point formula was removed rather than silently trusting one conflicting line.

Official source: https://applications.ukzn.ac.za/wp-content/uploads/2026/05/2027-Undergrad.pdf (printed pages 15–17).

## Catalogue-wide audit coverage snapshot (18 December 2026)

A code-level count of `src/data/universities.ts` finds 26 institutions: 8 currently have a configured AP/APS method and 18 remain marked `pending`. UKZN remains pending because its 2027 prospectus has conflicting point values. NWU's 2027 prospectus confirms the six-best-subject basket and excludes Life Orientation but omits the full NSC point-conversion table; older NWU material uses an 8-point scale, so the current 90%+ point treatment is not yet confirmed. This is a configuration count, not a claim that every programme-specific rule at the 8 configured institutions has been completely verified.

This register contains an initial evidence review for 14 of the 18 pending institutions: eight partial/uncertain institution reviews, plus UKZN's points conflict, NWU's incomplete current-year scale, Rhodes' older faculty evidence, CPUT's three qualification-specific APS methods, CUT's current points table with an unconfirmed 2027 subject basket and UMP's BEd-specific subject basket. The other 4 pending institutions (NMU, UL, UNIVEN and WSU) still need institution-by-institution source review. SMU is included among the original eight partial reviews and remains pending because its school-level scores are not a single universal formula. Keep them pending until the complete official method and programme exceptions are captured.

## Fourteen pending institutions with evidence notes

### Mangosuthu University of Technology (MUT)
**Status: pending — partial official method, unresolved scoring details.**

The current official admissions page says faculty aggregates use the best five subjects and publishes points from 40% upward, including 90–100 = 8. The accessible table does not define the 0–39 range or clearly state Life Orientation treatment and a complete common subject pool. Programme minimums are also faculty-specific. Do not enable a calculator from this partial table.

Source: https://www.mut.ac.za/admission-requirements/

### University of Fort Hare (UFH)
**Status: pending — official general minimums found, full calculator mapping not yet captured.**

The official 2027 admission page states a general bachelor entry baseline: English at Level 4 or higher, four subjects at Level 4 or higher plus one at Level 2 or higher, Life Orientation at Level 4 or higher, and a minimum APS of 26 subject to programme rules. The page links an APS calculator, but the complete calculation formula and subject-counting details must be recorded before implementing it.

Sources:
- https://www.ufh.ac.za/admission
- https://www.ufh.ac.za/apply/apply-undergraduate

### Sefako Makgatho Health Sciences University (SMU)
**Status: pending — faculty/programme scoring is not yet a single verified general method.**

The current official Medicine page describes the MBChB selection process in two distinct stages. Its pre-selection table requires a total APS of 38 across seven listed components: English (6), Mathematics (6), Physical Sciences (6), Life Sciences (6), two additional subjects (5 and 4), and Life Orientation (5). The same table separately shows an SMU Admission Score of 29 for pre-selection. The latter is not the same as the 38-point APS. For final MBChB selection, the page says candidates are ranked using actual marks in five subjects and available spaces.

The Science and Technology school page separately publishes BSc rules: the standard BSc route requires a minimum APS of 25 with subject minimums in English, Mathematics, Life Sciences, Physical Sciences and two other NSC subjects; the extended curriculum route has a distinct minimum APS and subject thresholds. These school-specific rules do not prove one universal best-six method for every SMU qualification.

Bokamoso therefore keeps SMU pending. Before enabling a general institution calculator, the remaining school and programme rules must be reconciled, and the separate programme-selection score must not be mixed with an APS total.

Sources:
- https://www.smu.ac.za/schools/science-and-technology/science-and-technology-undergraduate-admission-requirements/
- https://www.smu.ac.za/schools/medicine/medicine-undergraduate-admission-requirements/
- https://www.smu.ac.za/schools/health-care-sciences/health-care-sciences-undergraduate-admission-requirements/
- https://www.smu.ac.za/schools/pharmacy/pharmacy-undergraduate-admission-requirements/

### Sol Plaatje University (SPU)
**Status: pending — the 2026 points table is clear, but the published intake requirements are still labelled 2026 and the subject basket is not specified in the current source.**

The official 2026 undergraduate prospectus publishes an NSC conversion table of 90–100% = 8, 80–89% = 7, 70–79% = 6, 60–69% = 5, 50–59% = 4, 40–49% = 3, 30–39% = 2 and 0–29% = 1. It adds subject-specific bonuses for Mathematics and an official-language Home Language (up to +2 per eligible subject) and a separate Life Orientation contribution (0–4 depending on the mark). The same table explains the component scales, but does not specify how many subjects are counted, how subject slots are selected, or how double-counting should be prevented.

The current SPU admissions page still states that its published minimum requirements apply to 2026. Although the score-conversion graphic remains visible, no 2027 prospectus or 2027-specific selection-basket rule has been confirmed in the materials reviewed. Bokamoso keeps SPU pending rather than guessing the subject basket or carrying the 2026 rules into a new intake without confirmation.

Sources:
- 2026 Undergraduate Prospectus, “How to Calculate the SPU Admission Point Score” (printed page 2): https://www.spu.ac.za/wp-content/uploads/2025/04/2026-Undergraduate-Prospectus.pdf#page=4
- Current SPU admissions requirements page (explicitly says the requirements are for 2026): https://www.spu.ac.za/index.php/admission-requirements-2/
- The admissions page's score table graphic: https://www.spu.ac.za/wp-content/uploads/2018/11/SPU-Admission-calculator-295x300.png

### Tshwane University of Technology (TUT)
**Status: pending — programme-specific APS and LO exclusion evidenced; general formula needs a complete official source audit.**

The official 2027 prospectus lists programme-specific APS thresholds and compulsory subject levels. Current official programme pages explicitly state Life Orientation is excluded in some routes. A consistent institution-wide band table, eligible subject rules and exceptions still need to be checked against the complete current prospectus before enabling one calculator.

Source lead:
- https://assets.apply.org.za/u-files/Prospectuses/TUT2027.pdf
- https://www.tut.ac.za/

### University of Zululand (UNIZULU)
**Status: pending — official faculty handbook source is dated 2026 and should be reconciled with 2027 rules.**

The official Faculty of Education 2026 handbook describes six relevant NSC subjects, four prescribed/designated plus two recognised subjects, exclusion of Life Orientation, and a 1–8 scale (90–100 = 8; 80–89 = 7; continuing down to 0–29 = 1). It is a faculty handbook and not sufficient by itself to generalise the method to every faculty or the 2027 intake. Confirm the current 2027 general rules and subject designation.

Source:
- https://www.education.unizulu.ac.za/undergraduate/
- https://www.unizulu.ac.za/

### Durban University of Technology (DUT)
**Status: pending — current official application page confirms CAO route, not the complete APS algorithm.**

The current DUT 2027 application and registration information directs undergraduate applicants to CAO and points learners to DUT's programme information for requirements. The APS formula and programme-specific scoring must be sourced from the current official prospectus/CAO programme entries before coding.

Source:
- https://www.dut.ac.za/student_services/application-and-registration-information-2027-temp/
- https://www.dut.ac.za/

### Vaal University of Technology (VUT)
**Status: pending — official 2027 minimum-requirements tables found; full method and programme coverage need review.**

The official 2027 minimum-admission-requirements PDF publishes programme-specific totals, including six-subject APS examples that exclude Life Orientation, and different thresholds for Mathematics/Technical Mathematics versus Mathematical Literacy. It is a useful implementation source, but every programme's subject basket and route-specific formula needs to be transcribed and tested before enabling a general VUT calculator.

Sources:
- https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf
- https://vut.ac.za/en_gb/how-to-apply/

## Rhodes University (RU)

**Status: pending — 2026 formula evidence found, but a 2027 institution-wide confirmation is still needed.** The Rhodes 2026 Faculty of Commerce information booklet describes a percentage-divided-by-ten calculation across six subjects, excluding Life Orientation and including English and any programme-required subjects. Marks below 40% do not earn points; Mathematics Paper 3 is not counted in that faculty's example. The current online Entry Requirements page still labels the minimum faculty entry requirements as applying to 2024. The 2027 prospectus link is available on the admission gateway, but the public current-year material reviewed here does not confirm that the 2026 formula and subject rules remain unchanged for all faculties in 2027.

Bokamoso therefore keeps Rhodes marked `pending` rather than presenting a 2026 Faculty of Commerce formula as a verified 2027 university-wide rule. The Commerce booklet is useful evidence for follow-up, not sufficient authority for a live 2027 calculator method.

Official sources:
- 2026 Faculty of Commerce Undergraduate Information Booklet, “How to calculate your admission point score”: https://www.ru.ac.za/media/rhodesuniversity/content/facultyofcommerce/documents/Undergraduate_information_booklet_2026.pdf#page=16
- Current admission gateway Entry Requirements page (note its text still refers to 2024): https://www.ru.ac.za/admissiongateway/application/entryrequirements/
- Rhodes Admission Gateway links the 2027 undergraduate prospectus: https://www.ru.ac.za/admissiongateway/

## Cape Peninsula University of Technology (CPUT)

**Status: pending — official 2027 methods verified, but each qualification uses a designated method.** The 2027 prospectus confirms that Life Orientation is excluded and that applicants must meet both the programme's individual subject requirements and the relevant APS minimum. It defines three distinct calculation methods:

- **Method 1:** the six highest-scoring subjects, including any required subjects, excluding Life Orientation; add the six raw percentage marks and divide by 10.
- **Method 2:** English and the next required subject, with Mathematics and Physical Sciences doubled; exclude Life Orientation, then divide the weighted total by 10.
- **Method 3:** English and the next three subjects, with Mathematics and Accounting doubled; exclude Life Orientation, then divide the weighted total by 10.

The 2027 qualification table specifies the method option against each programme. Therefore, CPUT cannot safely be represented by one university-wide formula in Bokamoso's current data model. Its university-wide score remains disabled until each listed programme is mapped to its official method and subject requirements. The same prospectus explicitly warns that meeting the minimum does not guarantee admission.

Official sources:
- 2027 CPUT Prospectus, “Calculating the APS Score” and programme admission table (prospectus pages 3 and 15 onward): https://assets.apply.org.za/u-files/Prospectuses/CPUT2027.pdf
- Official CPUT page linking the 2027 undergraduate prospectus: https://www.cput.ac.za/study-at-cput/undergraduate/apply

## Central University of Technology (CUT)

**Status: pending — current points table found; current-year subject basket still needs confirmation.** CUT's current Admission Points page gives the NSC conversion as 90–100% = 8, 80–89% = 7, 70–79% = 6, 60–69% = 5, 50–59% = 4, 40–49% = 3 and 30–39% = 2. It states that Life Orientation contributes at most one point and says applicants generally need 27 points, with subject requirements varying by programme. The official 2026 Calendar explicitly states that the calculation uses the best six academic subjects plus one Life Orientation point. The current AP web page reviewed does not restate the six-subject selection rule for the 2027 intake. Bokamoso records the current conversion and LO weighting but keeps CUT's result pending until the academic basket is confirmed for the current admission cycle.

Official sources:
- CUT Admission Points (current AP scale, LO maximum and programme selection caveats): https://www.cut.ac.za/admission-points-ap
- CUT Calendar 2026, section 8.1 (best six plus LO): https://cms.cut.ac.za/Files/Froala/eb2a99cd-f346-42c9-9aae-3598ecd7dfab.pdf#page=137
- CUT 2027 application cycle: https://www.cut.ac.za/application-process

## University of Mpumalanga (UMP)

**Status: pending — the BEd Foundation Phase method is confirmed, but it is programme-specific.** UMP's official BEd Foundation Phase Teaching page requires seven prescribed subject components. It says Life Orientation's achievement rating is divided by two, and where more than three electives appear on the NSC, the four compulsory components and three best electives are used. The required categories include the language of teaching and learning, another recognised language, Mathematics or Mathematical Literacy, Life Orientation, and three further subjects. The page gives the standard NSC 1–7 achievement conversion and indicates a minimum APS of 26 with Mathematics or 27 with Mathematical Literacy.

This is sufficient evidence for that particular BEd programme, not for a single university-wide UMP calculator. Bokamoso keeps UMP pending until programme-specific subject baskets and requirements are mapped across the other qualifications.

Official source:
- UMP Bachelor of Education in Foundation Phase Teaching, “Admission Requirements”: https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Education/School-of-Early-Childhood-Education/Bachelor-of-Education-in-Foundation-Phase-Teaching.aspx

## Decision rule

An institution remains `pending` until the current official source establishes all elements needed by the calculator: score bands, number and type of counted subjects, exclusions, compulsory subjects, programme-specific substitutions, and any faculty-specific variation. A programme minimum alone is not enough. Where the official source is incomplete or internally inconsistent, show a confirmation warning rather than silently filling the gap.

This audit is a research register, not a claim that the 19 institutions still marked pending have been fully verified. Ten have partial or conflicting-method evidence notes; nine still need institution-by-institution source review. No score has been fabricated for them.
