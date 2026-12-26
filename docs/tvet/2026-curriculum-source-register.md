# TVET curriculum source register

**Last reviewed:** 14 December 2026  
**Purpose:** Give learners direct access to authoritative national TVET curriculum references while keeping curriculum structure separate from actual campus-level programme availability.

## Official DHET references

| Resource | What it is useful for | What it does not prove |
| --- | --- | --- |
| [DHET curriculum documents library](https://www.dhet.gov.za/SitePages/DocCurriculumDocuments.aspx) | NC(V) subject guidelines, NC(V) policy and Report 191 / NATED curriculum documents. | That a specific college is currently offering a subject or programme. |
| [2026 NC(V) Level 3 textbook catalogue](https://www.dhet.gov.za/Technical%20and%20Vocational%20Education%20and%20Training%20Co/NC%28V%29%20Level%203%20Textbook%20Catalogue%202026_Updated_30%20September%202026.pdf) | Current 2026 Level 3 subject and learning-material reference. | Campus, intake, seats, entry criteria or provider accreditation. |
| [2026 NATED / Report 191 textbook catalogue](https://www.dhet.gov.za/Technical%20and%20Vocational%20Education%20and%20Training%20Co/Report%20191%20Catalogue%20for%20Reviewed%20Curriculum/Report%20191%20NATED%20Textbooks%20Catalogue%20for%20Revised%20Curriculum%20_10%20February%202026.pdf) | Reviewed Report 191 / NATED subject and level references. | That every historic NATED programme remains open for new enrolment. |
| [2026 occupational qualification/provider list](https://www.dhet.gov.za/Technical%20and%20Vocational%20Education%20and%20Training%20Co/List%20of%20Occupational%20Programmes%20updated%20for%202026%20for%20website.pdf) | Qualification IDs, programme numbers, NQF sub-framework, source NSFAS allowance field and participating college names. | A particular campus, current intake, available seats, application dates or an individual learner's NSFAS eligibility. |

## Why the app presents these separately

South African TVET routes include different qualification systems and source records. A national curriculum document describes programme structure; a provider register names participating colleges; a college prospectus or official admissions notice is needed to confirm the qualification at a particular campus and intake.

Bokamoso therefore:
- Keeps the DHET 2026 occupational list as a dated provider snapshot.
- Does not infer NC(V) or NATED delivery at a college from a curriculum document alone.
- Does not interpret a blank provider field as proof that a college offers no TVET programmes.
- Does not describe the source NSFAS allowance column as a guarantee of individual funding eligibility.
- Directs learners to confirm campus, intake, entry requirements and application dates with the college.

## College-page NC(V) and NATED pilot — 14 December 2026

The first college-page programme tranche is now implemented as a separate `TVET_COLLEGE_OFFERINGS` dataset, not mixed into the DHET occupational-provider table. It contains **223 listings across nine colleges**:

| College | Listings | Evidence captured |
| --- | ---: | --- |
| Capricorn TVET College | 30 | Business and Engineering course pages; 8 NATED business routes, 8 NC(V) business routes, 7 NATED engineering routes and 7 NC(V) engineering routes. The pages do not consistently state level ranges or campuses, so Bokamoso labels those details as unspecified. |
| Waterberg TVET College | 22 | NC(V) and NATED listings grouped by IT and Computer Science Centre, Business Studies Centre, Engineering and Skills Training Centre, and Thabazimbi Campus. The study-materials page states NC(V) Levels 2–4 and several NATED ranges. |
| Sekhukhune TVET College | 19 | Eight NC(V) routes with CS Barlow / CN Phatudi campus labels, plus eleven NATED Engineering and Business Studies routes from the college's course pages. |
| Letaba TVET College | 13 | Six NC(V) and seven NATED programme pages with published levels and campus locations where stated. NATED routes include Business Management, Management Assistant, Financial Management, Electrical, Civil and Mechanical Engineering, and Farming Management & Mechanisation. |
| Vhembe TVET College | 56 | Campus-specific routes across Makwarela (23), Thengwe (4), Tshisimani (16), Mavhoi (6), Mashamba (4) and Musina (3), using the college's own campus programme pages. The visible pages explicitly identify NC(V) Levels 2–4 and NATED N4–N6 or N1–N6 ranges. Mashamba records only Farming Management where its campus page names it; the three Musina Engineering routes are transcribed from the Musina campus page. |
| Mopani South East TVET College | 19 | Five NC(V) and six NATED / Report 191 routes from Phalaborwa Campus, plus five NC(V) and three NATED routes from Sir Val Duncan Campus. Current college programme pages show NC(V) Levels 2–4 and NATED N4–N6 subject structures. |
| Ekurhuleni West TVET College | 8 | NC(V) Level 2–4 listings on the college's current programmes page: Transport & Logistics (Kempton Park); Civil Engineering and Building Construction (Tembisa); Electrical Infrastructure Construction, Engineering and Related Design and Information Technology and Computer Science (five campuses); Mechatronics (Germiston); Hospitality (Germiston, Kathorus, Alberton and Kempton); Tourism (Kempton Park). |
| South West Gauteng TVET College | 31 | Sixteen NC(V) programme families at Levels 2–4 and fifteen Report 191/NATED routes. The live NC(V) page separately lists both Fundamentals and Transport and Logistics, alongside Civil Engineering, Education and Development, Electrical Infrastructure Construction, Engineering and Related Design, Finance/Economics/Accounting, Hospitality, ICT, Management, Marketing, Office Administration, Primary Agriculture, Primary Health, Safety in Society and Tourism. The live NATED page lists six Business Studies routes, four Engineering routes (including Water and Waste Treatment N1–N3) and five Utility Studies routes. Campus assignments are not stored because the current web pages do not specify one campus for each route; some course-material links on the NC(V) page refer to 2019 materials. These records are programme-page references, not confirmation of open 2027 intake. |
| Coastal KZN TVET College | 25 | Twelve NC(V) routes at Levels 2–4 and thirteen NATED / Report 191 entries. The NC(V) routes span Business Studies, Engineering Studies and General Studies; the NATED records separate Engineering N1–N3 and N4–N6 pathways. Programme pages publish selected campus information (for example NC(V) FEA at Umlazi-BB; Office Administration at As-Salaam, Umlazi-BB, Appelsbosch and Ubuhle-Bogu; and separate engineering campus/level ranges). The college home page states NC(V) is offered at Levels 2–4, while NATED Engineering is trimester-based and Business Studies semester-based. These are source-page listings, not confirmation of a current intake or available seat. |

The implementation stores the college, programme name, system (NC(V) or NATED / Report 191), level label, campus where published, official source URL and source-check date. It does not create APS scores for TVET programmes, and it does not infer that every route is open for the next intake. Where a college page does not state a level or campus, the user interface says so instead of filling in a guessed value.

Official college programme pages:
- Capricorn TVET College — [Business Studies](https://capricornonline.co.za/business-courses/) and [Engineering Studies](https://capricornonline.co.za/engineering-courses/).
- Waterberg TVET College — [Study materials / programme listings](https://www.waterbergcollege.co.za/study_materials.php).
- Sekhukhune TVET College — [NC(V) programmes](https://www.sekhukhunetvet.edu.za/courses/ncv-programmes.html), [NATED programmes](https://www.sekhukhunetvet.edu.za/forms/enrollment/courses-full-time/nated-programmes.html).
- Letaba TVET College — [NC(V) Office Administration](https://dev.letcol.co.za/programs/ncv-office-administration-l2-l4), [NC(V) Tourism](https://dev.letcol.co.za/programs/ncv-tourism-l2-l4), [NATED Business Management](https://www.dev.letcol.co.za/programs/business-management-nated), and the [official course index](https://dev.letcol.co.za/about/courses-offered).
- Vhembe TVET College — [Makwarela](https://www.vhembecollege.edu.za/makwarela/), [Thengwe](https://www.vhembecollege.edu.za/thengwe-campus/), [Tshisimani](https://www.vhembecollege.edu.za/tshisimani-campus/), [Mavhoi](https://www.vhembecollege.edu.za/mavhoi-campus/), [Mashamba](https://www.vhembecollege.edu.za/mashamba-campus/) and [Musina](https://www.vhembecollege.edu.za/musina-campus/) campus programme pages.
- Mopani South East TVET College — [NC(V) programme list](https://mopanicollege.edu.za/national-certificate-vocational/) and [NATED / Report 191 programme list](https://mopanicollege.edu.za/nated-report-191-programmes/).
- Ekurhuleni West TVET College — [official programmes page](https://www.ewc.edu.za/programmes.html).
- South West Gauteng TVET College — [NC(V) programme families](https://www.swgc.co.za/ncv/) and [Report 191 / NATED N1–N6 programme list](https://www.swgc.co.za/report-191-nated-n1-n6/).
- Coastal KZN TVET College — [college course information](https://www.coastalkzn.co.za/), [NC(V) programme index](https://www.coastalkzn.co.za/programmes_ncv.html) and [NATED / Report 191 programme index](https://www.coastalkzn.co.za/programmes_nated.html). The individual qualification pages are linked from these official indexes.

The official 2026/2027 prospectus clarifies that **Report 191 Business Studies N4 is being phased out**. It is available only for repeaters during the transition period; N5 has its first scheduled opportunity in Semester 2, 2027 and N6 in Semester 2, 2028. Bokamoso therefore labels the Business Management entry as N5–N6 new-entrant stages and does not imply new entry to N4. See the [official 2026/2027 prospectus](https://mopanicollege.edu.za/wp-content/uploads/2026/04/2026-2027-PROSPECTUS.pdf), page 15 of the PDF.

Lephalale is not counted as a college-page programme tranche member yet: the DHET-listed college domain currently appears parked/unavailable, and the most recent accessible programme lists found in this review were third-party summaries rather than a current college-owned prospectus. No NC(V)/NATED route has been added for Lephalale from secondary sources. **Next data collection step:** extend this source-backed college-page catalogue to the remaining 41 public colleges and revisit Lephalale if the college restores its official programme pages. For each college, use its current official programme page or prospectus and record programme system, level, campus (where published), source URL and date checked. Keep these programme-page records separate from the DHET occupational provider register. Do not infer a campus or current intake from a curriculum document or an old prospectus.

## Official college websites

The directory stores an official HTTPS destination for each of the 50 public TVET colleges. For 49 entries this is the college-owned website; Lephalale TVET College is an exception. On 14 December 2026 the DHET directory still pointed to `lephalalefetcollege.co.za`, but that domain's current landing page indicated that the domain may be for sale. The card therefore links to DHET's current [L institutional contact listing](https://www.dhet.gov.za/SitePages/L.aspx), which records Lephalale's telephone, email and address, rather than presenting an unavailable domain as a functioning college website. The national cross-check source is DHET's [TVETlinks directory](https://www.dhet.gov.za/SitePages/TVETlinks.aspx), which groups public colleges by province and publishes their website domains. Other colleges use current college-owned domains where independently confirmed.

The website field is navigation assistance, not a verification of a current course offering. A link does not prove that an institution is accepting applications, that a listed programme is available at every campus, or that a place is available. Learners should verify the current prospectus, campus delivery, entry rules, fees, funding and deadlines on the college's own site or with its admissions office.

Implementation safeguards:
- Every college record must have an HTTPS website URL; the data validator fails if any of the 50 is missing it.
- Links open the institution website in a new tab and use `rel="noreferrer"`.
- The DHET occupational provider register remains a separate, dated 2026 data source; college website links are not used to infer any new provider/qualification relationships.
