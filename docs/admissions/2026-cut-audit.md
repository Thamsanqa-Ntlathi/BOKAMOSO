# Central University of Technology (CUT) admissions audit

**Checked:** 13 December 2026  
**Primary APS source:** [CUT Admission Points](https://www.cut.ac.za/admission-points-ap)  
**Calendar cross-check:** [CUT Calendar 2026](https://cms.cut.ac.za/Files/Froala/eb2a99cd-f346-42c9-9aae-3598ecd7dfab.pdf)  
**Programme sources:** direct official links are recorded on each course in the registry.

## Verified NSC scoring method

CUT's current Admission Points page and 2026 Calendar describe a score based on the **best six academic subjects plus Life Orientation**. Life Orientation contributes a maximum of one point; the current Admission Points page states that the one point applies regardless of the percentage achieved. The maximum modelled score is therefore 49 (six subjects × 8 plus one LO point).

| NSC mark | CUT points |
|---|---:|
| 90–100% | 8 |
| 80–89% | 7 |
| 70–79% | 6 |
| 60–69% | 5 |
| 50–59% | 4 |
| 40–49% | 3 |
| 30–39% | 2 |
| Below 30% | Not stated in the published table |

The 2026 Calendar's NSC scoring table begins at 30%. It does not publish a value for marks below 30%. Bokamoso provisionally assigns zero to a selected mark below 30% and puts that result into **Confirm with institution**. This avoids silently treating CUT as if it used another university's scale.

CUT states a general minimum of 27 points, but programme pages set their own higher thresholds and subject conditions. The current Admission Points page also notes that applicants with 22–26 points may be subject to a selection test, subject to vacancies.

## English and NSC endorsement

CUT's current page says 50% in English Home Language or First Additional Language is generally expected. Its 2026 Calendar states that applicants with at least 27 CUT points and 40–49% in English may be considered individually at the relevant Dean's discretion. Bokamoso flags this case for manual review; it does not treat the discretion as guaranteed admission.

CUT programme pages describe the NSC bachelor or diploma endorsement, including four subjects at the relevant level, Home Language at 40%, and the Language of Learning and Teaching at 30%. The matcher checks the four-subject threshold, a Home Language mark of at least 40%, English at least 30%, and the 6-of-7 NSC pass rule. A single subject below 30% is allowed; two failing subjects among the seven counted subjects are not. Programme-specific English minima (usually 50%) remain separate.

## Programme starter catalogue

Nine routes are currently recorded from CUT's live programme pages:

- Bachelor of Engineering Technology in Mechanical Engineering (APS 32; Mathematics 60%, Physical Sciences 50%, English 50%).
- Bachelor of Engineering Technology in Electrical Engineering (APS 32; Mathematics 60%, Physical Sciences 50%, English 50%).
- Diploma in Engineering Technology in Mechanical Engineering (APS 27; Mathematics, Physical Sciences and English 50%).
- Diploma in Engineering Technology in Electrical Engineering (APS 27; Mathematics, Physical Sciences and English 50%).
- Diploma in Computer Networking (APS 27; Mathematics or Computer Science 40%, or Mathematical Literacy 60%).
- Diploma in Computer Networking ECP (APS 22–26; Mathematics or Information Technology/Computer Studies 40%, or Mathematical Literacy 60%; selection test and ECP restrictions apply).
- Diploma in Information Technology (same mainstream APS and subject alternatives; Bloemfontein and Welkom).
- Diploma in Information Technology ECP (APS 22–26, Maths or Information Technology 40%, or Maths Literacy 60%, English 50%; subject to selection and ECP regulations).
- Bachelor of Radiography in Diagnostics (APS 30; Mathematics, Physical Sciences and Life Sciences 50%, LO 40%; formal selection required).

CUT's current programme pages use the label **Computer Science** for some school-subject alternatives, while its ECP page and older official guide also use **Information Technology / Computer Studies**. Bokamoso maps the CAPS Information Technology subject key to this wording only as a provisional route and flags a result for institutional confirmation when the learner relies on IT rather than Mathematics or Mathematical Literacy.

## Scope and limitations

- This is a starter catalogue, not a complete CUT prospectus database.
- The CUT 2026 Calendar and current programme pages were checked, but future intake criteria can change.
- NC(V), N4–N6, international qualification conversions, RPL, and all faculty selection tests are not fully modelled.
- The Radiography page states a formal selection process; meeting the displayed minimums is not a guarantee of selection.
- The 22–26 point range is not a blanket admission offer. ECP and selection-test availability are subject to programme and campus rules.
- All results are planning estimates, not admissions decisions.

## Regression coverage

The test suite checks the CUT conversion boundaries, best-six plus LO calculation, provisional handling of the unpublished below-30 band, APS maximum, English discretion review, Mathematics-only engineering rule, diploma endorsement checks, IT/Computer Science manual-review mapping, 22–26 ECP bounds and Radiography subject requirements.
