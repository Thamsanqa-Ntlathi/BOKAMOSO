# 2027 university APS verification — outstanding institutions

Checked: 18 December 2026  
Scope: public-university NSC scoring methods only. This register distinguishes an official source that states a programme minimum from a source that fully defines a reusable institutional scoring formula.

## University of South Africa (UNISA)

**Status: configured with a guarded subject-count check.** The published general APS bands and exclusions are explicit; the source does not explain how to choose among more than six eligible results.

UNISA's official 2027 general-admission information says its APS is based on six recognised 20-credit subjects, excludes Life Orientation because it is a 10-credit subject, and uses the NSC achievement levels: 80–100 = 7; 70–79 = 6; 60–69 = 5; 50–59 = 4; 40–49 = 3; 30–39 = 2; 0–29 = 1. Maximum = 42.

- General method source: https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/General-admission-requirements
- FAQ with the APS band table: https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/FAQs
- 2027 selection and capacity caveat: https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Whats-new-for-2027

Implementation notes:
- Added a dedicated `unisa` method using the published 1–7 bands; Life Orientation is excluded, and only supported NSC subject keys are eligible.
- The calculator returns a score only when exactly six eligible 20-credit results are entered. With fewer than six, it asks for the missing results. With more than six, it withholds the score because the official general-method text does not state which six to select. This avoids silently inventing a best-six rule.
- English and Mathematics are not forced into UNISA's general APS total. Required subjects and minimum percentages belong to each qualification's own admission rules.
- The APS display is labelled as an academic score only. UNISA's 2027 selection process also uses an individual points score and available spaces; meeting a stated minimum does not guarantee an offer.
- Regression tests now cover the 1–7 and 8-point band boundaries and Wits/UWC weighted point columns, alongside helper tests for distinct-language baskets and other-subject selection. Full integration tests for the complete `computeAps` institution flows (including UNISA exactly-six and more/less-than-six cases) remain outstanding.

## Subject catalogue coverage

The learner subject picker now includes all 11 languages listed for Home Language and First Additional Language, plus the non-language subjects listed in the Department of Basic Education's FET subject material. These subject keys are available to APS calculations. One older subject option, History, remains in the catalogue as well.

Source: https://www.education.gov.za/Curriculum/NCSGradesR12/CAPSFET/tabid/570/Default.aspx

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

**North-West University (NWU) — configured using the current 2027 Grade 12 prospectus.** The 2027 prospectus states explicitly that the APS uses the six best Grade 11 or Grade 12 subjects, excluding Life Orientation. Its worked South African NSC example maps 72% to 6 points, 69% to 5, and 85%/82% to 7, consistent with the standard NSC 1–7 scale. The older prospectus described an 8-point NSC scale, but the current 2027 prospectus's worked South African NSC example supports the 1–7 method. Bokamoso now uses the six highest eligible recognised subjects, excludes Life Orientation, and caps the score at 42. Faculty-specific subject and minimum-mark requirements are evaluated separately.

Official sources:
- 2027 Grade 12 prospectus, APS section (printed page 6): https://studies.nwu.ac.za/sites/studies.nwu.ac.za/files/files/undergrad/2027-Grade-12-prospectus.pdf
- Current APS calculator page: https://studies.nwu.ac.za/studies/aps-calculator
- 2027 programme requirements: https://studies.nwu.ac.za/undergraduate-studies/economic-and-management-sciences-2027

**University of KwaZulu-Natal (UKZN) — moved back to pending clarification.** The 2027 prospectus says in prose that a subject at 90–100% earns eight points, but the adjacent table assigns seven points to the 80–100% band and contains no separate 8-point row. The same prospectus says the ordinary APS adds the other six subjects excluding Life Orientation and provides a different basket when more than seven subjects were taken. Because the official points information is internally inconsistent, Bokamoso deliberately does not calculate or display a UKZN score until the university clarifies the 90–100% value. The previously configured generic eight-point formula was removed rather than silently trusting one conflicting line.

Official source: https://applications.ukzn.ac.za/wp-content/uploads/2026/05/2027-Undergrad.pdf (printed pages 15–17).

## Catalogue-wide audit coverage snapshot (18 December 2026)

A code-level count of `src/data/universities.ts` finds 26 institutions: 8 currently have a configured APS method and 18 remain marked `pending`. UKZN is now pending because the 2027 prospectus has conflicting point values. This is a configuration count, not a claim that every programme-specific rule at the 8 configured institutions has been completely verified.

This register contains an initial evidence review for 9 of the 18 pending institutions: the eight partial/uncertain institution reviews below, plus UKZN's published scoring conflict. The other 9 pending institutions are not yet covered by institution-by-institution evidence notes. Keep them pending until the complete official method and programme exceptions are captured.

## Nine pending institutions with evidence notes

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

Current official faculty pages show programme-specific subject baskets and totals, including Life Orientation in several health-sciences routes. The BSc pages publish APS minima and required subject points; the Medicine and Health Care Sciences pages use separate selection criteria. Do not assume one universal best-six formula or treat a faculty-specific total as the university-wide APS method.

Sources:
- https://www.smu.ac.za/schools/science-and-technology/science-and-technology-undergraduate-admission-requirements/
- https://www.smu.ac.za/schools/medicine/medicine-undergraduate-admission-requirements/
- https://www.smu.ac.za/schools/health-care-sciences/health-care-sciences-undergraduate-admission-requirements/
- https://www.smu.ac.za/schools/pharmacy/pharmacy-undergraduate-admission-requirements/

### Sol Plaatje University (SPU)
**Status: pending — current programme minimums surfaced; common scoring formula not fully verified.**

The official site publishes programme information and a 2027 application page. A 2026 official prospectus search result shows programme-specific minimum APS and subject thresholds, but a current 2027 source defining the common score conversion and subject-counting method is still required. Do not treat an individual programme's minimum as the institution's scoring formula.

Sources:
- https://www.spu.ac.za/index.php/how-to-apply/
- https://www.spu.ac.za/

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

## Decision rule

An institution remains `pending` until the current official source establishes all elements needed by the calculator: score bands, number and type of counted subjects, exclusions, compulsory subjects, programme-specific substitutions, and any faculty-specific variation. A programme minimum alone is not enough. Where the official source is incomplete or internally inconsistent, show a confirmation warning rather than silently filling the gap.

This audit is a research register, not a claim that the eight remaining methods have been fully verified. No score has been fabricated for them.
