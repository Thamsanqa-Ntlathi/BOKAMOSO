# BOKAMOSO — University Admissions Verification Tracker

Purpose: verify admission scoring and programme requirements against each institution's official 2027 admissions material before enabling eligibility claims.

## Verification standard

A university is not considered verified merely because a general APS formula is known. Verification must cover:
1. Official scoring formula and applicable qualification type.
2. Number and selection of subjects counted.
3. Life Orientation treatment.
4. Language and Mathematics/Mathematical Literacy rules.
5. Faculty- or programme-specific score adjustments.
6. Exact programme APS and subject-level thresholds.
7. Additional selection requirements (NBTs, portfolios, interviews, tests, capacity limits).
8. Official source URLs, document year and date checked.

**Safety rule:** BOKAMOSO must never say that a learner is admitted or guaranteed a place. It may only say that entered marks appear to meet verified published minimum requirements. Unknown or incomplete rules must produce an "Information not verified" result, not a guessed score.

## Universities currently represented in the application

| Institution | General scoring method | 2027 verification status | Programme audit |
|---|---|---|---|
| University of Cape Town (UCT) | UCT-specific APS/FPS | 2027 base APS formula verified; faculty FPS/NBT adjustments remain separate | Not complete |
| University of the Witwatersrand (Wits) | Wits-specific weighted score | General 7-subject method and weighted scale checked against official admissions page | Not complete |
| University of Pretoria (UP) | Six recognised 20-credit subjects; standard 1–7 scale; LO excluded | 2027 general APS method verified against official 2027 faculty admission regulations | Not complete |
| University of Johannesburg (UJ) | Six-subject NSC APS; LO excluded | 2027 general formula verified; programme-level entries not complete | Not complete |
| University of KwaZulu-Natal (UKZN) | UKZN-specific 8-point score | 2027 six-subject formula and 90%+ band verified | Not complete |
| North-West University (NWU) | Standard 7-point score | 2027 applicant guide checked; programme-specific rules still require verification | Not complete |
| University of the Western Cape (UWC) | UWC-specific weighted score | General weighted table checked against official admissions page; confirm current prospectus | Not complete |
| Stellenbosch University | NSC aggregate average; faculty selection marks vary | General aggregate formula verified; faculty selection formulas remain separate | Not complete |
| Cape Peninsula University of Technology (CPUT) | Three qualification-dependent percentage methods; LO excluded | 2027 methods 1–3 verified; exact method must be assigned per programme | Not complete |
| Central University of Technology (CUT) | Best six on 0–8 scale plus one LO point | General NSC score verified; programme requirements and selection remain separate | Not complete |
| Durban University of Technology (DUT) | Six best NSC subjects; 1–7 scale; LO excluded | 2027 general method verified against official Study Opportunities prospectus (May 2026) | Not complete |
| Mangosuthu University of Technology (MUT) | Pending — best-five headline and 8-point bands verified; universal subject pool/LO treatment unresolved | Partial evidence; do not enable general numeric score | Not complete |
| Nelson Mandela University (NMU) | Six-subject Applicant Score; percentage sum, LO excluded | 2027 general AS formula verified; conditional quintile bonus not yet captured in learner profile | Not complete |
| Rhodes University | Six best NSC subjects; each percentage divided by 10; LO excluded | 2027 base APS formula verified; programme-specific rules and selection remain separate | Not complete |
| Sefako Makgatho Health Sciences University (SMU) | School-specific NSC points; 8-point conversion; LO included in several programme totals | General conversion and programme examples checked; programme audit remains incomplete | Not complete |
| Sol Plaatje University (SPU) | Six best subjects plus Mathematics, Home Language and LO additions | 2027 prospectus scoring table checked; programme audit remains incomplete | Not complete |
| Tshwane University of Technology (TUT) | Six-subject NSC score; LO and level-1 subjects excluded | 2027 general calculation rule verified; programme audit remains incomplete | Not complete |
| University of South Africa (UNISA) | Six recognised 20-credit subjects, NSC 1–7 scale; LO excluded | 2027 base APS formula verified; broader selection score and qualification rules remain separate | Not complete |
| University of the Free State (UFS) | Six academic subjects; 8-point top band; LO adds one point from 60% | 2027 AP formula verified; programme-specific requirements and merit selection remain separate | Not complete |
| University of Fort Hare (UFH) | Six academic subjects on 0–8 scale plus LO capped at 4 | 2027 general method verified against UFH admissions calculator and Study Guide | Not complete |
| University of Limpopo (UL) | Six recognised 20-credit subjects on the 1–7 scale; LO excluded | 2027 base APS formula verified; programme-specific subject rules remain separate | Not complete |
| University of Mpumalanga (UMP) | Pending — seven prescribed NSC subjects confirmed; LO weighting not established university-wide | BEd Foundation Phase alone halves LO points; do not generalise | Not complete |
| University of Venda (UNIVEN) | Up to seven subjects; percentage divided by 10; LO excluded | 2027 prospectus general formula verified; programme audit remains incomplete | Not complete |
| University of Zululand (UNIZULU) | Best six subjects on 0–8 scale; LO excluded | 2027 general method verified against official undergraduate brochure and applying guide | Not complete |
| Vaal University of Technology (VUT) | Up to six subjects; LO excluded; 3–8 points from 40% | 2027 programme tables verified; general score implementation provisional below 40% | Not complete |
| Walter Sisulu University (WSU) | Two languages plus four other subjects; 8-point scale; LO excluded | 2027 general APS conversion and subject grouping verified; programme audit remains incomplete | Not complete |

## University of Johannesburg (UJ)

Admission year: 2027  
Verification status: Partially verified — general NSC score only.

### General NSC scoring
- UJ's 2027 undergraduate prospectus describes an APS based on six school subjects.
- Life Orientation is excluded.
- The NSC achievement scale is: 80–100% = 7; 70–79% = 6; 60–69% = 5; 50–59% = 4; 40–49% = 3; 30–39% = 2; 0–29% = 1.
- Six subjects on this scale yield a theoretical maximum of 42.

### Programme-specific requirements
- APS thresholds and required subject levels vary by qualification.
- English, Mathematics and Mathematical Literacy must be checked against the individual programme entry; they must not be treated as interchangeable unless UJ explicitly allows it.
- Meeting published minimum requirements does not guarantee selection or admission.

### BOKAMOSO implementation notes
- The general NSC score should use six eligible subjects and exclude Life Orientation.
- Keep programme subject requirements separate from the general APS total.
- Do not infer that every programme requires the same English or Mathematics level.
- The current course catalogue still needs a programme-by-programme comparison with the 2027 UJ tables.

### Official sources
- [UJ 2027 Undergraduate Prospectus](https://www.uj.ac.za/wp-content/uploads/2026/06/uj_undergrad_prospectus2027.pdf)
- [UJ 2027 Undergraduate Programmes and Admission Requirements](https://www.uj.ac.za/wp-content/uploads/2021/10/undergrad-programmes-2027_-mar-2026.pdf)
- [UJ Undergraduate Admissions](https://www.uj.ac.za/admission-aid/undergraduate/)

### Remaining work
- Verify every UJ course represented in `src/data/courses.ts` against the exact 2027 programme entry.
- Record the exact APS, English level, Mathematics/Mathematical Literacy acceptance and level, compulsory subjects and selection criteria.
- Verify any special calculation exceptions before treating the general six-subject formula as sufficient.

## APS formula checks — 3 December 2026

### Confirmed or partially confirmed general rules

- **UCT:** The 2027 prospectus uses English plus the five best other eligible subjects, excluding Life Orientation and AP subjects. Required programme subjects must be included. The base APS is not the whole faculty score: Science and Health Sciences apply separate FPS adjustments, and Health Sciences may add NBT scores. BOKAMOSO now forces each entered programme-required subject into the UCT course-specific six-subject calculation. Source: [UCT 2027 Undergraduate Prospectus](https://www.its.uct.ac.za/sites/default/files/media/documents/2027-uct-undergraduate-prospectus-1-april-2026.pdf).
- **Wits:** The official admissions page describes the best-seven calculation, includes Life Orientation, and publishes weighted points for English/Mathematics, Life Orientation and other subjects. The calculator now selects a maximum of seven, includes English and Life Orientation, and forces entered programme-required subjects into course-specific calculations. Source: [Wits Entry Requirements](https://www.wits.ac.za/undergraduate/entry-requirements/).
- **UJ:** The 2027 prospectus confirms six subjects, excludes Life Orientation, and uses the seven-level NSC scale. UJ's official FAQ says programme-required subjects must be included. BOKAMOSO now forces entered programme-required subjects into the six-subject course calculation. Sources: [UJ 2027 Prospectus](https://www.uj.ac.za/wp-content/uploads/2026/06/uj_undergrad_prospectus2027.pdf) and [UJ APS FAQ](https://www.uj.ac.za/frequently-asked-questions/).
- **UKZN:** The 2027 prospectus confirms six counted subjects, excludes Life Orientation, and awards eight points for 90–100%. The current standard8 method forces English and Mathematics/Mathematical Literacy, then programme-required subjects, before filling the remaining places. Source: [UKZN 2027 Undergraduate Prospectus](https://applications.ukzn.ac.za/wp-content/uploads/2026/05/2027-Undergrad.pdf).
- **NWU:** The 2027 applicant guide describes six best subjects, excluding Life Orientation, on the standard seven-point scale (maximum 42). The application data was corrected from an unsupported eight-point scale to standard7. Programme-specific compulsory subjects are included in course-specific calculations. Source: [NWU 2027 APS Guide](https://blog.nwu.ac.za/blog/undergrad/how-calculate-your-nwu-aps-score-2027-applicant-guide).
- **UWC:** The official admissions page publishes a weighted points table: English, Mathematics/Mathematical Literacy, Life Orientation and other subjects have different point scales. The calculator requires these components and seven marks before showing a full score. Source: [UWC Application Information](https://www.uwc.ac.za/admission-and-financial-aid/undergraduate-admission/application-information).
- **Stellenbosch:** The official admissions page confirms the NSC aggregate is the highest English/Afrikaans language-of-learning mark plus the five best other eligible 20-credit subjects, divided by six, excluding Life Orientation. The code now restricts the language component to English/Afrikaans and excludes AP subjects. Faculty selection marks can weight subjects differently and are not represented by this aggregate alone. Source: [Stellenbosch Admission and Selection Requirements](https://www.su.ac.za/en/apply/undergrad/apply-0/admission-and-selection-requirements).

### UJ programme spot-check — 2027

The following entries were compared with UJ's 2027 programme tables and current official course pages:

- **BEng Civil, Electrical and Mechanical:** APS 32; English 60%; Mathematics or Technical Mathematics 60%; Physical Sciences 60%. Technical Science is not accepted. The BOKAMOSO entry has been corrected to these requirements and no longer groups unrelated engineering technology degrees into this BEng row.
- **Nursing:** APS 30; English 60%; Mathematics 50%; Physical Sciences 50%; Life Sciences 50%. Mathematical Literacy, Technical Mathematics and Technical Science are not accepted. The entry note now records interview and English-proficiency selection.
- **Diagnostic Radiography:** APS 31; English 60%; Mathematics 50%; Physical Sciences 50%; Life Sciences 60%. Mathematical Literacy is not accepted. Applicants also need a place at an accredited clinical training centre.
- **BCom Finance:** APS 28; English 50%; Mathematics 50%; Mathematical Literacy and Technical Mathematics are not accepted.
- **BEd:** The current catalogue groups different teaching phases together, although English and Mathematics/Mathematical Literacy thresholds vary by phase and English language level. This entry is now withheld from eligibility matching until it is split into accurate programme-specific rows.
- **BCom Accounting (CA stream):** APS 33, English 50%, Mathematics 60%; Mathematical Literacy and Technical Mathematics are not accepted.
- **BCom Accounting:** APS 28, English 50%, Mathematics 50%; Mathematical Literacy and Technical Mathematics are not accepted.
- **BCom Finance:** APS 28, English 50%, Mathematics 50%; Mathematical Literacy and Technical Mathematics are not accepted.
- **Diploma in Sport Management:** The APS differs by Mathematics versus Mathematical Literacy (22 versus 23). This row is now withheld from eligibility matching until conditional APS thresholds are represented accurately.

Sources: [UJ 2027 Undergraduate Prospectus](https://www.uj.ac.za/wp-content/uploads/2026/06/uj_undergrad_prospectus2027.pdf), [UJ BEng Electrical and Electronic Engineering](https://www.uj.ac.za/university-courses/beng-in-electrical-and-electronic-engineering/), [UJ Nursing](https://www.uj.ac.za/university-courses/bachelor-of-nursing/), [UJ Diagnostic Radiography](https://www.uj.ac.za/university-courses/bachelor-diagnostic-radiography/), [UJ Finance](https://www.uj.ac.za/faculties/college-of-business-and-economics/schools/school-of-management/departments/department-of-finance-and-investment-management/courses-and-programmes/).

### Calculation safeguards added

- ApsResult.complete now records whether enough marks are present for a full calculation.
- Results cards no longer display a partial total as a completed APS; they ask for missing marks instead.
- Course matching is blocked from making a minimum-match claim while the institution's required APS inputs or programme subject marks are missing.
- Each course now calculates its APS with its own programme-required subjects included, rather than reusing one generic university total.
- NWU now uses the seven-point scale and a maximum of 42, not an eight-point scale.
- The former NSC pass banner is now explicitly labelled an indicative six-subject points estimate, not an official NSC pass determination.

**Important:** These are general-formula checks, not a completed programme audit. Exact programme thresholds, subject substitutions, faculty-specific ranking scores, NBTs, portfolios, interviews and selection capacity still need to be checked individually.

## Implementation progress — 3 December 2026

- Valid 0% marks are retained by the APS input validation and the learner wizard.
- Course matching now distinguishes missing compulsory subject marks as **incomplete information**, rather than treating them as failed requirements.
- The near-match rule now limits a subject shortfall to 10 percentage points when APS is already met; a larger subject gap is not labelled close.
- Results labels now describe meeting a listed minimum rather than claiming admission or guaranteed qualification.
- A build-validation GitHub Actions workflow has been added for the APS development branch. Its run has not yet been confirmed.

## Known implementation risks requiring correction

- Missing subject marks must not be treated as failed requirements. (Implemented in the course-matching status; further validation still required.)
- A valid mark of 0 must not disappear from profile validation or score calculation.
- A "close" result must not be awarded for a large subject shortfall. (The matching rule now limits this to a maximum 10-percentage-point subject gap.)
- Course alternatives must be based on verified subject and programme data, not broad name-keyword similarity.
- Pending or unverified university methods must not produce a numeric APS or qualification-match claim.
- Current course catalogue entries are broad groupings in places (for example, "all engineering programmes") and must be split where official programme requirements differ.
- Subject substitutions (Mathematics/Mathematical Literacy, Physical/Technical Sciences, Life/Agricultural Sciences) must only be allowed where the specific official programme entry permits them.

Last reviewed: 3 December 2026.


## UP and Wits programme audit — 3 December 2026

### University of Pretoria (UP), 2027

Official 2027 admission-requirements tables were used to correct several existing course rows:

- **MBChB:** APS 35; English level 5 (60–69%), Mathematics level 6 (70–79%), Physical Sciences level 5 (60–69%). The row now records the correct Mathematics threshold and is withheld from matching because provisional selection, NBT and value-add criteria are not represented in the calculator.
- **BEng four-year degrees:** APS 35; English level 5, Mathematics level 6, Physical Sciences level 6. The previous English and Physical Sciences thresholds were too low. The catalogue still groups multiple engineering disciplines, so this row is withheld from matching until each qualification and its faculty-specific selection rules are checked.
- **LLB:** APS 35 and English level 6 (70–79%); the English threshold was corrected.
- **BCom specialising in Law:** APS 32; English level 5 and Mathematics level 5. Mathematics is treated as pure Mathematics, not a generic Mathematics/Maths Literacy choice.
- **BA specialising in Law:** APS 34 and English level 5; the previous APS 30 was corrected.
- **BCom (three-year):** APS 30, English level 5 and Mathematics level 4. The general row is no longer treated as a verified accounting-stream entry.
- **BCom (Accounting Sciences):** added as a separate row at APS 34, English level 5 and Mathematics level 6.
- **BSc:** biological-sciences requirements are APS 32 with English, Mathematics and Physical Sciences at level 5. Other BSc fields have distinct thresholds; the broad BSc row is withheld pending a proper split.
- **BEd Senior Phase and FET:** APS 28 and English level 4; the broad row is withheld pending subject-specialisation checks.

Sources: [UP 2027 admission requirements tables](https://drupalwebprod-files.up.ac.za/Public/2026-03/UP_DESA_Application%20requirements%20tables_2027_web.pdf), [UP 2027 Law programme requirements](https://drupalwebprod-files.up.ac.za/Public/2026-02/UP_Law%202027_infographic_How%20to%20choose_web.pdf).

### University of the Witwatersrand (Wits), 2027

- Wits' official admissions page confirms that its APS uses the best seven subjects including Life Orientation, with faculty-required subjects included. English and Mathematics receive additional weighting; Life Orientation has a separate lower point scale.
- The 2027 prospectus lists BCom (General, PPE and Information Systems) at APS 38+, English level 5 and Mathematics level 5. Applicants at APS 35–37 may be wait-listed only if English and Mathematics are at least level 5 and places are available. The previous BCom row was materially too low and has been corrected to the published minimum; the grouped entry remains withheld until individual streams are separated.
- Wits Health Sciences applicants must write the NBT in person. The existing MBChB and Nursing catalogue entries do not encode the full programme-specific selection process.
- Existing Wits rows for MBChB, Engineering, LLB, BCom, BSc, BA and Nursing are broad groupings or lack enough verified programme-specific detail. They are now marked `needsVerification: true` so the matching engine withholds an eligibility result rather than making a false claim. These rows must be split into individual qualifications and rechecked before verification flags are removed.

Sources: [Wits 2027 Guide for Undergraduate Applicants](https://embed-rech-01.dialog.cm/witsmarketing/docs/guide_for_undergrad_applicants_-_2027), [Wits official entry requirements and APS scale](https://www.wits.ac.za/undergraduate/entry-requirements/), [Wits Health Sciences selection tests](https://www.wits.ac.za/undergraduate/entry-requirements/selection-tests/).

### Implementation notes
- UP programme thresholds corrected to the 2027 official tables where the programme row could be matched exactly.
- Wits BCom general minimum corrected from APS 35 to APS 38 and English/Mathematics requirements corrected to level 5.
- Wits catalogue rows with incomplete or grouped requirements are withheld from matching.
- This is a partial programme audit, not a declaration that either university's entire catalogue is verified.



## University of South Africa (UNISA) — 2027 base APS verification

**Status: Base APS formula verified; overall selection process remains separate.**

The official UNISA general admission requirements page confirms that the base APS:
- Uses six recognised 20-credit NSC subjects.
- Uses the NSC achievement scale from 1 to 7 (maximum 42).
- Excludes Life Orientation because it is a 10-credit subject.

BOKAMOSO now configures UNISA's **base APS** using the existing six-subject standard7 calculation. This must not be presented as UNISA's full selection score: UNISA's 2027 application information explains that its selection process can consider additional factors and that qualification-specific APS and statutory requirements still apply. Meeting a minimum does not guarantee a space.

Official sources:
- [UNISA — General admission requirements and APS calculation](https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/General-admission-requirements/)
- [UNISA — 2027 application information and selection process](https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Whats-new-for-2027)

Checked: 6 December 2026.


## Rhodes University — 2027 base APS verification

**Status: 2027 base APS formula verified; programme audit remains incomplete.**

The official 2027 undergraduate prospectus confirms that Rhodes calculates the APS by dividing each of the six selected NSC subject percentages by 10 and adding the six results (maximum 60). Life Orientation does not contribute APS points, but the prospectus requires at least Level 4 (50%) in Life Orientation for acceptance. English and programme-required subjects are included in the calculation under the university's admissions guidance.

The calculator now has a dedicated Rhodes method rather than incorrectly using the standard 7-point band. It includes English and any programme-required subjects in the six, excludes Life Orientation and displays the base score out of 60. The result is not a selection guarantee: a bachelor's pass and programme-specific subject thresholds still apply, and Rhodes recommends the NBT; results may inform discretionary decisions.

Official sources:
- [Rhodes University — 2027 Undergraduate Prospectus, admission requirements, page 6](https://www.ru.ac.za/media/rhodesuniversity/content/registrar/documents/information/studentrecruitment/RU_READY_Undergraduate_Prospectus_2026_DIGITAL_A5_Landscape_24pp_18Mar2026.pdf)
- [Rhodes University — Entry Requirements and APS guidance](https://www.ru.ac.za/admissiongateway/application/entryrequirements/)

Checked: 6 December 2026.


## University of Limpopo (UL) — 2027 base APS verification

**Status: 2027 base APS formula verified; programme audit remains incomplete.**

The official 2027 undergraduate prospectus confirms that UL adds the NSC achievement levels for six recognised 20-credit subjects specified by faculty requirements and excludes Life Orientation. The published scale runs from 1 to 7, with a maximum of 42. Meeting the programme APS minimum does not guarantee admission.

BOKAMOSO now uses the existing six-subject standard7 method for UL. Required subjects remain included in course-specific calculations.

Official sources:
- [UL — 2027 Undergraduate Prospectus](https://www.ul.ac.za/wp-content/uploads/2025/03/Undergraduate-Prospectus-2027.pdf)
- [UL — Undergraduate admission and APS information](https://www.ul.ac.za/admissions/undergraduate-studies/)

Checked: 6 December 2026.

## University of the Free State (UFS) — 2027 AP score verification

**Status: 2027 general AP calculation verified; programme audit remains incomplete.**

The official 2027 undergraduate prospectus confirms that UFS calculates its AP score from six academic subjects. Its conversion scale awards 8 points for 90–100%, 7 for 80–89%, then 6 to 2 for the lower bands down to 30–39%; marks below 30% receive no points. Life Orientation adds one point when the result is at least 60%. The theoretical maximum is 49.

BOKAMOSO now has a dedicated UFS calculation rather than applying the standard 42-point APS. The calculator also requires the Life Orientation mark to complete the displayed AP score. Programme-specific subject requirements and merit-based selection must still be checked separately.

Official sources:
- [UFS — 2027 Undergraduate Prospectus, AP calculation](https://www.ufs.ac.za/docs/librariesprovider44/undergraduate/ufs---ug-prospectus-2027---jan.pdf)
- [UFS — 2027 academic information and merit selection](https://www.ufs.ac.za/docs/librariesprovider44/undergraduate/ufs---ug-prospectus-2027---jan.pdf)

Checked: 6 December 2026.


## Cape Peninsula University of Technology (CPUT) — 2027 APS methods

**Status: General methods verified; programme-by-programme method assignment remains incomplete.**

The official 2027 CPUT prospectus describes three different APS calculations. All exclude Life Orientation and require learners to meet the individual subject requirements for their qualification:

1. **Method 1 (maximum 60):** add the percentages for the six highest-scoring eligible subjects, including English and required subjects, then divide by 10.
2. **Method 2 (maximum 60):** double Mathematics and Physical Sciences, then add English and the next highest subject; divide the total by 10.
3. **Method 3 (maximum 80):** double Mathematics and Accounting, then add English and the three next highest subjects; divide the total by 10.

BOKAMOSO now supports all three calculation variants. The institution-level default is Method 1 only. A course must explicitly specify `apsMethod: 'cput2'` or `apsMethod: 'cput3'` where the official programme table requires Method 2 or 3. Until that programme mapping is completed, no CPUT course-specific eligibility result should be presented as verified.

Official source:
- [CPUT 2027 Prospectus — APS calculation methods and programme tables](https://assets.apply.org.za/u-files/Prospectuses/CPUT2027.pdf)

Checked: 6 December 2026.


## Central University of Technology (CUT) — NSC admission points verification

**Status: General NSC scoring method verified; programme audit remains incomplete.**

CUT's current official Admission Points page states that the NSC score is based on the six best academic subjects and includes Life Orientation for a maximum of one additional point. The published bands are 8 points for 90–100%, 7 for 80–89%, then 6, 5, 4, 3 and 2 down to 30–39%; marks below 30% receive zero. The maximum is therefore 49. CUT generally expects at least 50% in English, but qualification-specific subject thresholds and selection requirements apply.

BOKAMOSO now uses a dedicated CUT calculation: six best eligible academic subjects, excluding Life Orientation from those six, plus one LO point. It does not treat the general score as proof of eligibility for any particular programme.

Official sources:
- [CUT — Admission Points and APS calculation](https://www.cut.ac.za/admission-points-ap)
- [CUT — Programme requirements and admission criteria](https://www.cut.ac.za/programmes-offered/)
- [CUT — Selection tests and admission assessment](https://www.cut.ac.za/selectiontests/)

Checked: 6 December 2026.


## Nelson Mandela University (NMU) — 2027 Applicant Score verification

**Status: General six-subject Applicant Score formula verified; programme audit remains incomplete.**

The official 2027 undergraduate programme guide confirms that NMU does not use the standard APS scale used by many other universities. Its base Applicant Score (AS) is the sum of the percentages for six subjects (maximum 600):
- Home Language is compulsory.
- First Additional Language is compulsory.
- Mathematics, Mathematical Literacy or Technical Mathematics is compulsory.
- Any programme-required subjects must also be included, then the next-highest eligible subjects fill the remaining places up to six.
- Life Orientation is excluded from the six-subject score.
- Applicants from quintile 1–3 schools who achieve at least 50% in Life Orientation may receive an additional 7 points.

BOKAMOSO now calculates the six-subject base AS and requires the two language subjects and one mathematics option. The conditional 7-point quintile bonus is not added because the learner profile does not yet capture school quintile. The score must therefore be labelled as a **base AS**, not the final adjusted AS, for potentially eligible applicants.

NMU programme requirements vary by qualification and may distinguish Mathematics, Mathematical Literacy and Technical Mathematics. Meeting a minimum AS does not guarantee selection; final selection is merit-based and subject to programme capacity. Some programmes also require portfolios, interviews, auditions or other supporting documents.

Official sources:
- [NMU 2027 Undergraduate Programmes — General Information and Applicant Score calculation](https://www.mandela.ac.za/getmedia/29267715-7b08-41cc-80ed-e23dde7772ec/NMU-Z-CARD-UNDERGRAD-PROGRAMME_DIGITAL-FA?disposition=attachment)
- [NMU Guidelines: 2027 Applications — merit-based selection and programme-specific documents](https://www.mandela.ac.za/getmedia/a2444ae4-f32e-458e-ad9a-ebfa6c7864e7/01guidelines?disposition=attachment)

Checked: 6 December 2026.

## Mangosuthu University of Technology (MUT) — preliminary 2027 method review

**Status: Partially verified; numeric APS remains disabled.**

MUT's official admissions page says its faculty aggregates are calculated from the applicant's best five subjects and publishes an NSC points matrix: 90–100% = 8, 80–89% = 7, 70–79% = 6, 60–69% = 5, 50–59% = 4 and 40–49% = 3. It also lists a diploma pass, at least five subjects at Level 4 for diploma study, English at Level 4, and programme-specific subject combinations. Some departments use compulsory entrance tests, and meeting minimum requirements does not guarantee acceptance.

The official page does not clearly state how Life Orientation is treated in the five-subject aggregate, nor does the published page provide a complete 2027 programme-level scoring table. BOKAMOSO therefore keeps MUT's numeric calculator method **pending** rather than assuming that Life Orientation is excluded or included.

Official source:
- [MUT — Admission Requirements](https://www.mut.ac.za/prospective-students/study-at-mut/admission-requirements/)

Supporting official application information:
- [MUT — Apply and programme-specific subject requirements](https://www.mut.ac.za/prospective-students/apply/)

Checked: 6 December 2026.


## Tshwane University of Technology (TUT) — 2027 APS verification

**Status: General calculation rule verified; programme audit remains incomplete.**

TUT's official 2027 General Information for First Year Enrolment states:
- Life Orientation is excluded from APS.
- A subject at NSC achievement level 1 is excluded from the APS calculation.
- The applicant must present at least six subjects, including English, Mathematics/Technical Mathematics or Mathematical Literacy as required by the programme, and other programme-specific subjects.
- The official NSC achievement-level table maps 80–100% to 7, 70–79% to 6, 60–69% to 5, 50–59% to 4, 40–49% to 3, 30–39% to 2 and 0–29% to 1. Since level 1 is excluded, eligible counted marks start at 30%.

BOKAMOSO now has a dedicated TUT method selecting six eligible subjects, excluding LO and level 1, and forcing entered course-required subjects into the six. Exact course thresholds, minimum subject levels, endorsement and selection assessments still require programme-by-programme mapping.

Official source:
- [TUT 2027 General Information for First Year Enrolment](https://www.tut.ac.za/media/tshwane-interim/site-content/documents/2027-General-Information-for-First-Year-Enrolment.pdf)

Checked: 6 December 2026.

## Vaal University of Technology (VUT) — 2027 APS verification

**Status: 2027 programme tables reviewed; programme audit remains incomplete.**

VUT's official 2027 Undergraduate Minimum Admission Requirements document repeatedly specifies a maximum of six subjects and explicitly excludes Life Orientation from APS. The published NSC achievement-level points in the tables include 3 points for 40–49%, 4 for 50–59%, 5 for 60–69%, 6 for 70–79%, 7 for 80–89% and 8 for 90–99%. Course thresholds and compulsory subjects vary considerably: for example, the Information Technology diploma requires a different APS minimum depending on Mathematics versus Mathematical Literacy, and some programmes require portfolios or placement testing.

The official programme tables do not provide one consolidated statement of the below-40% points treatment. BOKAMOSO currently awards zero below 40% in its VUT implementation as a conservative interpretation; this lower-band treatment must be confirmed before the VUT score is treated as fully verified. Programme-specific course matching is still pending.

Official source:
- [VUT 2027 Undergraduate Minimum Admission Requirements](https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf)

Checked: 6 December 2026.


## Walter Sisulu University (WSU) — 2027 APS verification

**Status: General APS formula verified; programme audit remains incomplete.**

The official 2027 Undergraduate Information Brochure states that WSU calculates APS from six subjects excluding Life Orientation. The six are divided into:
- Two language subjects (Home Language and First Additional Language), including English and one other language.
- Four other subjects, with programme-required subjects included in this group.

The NSC points table awards 8 for 90–100%, 7 for 80–89%, 6 for 70–79%, 5 for 60–69%, 4 for 50–59%, 3 for 40–49%, 2 for 30–39% and 1 for 0–29%. The theoretical maximum is 48.

BOKAMOSO now uses a dedicated WSU method to include English, another language, and four additional eligible subjects while excluding Life Orientation. Exact programme APS minimums, compulsory subject levels and selection requirements still need to be checked qualification by qualification.

Official source:
- [WSU 2027 Undergraduate Information Brochure and Admission Requirements](https://www.wsu.ac.za/media/attachments/2026/05/27/2027-information-brochure-admission-requirements.pdf)

Checked: 6 December 2026.


## Sefako Makgatho Health Sciences University (SMU) — NSC points verification

**Status: General NSC conversion checked; programme-level calculations remain distinct and incomplete.**

SMU's official school admission pages publish an NSC points conversion that awards 8 points for 90–100%, 7 for 80–89%, 6 for 70–79%, 5 for 60–69%, 4 for 50–59%, 3 for 40–49%, 2 for 30–39% and 1 below 30%. Programme admission tables show that the required subject combinations and totals differ by school. Examples include Medicine, Dentistry, Pharmacy, Health Care Sciences and Science and Technology. Several school-specific tables include Life Orientation as one of the counted subjects; Medicine's preselection also uses a separate Admission Score for its four core subjects.

BOKAMOSO now displays a general seven-subject estimate on the published 8-point conversion scale, including Life Orientation, and forces programme-required subjects into the selection where provided. This is not a universal SMU eligibility formula or a final selection score. Every programme must still be checked against its own official subject table, minimum levels, preselection formula, selection phases and capacity limits. The score should not be used to claim admission eligibility until that programme mapping is complete.

Official sources:
- [SMU — Medicine Undergraduate Admission Requirements](https://www.smu.ac.za/schools/medicine/medicine-undergraduate-admission-requirements/)
- [SMU — Dentistry Undergraduate Admission Requirements](https://www.smu.ac.za/schools/oral-health-sciences/oral-health-sciences-undergraduate-admission-requirements/)
- [SMU — Health Care Sciences Undergraduate Admission Requirements](https://www.smu.ac.za/schools/health-care-sciences/health-care-sciences-undergraduate-admission-requirements/)
- [SMU — Pharmacy Undergraduate Admission Requirements](https://www.smu.ac.za/schools/pharmacy/pharmacy-undergraduate-admission-requirements/)
- [SMU — Science and Technology Undergraduate Admission Requirements](https://www.smu.ac.za/schools/science-and-technology/science-and-technology-undergraduate-admission-requirements/)
- [SMU — 2026/2027 Undergraduate Prospectus](https://www.smu.ac.za/students/apply/undergraduate-students/)

Checked: 6 December 2026.


## Sol Plaatje University (SPU) — 2027 APS verification

**Status: General scoring table verified; programme audit remains incomplete.**

The 2027 undergraduate prospectus specifies a six-subject NSC points score and additional contributions for Mathematics, an official-language Home Language and Life Orientation. The base score table awards 8 points for 90–100%, 7 for 80–89%, 6 for 70–79%, 5 for 60–69%, 4 for 50–59%, 3 for 40–49%, 2 for 30–39% and 1 below 30%. Mathematics and an official-language Home Language each receive +2 from 60% and +1 at 50–59%; Life Orientation adds 4 points at 90–100%, 3 at 80–89%, 2 at 60–79% and 1 at 50–59%. The theoretical maximum is 56.

BOKAMOSO now uses the six highest eligible academic subjects, applies the published subject bonuses and counts the separate LO contribution. The prospectus requires English HL at Level 4 or English FAL at Level 5 for all programmes; each programme has additional requirements and selection criteria that still need mapping.

Official prospectus source (2027):
- [SPU Undergraduate Prospectus 2027](https://studies.mycourses.co.za/assets/uploads/prospectuses/sol-plaatje-university-prospectus.pdf)

Official application information:
- [SPU — How to Apply](https://www.spu.ac.za/index.php/how-to-apply/)

Checked: 6 December 2026.

## University of Venda (UNIVEN) — 2027 APS verification

**Status: General scoring formula verified; programme audit remains incomplete.**

The official 2027 undergraduate prospectus states that Life Orientation is excluded, subjects below 40% are not included, and where an applicant has more than seven subjects only the seven highest marks are used. Its scoring table converts percentage results to a decimal point score on a 0–10 per-subject scale (for example, 65% = 6.5 points), giving a theoretical maximum of 70. This differs from older faculty documents that describe a six-subject calculation; the current 2027 institution-wide prospectus is used for the general calculator.

BOKAMOSO now calculates up to seven eligible subjects using percentage ÷ 10, excludes Life Orientation and marks below 40%, and keeps programme-specific subject thresholds separate. Meeting the general score does not guarantee admission.

Official source:
- [UNIVEN 2027 Undergraduate Prospectus](https://www.univen.ac.za/wp-content/uploads/2026/03/2027-Univen-Undergraduate-Prospectus.pdf)

Checked: 6 December 2026.


## Remaining university scoring-method verification — 6 December 2026

The following institutions remain disabled in the calculator because the available official evidence does not yet support one complete, institution-wide 2027 formula. These are deliberate safeguards, not missing-data assumptions.

### Durban University of Technology (DUT)

**General points method configured; programme-specific requirements remain to be mapped.**

The official DUT Study Opportunities 2027 prospectus (published May 2026) gives a separate NSC points table: 80–100% = 7, 70–79% = 6, 60–69% = 5, 50–59% = 4, 40–49% = 3, 30–39% = 2 and 0–29% = 1. It explicitly calculates NSC levels for the top six subjects, excluding Life Orientation because it is not a 20-credit subject. The separate Senior Certificate table on the same page uses different HG/SG values; those values must not be applied to NSC marks. BOKAMOSO now uses the NSC 1–7 scale (maximum 42). Programme-specific subject levels, ranking and selection remain separate.

Sources:
- [DUT Study Opportunities 2027, page 1 (published May 2026)](https://www.dut.ac.za/wp-content/uploads/2026/06/Study-Opportunities-2027.pdf)
- [DUT 2027 Application and Registration Information](https://www.dut.ac.za/student_services/application-and-registration-information-2027-temp/)
- [DUT official Career Leaflets directory](https://www.dut.ac.za/student_services/career_leaflets/)

### University of Fort Hare (UFH)

**General 2027 calculator configured; verify detailed conversion against live calculator before treating every edge case as final.**

The official 2027 UFH admission page exposes a calculator with seven required inputs: first language, second language, Mathematics, Life Orientation and three further subjects. The 2027 Study Guide explicitly states that Life Orientation is capped at Level 4 when calculating APS. The 2026 official General Prospectus publishes the UFH conversion table: 8 points at 90–100%, then 7, 6, 5, 4 and 3 for successive ten-point bands, 2 at 30–39%, and 0 below 30%. This yields six academic subjects plus a maximum four LO points (maximum 52). The 2027 admission page gives the general bachelor minimum of 26 and requires English Level 4+, four other subjects Level 4+, one subject Level 2+ and LO Level 4+.

BOKAMOSO now reflects the seven required fields and the LO cap. Programme-level subject requirements remain separate. The exact current 2027 online calculator result should be used as a regression test before release.

Sources:
- [UFH 2027 Admissions and APS Calculator](https://www.ufh.ac.za/admission)
- [UFH Study Guide 2027](https://dev.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf)

### University of Mpumalanga (UMP)

Official UMP programme information confirms that at least one current programme-specific formula uses seven prescribed subjects and halves the Life Orientation achievement points. Programme admission requirements and subject combinations differ, and the available public 2027 material reviewed does not establish that this formula is the universal UMP calculation for every qualification. BOKAMOSO therefore does not present it as a single general APS formula.

Sources:
- [UMP — Bachelor of Education in Foundation Phase Teaching](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Education/School-of-Early-Childhood-Education/Bachelor-of-Education-in-Foundation-Phase-Teaching.aspx)
- [UMP — 2027 Online Applications](https://www.ump.ac.za/Study-with-us/Application-Process/Online-Applications.aspx)

### University of Zululand (UNIZULU)

**General 2027 scoring method configured; programme-level audit remains incomplete.**

The official UNIZULU 2027 Undergraduate Programmes brochure publishes an 8-point percentage conversion and a worked example that totals six academic subjects while assigning Life Orientation zero. The example includes English, a second language, Mathematics and two sciences plus another academic subject, confirming the six-subject score and LO exclusion. The scale is 8 for 90–100%, 7 for 80–89%, 6 for 70–79%, 5 for 60–69%, 4 for 50–59%, 3 for 40–49%, 2 for 30–39%, and 1 for 10–29%. Faculty-specific entry requirements remain separate.

Sources:
- [UNIZULU Official — 2027 Undergraduate Programmes brochure](https://fliphtml5.com/prrgi/jzqr/)
- [UNIZULU Faculty of Education Undergraduate Handbook 2026](https://www.unizulu.ac.za/wp-content/uploads/2026/01/FEDU-Undergraduate-Handbook-2026.pdf)

### Mangosuthu University of Technology (MUT)

**Status: general numeric calculator remains pending; best-five headline and points matrix are verified.**

The current official MUT admissions page states that faculty point aggregates use the best five subjects and publishes the NSC matrix: 90–100% = 8, 80–89% = 7, 70–79% = 6, 60–69% = 5, 50–59% = 4 and 40–49% = 3. It also requires a diploma pass, at least five Level 4 subjects for diploma study, English at Level 4 and programme-specific subject combinations. The page does not clearly define the universal five-subject pool or state the Life Orientation treatment for every qualification.

The CAO 2027 entry for Diploma in Office Management & Technology explicitly excludes Life Orientation from that programme's additional subject requirements and selection notes. That is evidence for the named programme, not proof that every MUT faculty applies an identical rule. MUT's 2026 first-year prospectus also contains programme-specific six-subject wording, including explicit LO exclusions on selected qualifications. These sources do not justify turning one programme's rule into a universal score. BOKAMOSO therefore keeps MUT's institution-wide numeric calculator disabled until the university clarifies the general subject pool and LO treatment. Programme-specific overrides can be applied only to an exact qualification and intake.

Sources:
- [MUT — Admission Requirements](https://www.mut.ac.za/prospective-students/study-at-mut/admission-requirements/)
- [MUT — Apply and programme requirements](https://www.mut.ac.za/prospective-students/apply/)
- [CAO Handbook 2027](https://cao.ac.za/Download/CAO%20HANDBOOK%202027%20Entry%20web.pdf)
- [MUT First-Year Prospectus 2026](https://www.mut.ac.za/wp-content/uploads/2026/05/MUT-First-Year-Prospectus-2026.pdf)

Checked: 12 December 2026.


## MUT Management Sciences programme discovery entries — 12 December 2026

Two exact programme records have been added to the indicative course catalogue from the current official Management Sciences page. Both are deliberately marked `needsVerification: true`, and the MUT calculator remains pending:
- **National Diploma: Office Management & Technology** — the faculty page lists English Home Language Level 3 or First Additional Language Level 4, any other five accredited subjects, and a 25-point minimum. A pass in typing or Computer Studies is an added advantage.
- **National Diploma: Public Administration** — the faculty page lists English Home Language Level 3 or First Additional Language Level 4, any other five accredited subjects, and a 25-point minimum.

The source page supplies programme-specific entry information and CAO codes (MN-M-OT3 and MN-M-PA3), but it does not publish a complete programme-year selection rule, nor does it settle the university-wide general subject pool and Life Orientation weighting. The application data therefore shows these as programme discovery leads only. The match engine must continue to return **More information needed**; it must not calculate MUT points or issue an eligibility result.

Official source:
- [MUT — Study Management Sciences](https://www.mut.ac.za/prospective-students/study-at-mut/study-management-sciences/) — current programme table and career descriptions.
- [MUT — Admission Requirements](https://www.mut.ac.za/prospective-students/study-at-mut/admission-requirements/) — best-five-subject headline, 8-point bands and general selection caveats.

Checked: 12 December 2026.

## UNIVEN 2027 programme catalogue — initial verified entries

The catalogue now includes 12 UNIVEN programme records based on the 2027 Undergraduate Prospectus. They cover general BA, Development Studies, LLB, Accounting Sciences, Nursing, Nutrition, Sports and Exercise Science, Biokinetics, Recreation and Leisure Studies, Psychology, Computer Science and Environmental Sciences.

The records preserve the published APS and subject-level thresholds. The Psychology entry is withheld from automated eligibility matching because a selection test is required. Environmental Sciences is also withheld because the prospectus wording gives a set of eligible subjects but does not unambiguously express the required combination in a way the current matcher can safely encode. The broad BSc stream is not represented as a single generic course.

Official source:
- [UNIVEN 2027 Undergraduate Prospectus](https://www.univen.ac.za/wp-content/uploads/2026/03/2027-Univen-Undergraduate-Prospectus.pdf)

Checked: 6 December 2026.


## UFH 2027 APS implementation note

The UFH general calculator has been enabled using the official 2027 admission page's seven required fields and the 2027 Study Guide's explicit Life Orientation cap. The six academic subjects are scored on the published UFH 8-point table; Life Orientation is capped at four points. The maximum general score is therefore 52. This implementation must be regression-tested against the live UFH calculator with representative mark combinations before release.

Official sources:
- [UFH 2027 Admissions and APS Calculator](https://www.ufh.ac.za/admission)
- [UFH Study Guide 2027](https://www.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf)
- [UFH General Prospectus 2026 — APS conversion table](https://dev.ufh.ac.za/wp-content/uploads/2026/01/GENERAL-PROSPECTUS-2026.pdf)

Checked: 6 December 2026.


## UNIZULU 2027 APS implementation

Configured the six-subject 2027 score using the official brochure's 8-point conversion. Life Orientation is excluded. Programme-specific thresholds and faculty requirements remain separate and still need to be mapped.

Official source:
- [UNIZULU Official — 2027 Undergraduate Programmes brochure](https://fliphtml5.com/prrgi/jzqr/)

Checked: 6 December 2026.


## MUT 2027 APS implementation — calculator disabled pending confirmation

MUT's current official general admissions page confirms that the points aggregate uses the best five subjects and publishes an 8-point NSC matrix (40–49% = 3 through 90–100% = 8). However, that general page does not explicitly settle Life Orientation treatment for every programme. Some current programme-specific pages explicitly exclude Life Orientation from their own best-six or other programme score calculations, while the current general page says best five. Older general rules also refer to six recognised 20-credit subjects excluding LO. These statements cannot safely be collapsed into one universal formula.

BOKAMOSO therefore records the confirmed best-five headline and points matrix as research evidence, but keeps the numeric MUT calculator disabled until MUT confirms the general 2027 subject pool and LO treatment. Programme-specific rules must override the general method only where the relevant official programme page says so. Do not infer the missing rule from CAO's default table or third-party calculators.

Confirmed:
- Current MUT admissions page: best-five-subject aggregate and the 8-point NSC matrix.
- Current programme pages: some individual qualifications explicitly exclude Life Orientation in their own score conditions; these are programme-specific and not proof of one university-wide rule.
- Older 2026 General Rules: six recognised NSC 20-credit subjects, excluding LO; this differs from the current general page's best-five wording.

Official sources:
- [MUT — Admission Requirements](https://www.mut.ac.za/prospective-students/study-at-mut/admission-requirements/)
- [MUT — Apply and programme requirements](https://www.mut.ac.za/prospective-students/apply/)
- [MUT — 2026 General Rules and Regulations Handbook](https://www.mut.ac.za/wp-content/uploads/2026/01/2026-General-Rules-and-Regulation-Handbook-14-Jan-2026.pdf)

Checked: 6 December 2026.


## DUT 2027 APS implementation

DUT is configured for the official 2027 NSC method: the top six recognised 20-credit subjects, excluding Life Orientation, on the 1–7 scale (maximum 42). The 2027 prospectus's separate Senior Certificate HG/SG table must not be confused with its NSC table. Programme-specific subject thresholds and selection rules remain separate; this general score is not a programme eligibility decision.

Checked: 6 December 2026.


### DUT NSC scale reconciliation — 6 December 2026

An earlier implementation incorrectly applied an 8-point table from a programme leaflet to the institution-wide NSC calculation. The controlling general 2027 Study Opportunities prospectus (page 1) explicitly separates the Senior Certificate HG/SG conversion from the NSC conversion. For NSC applicants, the published top band is 80–100% = 7, and the top six 20-credit subjects are counted with Life Orientation excluded. BOKAMOSO has been corrected to the NSC 1–7 scale, maximum 42. The older/specific leaflet table must not override the current 2027 general NSC table without a clearly documented programme-specific exception.

Source: [DUT Study Opportunities 2027, page 1](https://www.dut.ac.za/wp-content/uploads/2026/06/Study-Opportunities-2027.pdf)

## UNIZULU 2027 programme catalogue additions

Added 16 UNIZULU undergraduate programme records from the official 2027 Undergraduate Programmes brochure. Entries include Humanities and Social Sciences programmes, Education programmes and selected Commerce programmes. Programme-specific APS minima and subject requirements are recorded where clearly stated.

Three entries are deliberately marked for manual verification before automated eligibility conclusions: Social Work (different English HL/FAL thresholds), BEd Foundation Phase (different Mathematics/Mathematical Literacy thresholds), and any qualification whose additional faculty rules are not fully expressible by the current subject matcher. These entries remain visible as indicative programme information and should not be treated as a final admission decision.

Official source:
- [UNIZULU Official — 2027 Undergraduate Programmes brochure](https://fliphtml5.com/prrgi/jzqr/)

Checked: 6 December 2026.


### UNIZULU six-subject confirmation

The six-subject count is explicitly stated in UNIZULU's official "Applying to Study" guide: points are calculated on the best six subjects excluding Life Orientation. The 2027 brochure supplies the current 8-point conversion table and a worked example. This supports the six-subject configuration already implemented.

Source:
- [UNIZULU — Applying to Study](https://www.unizulu.ac.za/wp-content/uploads/2022/10/ApplyingToStudy.pdf)


## University of Pretoria (UP) — 2027 APS method verification

**Status: General APS method verified; programme audit remains incomplete.**

The University of Pretoria's official 2027 admission regulations confirm that the APS for NSC/IEB applicants is calculated from six recognised 20-credit subjects. Life Orientation is a 10-credit subject and is excluded. The published conversion is: 80–100% = 7; 70–79% = 6; 60–69% = 5; 50–59% = 4; 40–49% = 3; 30–39% = 2; and 0–29% = 1. The maximum general APS is 42.

The 2027 regulations also state that applicants must meet the specific subject and achievement-level requirements for their chosen programme, and that meeting minimum requirements does not guarantee admission. Grade 11 results are used for conditional admission; final admission depends on final school-year results.

BOKAMOSO's configured UP method (six recognised subjects, excluding Life Orientation, on the standard 1–7 scale) is consistent with this published general formula. This verification does not complete the programme audit: each qualification still needs its exact APS threshold, English and Mathematics/Mathematical Literacy rules, compulsory subjects, selection criteria and any programme-specific exceptions checked against the relevant 2027 table.

Official 2027 sources:
- [UP 2027 Faculty of Veterinary Science brochure — Admission Regulations, page 4](https://drupalwebprod-files.up.ac.za/Public/2026-02/2027%20Vet%20Science%20Brochure.pdf)
- [UP 2027 Faculty of Theology and Religion brochure — Admission Regulations, page 3](https://drupalwebprod-files.up.ac.za/Public/2026-03/Undergraduate%20Brochure%202027%20-%20Theology%20and%20Religion_Feb%202026.pdf)

Checked: 6 December 2026.


### DUT general NSC method verified — 6 December 2026

Official 2027 source: the DUT Study Opportunities 2027 prospectus, published May 2026, page 1. The NSC points table is 1–7 (80–100% = 7; 70–79% = 6; 60–69% = 5; 50–59% = 4; 40–49% = 3; 30–39% = 2; 0–29% = 1). The same page states that the top six NSC subjects are used and Life Orientation is excluded because it is not a 20-credit subject. The separate Senior Certificate HG/SG table is not the NSC scale. The general method is verified; individual programme requirements and selection criteria remain incomplete.

Source: [DUT Study Opportunities 2027, page 1](https://www.dut.ac.za/wp-content/uploads/2026/06/Study-Opportunities-2027.pdf)


## UMP general APS rule — seven-subject structure verified; scoring weight remains programme-dependent

The official 2026 UMP Almanac (General Rule G.2.2, printed page 97) states that the seven NSC subjects are prescribed by programme. The four compulsory subjects include Life Orientation, Mathematics or Mathematical Literacy, and two languages (one must be English); the remaining three subjects are electives, subject to each qualification's requirements. The Almanac says admission uses the subjects taken and their achievement levels to calculate APS, but its general rule does not specify one universal Life Orientation points weight.

The official BEd Foundation Phase admissions page makes a programme-specific rule explicit: use the prescribed seven subjects, divide the Life Orientation achievement rating by two, and where more than three electives were taken, count the four compulsory subjects plus the best three electives. This is valid evidence for BEd Foundation Phase only. It must not be generalised to all UMP programmes.

BOKAMOSO therefore keeps the university-wide UMP calculator disabled. Programme-level logic can be added only when the exact qualification's current official page or prospectus establishes its full points scale, subject set and any LO weighting.

The official UMP 2027 online-application page states that undergraduate applications opened on 1 June 2026 and closed on 30 November 2026. That undergraduate deadline had passed by this audit date; do not imply that the 2027 undergraduate application window is still open.

Official sources:
- [UMP 2026 Almanac](https://www.ump.ac.za/getattachment/Study-with-us/Almanac/UMP-Almanac-2026.pdf.aspx?lang=en-US)
- [UMP BEd Foundation Phase admission requirements](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Education/School-of-Foundation-Phase-Teaching/Bachelor-of-Education-in-Foundation-Phase-Teaching)
- [UMP 2027 Online Applications](https://www.ump.ac.za/Study-with-us/Application-Process/Online-Applications)

Checked: 12 December 2026.


## UMP programme-specific scoring clarification — BEd Foundation Phase (12 December 2026)

A fresh check of UMP's current official programme page confirms a qualification-specific rule that should not be generalised to the university's other degrees and diplomas:

- The BEd Foundation Phase page says to use the prescribed seven NSC subjects.
- Life Orientation's achievement rating is divided by two in this programme's APS calculation.
- Where a learner has more than the minimum three electives, the four compulsory subjects and the three best electives are used.
- The page publishes a minimum APS of 26 with Mathematics or 27 with Mathematical Literacy.
- Its subject table lists minimum levels for the language of teaching and learning, another recognised language, Life Orientation, and Mathematics or Mathematical Literacy. The visible table should be checked directly when encoding each individual subject condition; do not infer that meeting the APS alone is sufficient.
- UMP states that minimum statutory entry requirements do not guarantee admission.

**Implementation decision:** keep UMP's university-wide calculator disabled. This page supports a BEd Foundation Phase-specific scoring exception only. It does not establish a universal UMP Life Orientation weighting or subject-selection rule for other qualifications. The programme page is live and current at the time checked, but it does not explicitly identify itself as a 2027 prospectus; treat the programme rule as official published evidence requiring an academic-year confirmation before attaching it to a 2027 eligibility decision.

Official sources:
- [UMP — Bachelor of Education in Foundation Phase Teaching](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Education/School-of-Foundation-Phase-Teaching/Bachelor-of-Education-in-Foundation-Phase-Teaching)
- [UMP — 2026 Almanac and General Rules](https://www.ump.ac.za/getattachment/Study-with-us/Almanac/UMP-Almanac-2026.pdf.aspx?lang=en-US) (general NSC structure; 2026 document, not a substitute for 2027 programme rules)
- [UMP — 2027 Online Applications](https://www.ump.ac.za/Study-with-us/Application-Process/Online-Applications)

Checked: 12 December 2026. No general UMP APS method enabled by this finding.


## Implementation audit finding — MUT general APS guard (12 December 2026)

A code review found that `src/lib/aps.ts` contained a dormant `mut` calculation that assumed Life Orientation was excluded and selected the best five subjects. That assumption was stronger than the current official evidence: MUT's general admissions page confirms a best-five headline and an 8-point matrix, but does not settle the universal subject pool or Life Orientation treatment across all programmes. The university directory correctly keeps MUT's general method pending, so the dormant calculation could not be reached through the current directory record; nevertheless, leaving an unsupported implementation in place created a future regression risk if the method were enabled accidentally.

**Correction committed:** the `mut` branch now returns an incomplete/pending result with an explanation and does not calculate points. Programme-specific requirements remain independently auditable and must not be conflated into a general formula.

The university directory now sets MUT's APS `max` to **0** while its method is pending. This avoids leaving a misleading numeric maximum in the result model when the score is withheld. UMP remains pending with the same zero-maximum safeguard. The institution-data CI validator now checks that each configured method exists in the computeAps switch, that method names belong to the declared method set, and that pending methods have a zero maximum, pending/disabled explanatory copy and an explicit unresolved status. MUT and UMP are explicitly guarded as pending until the university-wide rules are resolved.


Evidence:
- MUT official general admissions page: https://www.mut.ac.za/prospective-students/study-at-mut/admission-requirements/
- MUT official Office Technology programme page: https://www.mut.ac.za/faculty-of-management-sciences/department-of-office-technology/
- MUT official Management Sciences programme listings: https://www.mut.ac.za/prospective-students/study-at-mut/study-management-sciences/

The Office Management & Technology page explicitly excludes Life Orientation for that named programme. This is a programme-specific rule, not proof of a universal MUT formula.

Checked: 12 December 2026.


## APS input-integrity safeguards and regression tests — 12 December 2026

A runtime review found that malformed marks could be silently discarded while the remaining marks still produced a complete-looking APS, and duplicate subject rows could be counted more than once by six- or seven-subject methods.

**Correction committed:**
- `computeAps` now withholds the score when an entered mark is not a finite percentage from 0 to 100.
- Repeated entered marks for the same canonical subject now withhold the score instead of allowing that subject to contribute twice.
- `bestIn` and `matricPassType` also fail closed when the profile contains invalid or duplicate entered marks, preventing those helper calculations from using a compromised profile.
- A recorded 0% remains a valid mark; an empty field remains unentered.
- Institutions whose general APS method is pending are rejected before mark calculations and continue to return no numeric score.

Four regression tests were added using Node's built-in test runner and wired into `.github/workflows/validate.yml` as `npm run test:aps`. The tests cover valid zero marks, duplicate subjects, out-of-range marks and pending institution methods.

**Validation:** GitHub Actions run [#546](https://github.com/Thamsanqa-Ntlathi/BOKAMOSO/actions/runs/48981376359) passed on commit `4307bf3fd03467b202fee479ed01dfc5e26854ef`. The run passed all three data validators (26 universities, 50 TVET colleges, 102 university course records with 29 intentionally held for verification, and 1,830 TVET programme listings across 24 colleges), all four APS tests, ESLint, TypeScript and the production build.

This change strengthens input integrity; it does not change any university's published scoring formula, verify new programme requirements, or enable the pending MUT/UMP calculators.


## Dependency security triage — 12 December 2026

A read-only CI audit was added so dependency risk is visible on every validation run. The report groups npm audit's vulnerability count by affected package entry; the 17 findings are **not** a count of unique CVE/GHSA advisories.

**Recorded package-level result:** 17 vulnerable package findings — 1 critical, 12 high, 3 moderate and 1 low.

The highest-risk dependency entries include:
- `cross-spawn@7.0.6` (transitive, development tooling via ESLint), critical; npm reports three Windows command/argument-injection advisory entries.
- `vite@7.3.0` (direct development dependency), high.
- `postcss@8.5.6` (direct development dependency), high.
- `zod@4.3.5` (direct runtime dependency), high.
- `lodash@4.17.21` (transitive runtime dependency brought in by Recharts), high.

Other affected transitive dependencies in the lockfile include brace-expansion, flatted, js-yaml, minimatch, nanoid, picomatch, rollup, source-map-js, @humanfs/node, ajv, postcss-selector-parser and @babel/core. The CI report includes advisory titles, GitHub advisory references, affected ranges and direct/transitive classification.

A non-mutating `npm audit fix --dry-run --json` preview on CI proposed 40 package changes, one addition and two removals. Examples include cross-spawn 7.0.6 → 7.1.2, Vite 7.3.0 → 7.3.8, PostCSS 8.5.6 → 8.5.35 and Zod 4.3.5 → 4.6.7. The preview reported no dependency or lockfile changes were applied. These are proposed compatible-range changes, not yet an applied or post-upgrade verified fix. No `--force` upgrade was used.

The audit helper is `scripts/report-dependency-audit.mjs`, invoked by `npm run audit:deps` in CI. npm documents `npm audit fix --dry-run --json` as the way to preview install changes without applying them. The package upgrades remain a separate security-review task; apply them only in a controlled change followed by a fresh audit, full validation and production build.

**Release note:** npm audit reports vulnerabilities in the dependency tree; the presence of a package advisory does not by itself demonstrate that a vulnerable code path is reachable in the deployed browser app. Runtime and build-tool findings are kept distinguishable in the report.


## Dependency security triage — 12 December 2026

A read-only CI audit was added so dependency risk is visible on every validation run. The npm audit count is grouped by affected package entry; the 17 findings are not a count of unique CVE/GHSA advisories.

Recorded package-level result: 17 vulnerable package findings — 1 critical, 12 high, 3 moderate and 1 low.

Highest-priority entries include:
- cross-spawn@7.0.6 (transitive development dependency via ESLint), critical; npm reports three Windows command/argument-injection advisory entries.
- vite@7.3.0 (direct development dependency), high.
- postcss@8.5.6 (direct development dependency), high.
- zod@4.3.5 (direct runtime dependency), high.
- lodash@4.17.21 (transitive runtime dependency via Recharts), high.

Other affected transitive dependencies in the lockfile include brace-expansion, flatted, js-yaml, minimatch, nanoid, picomatch, rollup, source-map-js, @humanfs/node, ajv, postcss-selector-parser and @babel/core. The CI report prints advisory titles, GitHub advisory references, affected ranges and direct/transitive classification.

A non-mutating npm audit fix --dry-run --json preview on CI proposed 40 package changes, one addition and two removals. Examples include cross-spawn 7.0.6 to 7.1.2, Vite 7.3.0 to 7.3.8, PostCSS 8.5.6 to 8.5.35 and Zod 4.3.5 to 4.6.7. The preview reported that no dependency or lockfile changes were applied. These are proposed compatible-range changes, not an applied or post-upgrade verified fix. No force upgrade was used.

The report helper is scripts/report-dependency-audit.mjs, invoked by npm run audit:deps in CI. npm documentation describes audit fix --dry-run --json as a way to preview install changes without applying them. Package upgrades remain a separate security-review task; apply them only in a controlled change followed by a fresh audit, full validation and production build.

Release note: npm audit identifies vulnerable dependency entries; a package advisory by itself does not demonstrate that the vulnerable code path is reachable in BOKAMOSO's deployed browser application. Runtime and build-tool findings remain distinguishable in the CI report.

## WSU two-language APS correction — 12 December 2026

A targeted code review found that the WSU calculator located English and then searched for the first Home Language or First Additional Language without excluding English. When English was the highest-scoring language subject, the same subject could fill both language slots. With six other marks present, the calculator could therefore label a profile complete even though the required second language had not been entered.

The WSU selection now explicitly chooses a non-English language from the complementary Home Language / First Additional Language category. For example, an English First Additional Language result must be paired with a non-English Home Language result, rather than another First Additional Language mark. This preserves the verified six-subject structure: English, one complementary second language, and four additional eligible subjects, with Life Orientation excluded. No points bands or programme admission thresholds were changed.

Three runtime regression tests were added: English alone cannot satisfy both language slots; the complementary language category completes the six-subject score; and two First Additional Language results cannot be treated as a Home Language plus First Additional Language pair. GitHub Actions run #608 passed the WSU tests, APS tests, course-matching tests, institution and TVET validators, ESLint, TypeScript and production build.

## APS verification follow-up — 12 December 2026

This follow-up records a fresh check of the two institutions still marked pending in the general APS directory. It does not enable either calculator: the evidence is useful, but neither institution currently has a single complete, unambiguous university-wide 2027 rule in the material reviewed.

### Mangosuthu University of Technology (MUT)

**Decision: keep the general numeric calculator disabled.**

Freshly checked MUT's current official Admission Requirements page. It explicitly says that the points aggregate is calculated from the **best five subjects** and publishes an NSC conversion of 3 points for 40–49%, 4 for 50–59%, 5 for 60–69%, 6 for 70–79%, 7 for 80–89% and 8 for 90–100%. However, the page does not clearly state the general subject pool or settle Life Orientation treatment.

The official Apply page and individual faculty/programme pages show qualification-specific subject conditions and totals. The 2026 General Rules handbook, meanwhile, says six recognised NSC 20-credit subjects are required and excludes Life Orientation. That older general rule conflicts with the current page's best-five headline. The 2026 prospectus is useful historical programme evidence, but it is not a universal 2027 formula.

**Implementation decision:** retain `method: 'pending'`; do not silently choose best five or best six, and do not infer LO treatment. Use programme-specific points only where the exact current qualification page or prospectus states the subject count and treatment clearly. The published point-band table can be retained as source evidence, not used to produce a general learner total until the subject-selection rule is confirmed.

Sources checked:
- MUT current Admission Requirements: https://www.mut.ac.za/prospective-students/study-at-mut/admission-requirements/
- MUT Apply and programme requirements: https://www.mut.ac.za/prospective-students/apply/
- MUT 2026 General Rules and Regulations Handbook: https://www.mut.ac.za/wp-content/uploads/2026/01/2026-General-Rules-and-Regulation-Handbook-14-Jan-2026.pdf
- MUT 2026 First-Year Prospectus: https://www.mut.ac.za/wp-content/uploads/2026/05/MUT-First-Year-Prospectus-2026.pdf

### University of Mpumalanga (UMP)

**Decision: keep the university-wide calculator pending; preserve programme-specific rules.**

The official UMP 2026 Almanac describes APS as based on the prescribed subjects for the qualification. It states that where more than seven NSC subjects are presented, the four compulsory subjects for the programme plus the best three other subjects are counted. Its NSC subject structure includes Life Orientation and either Mathematics or Mathematical Literacy, as well as two languages (one English). The exact prescribed set depends on the qualification.

A current official UMP Bachelor of Education in Foundation Phase Teaching page explicitly says that the seven prescribed subjects are used and the Life Orientation achievement rating is divided by two. This is direct evidence for that qualification, not proof that the same weighting applies to every UMP programme. The official 2027 online application page confirms the 2027 cycle but does not publish a university-wide APS conversion table.

**Implementation decision:** retain `method: 'pending'` for the general UMP calculator. Record the seven-subject / half-LO rule only against the specific BEd Foundation Phase programme, after its current programme requirements have been represented in the course catalogue. Do not generalise it to other UMP qualifications.

Sources checked:
- UMP 2026 Almanac: https://www.ump.ac.za/getattachment/Study-with-us/Almanac/UMP-Almanac-2026.pdf.aspx?lang=en-US
- UMP BEd Foundation Phase admission requirements: https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Education/School-of-Foundation-Phase-Teaching/Bachelor-of-Education-in-Foundation-Phase-Teaching
- UMP 2027 Online Applications: https://www.ump.ac.za/Study-with-us/Application-Process/Online-Applications

### Audit outcome

- MUT: current best-five headline and point bands confirmed; subject count / LO rule remains unresolved. No formula change.
- UMP: seven prescribed subjects and half-LO weighting confirmed for BEd Foundation Phase only; no university-wide formula established. No formula change.
- Both institutions remain safely withheld from general numeric APS output. This is an intentional accuracy safeguard, not an implementation omission.
