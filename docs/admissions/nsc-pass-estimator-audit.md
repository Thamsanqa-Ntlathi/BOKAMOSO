# National Senior Certificate pass and higher-education access estimator audit

**Reviewed:** 16 December 2026  
**Decision:** do not restore the previous `matricPassType` implementation as-is. Rebuild any NSC guidance as a separate, source-labelled tool, independent of university APS.

## Why this is separate from university APS

An NSC pass pattern, a national higher-education access category and an institution's APS are different things. A university can apply its own subject basket, score conversion, prerequisites, faculty selection and capacity rules. Bokamoso must not treat a generic national access check as an institution APS, or use one score as a substitute for the other.

## Official evidence reviewed

The Department of Basic Education's **2025 Director-General Technical Briefing on NSC examinations**, dated 12 January 2025, includes “NSC Pass Requirements” on PDF page 44. It summarises four distinct patterns:

| Outcome described in the DBE briefing | Published pattern |
| --- | --- |
| National Senior Certificate | At least 40% in Home Language; at least 40% in two other subjects; at least 30% in three other subjects; pass at least 6 of 7 subjects. |
| Higher Certificate access | At least 40% in Home Language; at least 30% in the language of learning and teaching; at least 40% in two other subjects; at least 30% in three other subjects; pass at least 6 of 7 subjects. |
| Diploma access | At least 40% in Home Language; at least 40% in three other subjects excluding Life Orientation; at least 30% in the higher-education institution's LoLT; pass at least 6 of 7 subjects. |
| Bachelor's access | At least 40% in Home Language; at least 50% in four other subjects excluding Life Orientation; at least 30% in the LoLT; at least 30% in one other subject; pass at least 6 of 7 subjects. |

The DBE's 2021 *Regulations pertaining to the National Curriculum Statement Grades R–12* explain that LoLT is the language chosen by the school's governing body in consultation with parents and used for instruction and assessment. The regulations describe the required seven-subject NSC package: two official languages (one Home Language and the other at Home or First Additional Language level, with one being the LoLT), Mathematics or Mathematical Literacy, Life Orientation and at least three Group B subjects, subject to the policy's pathways and conditions.

These are national baseline descriptions, not a replacement for the current certification decision, special provisions, assessment-body rules or an institution's own requirements. The technical briefing is a summary; before production implementation, check whether a newer DBE policy or circular has superseded any threshold or wording.

## Defects identified in the previous main-branch implementation

The removed `matricPassType` implementation:

1. Took `enteredMarks.slice(0, 7)`. If more than seven marks were entered, the result depended on row-entry order rather than an explicitly identified NSC subject package.
2. Used `English` as a proxy for the LoLT. English may be an important institutional requirement, but LoLT is the school's selected teaching language and must not be inferred from the subject called English.
3. Clamped entered values to 0–100 inside the scoring path. That could turn invalid input into a different, apparently valid score, contrary to the APS input-integrity rule.
4. Combined the national certificate check and higher-education access checks in one function, allowing a missing assumed English mark to obscure a separate certificate-pattern result.
5. Did not make the chosen Home Language and LoLT explicit profile decisions.

## Required design before implementation

- Keep this estimator separate from each institution's APS/AP/AS calculation.
- Identify the actual seven subjects in the learner's NSC package. If more subject marks are entered, ask the learner to mark which seven belong to the NSC package; never choose the first seven or silently select the highest seven.
- Confirm one subject as the learner's Home Language and confirm the LoLT explicitly from the entered language subjects. Do not hard-code English as LoLT.
- Check distinct subjects in each threshold group so that one result cannot fill multiple “other subject” slots when the published pattern requires separate subjects.
- Treat Life Orientation according to the pattern being tested; the Bachelor's and Diploma additional-subject thresholds explicitly exclude it, while the package's 6-of-7 count refers to the full seven-subject package.
- Show separate, plain-language outcomes for NSC certificate pattern, Higher Certificate access pattern, Diploma access pattern and Bachelor's access pattern. Missing LoLT should pause tertiary-access checks without erasing the independent certificate-pattern estimate.
- Show Grade 11 results as provisional planning guidance only. Final results, condonation and certificate issue are determined through official assessment and certification processes.
- Never present this national estimate as an APS or as proof that a specific university programme will admit the learner.
- Add regression cases for exactly seven identified NSC subjects, more than seven entered marks, non-English LoLT, 0% as entered data, duplicate subjects, input-order independence, each access pattern and insufficient subject counts.

## Official sources

- Department of Basic Education, *National Senior Certificate Examinations — Results of the Class of 2025, Director-General Technical Briefing* (12 January 2025), page 44: https://www.education.gov.za/Portals/0/Documents/Reports/2025%20DG%20Technical%20Briefing%20NSC.pdf?ver=2026-01-12-191524-000
- Department of Basic Education, *Regulations pertaining to the National Curriculum Statement Grades R–12* (updated 5 February 2021), especially the definition of LoLT and Grade 10–12 subject-package regulations: https://www.education.gov.za/Portals/0/Documents/Policies/Regulations%20NCS%2005%20Feb%202021.pdf

