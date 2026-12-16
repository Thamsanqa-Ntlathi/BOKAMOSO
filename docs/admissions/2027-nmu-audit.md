# Nelson Mandela University (NMU) 2027 Applicant Score audit

**Checked:** 13 December 2026  
**Source:** [Official NMU Undergraduate Programmes 2027 Z-card](https://www.mandela.ac.za/getmedia/29267715-7b08-41cc-80ed-e23dde7772ec/NMU-Z-CARD-UNDERGRAD-PROGRAMME_DIGITAL-FA?disposition=attachment)  
**University:** [Nelson Mandela University](https://www.mandela.ac.za)

## Scoring model

NMU does not use a conventional 1–7 APS for the routes in this guide. It uses an Applicant Score (AS), calculated by adding the actual percentages of six 20-credit subjects, excluding Life Orientation. The maximum base score is 600.

The six must contain three compulsory fundamentals:
1. One Home Language.
2. One First Additional Language.
3. One of Mathematics, Mathematical Literacy or Technical Mathematics.

When a learner has eight or more Grade 12 subjects, programme-required subjects are also forced into the six before the remaining places are filled with the highest eligible marks. Bokamoso also forces listed course requirements into the six for a consistent course-specific estimate when those subjects are present.

NMU adds a separate **7 points** where the applicant attends a public ordinary school in Quintile 1–3 and has at least 50% for Life Orientation. Life Orientation never occupies one of the six AS slots. Bokamoso asks for the optional school quintile; when it is unknown, the score excludes the bonus and displays a note instead of assuming eligibility.

## General NSC entry conditions

The 2027 guide states:
- Higher Certificate: NSC pass and at least 30% in the language of learning and teaching, plus university requirements.
- Diploma: at least 30% in the language of learning and teaching and four recognised 20-credit NSC subjects at 40% or higher.
- Bachelor's degree: at least 30% in the language of learning and teaching and four recognised 20-credit NSC subjects at 50% or higher.

The implemented bachelor's and diploma programme rows carry their corresponding four-subject statutory check, and NMU course matching separately checks the published English language-of-learning-and-teaching 30% floor. These checks are distinct from the six-subject AS and the programme's specific minimum marks.

## Programme routes added

This is an initial 8-programme subset of the 2027 Z-card, not the full NMU programme directory:

| Qualification | Published AS | Subject minima modelled |
| --- | ---: | --- |
| Bachelor of Engineering Technology (Mechanical Engineering) | 370 (Mathematics) / 370 (Technical Mathematics) | Maths or Technical Maths 60%; Physical Sciences or Technical Sciences 50% |
| Bachelor of Engineering Technology (Electrical Engineering) | 370 / 370 | Maths or Technical Maths 60%; Physical Sciences or Technical Sciences 50% |
| Bachelor of Engineering Technology (Civil Engineering) | 370 / 370 | Maths or Technical Maths 60%; Physical Sciences or Technical Sciences 50% |
| Bachelor of Engineering Technology (Industrial Engineering) | 370 / 370 | Maths or Technical Maths 60%; Physical Sciences or Technical Sciences 50% |
| BCom (Computer Science & Information Systems) | 390 (Mathematics only) | Mathematics 60% |
| BSc (Applied Mathematics, Mathematics, Computer Science, Mathematical Statistics & Physics) | 410 (Mathematics only) | Mathematics 65% |
| Diploma in Information Technology (Software Development) | 330 (Maths) / 345 (Maths Literacy) / 330 (Technical Maths) | Maths 40% / Maths Literacy 60% / Technical Maths 40% |
| Diploma in Information Technology (Support Services) | 330 / 345 / 330 | Maths 40% / Maths Literacy 60% / Technical Maths 40% |

A dash in the Z-card's Applicant Score columns is treated as no published route, not as an invitation to infer a threshold. The Bachelor of Information Technology is not included because the Z-card describes its entry as requiring a 60% average in the final year of an appropriate Diploma, rather than a normal direct school-leaver route. Prior-NMU-Higher-Certificate progression for some engineering qualifications is noted but is not converted into a matric AS route.

## Limits and safeguards

- The quintile bonus is only applied when the learner explicitly selects public school Quintile 1–3 and has 50% or higher in Life Orientation. Unknown school category does not receive the bonus by default.
- Alternative prior-NMU tertiary pathways, selection, limited programme capacity and any additional faculty checks are not implied to be satisfied by the school-leaver estimate.
- International, NC(V) Level 4 and other non-NSC conversion routes are not treated as NSC marks.
- The initial dataset covers eight routes, not every NMU programme or campus.
- Meeting the minimum AS and subject marks does not guarantee an offer. The official 2027 Z-card warns that places can be limited and further selection processes may apply.

## Regression tests

Tests cover the raw six-subject total, mandatory fundamentals, Life Orientation exclusion, the Quintile 1–3 +7 threshold and unknown-quintile safeguard, programme-specific subject inclusion, Maths/Maths Literacy/Technical Mathematics score routes, engineering science requirements and the bachelor's/diploma subject-count conditions.
