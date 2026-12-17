# Tshwane University of Technology (TUT) — 2027 APS verification audit

**Reviewed:** 16 December 2026  
**Status:** configured with a conditional review warning for the unresolved six-subject selection rule  
**Scope:** national senior certificate scoring and the distinction between the APS score and programme entry conditions

## What the official 2027 material establishes

TUT's official 2027 General Information for First Year Enrolment states that:

- Life Orientation is not considered in APS.
- An achievement level 1 (0–29%) in a subject is not considered in APS.
- Applicants need an NSC or equivalent with a minimum of six subjects.
- English (Home Language or First Additional Language) must be at least Level 3.
- Mathematics, Technical Mathematics or Mathematical Literacy is required according to the specific programme.
- Further compulsory subjects and their minimum achievement levels depend on the selected programme.

The 2027 first-year course information also lists programme-specific minimum APS values, compulsory subject levels, campus information and application closing dates. The conversion used in the current implementation follows the TUT NSC level mapping: Level 7 = 7 points (80–100%), Level 6 = 6 (70–79%), Level 5 = 5 (60–69%), Level 4 = 4 (50–59%), Level 3 = 3 (40–49%), Level 2 = 2 (30–39%). Level 1 is excluded rather than scored as one point.

## Important distinction: six NSC entries vs six scored APS subjects

The six-subject NSC admission baseline and the six APS scoring slots are separate checks:

- The six-entry baseline counts valid NSC subject results, including Life Orientation and a Level 1 (0–29%) result where these are part of the learner's NSC record.
- The APS score excludes Life Orientation and Level 1 results. A learner can therefore have six NSC subject entries but only five, or fewer, subjects contributing points to the TUT APS estimate.
- Bokamoso now reports these states separately. Fewer than six entered NSC subjects triggers a six-NSC-entry warning; six NSC entries with fewer than six scored academic subjects triggers a partial-APS warning explaining the LO/Level 1 exclusions.
- While fewer than six subjects contribute to the provisional TUT APS, programme results remain **review-only** rather than being presented as a confirmed qualify/miss decision. This is a conservative display safeguard; it does not assert that TUT requires six score-bearing marks in every case.
- This distinction is not a change to TUT's scoring formula. It prevents a learner's six-subject admission baseline from being misrepresented as six APS-scored subjects.

## What the official 2027 text does not fully establish

The accessible official 2027 source text confirms the six-subject minimum and the exclusions above, but does not explicitly define how the APS subjects are selected when more than six eligible non-LO results are available. It also does not explicitly say that all programme-compulsory subjects must displace other higher-mark subjects in the six APS slots.

Secondary admissions summaries commonly describe TUT as using the best six, but that is not a substitute for a TUT-controlled 2027 statement. Bokamoso therefore treats its six-highest selection and any programme-required-subject inclusion as an operational estimate, not a confirmed interpretation of the university's full selection algorithm.

The 2026 TUT Part 1 prospectus describes programme-specific scoring/weighting provisions. Because that text is labelled for 2026, it is not used to assert a 2027 universal weighting rule.

## Implementation safeguard

- Keep the TUT method configured for the verified conversion and explicit exclusions.
- When more than six eligible marks are entered, provisionally calculate the highest six but attach a clear review warning.
- Any TUT programme result affected by that ambiguity is labelled review / confirm with institution, whether the provisional result would otherwise appear to meet or miss the numeric floor.
- Continue checking programme-specific minimum subjects and levels separately. Meeting an APS floor does not establish that all admission conditions or selection steps are satisfied.
- Do not present the catalogue of 47 source-linked 2027 routes as a complete transcription of all TUT offerings.

## Source register

- Official 2027 General Information for First Year Enrolment: https://www.tut.ac.za/media/tshwane-interim/site-content/documents/2027-General-Information-for-First-Year-Enrolment.pdf
- Official 2027 First Year Course Information: https://devwww.tut.ac.za/media/tshwane-interim/site-content/documents/First-Year-Course_Information.pdf
- Historical 2026 Part 1 prospectus (not treated as proof of a 2027 rule): https://www.tut.ac.za/media/tshwane-interim/site-content/images/prospectus/Part1_General_Information.pdf
