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

## Next data collection step

Build a separate NC(V) and Report 191 catalogue from the current DHET curriculum documents, then verify delivery against each college's current prospectus or official programme page. Each programme record should carry its source year, qualification/subject level, provider evidence, campus (where published), source URL and verification status. Do not merge these records into the occupational provider table until their qualification systems and evidence fields are modelled separately.

## Official college websites

The directory now stores a direct official website URL for each of the 50 public TVET colleges. The national cross-check source is DHET's [TVETlinks directory](https://www.dhet.gov.za/SitePages/TVETlinks.aspx), which groups the public colleges by province and publishes their website domains. Where the DHET page still points to an older or misspelled domain, the app uses a current college-owned domain where independently confirmed (for example Coastal KZN, Elangeni, Central Johannesburg, Capricorn, Letaba, Sekhukhune, Vhembe, Flavius Mareka and Mthashana).

The website field is navigation assistance, not a verification of a current course offering. A link does not prove that an institution is accepting applications, that a listed programme is available at every campus, or that a place is available. Learners should verify the current prospectus, campus delivery, entry rules, fees, funding and deadlines on the college's own site or with its admissions office.

Implementation safeguards:
- Every college record must have an HTTPS website URL; the data validator fails if any of the 50 is missing it.
- Links open the institution website in a new tab and use `rel="noreferrer"`.
- The DHET occupational provider register remains a separate, dated 2026 data source; college website links are not used to infer any new provider/qualification relationships.
