# University of Mpumalanga (UMP) APS verification audit

**Review date:** 27 December 2026  
**Scope:** official NSC scoring and programme-entry evidence reviewed for the 2027 cycle. The evidence below does not establish a complete 2027 institution-wide scoring method.

## Decision

**Keep UMP pending and unscored.** The live Foundation Phase BEd page publishes a complete route-specific seven-point table and halves Life Orientation, but it does not state the intake year. The 2026 Almanac is expressly valid for 2026 and does not contain a complete general conversion or universal LO rule. A current Higher Certificate ICT page publishes two programme-specific APS floors but no reusable conversion. Neither source can safely be elevated into the 2027 university-wide method.

## Evidence and what it proves

### 1. UMP Almanac 2026 — general NSC structure, not a complete score formula

The official [UMP Almanac 2026](https://www.ump.ac.za/getattachment/Study-with-us/Almanac/UMP-Almanac-2026.pdf.aspx?lang=en-US) states on printed page 97 that the NSC subject structure has seven school subjects. Four are compulsory: Life Orientation; Mathematics or Mathematical Literacy; and two languages, one of which must be English. The remaining three are selected by the applicant, with different subjects required or recommended for different certificates, diplomas and degrees. It says the subjects and levels of achievement are used to calculate an APS.

Printed page 3 explicitly says the Almanac is valid for the **2026 academic year**. Its general admissions section does not publish a complete percentage-to-points table, does not define universal LO weighting, and does not confirm that the 2026 structure is the approved 2027 scoring policy.

### 2. Foundation Phase BEd — current, programme-specific scoring evidence

The current official [BEd Foundation Phase Teaching page](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Education/School-of-Foundation-Phase-Teaching/Bachelor-of-Education-in-Foundation-Phase-Teaching) (page checked 27 December 2026; intake year not stated) publishes:

| NSC percentage | BEd points |
|---|---:|
| 80–100% | 7 |
| 70–79% | 6 |
| 60–69% | 5 |
| 50–59% | 4 |
| 40–49% | 3 |
| 30–39% | 2 |
| 0–29% | 1 |

The same page states that the prescribed seven subjects are used, Life Orientation's achievement rating is divided by two, and when more than three electives were taken the four compulsory subjects plus the three best electives are selected. It lists the BEd minimum as APS 26 with Mathematics or 27 with Mathematical Literacy, alongside programme-specific subject minima.

This is more precise than the earlier audit: the current live page does publish all seven point bands for this qualification. It still does **not** label an intake year. This is BEd-specific evidence, not proof that every UMP faculty uses the same conversion, subject selection or half-LO rule in 2027. Bokamoso's current calculator architecture has one institution-wide UMP method; it therefore keeps the score disabled rather than applying a route rule to unrelated qualifications.

### 3. Higher Certificate in ICT User Support — separate programme thresholds

The current official [Higher Certificate in Information Communication Technology in User Support page](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Agriculture%2C-Health-and-Natural-Science/School-of-Computing-and-Mathematical-Sciences/Higher-Certificate-in-Information-Communication-Te) (page checked 27 December 2026; intake year not stated) lists these NSC entry details:

- APS 20 with Mathematics at Level 2 (30–39%), or APS 22 with Mathematical Literacy at Level 4 (50–59%).
- English Home Language or First Additional Language at Level 4 (50–59%).
- Three other content subjects at achievement rating 2 or higher (30–39%). The product records the second recognised NSC language as a possible content subject, but keeps the separately required English and Life Orientation out of that three-subject group.

The page separately lists an NC(V) Level 4 route. That vocational route is not an NSC percentage-to-APS conversion and is not calculated by the NSC mark profile. The qualification is one year full-time, carries 120 credits and is listed at both Mbombela and Siyabuswa campuses.

The Higher Certificate page supplies two programme APS minima, not a full conversion table. It does not state the intake year, what subjects form the general APS basket, or how Life Orientation is scored. Bokamoso therefore adds it as a current, undated source-backed programme lead and leaves its match review-only.

### 4. Other live programme pages — thresholds do not complete the formula

Official UMP programme pages also publish route-level APS minima and subject requirements. Examples include [Bachelor of Arts General](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Economics%2C-Development-and-Business-Sci/School-of-Social-Sciences/Bachelor-of-Arts-General), [Bachelor of Laws](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Economics%2C-Development-and-Business-Sci/School-of-Development-Studies/Bachelor-of-Laws), [Bachelor of Science in Environmental Science](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Agriculture-and-Natural-Sciences/School-of-Biology-and-Environmental-Sciences/Bachelor-of-Science-in-Environmental-Science) and [Bachelor of Social Work](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Economics%2C-Development-and-Business-Sci/School-of-Social-Sciences/Bachelor-of-Social-Work.aspx). These entries are current website references, but the pages do not publish a shared complete NSC conversion and basket rule. They are not silently treated as 2027 prospectus authority.

### 5. 2027 application dates — separate from APS verification

The official [UMP online application page](https://www.ump.ac.za/Study-with-us/Application-Process/Online-Applications), checked 27 December 2026, lists undergraduate and Advanced Diploma applications as closing on **30 November 2026**. Honours/Postgraduate Diploma, Masters and Doctoral applications show a later **30 January 2027** closing date. The undergraduate deadline has therefore passed; the postgraduate date does not reopen undergraduate applications. These dates do not establish the missing APS formula.

## Defect and product decision

The earlier UMP implementation applied the Foundation Phase BEd half-LO rule to every UMP programme. That was not supported by the source. The university method has been returned to pending:

- Keep `UNIVERSITY_MAP.ump.method = 'pending'` and `max = 0`.
- Do not calculate an estimated UMP APS, counted subjects, points deficit or eligibility outcome for any UMP programme.
- Keep the six 2026 reference routes and the newly added current, undated Higher Certificate ICT lead as source-backed information only; all seven matches remain review-only.
- Keep the BEd seven-point bands and half-LO rule scoped to that BEd page. Do not reuse them as the UMP institution-wide algorithm.
- Keep the Higher Certificate's APS 20/22 alternatives and subject minima as programme reference fields only; do not derive the omitted conversion or Life Orientation policy.
- Do not interpret the closed 2027 undergraduate application window as an extension or reopening.

## Clarification required from UMP

Before enabling a general UMP calculator, obtain an official 2027 admissions policy, 2027 prospectus or written confirmation from UMP specifying:

1. the complete NSC percentage-to-points conversion and all boundaries for the relevant programmes;
2. the general compulsory subject basket and how remaining subjects are selected;
3. whether LO is halved for all programmes or only selected qualifications/faculties;
4. the treatment of extra subjects and any programme-specific bonuses or alternative formulas; and
5. that the rules apply to the 2027 intake.

**Release status:** pending. No UMP APS is calculated until these points are settled.

## Exact BEd Foundation Phase calculation rules — 28 December 2026

A recheck of the live official [BEd Foundation Phase Teaching page](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Education/School-of-Foundation-Phase-Teaching/Bachelor-of-Education-in-Foundation-Phase-Teaching) confirms a full route-scoped calculation rule:

- exactly seven prescribed subjects are used;
- the four compulsory subjects are the language of learning and teaching, another recognised language, Mathematics or Mathematical Literacy, and Life Orientation;
- where more than three electives are entered, the three best electives are selected;
- the Life Orientation achievement rating is divided by two;
- the point conversion is 0–29%=1, 30–39%=2, 40–49%=3, 50–59%=4, 60–69%=5, 70–79%=6 and 80–100%=7; and
- the programme minimum is 26 with Mathematics or 27 with Mathematical Literacy.

The page does not state an intake year. These exact instructions may support a separate BEd Foundation Phase route calculator only after an intake-year confirmation and dedicated programme-level implementation; they do not prove that UMP uses the same method for BCom, ICT, other education qualifications or the whole university.

Source: [UMP BEd Foundation Phase requirements](https://www.ump.ac.za/Study-with-us/Faculties-and-Schools/Faculty-of-Education/School-of-Foundation-Phase-Teaching/Bachelor-of-Education-in-Foundation-Phase-Teaching).

**Decision:** keep the UMP university-wide method pending. Preserve the BEd rule as a distinct, more complete programme-specific research lead.
