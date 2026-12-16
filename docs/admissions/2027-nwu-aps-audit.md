# North-West University 2027 APS audit

**Checked:** 16 December 2026  
**Controlling source:** [NWU Admissions Policy, approved by Council on 13 March 2025](https://www.nwu.ac.za/sites/www.nwu.ac.za/files/files/i-governance-management/policy/2025/7P_7.1_Admissions-Policy-approved-Council-13-March-2025.pdf)  
**2027 cross-checks:** [2027 Grade 12 Prospectus](https://studies.nwu.ac.za/sites/studies.nwu.ac.za/files/files/undergrad/2027-Grade-12-prospectus.pdf) · [NWU APS Calculator](https://studies.nwu.ac.za/studies/aps-calculator)

## Controlling NSC APS method

The Council-approved Admissions Policy (reference 7P_7.1, approved 13 March 2025 and reviewed in 2028) is the controlling admissions rule. Section 1.2 says that where an admissions matter may conflict with other NWU guidelines or frameworks, the Admissions Policy takes precedence.

Section 6.1.2 and Appendix 2, Table 1 define the NSC APS as:
- three compulsory 20-credit NSC subjects; plus
- the next best three 20-credit NSC subjects.

Appendix 2, Table 3 identifies the compulsory subjects as **two official languages** and **Mathematics or Mathematical Literacy**. The conversion is an eight-point scale:

| NSC rating | Mark range | APS points |
| --- | ---: | ---: |
| 8 | 90–100% | 8 |
| 7 | 80–89% | 7 |
| 6 | 70–79% | 6 |
| 5 | 60–69% | 5 |
| 4 | 50–59% | 4 |
| 3 | 40–49% | 3 |
| 2 | 30–39% | 2 |
| 1 | 0–29% | 1 |

The six subjects total a maximum of **48 points**. Life Orientation is a 10-credit subject and is excluded from the APS calculation. The policy separately states that a Level 3 achievement in LO is required for the NSC and that Level 5 or higher may be considered as a recommendation in boundary cases or for certain programmes; neither changes the APS calculation.

## 2027-source reconciliation

The 2027 Grade 12 Prospectus (page 5) also says that APS is calculated using six subjects, excluding Life Orientation, and illustrates the method with marks ranging from 69% to 85%. That example does not test the 90%+ band and does not display a complete South African NSC conversion table. It therefore does not displace the controlling policy's explicit Level 8 (90–100%) row.

The live official APS Calculator page separately provides fields for **Language 1, Language 2, Maths, Subject 4, Subject 5 and Subject 6**. This corroborates the policy's three compulsory subject categories and the six-subject total.

## Bokamoso implementation

The NWU calculator now has a dedicated `nwu` method rather than sharing the generic seven-point method:
- reserve two different official languages;
- reserve Mathematics or Mathematical Literacy;
- fill the remaining three places with the highest eligible subjects;
- use the Council policy's 1–8 conversion;
- exclude Life Orientation and Advanced Programme Mathematics; and
- display a maximum APS of 48.

Two levels of the same language (for example, English HL and English FAL) cannot fill both official-language slots. If a learner has entered only one official language or has not entered Mathematics / Mathematical Literacy, the result identifies the missing compulsory component and the course match is not displayed as a qualification.

## Other general bachelor-entry requirements

The policy's Appendix 2, Table 2 separately requires at least four recognised 20-credit subjects at 50% or higher for bachelor's-degree entry. This is not a part of the 48-point APS total. Bokamoso now checks this four-subject baseline independently for NWU degree routes.

The policy and 2027 prospectus also require at least 50% in the language of education at Home or First Additional Language level. Bokamoso does not currently ask the learner to identify which language was used as the language of education. The calculator therefore attaches a manual-confirmation warning to potential NWU matches rather than inferring the language from the learner's marks. Programme-specific subject percentages, language-of-learning requirements, selection rules and enrolment capacity remain separate from the APS. NWU's policy also says that meeting the minimum does not necessarily secure admission where a qualification has capacity constraints or other selection requirements.

## Regression coverage

The admissions tests verify:
- 89% = 7 points and 90–100% = 8 points;
- a 48-point maximum and six counted subjects;
- inclusion of two different official languages and Mathematics / Mathematical Literacy;
- selection of the next three best eligible subjects after the compulsory core;
- Life Orientation exclusion;
- that stronger additional subjects cannot displace a compulsory core subject; and
- that two English-level entries do not substitute for two different official languages;
- the separate four-subject bachelor-entry threshold at 50%; and
- a manual review warning for the language-of-education condition, which the profile does not separately identify.

## Source caveats

The 2027 Grade 12 Prospectus provides a simplified six-best-subject example, but the Council-approved Admissions Policy takes precedence where its detailed conversion table or compulsory-subject rules are more specific. Programme-level thresholds still need to be read from the current NWU prospectus and faculty material. The NWU catalogue is a starter tranche, not a complete record of every programme, campus, extended route or selection condition. A Bokamoso score is planning guidance, not an admission offer.
