# VUT 2027 programme requirements audit

> **Current status (28 December 2026): CONFIGURED — method activated.** VUT (`vut`) is no longer `pending`. Senate-approved 2027 FMS prospectus Table 1 eight-point scale excluding LO (1–8, max 48 base) over six non-LO subjects. Bonus points are not added to the base estimate because programme-named bonus subjects and faculty bonus notes differ; all VUT course cards remain review-only. Sections below preserve the pre-resolution audit trail for provenance.
**Evidence checked:** 30 December 2026  
**Primary source:** VUT, *Faculty of Management Sciences Prospectus*, 17th edition (2027 intake; Senate-approved 6 November 2026).  
**Implementation:** the six-subject NSC base score is configured (1–8 points; maximum 48; Life Orientation excluded). All 46 programme records remain review-only where faculty-specific selection or bonus rules are unresolved.

> **Current implementation note (30 December 2026):** The current branch's `src/lib/aps.ts` VUT case calculates a six-subject, Life-Orientation-excluded base score using the 2027 FMS 1–8 conversion, with a maximum of 48. It does not add faculty or programme bonus points. The exact subject-selection order and bonus aggregation remain unresolved, so all 46 VUT programme matches stay review-only. The older “pending” and “calculator disabled” statements in the dated audit trail below describe earlier review stages and are superseded by this current status.


## 2027 first-time entrant registration and application status — 27 December 2026

The official [VUT registration portal](https://vut.ac.za/registration/) states that first-time entrants may register from **18 January 2027 until programme quotas are filled**. It says registration is online, no walk-ins will be permitted, and classes commence on **1 February 2027**. The first-time entrant period is not given a fixed closing date; the portal says it runs until quotas are filled, so no end date has been invented.

The separate official [How to apply page](https://vut.ac.za/how-to-apply/) currently labels **“Online Applications for 2027 Now Closed”**. Its first-year notice gives 30 October 2026 as the national closing date, 30 September 2026 for international applicants, and 31 July 2026 early closures for named programmes. These dates had passed by this review.

The same application page warns that accepting an offer does not automatically guarantee registration because programme places are quota-limited and registration is first-come, first-served. The registration portal also says no walk-ins will be permitted.

**Product decision:** add a 2027 VUT planning notice with separate events for first-time entrant registration opening (18 January) and classes commencing (1 February). Link the application closure page separately. State explicitly that registration is not an application reopening, admission offer or guaranteed place. This planning update does not change the APS decision: VUT remains pending, maximum score 0, and all 46 programme routes remain review-only.

Sources:
- [VUT Registration portal — 2027 dates and online-only instruction](https://vut.ac.za/registration/).
- [VUT How to apply — 2027 application status and first-year closing dates](https://vut.ac.za/how-to-apply/).


## Why the APS calculator is disabled

The general 2027 Undergraduate Minimum Admission Requirements document is a programme-entry reference, not a complete institutional APS specification: its summary conversion material is incomplete at the lower bands and does not define one universal counted-subject rule. An official-source review on 17 December found newer, faculty-specific 2027 material that now resolves the full NSC point bands for Management Sciences, but still does not establish one formula for all VUT qualifications.

### New 2027 Faculty of Management Sciences evidence

The official *Faculty of Management Sciences Prospectus*, 17th edition (2027), states that the university calculates the faculty's APS using Table 1 and excludes Life Orientation from all points and bonus calculations. Its NSC score table is complete:

| NSC percentage | NSC score |
|---|---:|
| 90–100% | 8 |
| 80–89% | 7 |
| 70–79% | 6 |
| 60–69% | 5 |
| 50–59% | 4 |
| 40–49% | 3 |
| 30–39% | 2 |
| 0–29% | 1 |

It also defines additional category bonuses: Mathematics earns 3 points at 80% or higher, 2 at 70–79%, and 1 at 60–69%; Language and Other each earn 2 at 80% or higher and 1 at 70–79%. Scores below these bonus thresholds earn no bonus. The top 90–100% band explicitly includes 100%.

The same prospectus lists qualification-specific APS thresholds and bonus subjects. For example, Cost and Management Accounting uses a 20-point threshold for Mathematics/Technical Mathematics or 22 for Mathematical Literacy and lists Accounting and Mathematics as bonus subjects. Internal Auditing and Financial Information Systems publish different threshold variants. Human Resource Management and Logistics specify additional subject-count/minimum requirements. The generic NSC statutory entry list is six academic examination components plus LO, but the document does not explicitly say that this is the APS selection basket, how extra academic subjects are treated, or how category and named-subject bonuses are stacked. This is strong faculty-level evidence, not a universal VUT calculation rule. The Accountancy programme tables make the distinction concrete: Cost & Management Accounting, Financial Information Systems and Internal Auditing separately name Accounting and Mathematics in their programme-level “Bonus Points” column. Table 1 already has Maths / Language / Other category bonuses. The 2027 prospectus does not say whether the named programme bonus is cumulative with the generic category bonus, whether one replaces the other, or how counted-subject slots relate to those categories. Bokamoso retains the named subjects as reference notes only and does not calculate or add either bonus type.

### New 2027 Faculty of Applied & Computer Sciences evidence

The official 17th-edition 2027 Applied & Computer Sciences prospectus gives a maximum-six-subject calculation excluding Life Orientation for the Diploma in Information Technology and Extended Information Technology route. It does not state that this subject-count rule applies to every programme in that faculty. Other routes use their own descriptions: Non-Destructive Testing gives a 19-point total excluding LO; Biotechnology gives a 23-point total, says to count any subjects except LO, and identifies separate bonus points for pure Mathematics and Physical Sciences above Level 4; Medical Laboratory Science publishes a 27-point total excluding LO. These route-level differences make it unsafe to generalise the IT six-subject rule to all FACS programmes.

A more granular check of the Analytical Chemistry row also confirms that the three additional subjects are expressed as a **combined total of 9 VUT points**, not as three separate percentage floors. The course record now preserves this as a three-subject aggregate threshold and displays the published points wording. Its numeric value is stored as source metadata, not used to calculate a learner score. It no longer implies that every one of those three subjects must independently reach 40%. This is a reference-only requirement: VUT remains pending and Bokamoso still calculates no VUT subject points or APS total.

### Subject-count and exception review — 17 December 2026

A closer read of the actual 2027 faculty prospectuses narrows the unresolved questions:

**Management Sciences — NSC route**
- Its generic NSC section lists one Home Language, one Home or First Additional Language, Mathematics / Technical Mathematics / Mathematical Literacy, Life Orientation, and three other subjects. This describes six academic subject components plus LO for the stated standard NSC route.
- The generic list names six academic examination components plus LO, but the prospectus does **not** explicitly say whether this statutory NSC examination list is also the APS subject-selection set, or whether an applicant with additional academic subjects should include every subject or choose a prescribed subset. It also does not describe a universal subject-selection order for the eight Management Sciences programme routes.
- Table 1 provides separate bonus columns for Mathematics, Language and Other. The programme pages name bonus subjects for particular qualifications (for example, Accounting and Mathematics for several Accountancy routes), but the prospectus does not fully define how the category columns and named subject bonuses are combined in every applicant case. Bokamoso therefore stores those programme bonuses as source notes and does not calculate them.
- The FET N3/N4/N5/N6 path is a separate admission route: the prospectus expressly refers to seven best subjects for the specified N4/N5 or N5/N6 combinations and supplies a different N-qualification scoring table. That rule must not be applied to an NSC learner's APS.

**Applied & Computer Sciences — route-specific limits**
- The six-subject maximum excluding LO is explicit for the Diploma in Information Technology and Extended Diploma in IT. The source does not extend it to all FACS programmes.
- Non-Destructive Testing publishes a 19-point NSC total excluding LO, but does not publish the same six-subject cap in the cited route section.
- Biotechnology publishes 23 points excluding LO, instructs applicants to count any subjects except LO, and describes extra points for Pure Mathematics and Physical Sciences above Level 4. The route note does not provide a complete cross-faculty bonus aggregation rule.
- Medical Laboratory Science publishes 27 points excluding LO. Its table separately lists Life Orientation as **“Max 3”**, while the total is explicitly marked **excluding LO**. Bokamoso now preserves that separate row as a confirmation caveat and does not silently add three points to the 27-point total.

These distinctions mean the remaining problem is not simply missing score bands. The FMS link between the generic statutory NSC examination list and the APS subject set, treatment of additional subjects, and bonus stacking must be confirmed. FACS applies different route-level subject rules and the IT-only six-subject cap cannot be generalised. The Engineering & Technology and Human Sciences faculties still do not have complete, current 2027 faculty prospectuses in the verified source set. VUT's official Human Sciences prospectus index still links a 2025 PDF; a separate official 2026 edition was located, but it is not linked from that index and is not a 2027 faculty prospectus.

### Current decision

The VUT institution-wide APS method remains pending. The new FMS source resolves the complete NSC conversion and category bonus columns, and identifies six academic examination components plus LO in the generic statutory NSC entry list, but does not state whether that list is also the APS subject-selection rule or how programme-level Accounting/Mathematics bonuses interact with category bonuses. The FACS source confirms a six-subject cap for IT routes only; NDT, Biotechnology and Medical Laboratory Science have distinct totals, and the MLS table's separate LO 'Max 3' row must not be added to its 27-point total marked excluding LO. The 2027 Undergraduate Minimum Admission Requirements brochure supplies programme-level Human Sciences and Engineering & Technology thresholds, but it does not define a universal subject-selection rule or fully reconcile those faculties with the separate FMS/FACS scoring exceptions. The separate Human Sciences prospectus index still links the 2025 edition, not a 2027 faculty prospectus. A separately located official 2026 Human Sciences edition adds historical scoring evidence (complete NSC bands, LO exclusion and a BEd six-prescribed-subject statement), but it also contains an internal BEd threshold conflict and is not a 2027 rule. The 2027 general brochure remains the current route-level source, not a complete faculty scoring specification.

Bokamoso therefore keeps all 46 VUT programme records as review-only research leads. A learner cannot receive a VUT APS total, shortfall, or eligibility outcome from these entries. No university-wide scoring method has been inferred from the FMS table or the IT-only six-subject rule.


## Analytical Chemistry subject-level and bonus distinction — 19 December 2026

The 17th-edition 2027 Faculty of Applied & Computer Sciences prospectus (printed page 39) confirms that the NSC route requires **Physical Science or Technical Science at Level 4 (50–59%)**, not Level 5. The one-point award for Pure Mathematics Level 5 and Physical Sciences Level 5 (60–69%) appears separately in the bonus row. These are two different conditions: the course-card compulsory subject minimum is now 50%, while the Level 5 bonus remains a source note only. The separate N4 Engineering Science alternative is 60%; it must not be conflated with the NSC Physical Sciences requirement. The three additional NSC subjects remain a combined total of nine points, not three individual percentage floors.

The code and regression test now preserve this distinction. VUT remains pending because the full subject-selection and bonus-stacking formula is not verified across faculties; this correction does not enable a VUT APS calculation or eligibility decision. Source: [2027 VUT Faculty of Applied & Computer Sciences Prospectus](https://vut.ac.za/wp-content/uploads/2026/12/FACS-Prospectus-Computer-Sciences-2026-for-1-December-2027.pdf), printed page 39.


## FACS subject-group requirements cross-check — 19 December 2026

A route-by-route pass through the 2027 FACS prospectus found two source-published aggregate subject groups that should be retained separately from compulsory subject-level checks:

- **Diploma in Environmental Science** (printed page 43): English Level 4, Mathematics Level 4, Physical Science Level 4, and any other three subjects totalling nine points; programme total 21 excluding LO. The data now stores the three-subject aggregate as reference metadata instead of silently omitting it.
- **Bachelor of Health Sciences in Medical Laboratory Sciences** (printed page 24): English, Mathematics and Physical Sciences Level 4; Life Sciences Level 5; any other two subjects totalling 10 points; total 27 excluding LO. The route also explicitly states that Mathematical Literacy is not accepted. The separate Life Orientation row says “Max 3”, but the total expressly excludes LO, so the possible purpose of that row remains a confirmation item, not an added score.

The Agricultural Management page (printed page 29) also lists Business Studies, Economics, Computer Studies and Geography at Level 3 as **recommended** subjects. These are not compulsory entry requirements and are stored as a plain-language note, not eligibility checks. All 2027 VUT routes remain review-only until the institution-wide subject-selection and bonus-aggregation method is confirmed.

Source: [2027 VUT Faculty of Applied & Computer Sciences Prospectus](https://vut.ac.za/wp-content/uploads/2026/12/FACS-Prospectus-Computer-Sciences-2026-for-1-December-2027.pdf), printed pages 24, 29 and 43.

## Programme coverage

| Faculty | Routes |
|---|---:|
| Applied and Computer Sciences | 8 |
| Management Sciences | 9 |
| Human Sciences | 11 |
| Engineering and Technology | 18 |
| **Total** | **46** |

The Engineering and Technology group has nine mainstream three-year diplomas and nine separate four-year extended diplomas. The data keeps mainstream and extended routes distinct rather than blending their thresholds.

## Selected verified examples

- Mainstream Mechanical Engineering: 24 points; English, Mathematics and Physical Sciences at Level 4.
- Extended Mechanical Engineering: 22 points; those three subjects at Level 3.
- Diploma in Information Technology: 26 points with Mathematics / Technical Mathematics or 28 with Mathematical Literacy; English Level 4, Mathematics / Technical Mathematics Level 4 or Mathematical Literacy Level 6; the PDF explicitly limits calculation to six subjects excluding LO for this IT route.
- Extended IT: 24 / 26 points for Mathematics / Mathematical Literacy, with the same stated subject levels.
- Medical Laboratory Science: 27 points; English, Mathematics and Physical Sciences Level 4, Life Sciences Level 5.
- Analytical Chemistry: 21 points; English Level 4, Mathematics / Technical Mathematics Level 4, Physical Sciences or Technical Sciences Level 4 (50%), plus any other three subjects totalling nine points. The Level 5 Physical Sciences threshold is a separate bonus condition, not the compulsory subject minimum.
- Accountancy: separate minimum totals apply to Financial Information Systems, Cost and Management Accounting, and Internal Auditing; Mathematical Literacy has a higher total for the published routes.



## 2027 application-date reconciliation — 16 December 2026

The 2027 minimum-requirements PDF cover lists **30 September** as the general academic closing date and **31 October** for residences. The live VUT **How to apply** page gives a more detailed application notice: national first-year applications opened on 21 May 2026 and the general national closing date was **30 October 2026**; international applicants had a **30 September 2026** closing date. It separately lists **31 July 2026** early closures for several programmes, including Education, Safety Management, Labour Law, Information Technology, Logistics, Agricultural Management, Policing, Legal Assistance and Human Resources. The same live page labels 2027 online applications **“Now Closed.”**

These official sources do not support one undifferentiated deadline for every applicant and programme. The PDF and live page publish different general academic dates, while the live page names earlier programme-specific closures. Bokamoso therefore does not infer a per-course deadline from the PDF cover or treat an “Apply” link as evidence that applications remain open. The 2027 programme records remain a historical requirements snapshot; applicants should check the live VUT notice and application portal for any later reopening or exception.

### Official 2027 Human Sciences and Engineering & Technology route evidence

The official **2027 Undergraduate Minimum Admission Requirements** brochure is a current VUT-controlled source for the Human Sciences and Engineering & Technology programme routes. Its Human Sciences section (printed page 2) provides programme-level point minima and subject levels, even though the separate Human Sciences faculty landing page still links a 2025 prospectus rather than a 2027 faculty edition. Its Engineering & Technology section (printed page 2) gives mainstream and extended engineering minima. The general brochure does not, however, publish a cross-faculty subject-selection rule that resolves the outstanding institutional APS aggregation questions.

**Human Sciences programme-level examples from the 2027 brochure:**
- Fashion, Photography, Graphic Design and Fine Art: 21 points on Mathematics/Technical Mathematics or 22 on Mathematical Literacy; English Level 4; Mathematics/Technical Mathematics 30% or Mathematical Literacy 40%; portfolio and practical interview.
- Food Service Management: 20/21 points by Mathematics route; English Level 4; one listed Hospitality/Hotel/Tourism/Catering/Accounting/Business Studies/Consumer Studies subject Level 4; Mathematics/Technical Mathematics Level 3 or Mathematical Literacy Level 4.
- Tourism Management: 20/21 points; English Level 4; Mathematics/Technical Mathematics or Mathematical Literacy Level 4; one of Tourism, Geography, Business Studies or History Level 4.
- Public Relations Management: 20/21 points; English Level 4; Mathematics/Technical Mathematics or Mathematical Literacy Level 3; another language Level 4.
- Ecotourism Management: 20/21 points; English and Biology/Life Sciences Level 4; Mathematics/Technical Mathematics Level 3 or Mathematical Literacy Level 4.
- Legal Assistance and Labour Law: 23/24 points; English Level 5; another language Level 3; Mathematics/Technical Mathematics Level 3 or Mathematical Literacy Level 4.
- Safety Management: 21/22 points; English Level 4; Mathematics/Technical Mathematics Level 3 or Mathematical Literacy Level 4.
- Policing: 20/21 points; English Level 4; another language Level 3; Mathematics/Technical Mathematics Level 3 or Mathematical Literacy Level 4.
- BEd Senior Phase and FET Teaching: 22/24 points; Language of Teaching and Learning Level 4; Mathematics/Technical Mathematics Level 4 or Mathematical Literacy Level 6; Physical/Technical Sciences Level 3; Bachelor endorsement.
- Bachelor of Communication Studies: 20/21 points; English Level 5; Additional Language Level 4; Mathematics/Technical Mathematics Level 3 or Mathematical Literacy Level 4; Bachelor endorsement.

The 2027 brochure's Engineering & Technology section publishes:
- Nine mainstream three-year engineering diploma streams at 24 points, with Mathematics, Physical Sciences and English all at Level 4.
- Nine separate four-year extended engineering diploma streams at 22 points, with the same subjects at Level 3.
- Diploma in Operations Management at 23 points, with Mathematics Level 4, Physical Sciences Level 3 and English Level 4.

These are programme-specific minima, not proof that VUT uses a single, fully specified APS basket for every faculty. The separate Management Sciences and Applied & Computer Sciences prospectuses still contain distinct rules and exceptions. Bokamoso keeps the current 46 VUT programme records source-linked and review-only until the institution's counted-subject and bonus-aggregation rules are sufficiently clear.

Source: [VUT 2027 Undergraduate Minimum Admission Requirements](https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf), Human Sciences and Engineering & Technology sections, printed page 2.

## Current live-faculty-page cross-check — 17 December 2026

A fresh check of VUT's current faculty pages found additional admission information, but it does not close the institution-wide APS release gate:

- The current Engineering and Technology programme page lists the nine mainstream three-year engineering diplomas with English, Mathematics and Physical Sciences at Level 4 and a 24-point minimum excluding Life Orientation. This agrees with the general 2027 minimum-requirements document for mainstream engineering. The page's fourth table shows an extended route with Level 3 requirements and 22 points, but labels only Operations Management there, while the general 2027 brochure lists nine extended engineering streams. The live page does not carry a clear 2027 prospectus edition/date, so its table is retained as a cross-check, not used to rewrite the 2027 course list.
- The same live Engineering page lists Operations Management with a 23-point table total and a footnote stating that three-year Engineering diplomas require 24 points. The table and footnote are not fully consistent. Bokamoso retains the programme's 23-point value from the 2027 requirements source, marks the VUT route review-only, and does not resolve that wording conflict by inference.
- VUT's current Human Sciences prospectus landing page still links a **2025 Faculty of Human Sciences Prospectus** and a general prospectus; no current 2027 faculty prospectus is linked there. This is not sufficient to replace the 2027 source-year programme leads with 2025 faculty rules.
- VUT's current how-to-apply page states that **2027 online applications are closed**. The current admissions page should be checked again for any concession/reopening notice; stored programme thresholds do not mean that applications are currently open.

These live pages improve the evidence trail but remain incomplete or undated for the 2027 intake. The pending decision therefore remains unchanged.

Official live-page links:
- Engineering and Technology programme requirements: https://vut.ac.za/engineering-programmes-vaal-university-of-technology/
- Human Sciences prospectus landing page: https://vut.ac.za/prospectus-faculty-of-human-sciences/
- Current 2027 application status: https://vut.ac.za/how-to-apply/

## Historical Human Sciences source and BEd consistency check — 19 December 2026

A further check of the official VUT Faculty of Human Sciences page found that its current Prospectus link downloads:

`https://vut.ac.za/wp-content/uploads/2026/03/Prospectus-Faculty-of-Human-Sciences-2025.pdf`

The file name contains **2025**, but the document's own edition history lists the **16th Edition as 2026** (printed front matter, PDF page 1). Bokamoso links to the file currently exposed by the faculty page and records the filename/edition mismatch rather than silently renaming the source.

The source has two relevant pieces of evidence for the BEd Senior Phase and FET Teaching route, and they do not agree:

- In the BEd admission-requirements paragraph, the prospectus states a total APS of **23 with Mathematics or 26 with Mathematical Literacy**, followed by the statement that **six prescribed school subjects** are used in the APS calculation, excluding Life Orientation.
- In the detailed BEd qualification table immediately below, the same prospectus instead states **22 with Mathematics or Technical Mathematics, or 24 with Mathematical Literacy**, excluding LO. The detailed table also lists the required Language of Teaching and Learning, Mathematics/Technical Mathematics/Mathematical Literacy, and Physical/Technical Sciences levels.

This is an internal inconsistency in the 2026 source, not two separate confirmed routes. The six-subject sentence appears in the BEd admission section, but it is historical 2026 wording only. It does not prove that VUT carries that subject-counting rule into the 2027 intake.

For 2027, the general *Undergraduate Minimum Admission Requirements* brochure lists the BEd route at **22 points with Mathematics/Technical Mathematics or 24 with Mathematical Literacy**, alongside the 2027 subject thresholds and Bachelor endorsement. Bokamoso therefore retains the 2027 **22 / 24** values and requirements; it does not import the 2026 23 / 26 paragraph. The historic 2026 table's 22 / 24 values happen to match the 2027 brochure, but that does not eliminate the source's internal discrepancy or independently verify 2027 subject selection.

The 2026 prospectus's general NSC score-conversion table is printed on page 6 and says Life Orientation is excluded from point and bonus calculations. The BEd discussion is printed on page 8. These facts help describe the historical source, but they do not close the institution-wide VUT method gap: the current 2027 source set still does not establish a single cross-faculty counted-subject and bonus-aggregation rule. VUT remains pending and all 46 programme records remain review-only.

Official current faculty-page link:
- [VUT Faculty of Human Sciences prospectus download (filename says 2025; internal edition history says 2026)](https://vut.ac.za/wp-content/uploads/2026/03/Prospectus-Faculty-of-Human-Sciences-2025.pdf) — edition history, front matter; Table 1, printed page 6; BEd admission and qualification table, printed page 8.

## Current live Human Sciences programme-page cross-check — 20 December 2026

The current official [Human Sciences programmes page](https://vut.ac.za/human-sciences-programmes-vaal-university-of-technology/) was checked directly. It publishes 11 programme cards and provides route-specific subject levels, APS totals, and selection notes. The 11 cards correspond to the 11 Human Sciences records already held in the 2027 catalogue: Fashion / Photography / Graphic Design / Fine Art; Food Service Management; Tourism Management; Public Relations Management; Ecotourism Management; Legal Assistance; Labour Law; Safety Management; Policing; BEd Senior Phase & FET Teaching; and Bachelor of Communication Studies.

The page is a current live university source, but it does **not** state the intake year. Its global navigation says “Apply for 2027” and its footer is copyright 2026, but neither establishes that every admission value on this page is a confirmed 2027 rule. The records therefore retain the dated 2027 *Undergraduate Minimum Admission Requirements* brochure as their primary source and link this live page only as an undated cross-check. No 2027 source year has been inferred from the page itself.

### Two route-level discrepancies preserved for manual confirmation

- **Diploma in Tourism Management:** the 2027 general requirements brochure lists Mathematics / Technical Mathematics or Mathematical Literacy at Level 4. The current live page lists Mathematics / Technical Mathematics at Level 3 (40%) or Mathematical Literacy at Level 4 (50%). The 2027 brochure requirement remains the stored primary threshold; the current-page difference is now visible in the course note. Do not silently lower the 2027 Mathematics threshold.
- **Diploma in Public Relations Management:** the 2027 general requirements brochure lists Mathematics / Technical Mathematics or Mathematical Literacy at Level 3. The current live page lists Mathematics / Technical Mathematics at Level 3 but Mathematical Literacy at Level 4 (50%). The 2027 brochure requirement remains the stored primary threshold; the current-page difference is now visible in the course note. Do not silently raise or replace the 2027 Mathematical Literacy threshold.

For the other nine routes, the live page's visible subject levels and published point totals align with the 2027 brochure at the level shown. The live page also confirms the Fashion route's practical interview and portfolio submission, and the BEd 22 / 24 totals that match the 2027 brochure rather than the inconsistent 2026 BEd paragraph.

The live page describes a mature-age employment-based exemption for several diploma routes: applicants aged 23 with Grade 12 who do not meet the listed requirements may submit proof of permanent employment in a related field. Because the page does not state an intake year or define the full scope/approval conditions of this alternative, Bokamoso records it as an audit finding only and does not present it as a confirmed 2027 route.

All 11 Human Sciences records now link to the live page with an explicit “intake year not stated; cross-check only” label. This adds no new programme records and does not resolve VUT's institution-wide APS method. The 2027 subject-selection, category-bonus stacking and faculty-scope questions remain open. The page does not provide campus mappings, official qualification codes or SAQA IDs, so none have been inferred.

Source checked: [VUT Human Sciences programmes page](https://vut.ac.za/human-sciences-programmes-vaal-university-of-technology/) (live page, accessed 20 December 2026; intake year not stated). Primary comparison: [VUT 2027 Undergraduate Minimum Admission Requirements](https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf).

## Current live Applied & Computer Sciences and Management Sciences cross-check — 20 December 2026

The current official [Applied & Computer Sciences programme page](https://vut.ac.za/applied-and-computer-sciences-programme/) was checked as an undated cross-reference. It repeats the maximum-six-subject calculation excluding LO for mainstream and Extended Information Technology, consistent with the 17th-edition 2027 FACS prospectus. It also displays the same maximum-six/LO-excluded wording on the Non-Destructive Testing card (published total 19). The 2027 FACS prospectus's NDT route section, however, states 19 points excluding LO without expressly repeating a six-subject cap. Because the live programme page does not state an intake year, this is recorded as a scope question, not as proof that the cap applies to the 2027 NDT route. The dated 2027 faculty prospectus remains the primary source.

The undated live [Management Sciences programme page](https://vut.ac.za/management-sciences-programmes-vaal-university-of-technology/) repeats the exclusion of LO on programme-level APS minimums and shows a partial point key from 40–49%=3 through 90–99%=8. It does not show the 0–39% bands or explain which subjects are counted or how its displayed programme thresholds are aggregated. The Senate-approved 17th-edition 2027 FMS prospectus provides the complete conversion (0–29%=1 through 90–100%=8), but its counted-subject and bonus-order questions remain unresolved.

Neither live page supplies an intake-year label that can override the dated 2027 prospectuses. The cross-check adds two confirmation tasks: establish whether the NDT six-subject cap shown on the undated page is also the 2027 rule, and confirm whether the live Management Sciences point key is superseded by the complete 2027 FMS table. VUT remains pending; no learner score is calculated.

Sources checked:
- [Applied & Computer Sciences live programme page](https://vut.ac.za/applied-and-computer-sciences-programme/) (current page; intake year not stated).
- [Management Sciences live programme page](https://vut.ac.za/management-sciences-programmes-vaal-university-of-technology/) (current page; intake year not stated).
- [2027 FACS prospectus, 17th edition](https://vut.ac.za/wp-content/uploads/2026/12/FACS-Prospectus-Computer-Sciences-2026-for-1-December-2027.pdf).
- [2027 FMS prospectus, 17th edition](https://vut.ac.za/wp-content/uploads/2026/11/FMS-Prospectus-2027-Approved-at-Senate-06-Nov-2026.pdf).

## Data limitations

The PDF does not provide qualification codes, SAQA IDs, or a complete campus mapping for these routes. Those fields remain unset. TVET N4 / NC(V) alternatives are not converted into CAPS NSC subjects. Portfolio, interview, job-shadowing and placement-test conditions remain visible in course notes where the source states them. The VUT document says that meeting stated minima does not guarantee acceptance.

The current VUT how-to-apply page reports that 2027 applications are closed. These data are a dated 2027 requirements snapshot, not a live intake feed.

## Sources

- [VUT 2027 Undergraduate Minimum Admission Requirements](https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf)
- [VUT 2027 Faculty of Management Sciences Prospectus (17th edition; Senate-approved 6 November 2026)](https://vut.ac.za/wp-content/uploads/2026/11/FMS-Prospectus-2027-Approved-at-Senate-06-Nov-2026.pdf)
- [VUT 2027 Faculty of Applied & Computer Sciences Prospectus (17th edition)](https://vut.ac.za/wp-content/uploads/2026/12/FACS-Prospectus-Computer-Sciences-2026-for-1-December-2027.pdf)
- [VUT Management Sciences programme requirements](https://vut.ac.za/management-sciences-programmes-vaal-university-of-technology/)
- [VUT Applied & Computer Sciences programme requirements](https://vut.ac.za/applied-and-computer-sciences-programme/)
- [VUT how to apply and current application status](https://vut.ac.za/how-to-apply/)


### Additional clarification from the 2027 general requirements source — 17 December 2026

The official [2027 Undergraduate Minimum Admission Requirements](https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf) is useful for the route-specific entry requirements, but it does not provide a single institutional APS aggregation rule. Its examples are deliberately not treated as proof that every VUT applicant's APS is calculated from the same six subjects. The six-subject maximum is explicit for the IT and Extended IT qualifications; the Non-Destructive Testing and Medical Laboratory Science rows publish totals without repeating that cap. Biotechnology separately says to count any subjects except LO and publishes route-specific bonus guidance. The 2027 route table therefore reinforces, rather than removes, the need to preserve faculty/qualification scope.

The official Human Sciences prospectus index still links the 15th-edition 2025 PDF. A separate official VUT-hosted 16th-edition 2026 PDF was found, but the index does not link it and it is not a 2027 faculty specification. The 2026 document gives a complete NSC point table and excludes LO from points and bonuses; its BEd section says six prescribed subjects, but its own BEd thresholds conflict (23/26 in the general paragraph versus 22/24 in the detailed row). The 2027 general minimum-requirements brochure publishes 22/24 for BEd, but that does not validate the older subject-selection rule for 2027. Neither historical PDF resolves the current 2027 cross-faculty method.

**Final release gate:** request written confirmation of (1) the FMS NSC APS counted-subject set when more than six eligible subjects are entered, (2) the order and limits for the Maths/Language/Other and programme-specific bonus points, (3) whether FMS rules are confined to Management Sciences, and (4) current 2027 APS rules for Engineering & Technology and Human Sciences. Until resolved, keep all 46 VUT records in review-only state and do not calculate a VUT APS, deficit or qualify/miss result.

## Third-party APS calculator conflict check — 20 December 2026

A third-party VUT APS page published on 16 April 2026 and labelled as verified against the 2027 prospectus states that VUT uses a best-six NSC method with a maximum of 42 points and a seven-point scale. Its currently published explanation groups 80–100% together as 7 points. This conflicts with the official 17th-edition 2027 Management Sciences prospectus, which explicitly assigns 8 points to 90–100%, 7 to 80–89%, and 1 to 0–29%; the official FMS table therefore has an eight-point top band, not the third-party page's 1–7 conversion. The third-party page also labels its interactive form as having seven subject fields while describing a best-six calculation, without explaining which field is excluded.

This is not sufficient evidence to infer a universal VUT best-six method. The 2027 FMS prospectus does not explicitly connect its generic six academic NSC examination components to the APS selection basket, and its programme-specific named bonus subjects remain distinct from the generic Maths/Language/Other bonus columns without a published stacking rule. The third-party page is therefore recorded as conflicting secondary evidence only; it is not used by Bokamoso as an APS source, programme threshold source, or basis for changing the pending status.

Sources: [Third-party VUT APS calculator page (published 16 April 2026)](https://www.navyblue.co.za/aps-calculator/vut); [official VUT 2027 Faculty of Management Sciences Prospectus, printed pages 4–5](https://vut.ac.za/wp-content/uploads/2026/11/FMS-Prospectus-2027-Approved-at-Senate-06-Nov-2026.pdf).


## Additional official Human Sciences source check — 21 December 2026

The current official [VUT Human Sciences prospectus index](https://vut.ac.za/prospectus-faculty-of-human-sciences/) still labels its downloadable file **Faculty of Human Sciences 2025 Prospectus**. That linked file's edition history identifies it as the 15th edition (2025). A separate official VUT-hosted [Faculty of Human Sciences Prospectus](https://vut.ac.za/wp-content/uploads/2026/01/Faculty-of-Human-Sciences-Prospectus-info-2026.pdf) was located and inspected; its edition history identifies it as the 16th edition (2026). The 2026 PDF is not linked from the current prospectus index and is not a 2027 faculty prospectus.

The 2026 edition provides useful historical clarification:
- Its printed page 7 contains the full NSC conversion: 90–100%=8; 80–89%=7; 70–79%=6; 60–69%=5; 50–59%=4; 40–49%=3; 30–39%=2; and 0–29%=1.
- It states that Life Orientation is excluded from all point and bonus calculations and provides separate Maths, Language and Other bonus columns.
- Its BEd section (printed page 9) says six prescribed school subjects are used, excluding LO. This is a qualification-specific 2026 statement; it is not evidence that all 2027 Human Sciences routes use the same subject basket.
- The same BEd section is internally inconsistent: the general paragraph says 23 points with Mathematics or 26 with Mathematical Literacy, while the detailed qualification table says 22 or 24. The official 2027 Undergraduate Minimum Admission Requirements brochure publishes 22/24 for BEd, but that does not establish that the 2026 six-prescribed-subject method carries forward.

This discovery improves the historical source record but does not close the 2027 release gate. Keep VUT pending and all 46 routes review-only until current 2027 faculty rules or written VUT confirmation settle the counted-subject sets, bonus aggregation, faculty scope and route-specific exceptions.


## NC(V) Level 4 route for mainstream engineering diplomas — 22 December 2026

A focused review of **Table 4** in VUT’s official *2027 Undergraduate Minimum Admission Requirements* brochure (printed page 2) identified a separately published **NC(V) Level 4** admission route for the nine regular three-year Engineering & Technology diplomas: Chemical, Civil, Industrial, Mechanical, Metallurgical, Electronic, Power, Process Control and Computer Systems Engineering.

The table lists:
- English at Level 4;
- Mathematics, Vocational Mathematics or Technical Mathematics at Level 4;
- Physical Science, Engineering Science, Technical Science or Vocational Science at Level 4; and
- a published total of **24 excluding Life Orientation**.

The brochure adds: “Technical & Vocational Science will be used for selection into Electrical Engineering.” Its enquiries section groups Power, Electronics, Computer Systems and Process Control under Electrical Engineering; the exact stream scope of that note should be confirmed with the faculty.

**Implementation:** the nine mainstream programme records now display this NC(V) route separately from their NSC route. It is a source reference only: Table 4 does not provide a complete NC(V) subject-point conversion or explain the full subject-selection basket behind the 24-point total. Bokamoso therefore does not calculate an NC(V) score from NSC percentage marks, combine the NC(V) conditions with the NSC route, or infer that the route applies to the nine extended-diploma records or Operations Management, which Table 4 does not list. VUT’s university-wide APS remains pending.

Source: [VUT, 2027 Undergraduate Minimum Admission Requirements](https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf), printed page 2, Table 4 and its Electrical Engineering note.


## Current live Engineering & Technology NC(V) label reconciliation — 24 December 2026

The current official [Engineering and Technology Programmes page](https://vut.ac.za/engineering-programmes-vaal-university-of-technology/) was checked against Table 4 of the 2027 *Undergraduate Minimum Admission Requirements* brochure. The live page repeats the NC(V) Level 4 route, including the same English, Mathematics/Vocational/Technical Mathematics and science-subject Level 4 conditions and the published total of 24 excluding Life Orientation. It also inserts an all-caps **“ELECTRICAL ENGINEERING”** line between **Electronic Engineering** and **Power Engineering**, then states that Technical and Vocational Science will be used for selection into Electrical Engineering.

A separate official [Faculty of Engineering & Technology Prospectus 2026](https://vut.ac.za/wp-content/uploads/2026/01/Prospectus-2026-FET-FINAL_20-Jan-2026.pdf) identifies qualification code **DI0823** as **Diploma in Electrical Engineering: Electronic Engineering** (printed programme section, PDF page 53). The current official [Electrical Engineering Department page](https://vut.ac.za/en_gb/electrical-engineering-department/) describes the department's programme streams as Computer Systems, Process Control, Power and Electronic Engineering. This provides context for the all-caps label, but does not conclusively establish whether the extra 2027 Table 4 line is a department heading or a separate NC(V) qualification.

**Decision:** keep the nine 2027 mainstream NSC engineering records and their nine separately displayed NC(V) source references. Do not create a tenth Electrical Engineering programme or NC(V) alternative from the all-caps line, and do not apply the Technical/Vocational Science note to every electrical stream without written VUT clarification. The 2026 prospectus is a historical qualification-identity cross-check only; it is not promoted as a 2027 admission rule. This does not change the pending VUT APS decision.

Sources:
- [VUT 2027 Undergraduate Minimum Admission Requirements](https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf), printed page 2, Table 4.
- [Current VUT Engineering and Technology Programmes page](https://vut.ac.za/engineering-programmes-vaal-university-of-technology/), NC(V) Table 4.
- [VUT Faculty of Engineering & Technology Prospectus 2026](https://vut.ac.za/wp-content/uploads/2026/01/Prospectus-2026-FET-FINAL_20-Jan-2026.pdf), DI0823 programme identity.
- [VUT Electrical Engineering Department](https://vut.ac.za/en_gb/electrical-engineering-department/), current department scope.


## Historical 2026 FET score-table cross-check — 30 December 2026

A fresh check of VUT's official *Faculty of Engineering & Technology Prospectus 2026* found a historical NSC score table on printed page 15 (PDF page 21). Its “VUT Score” column assigns:

| NSC percentage | NSC achievement rating | 2026 VUT score |
|---|---:|---:|
| 90–100% | 7 | 8 |
| 80–89% | 7 | 7 |
| 70–79% | 6 | 6 |
| 60–69% | 5 | 5 |
| 50–59% | 4 | 4 |
| 40–49% | 3 | 3 |
| 30–39% | 2 | 2 |
| 0–29% | 1 | 0 |

The 2026 FET table also lists separate bonus columns for Mathematics and Physical/Natural Science and English, and states that Life Orientation is excluded from all points and bonus calculations. This is a **2026 faculty prospectus**, not a 2027 FET scoring rule.

The lower band differs from the Senate-approved 2027 Faculty of Management Sciences Table 1 used for the current base calculator: the 2027 FMS table assigns **1 point** to 0–29%, whereas the 2026 FET table assigns **0**. This is a source-year and faculty-scope discrepancy, not permission to blend the two tables. Bokamoso retains the 2027 FMS conversion for its configured base estimate and does not apply the historical 2026 FET table to 2027 Engineering & Technology applicants.

This cross-check reinforces the remaining release gate: obtain the current 2027 FET faculty conversion and confirm whether its lower-band treatment and bonus rules match the 2027 FMS table. Until then, the base estimate remains explicitly provisional and programme matches remain review-only; no faculty bonus is inferred.

Sources:
- [VUT Faculty of Engineering & Technology Prospectus 2026](https://vut.ac.za/wp-content/uploads/2026/01/Prospectus-2026-FET-FINAL_20-Jan-2026.pdf), printed page 15 / PDF page 21.
- [VUT Faculty of Management Sciences Prospectus 2027, 17th edition](https://vut.ac.za/wp-content/uploads/2026/11/FMS-Prospectus-2027-Approved-at-Senate-06-Nov-2026.pdf), Table 1.
- [VUT 2027 Undergraduate Minimum Admission Requirements](https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf), programme-level requirements; not a complete cross-faculty scoring specification.
