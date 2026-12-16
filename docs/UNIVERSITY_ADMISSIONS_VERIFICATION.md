# University admissions verification register

**Last reviewed:** 16 December 2026  
**New prospectus cycle reviewed:** 2027

This register separates a university-wide APS formula from qualification-specific subject conditions. A calculator score is not an admission offer. Places may be limited, and universities may apply selection, assessment, portfolio, medical, campus or other conditions.

## National Senior Certificate and higher-education pass estimates

The results page also estimates the learner's national pass/access pattern separately from any university APS. This follows the Department of Basic Education's 2025 NSC pass-requirements summary:

- NSC: 40% in Home Language, two other subjects at 40%, three other subjects at 30%, and at least six of seven subjects passed.
- Higher Certificate access: 40% in Home Language, 30% in the institution's language of learning and teaching (LOLT), two other subjects at 40%, three other subjects at 30%, and at least six of seven passed.
- Diploma access: 40% in Home Language, three other subjects at 40% (excluding Life Orientation), 30% in the institution's LOLT, one other subject at 30%, and at least six of seven passed.
- Bachelor's Degree access: 40% in Home Language, four other subjects at 50% (excluding Life Orientation), 30% in the institution's LOLT, one other subject at 30%, and at least six of seven passed.

Implementation note: the app can identify Home Language from the learner's entered subject key, but it currently uses the learner's English mark as a proxy for the institution's LOLT. Institutions may teach in another language, so learners should verify the LOLT requirement for their intended institution. The pass estimate is informational and does not replace an official NSC result or the university's qualification-specific rules. The Bachelor's check requires four other subjects at 50% and all five remaining academic subjects (excluding Home Language and Life Orientation) at 30% or higher, which represents the separate 30% subject condition as well as the 6-of-7 pass count.

Official source: [Department of Basic Education, 2025 Director-General Technical Briefing — NSC Pass Requirements, page 44](https://www.education.gov.za/Portals/0/Documents/Reports/2025%20DG%20Technical%20Briefing%20NSC.pdf?ver=2026-01-12-191524-000#page=44).

## Current APS coverage

The directory lists all 26 public universities. Twenty-one APS methods are active and five remain pending. Eight methods were already present in the original prototype and have not all been re-audited against the 2027 publications in this pass. The thirteen additional methods below were added or substantially updated using current institutional material and 2027-cycle information where available.

### Cape Peninsula University of Technology (CPUT) — three APS methods

The CPUT 2027 prospectus expressly excludes Life Orientation and defines three calculations:

- Method 1: add the six highest percentages, including programme-required subjects, then divide by 10. Maximum 60.
- Method 2: add English, Mathematics multiplied by two, Physical Sciences multiplied by two, and the next-highest subject; divide by 10. Maximum 60.
- Method 3: add English, Mathematics multiplied by two, Accounting multiplied by two, and the next three subjects; divide by 10. Maximum 80.

Implementation: `cputBest6`, `cputMathScience` and `cputMathAccounting`. Method 1 is the default general CPUT calculation. Individual courses select Method 2 when the prospectus specifies it. The Method 3 calculation is present in the scorer, but the current programme catalogue does not yet assign an accountancy record to it: the different Mathematics, Mathematical Literacy and Accounting admission routes need further formula-by-route verification before that course is enabled.

Programme records added from the prospectus include Applied Sciences, Environmental Health, Engineering, Agriculture, Environmental Management, Horticulture, Nature Conservation, Mathematical Sciences, Food Science and Maritime Studies. APS thresholds can differ by Mathematics route. Where a weighted method requires a specific subject that the learner has not entered, the score is marked incomplete rather than substituting a different subject or inventing a weighting.

Some requirements cannot yet be fully tested from the CAPS subject selector. For example, CPUT lists certain technical engineering subject combinations that are not all represented as separate CAPS fields. Those courses display a manual-review status rather than a qualification claim.

Source: [CPUT 2027 Prospectus](https://assets.apply.org.za/u-files/Prospectuses/CPUT2027.pdf), APS calculation on the opening programme-information pages and the faculty admission tables. CPUT states that meeting minimum requirements does not guarantee admission.

### University of Limpopo (UL) — six-subject NSC 1–7 score

The 2027 undergraduate prospectus describes a six-subject score using recognised 20-credit subjects, with Life Orientation excluded. The bands are 7 for 80–100%, 6 for 70–79%, 5 for 60–69%, 4 for 50–59%, 3 for 40–49%, 2 for 30–39% and 1 for 0–29%.

Implementation: `top6Standard7`, maximum 42. For programme matches, listed compulsory subjects are brought into the six before the remaining highest marks are selected.

Programme records entered include Accountancy, Human Resource Management, Business Management, Economics, BAdmin and LLB, including listed extended routes. The LLB language alternative is represented with separate English Home Language and First Additional Language thresholds.

Source: [UL 2027 Undergraduate Prospectus](https://www.ul.ac.za/wp-content/uploads/2025/03/Undergraduate-Prospectus-2027.pdf), APS explanation and Management & Law admission tables.

### University of South Africa (Unisa) — general six-subject NSC 1–7 score

Unisa's general admissions information uses six recognised 20-credit subjects and excludes Life Orientation. The general score uses the standard NSC 1–7 scale, maximum 42. Qualification pages separately state an APS/AS and qualification-specific subject thresholds.

Implementation: `top6Standard7`, maximum 42. Nine qualification records have been added:
- Diploma in Chemical Engineering (90130), Civil Engineering (90137), Electrical Engineering (90138), Industrial Engineering (90136), Mechanical Engineering (90132) and Mining Engineering (90140): APS/AS 18. The NSC Diploma endorsement route requires English, Mathematics or Technical Mathematics (not Mathematical Literacy), and Physical Science or Technical Science at rating 4 (50%).
- Diploma in Accounting Sciences (98200): APS/AS 18; 50% in the language of teaching and learning and 40% Mathematics or 50% Mathematical Literacy.
- Diploma in Information Technology (98806): APS/AS 18; 50% in the language of teaching and learning and 50% Mathematics.
- Bachelor of Science in Computing (98906): APS/AS 20; Degree endorsement, 50% in language of teaching and learning and Mathematics, plus CAT or IT at rating 4. Physical or Technical Science is additionally needed where the selected curriculum includes Physics or Chemistry.

English is used as a proxy for the language of teaching and learning; this must be confirmed against the learner's intended route. Records are flagged for manual review when the statutory NSC endorsement or an alternative N4, NC(V), Higher Certificate or curriculum-specific route must be checked. The numeric result is therefore not an admission guarantee.

Sources: [Unisa General Admission Requirements](https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/General-admission-requirements/?P_XSLFile=unisa/lms.xsl); [Unisa official qualification catalogue](https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/All-qualifications); [Chemical Engineering](https://w2.unisa.ac.za/CW/SITES/CORPORAT/DEFAULT/APPLY_FO/UNDERGRA/QUALIFIC/ALL_QUAL/DIPLO-23.HTM); [Civil Engineering](https://mobi.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/All-qualifications/Diploma-in-Civil-Engineering-(90137)); [Electrical Engineering](https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/All-qualifications/Diploma-in-Electrical-Engineering-(90138)); [Industrial Engineering](https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/All-qualifications/Diploma-in-Industrial-Engineering-(90136)); [Mechanical Engineering](https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/All-qualifications/Diploma-in-Mechanical-Engineering-(90132)); [Mining Engineering](https://mobi.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/All-qualifications/Diploma-in-Mining-Engineering-(90140)); [Accounting Sciences](https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/All-qualifications/Diploma-in-Accounting-Sciences-(98200)); [Information Technology](https://m.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/All-qualifications/Diploma-in-Information-Technology-(98806-%E2%80%93-ITE)); [BSc Computing](https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/All-qualifications/Bachelor-of-Science-in-Computing-(98906-%E2%80%93-COM)).

### Vaal University of Technology (VUT) — six-subject NSC 1–8 score

The VUT 2027 minimum-admission document uses a six-subject score excluding Life Orientation and includes an 8-point top band for results of 90% or higher. Qualification-specific compulsory subjects and thresholds are checked separately.

Implementation: `top6Standard8`, maximum 48. Programme-required subjects are included in the six before the remaining highest entered subjects are selected.

Programme records entered include Mechanical Engineering, Information Technology and related extended routes. Subject alternatives such as Mathematics/Technical Mathematics and Mathematics Literacy have distinct minimum thresholds where published.

Source: [VUT 2027 Undergraduate Minimum Admission Requirements](https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf).

### Walter Sisulu University (WSU) — Category 1 + Category 2 score

The WSU 2027 information brochure describes six subjects, excluding Life Orientation. Category 1 comprises English and one other language. Category 2 comprises four remaining subjects; programme-required subjects must be included in these four. The NSC conversion uses an 8-point scale.

Implementation: `wsu`, maximum 48. The scorer selects English and the strongest entered second language, then the four highest remaining subjects, prioritising programme-required subjects. Missing language inputs or compulsory subjects leave the estimate incomplete.

Programme records entered include Diplomas in Electrical and Mechanical Engineering and the LLB. The engineering extended-route conditions are described in the course notes rather than simplified into invented percentage cut-offs.

Source: [WSU 2027 Undergraduate Information Brochure and Admission Requirements](https://www.wsu.ac.za/media/attachments/2026/05/27/2027-information-brochure-admission-requirements.pdf), APS and qualification tables.

### University of the Free State (UFS) — six academic subjects plus a Life Orientation point

The UFS 2027 undergraduate prospectus assigns points to six academic subjects. A subject below 30% receives no points. Life Orientation contributes one point from 60% upwards; the maximum is 49.

Implementation: `ufs`, maximum 49. The six academic subjects are selected with programme-required subjects prioritised, and Life Orientation is scored separately. The current catalogue includes science, engineering, IT, agriculture and humanities programmes. Some are explicitly subject to selection; those conditions remain in the course notes and should be checked with UFS.

Source: [UFS 2027 Undergraduate Prospectus](https://www.ufs.ac.za/docs/librariesprovider44/undergraduate/ufs---ug-prospectus-2027---jan.pdf), admission-point explanation and qualification tables.

### Tshwane University of Technology (TUT) — NSC level-point score

The TUT 2027 publications explicitly exclude Life Orientation and any subject at NSC achievement level 1 from APS calculation. The published conversion maps levels 2–7 to 2–7 points. The 2027 guide requires at least six subjects, including English and programme-specific subjects.

Implementation: `tut`, maximum 42. Bokamoso currently sums the six highest eligible subjects after excluding Life Orientation and results below 30%. Important caveat: TUT's official guide confirms the exclusions and the minimum six-subject rule, but does not state the best-six selection rule in one explicit sentence for applicants who have more than six eligible subjects. For profiles with extra subjects, confirm the selection rule with TUT before relying on the estimate.

The 22 TUT programme entries currently cover Engineering & the Built Environment and Science options. They are matched against each programme's published minimum subject levels and APS.

Sources: [TUT 2027 General Information for First-Year Enrolment](https://www.tut.ac.za/media/tshwane-interim/site-content/documents/2027-General-Information-for-First-Year-Enrolment.pdf) and [TUT 2027 Prospectus](https://assets.apply.org.za/u-files/Prospectuses/TUT2027.pdf).

### Central University of Technology (CUT) — six best subjects plus Life Orientation

The CUT Calendar 2026 describes the NSC/IEB calculation as the six best academic subjects plus one Life Orientation point. The current CUT Admission Points page, uploaded on 30 October 2026, confirms the 8-point academic conversion bands (2 points from 30–39%, rising to 8 points at 90–100%), a maximum of one Life Orientation point regardless of the percentage, a general minimum of 27 points, and 50% in English as a general requirement. Applicants with 22–26 points may be considered for a selection or potential assessment, depending on space and programme.

Implementation: `cut`, maximum 49 (six academic subjects × 8 points, plus 1 Life Orientation point). Bokamoso adds the six highest eligible NSC academic subject scores and one point when an LO mark has been entered. Marks below 30% are assigned zero because the current published conversion table starts at 30%. An incomplete score is not used for course eligibility until six academic subjects and the LO mark are present.

Currency caveat: the CUT web page is the current admission-points page for the 2027 application cycle, but it does not restate the six-best selection rule in the same section. The six-best rule is taken from the official 2026 Calendar. Treat the total as a current-source estimate and confirm the subject-selection rule with CUT if the 2027 course calculator or faculty guide specifies a different combination. CUT's detailed programme catalogue has not yet been added to Bokamoso; subject subminimums, selection tests, portfolios and campus-specific conditions must be checked against each programme.

Sources: [CUT current Admission Points page](https://www.cut.ac.za/admission-points-ap), especially the NSC weighting scale and Life Orientation guidance; [CUT Calendar 2026](https://cms.cut.ac.za/Files/Froala/eb2a99cd-f346-42c9-9aae-3598ecd7dfab.pdf#page=137), section 8.1; [CUT Course Calculator](https://www.cut.ac.za/Course-calculator).

### University of Fort Hare (UFH) — seven NSC subjects with Life Orientation capped

UFH's official General Prospectus 2026 states that APS points are allocated to each of the seven NSC subjects and added together. The university conversion is 0 points for 0–29%, 2 for 30–39%, 3 for 40–49%, 4 for 50–59%, 5 for 60–69%, 6 for 70–79%, 7 for 80–89%, and 8 for 90–100%. Life Orientation is included but capped at four APS points. The 2027 Undergraduate Study Guide confirms programme-specific subject requirements and lists Life Orientation in the relevant faculty tables; it also states the LO cap for Management and Commerce degrees.

Implementation: `ufh`, maximum 52 (six academic NSC subjects at up to eight points each, plus up to four Life Orientation points). The calculator uses six academic marks and the Life Orientation mark. UFH's general rule says each of the seven NSC certificate subjects counts; it does not define how an eighth or later academic subject should be selected in the pages checked. Therefore Bokamoso preserves the six academic subjects in the learner's entry order but marks the score incomplete when more than six academic marks are entered. No course can be labelled as meeting the recorded minimums until the exact seven certificate subjects are unambiguous.

Twenty-six 2027 qualification records were added from the current study guide. They include Education specialisations, LLB and extended LLB, BCom and extended routes, Public Administration, Health Sciences, BA, BSc and Agriculture options. Programme-specific APS thresholds and subject minimums are modelled where the tables are explicit. UFH states that applicants meeting minimums remain subject to merit-based selection and may be asked to complete an interview, aptitude test, portfolio or written presentation; the programme cards therefore carry a manual-review condition.

Sources: [UFH 2027 Undergraduate Study Guide](https://dev.ufh.ac.za/wp-content/uploads/2026/06/Study-Guide-2027.pdf), faculty admission tables; [UFH General Prospectus 2026](https://dev.ufh.ac.za/wp-content/uploads/2026/01/GENERAL-PROSPECTUS-2026.pdf), General Rules for Undergraduate Qualifications, clauses 3.5.3–3.5.6 and Table 1 (printed pages 22–23).

### Nelson Mandela University (NMU) — six-subject Applicant Score

NMU's 2027 Undergraduate Programmes Z-card says its Applicant Score (AS) is the sum of six NSC 20-credit subject percentages, with Life Orientation excluded. The six must include Home Language, First Additional Language, and Mathematics, Mathematical Literacy or Technical Mathematics. When an applicant has eight or more subjects, the three compulsory subjects, any subject required by the selected programme, and the next-highest results are used up to six subjects. The maximum is 600. Applicants from quintile 1–3 schools with 50% or higher in Life Orientation may receive an additional 7 points.

Implementation: `nmu`, maximum 600. The calculator selects a Home Language, a First Additional Language, and one Mathematics option, then includes programme-required subjects before filling the remaining places from the highest results. Life Orientation and Advanced Programme subjects are excluded. Because Bokamoso does not collect school quintile, the optional 7-point quintile 1–3 bonus is explained but not automatically applied.

Thirteen qualification records are included from the 2027 Z-card: Bachelor of Engineering Technology (Mechanical, Civil, Electrical and Industrial); three Diploma in IT routes; BSc (Applied Mathematics, Mathematics, Computer Science, Mathematical Statistics and Physics); BCom (Computer Science and Information Systems); BCom (Accounting); BCom: General (Accounting); MBChB; and BPharm. The subject-specific minimum AS differs by Mathematics route where the Z-card supplies separate columns. MBChB and BPharm are flagged for departmental selection, and the Z-card notes that these programmes close earlier than many other qualifications.

Official source: [Nelson Mandela University Undergraduate Programmes 2027 Z-card](https://www.mandela.ac.za/getmedia/29267715-7b08-41cc-80ed-e23dde7772ec/NMU-Z-CARD-UNDERGRAD-PROGRAMME_DIGITAL-FA?disposition=attachment), Applicant Score calculation on page 1 and minimum admission requirement tables.

### Nelson Mandela University (NMU) — six-subject Applicant Score

NMU's 2027 Undergraduate Programmes Z-card states that the Applicant Score (AS) is the sum of six NSC 20-credit subject percentages, with Life Orientation excluded. The six must include Home Language, First Additional Language, and Mathematics, Mathematical Literacy or Technical Mathematics. For applicants with eight or more subjects, the three compulsory subjects, any subject required by the selected programme, and the next-highest results are included up to six. The maximum is 600. Applicants from quintile 1–3 schools who attain at least 50% in Life Orientation may receive an additional 7 points.

Implementation: `nmu`, maximum 600. The calculator selects one Home Language, one First Additional Language and one Mathematics option, then includes programme-required subjects before filling remaining places with the highest marks. Life Orientation and Advanced Programme subjects are excluded. The optional 7-point quintile 1–3 bonus is documented but not automatically applied because Bokamoso does not collect school-quintile information.

Thirteen 2027 qualification records have been added: four Bachelor of Engineering Technology routes (Mechanical, Civil, Electrical and Industrial); three Diploma in Information Technology routes; BSc (Applied Mathematics, Mathematics, Computer Science, Mathematical Statistics and Physics); BCom (Computer Science and Information Systems); BCom (Accounting); BCom: General (Accounting); MBChB; and BPharm. Subject-specific minimum Applicant Scores vary by Mathematics route where the Z-card publishes separate columns. MBChB and BPharm are flagged for departmental selection and earlier closing dates.

Official source: [Nelson Mandela University Undergraduate Programmes 2027 Z-card](https://www.mandela.ac.za/getmedia/29267715-7b08-41cc-80ed-e23dde7772ec/NMU-Z-CARD-UNDERGRAD-PROGRAMME_DIGITAL-FA?disposition=attachment), Applicant Score calculation and minimum admission requirement tables.

### University of Mpumalanga (UMP) — prescribed seven-subject APS

UMP's official Foundation Phase BEd admission page states that the APS uses seven prescribed subjects: four compulsory subjects plus the three best electives. Life Orientation is included at half its normal NSC points. The published NSC scale runs from 7 points at 80–100%, then 6 at 70–79%, 5 at 60–69%, 4 at 50–59%, 3 at 40–49%, 2 at 30–39% and 1 at 0–29%. The page sets a minimum APS of 26 with Mathematics or 27 with Mathematical Literacy.

Implementation: `ump`, maximum 45.5 (six academic subjects at up to 7 points each, plus a maximum 3.5 points for Life Orientation). The current catalogue enables only the Foundation Phase BEd route because that official page explicitly describes its four compulsory subjects and three electives. The app checks English at 60%, another recognised language at 50%, Mathematics 40% or Mathematical Literacy 50%, Life Orientation at 50%, and three other subjects at 50%. For the APS, those six academic subjects are selected alongside Life Orientation, whose point value is halved. The course record is held for manual review because NSC Degree endorsement and any faculty selection or placement requirements must also be confirmed. Other UMP programmes are not automatically assigned this formula until their own prescribed subject sets are checked.

Official source: [UMP Bachelor of Education in Foundation Phase Teaching — Admission Requirements](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Education/School-of-Foundation-Phase-Teaching/Bachelor-of-Education-in-Foundation-Phase-Teaching), especially the prescribed-seven-subject rule, half-weight Life Orientation, APS scale and programme subject table.

### Rhodes University — continuous six-subject APS

The Rhodes 2027 undergraduate prospectus says to divide each counted subject percentage by ten and add the six results. English and any programme-required subjects must be included. Life Orientation contributes no points but must be at least 50% for acceptance. Rhodes' current official entry-requirements page also states that marks below 40% do not attract APS points.

Implementation: `rhodes`, maximum 60. The score includes English and the selected programme's required subjects, then the highest remaining eligible subjects until six are counted. Results below 40% and Life Orientation are excluded from the score. The matcher separately checks Life Orientation at 50%, the second language at 50%, and Mathematics or Mathematical Literacy at the published threshold. A profile with fewer than six eligible APS subjects cannot receive a qualification match.

The catalogue includes 15 2027 qualification routes: Business Science, BCom, Economics, BCom Extended Studies, BA, BSS, BFA, BMus, Journalism, BA/BSS Extended Studies, BEd Foundation Phase, LLB, BPharm, BSc and BSc Information Systems. The standard offer threshold varies by faculty (40 or 45 points, depending on the programme); the prospectus also describes Dean's-discretion ranges below the automatic-offer threshold. Some routes require portfolios or additional faculty checks, and these are flagged for review rather than presented as an admission guarantee.

Sources: [Rhodes official Admission Gateway — APS and entry requirements](https://www.ru.ac.za/admissiongateway/application/entryrequirements/); [Rhodes 2027 Undergraduate Prospectus](https://assets.apply.org.za/u-files/Prospectuses/RU2027.pdf), APS calculation on printed page 6 and faculty programme tables on printed pages 12–18.

### University of Venda (UNIVEN) — seven-subject decimal APS

The 2027 undergraduate prospectus defines UNIVEN's APS as the sum of the seven highest eligible subject results, excluding Life Orientation and every subject result below 40%. Percentages convert continuously to points: 90% = 9.0, 80% = 8.0, 70% = 7.0, 60% = 6.0, 50% = 5.0 and 40% = 4.0. The maximum is 70. If more than seven eligible subjects are entered, only the seven highest count. UNIVEN states that meeting the published minimums does not guarantee admission.

Implementation: `univen`, maximum 70. The app excludes Life Orientation, AP subjects and results under 40%, then adds the seven highest remaining marks divided by ten. A programme match is held incomplete until seven eligible subjects have been entered.

The catalogue now has 62 qualification records drawn from the 2027 tables: Arts and Humanities; Education; Health Sciences; Management, Commerce and Law; Science; Environmental Sciences; Earth Sciences; and Agriculture. The course matcher stores the specific APS threshold and subject minima for each course. Where the prospectus uses ambiguous subject-group wording or states that faculty selection may apply, the course is marked “Check additional requirements” rather than promising admission. Examples include the two BEd subject-group routes, Foundation Phase subject combinations, the Environmental Sciences grouping, Urban and Regional Planning's duplicated level wording, and possible selection procedures for BSc programmes. The Diploma in Freshwater Technology is also flagged for confirmation of the Diploma NSC endorsement and the listed four-subject rule.

Official source: [UNIVEN 2027 Undergraduate Prospectus](https://www.univen.ac.za/wp-content/uploads/2026/03/2027-Univen-Undergraduate-Prospectus.pdf), admission category and APS calculation on printed pages 5–6, and faculty admission tables on printed pages 11–23.

## Institutions still pending an APS calculator

These five universities remain visible in the picker, but their APS methods are not enabled:

- Durban University of Technology (DUT)
- Mangosuthu University of Technology (MUT)
- Sefako Makgatho Health Sciences University (SMU)
- Sol Plaatje University (SPU)
- University of Zululand (UNIZULU)

The pending state is intentional. Current official sources are available for all five institutions, but they do not yet provide one sufficiently complete, current university-wide formula that can be implemented safely across the institution. The evidence and unresolved items are recorded below. Bokamoso does not infer missing subject-selection or weighting rules.

### Durban University of Technology (DUT)

The DUT 2027 application and registration information directs applicants to programme-specific career leaflets and instructs them to check both compulsory subjects and the points required for the chosen course. The material reviewed does not set out one central NSC subject-selection formula covering the full university catalogue. The formula therefore remains pending until the faculty leaflets can be cross-checked and a university-wide scoring rule, if one exists, can be established.

Official source: [DUT Application and Registration Information 2027](https://www.dut.ac.za/student_services/application-and-registration-information-2027-temp/).

### Mangosuthu University of Technology (MUT)

MUT's current admission-requirements page says each faculty calculates a points aggregate from the applicant's best five subjects and shows a percentage-to-points matrix. It also sets a minimum of five subjects and English at NSC level 4, with additional programme-specific combinations. The current page's displayed matrix does not specify every lower percentage band or clearly state the current-cycle Life Orientation treatment. A 2026 handbook was reviewed as supporting evidence for earlier rules, but an older handbook is not enough to certify the 2027 behaviour. The calculator remains pending until the complete current-cycle band table and LO treatment are confirmed.

Official source: [MUT Admission Requirements](https://www.mut.ac.za/prospective-students/study-at-mut/admission-requirements/).

### Sefako Makgatho Health Sciences University (SMU)

SMU's current school pages show that admission is not governed by one simple university-wide APS calculation. For example, MBChB uses a minimum APS of 38 plus a separate pre-selection score built from four core subjects, two additional subjects and Life Orientation. BDS has a different minimum APS (37) and a distinct weighted pre-selection total (23). Pharmacy lists a minimum total of 32 with specified subject-grade requirements, including Life Orientation. These are school-specific ranking and pre-selection models; Bokamoso should model them as per-programme scoring rules rather than assign one generic university APS.

Official sources: [SMU Medicine admission requirements](https://www.smu.ac.za/schools/medicine/medicine-undergraduate-admission-requirements/); [SMU Dentistry admission requirements](https://www.smu.ac.za/schools/oral-health-sciences/oral-health-sciences-undergraduate-admission-requirements/); [SMU Pharmacy admission requirements](https://www.smu.ac.za/schools/pharmacy/pharmacy-undergraduate-admission-requirements/).

### Sol Plaatje University (SPU)

SPU's current public admission page describes the 2026 intake and publishes an APS conversion table, but the page reviewed does not establish a complete 2027 rule for which subjects are counted in every applicant profile. The displayed table also includes subject-specific bonuses, so it should not be reduced to a generic NSC band total without confirming the 2027 subject-selection and bonus conditions. The university remains pending while the 2027 prospectus and programme tables are checked.

Official source: [SPU Admission Requirements](https://www.spu.ac.za/index.php/admission-requirements-2/).

### University of Zululand (UNIZULU)

The official 2022 undergraduate application guide describes a best-six NSC points table excluding Life Orientation. The 2026 Faculty of Commerce, Administration and Law handbook separately describes six relevant subjects, including four designated subjects and two further NSC subjects. This supports a historical best-six approach but does not establish that all faculties use the same current 2027 subject-selection rule. The university remains pending until the 2027 prospectus and faculty handbooks confirm whether the formula is consistently applied.

Official sources: [UNIZULU Applying to Undergraduate Study guide](https://www.unizulu.ac.za/wp-content/uploads/2022/10/ApplyingToStudy.pdf); [UNIZULU Faculty of Commerce, Administration and Law 2026 Handbook](https://www.fcal.unizulu.ac.za/wp-content/uploads/2026/01/FCAL-Handbook-2026.pdf).

## Matching and data-quality safeguards

- Subject alternatives can have separate minimum marks. For example, a programme may accept Mathematics at one threshold or Mathematical Literacy at a higher threshold; the matcher evaluates each alternative against its own value.
- For UL, VUT and WSU, programme-required subjects can be included in the APS selection where the published method calls for them.
- CPUT programmes can specify the APS method they use. A weighted calculation is marked incomplete if a subject explicitly needed by that formula is missing; the app does not silently substitute Technical Mathematics or Technical Sciences into a weighted Mathematics/Physical Sciences calculation.
- Additional subject-count rules can require distinct extra subjects, and exclude subject groups such as languages where a prospectus says so.
- Some non-automatable conditions are represented as a “Check additional requirements” result. This is used where the entered marks meet the recorded numerical conditions but the prospectus includes a portfolio, medical assessment, selection step or named subject group that the current input model cannot safely check.
- A “You qualify” label means only that the entered marks meet the requirements recorded in Bokamoso. It is not an offer of admission or a guarantee of space.
- The subject selector now includes Home Language and First Additional Language fields for all 11 official South African languages.
- The source links and review dates are stored alongside the institution and course data. Recheck each source before the next admissions cycle.

## Current coverage snapshot

| Coverage | Count |
| --- | ---: |
| Public universities listed | 26 |
| APS methods active | 21 |
| APS methods pending | 5 |
| Universities with programme records | 20 |
| Programme records in the catalogue | 286 |
| Public TVET colleges listed | 50 |
| Official South African languages with HL/FAL subject keys | 11 |
