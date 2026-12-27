# Cape Peninsula University of Technology (CPUT) admissions audit

**Checked:** 13 December 2026  
**Prospectus year:** 2027  
**Official starting point:** [CPUT Step 1 — choose a qualification](https://www.cput.ac.za/component/content/article/step-1-choose-a-qualification?Itemid=0&catid=69)  
**Official live programme detail service:** [prospectus.cput.ac.za](https://prospectus.cput.ac.za/)

## The important design decision

CPUT does not have one universal APS score. Its 2027 undergraduate prospectus describes three different ways to calculate APS. The qualification's own prospectus entry specifies which method applies. Bokamoso therefore stores the method on every CPUT programme record and calculates the score separately for each course. The CPUT institution card says **Varies by programme**, rather than displaying a single misleading number.

## NSC formulas modelled

All three methods exclude Life Orientation and divide the weighted sum of the selected raw subject percentages by 10.

| Method | Subjects counted | Maximum |
| --- | --- | ---: |
| Method 1 | Six highest eligible subject percentages; programme-required subjects are included in the six where named | 60 |
| Method 2 | English + Mathematics × 2 + Physical Sciences × 2 + the next highest other subject | 60 |
| Method 3 | English + up to five other subject places; pure Mathematics and Accounting receive ×2 weighting when present | 80 |

The implementation records each subject's weight so the learner can see why a Method 2 or Method 3 score is higher than a simple average. CPUT's 2027 Accountancy table expressly allows one of Mathematics, Mathematical Literacy or Accounting for its programme subject condition; the prospectus note doubles pure Mathematics (not Mathematical Literacy) and Accounting when those subjects are present. The Method 3 calculator therefore reserves English, applies the published weights to pure Mathematics and/or Accounting when entered, and fills the remaining places with the next-highest eligible subjects. Scores retain one decimal place where required by the published method.

## Programme routes added

The first 13 records are deliberately a subset of the national prospectus, not a complete CPUT course list:

- Diploma in Engineering Technology in Mechanical Engineering — Method 2, APS 30; English 50%, Mathematics 50%, Physical Sciences 50%.
- Diploma in Mechanical Engineering in Mechatronics — Method 2, APS 30; English, Mathematics and Physical Sciences at 50%.
- Diploma in Industrial Engineering — Method 2, APS 30; English, Mathematics and Physical Sciences at 50%.
- Diploma in Engineering Technology in Civil Engineering — Method 2, APS 30; English, Mathematics and Physical Sciences at 50%.
- Diploma in Engineering Technology in Electrical Engineering — Method 2, APS 30; English, Mathematics and Physical Sciences at 50%.
- Diploma in Chemical Engineering — Method 2, APS 30; English, Mathematics and Physical Sciences at 50%.
- Bachelor of Engineering Technology in Electrical Engineering — Method 2, APS 36; English, Mathematics and Physical Sciences at 60%.
- Bachelor of Engineering Technology in Computer Engineering — Method 2, APS 36; English, Mathematics and Physical Sciences at 60%.
- Diploma in Accountancy — Method 3; APS 38; English 50% and one of Mathematics 40%, Mathematical Literacy 60% or Accounting 50%.
- Diploma in Accountancy (Extended) — Method 3; APS 35; English 50% and one of Mathematics 30%, Mathematical Literacy 40% or Accounting 30%.
- Diploma in Applications Development — Method 1; APS 28 with Mathematics or 30 with Mathematical Literacy.
- Diploma in Communication Networks — Method 1; APS 28 with Mathematics or 30 with Mathematical Literacy.
- Higher Certificate in Information and Communication Technology — Method 1; APS 24 with Mathematics or 26 with Mathematical Literacy.

## Conservative handling and limits

- These entries model the National Senior Certificate route only. CPUT also publishes NC and NC(V) pathways. Those qualifications are not converted into an NSC APS.
- Some engineering pages list Technical Mathematics, Technical Sciences or Electrical Technology as alternatives for particular applicants. They are not silently mapped into the Method 2 pure-Mathematics / Physical-Sciences slots. The current calculator reports the standard NSC route and leaves the alternate route for a faculty confirmation or a separately verified model.
- Technical Mathematics listed as a TVET-related option is not treated as a general NSC substitution.
- The Accountancy records explicitly model both the standard and Extended Curriculum routes because the 2027 prospectus publishes each APS score, method option and alternative subject threshold. The weighted subjects are handled separately from the subject-eligibility condition: an Accountancy-only entry can meet the published alternative, and Mathematical Literacy is not doubled. When a candidate uses an alternative that omits pure Mathematics or Accounting, Bokamoso calculates the published weights for the subjects present and flags the exact APS slot combination for confirmation with CPUT; the prospectus does not spell out each such combination.
- Applicants may meet minimums and still not receive an offer: programme selection, available places, later final results and faculty-specific conditions remain relevant.
- The CPUT official Step 1 page links the 2027 prospectus. Programme-level data is cross-checked against the university's live course detail service. Fees shown in the online detail system may relate to a previous academic year; no fees are encoded as admission requirements.

## Regression checks

The admission tests check all three formula examples, Life Orientation and Advanced Programme exclusions, double-weight subject contributions, missing Method 2 core subjects, programme-specific formula selection, the Accountancy route alternatives (Mathematics, Mathematical Literacy and Accounting), the Extended Curriculum threshold, conditional APS thresholds and Method 1 inclusion of programme-required subjects.
