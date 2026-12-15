# University admissions verification register

**Last checked:** 16 December 2026  
**Admissions cycle used for new programme records:** 2027  
**Rule:** An institution's calculator is enabled only when its published scoring formula can be reconstructed from an official source. Programme requirements are recorded separately from the general APS rule.

## Newly enabled APS formulas

### University of Limpopo (UL) — six-subject NSC 1–7 score

The 2027 undergraduate prospectus says the APS is the total of six recognised 20-credit subjects, selected according to the specific faculty requirements. Life Orientation is excluded. The published conversion gives 7 for 80–99%, 6 for 70–79%, 5 for 60–69%, 4 for 50–59%, 3 for 40–49%, 2 for 30–39% and 1 for 0–29%.

Implementation: `top6Standard7`, maximum 42. For programme records, the subjects tied to the programme's published subminimums are brought into the six before filling the remaining places with the highest entered marks. UL states that meeting the APS does not guarantee admission.

Official source: [UL 2027 Undergraduate Prospectus](https://www.ul.ac.za/wp-content/uploads/2025/03/Undergraduate-Prospectus-2027.pdf), APS explanation on the opening admission pages and programme tables in the Management & Law section.

Programme records entered: BAcc; BCom Accountancy (standard and extended); BCom Human Resource Management (standard and extended); BCom Business Management; BCom Economics; BAdmin; LLB (standard and extended). Subject thresholds were captured from the listed programme tables. For LLB, the prospectus gives 60% English and notes that 50% English Home Language is accepted; the app stores these as different subject-specific thresholds.

### University of South Africa (Unisa) — general six-subject NSC 1–7 score

Unisa's general admission page explains that the APS uses six recognised 20-credit subjects, excludes 10-credit Life Orientation, and has a maximum of 42 using the standard NSC 1–7 score bands. Unisa also warns that meeting general and qualification-specific minimums does not guarantee a place where spaces are limited.

Implementation: `top6Standard7`, maximum 42. The current app calculates the general APS only. It deliberately does not present course matches until the qualification-specific catalogue and entry rules have been entered and verified.

Official source: [Unisa General Admission Requirements](https://www.unisa.ac.za/sites/corporate/default/Apply-for-admission/Undergraduate-qualifications/Qualifications/General-admission-requirements/?P_XSLFile=unisa/lms.xsl).

### Vaal University of Technology (VUT) — six-subject NSC 1–8 score

The 2027 minimum admission requirements document lists programme totals excluding Life Orientation and uses an eight-point scale. The conversion table gives the eighth point for 90%+; the 2027 programme tables separately specify compulsory subjects and programme-level subminimums.

Implementation: `top6Standard8`, maximum 48. Course matching pulls the programme's compulsory subject marks into the six-subject calculation where those subjects are specified in the recorded requirements.

Official source: [VUT 2027 Undergraduate Minimum Admission Requirements](https://vut.ac.za/wp-content/uploads/2026/03/2027-Undergraduate-Minimum-Admission-Requirements.pdf).

Programme records entered:
- Three-year Diploma in Engineering (Mechanical Engineering): APS 24; at least 50% in English, Mathematics and Physical Sciences.
- Four-year extended Mechanical Engineering diploma: APS 22; at least 40% in each of those three subjects.
- Diploma in Information Technology: APS 26 with Mathematics or Technical Mathematics at 50%, or APS 28 with Mathematical Literacy at 70%.
- Extended Diploma in Information Technology: APS 24 on the Mathematics/Technical Mathematics route, or APS 26 on the Mathematical Literacy route; the relevant subject minimum remains in place.

The engineering section groups Mechanical Engineering under the mainstream and extended diploma tables. The current records therefore do not infer separate NSC mainstream rules for every other engineering specialisation from the NC(V) table.

### Walter Sisulu University (WSU) — six-subject Category 1 + Category 2 score

The 2027 WSU brochure states that six subjects count, excluding Life Orientation. Category 1 is English plus one other language subject. Category 2 is the four highest remaining subjects, excluding Life Orientation and the Category 1 languages; programme-required subjects must be included in those four. The NSC conversion runs from 8 points at 90–100% down to 1 point at 0–29%.

Implementation: `wsu`, maximum 48. The app chooses the strongest entered English result, then the strongest other language result, then the four highest eligible non-language subjects. Programme requirement subjects are selected first within Category 2. Where a learner has not entered English, a second language, or a required programme subject, the result includes a warning rather than silently pretending the six-subject formula is complete.

Official source: [WSU 2027 Undergraduate Information Brochure & Admission Requirements](https://www.wsu.ac.za/media/attachments/2026/05/27/2027-information-brochure-admission-requirements.pdf), APS conversion table and qualification pages.

Programme records entered:
- Diploma in Electrical Engineering: APS 24; English, Mathematics and Physical Sciences at 50%. The brochure lists an APS 22 extended route where one of these three subjects may be one NSC achievement level lower; this flexibility is described in the note rather than incorrectly represented as three independent 40% minimums.
- Diploma in Mechanical Engineering: APS 24; English 50%; Mathematics or Technical Mathematics 50%; Physical Sciences or Technical Sciences 50%. The brochure lists an APS 22 extended route with one of those three subject groups allowed one NSC level lower; the note explains this exception.
- Bachelor of Laws: APS 26; English 60%; Mathematics 40% or Mathematical Literacy 50%.

## Remaining institutions kept pending

Fourteen universities remain in the directory but do not yet have an enabled APS calculator:

- Cape Peninsula University of Technology (CPUT)
- Central University of Technology (CUT)
- Durban University of Technology (DUT)
- Mangosuthu University of Technology (MUT)
- Nelson Mandela University (NMU)
- Rhodes University
- Sefako Makgatho Health Sciences University (SMU)
- Sol Plaatje University (SPU)
- Tshwane University of Technology (TUT)
- University of the Free State (UFS)
- University of Fort Hare (UFH)
- University of Mpumalanga (UMP)
- University of Venda (UNIVEN)
- University of Zululand (UNIZULU)

Reasons vary: some official pages state programme-specific thresholds without a sufficiently precise overall APS subject-selection rule; some available scoring descriptions are from an earlier admissions cycle; and some formula details (such as the role of Life Orientation or required-subject selection) remain unclear. CUT publishes an APS scale and says Life Orientation contributes a limited amount, but the accessible public page does not fully describe which subjects are used in every case. MUT publishes a best-five score and scale, but the source reviewed did not resolve the exact Life Orientation handling. These have therefore not been guessed into a general calculator.

## Data and matching safeguards

- The app stores the official source URL and the date checked with each newly verified formula and programme.
- Subject alternatives can have different thresholds. For example, a course may accept Mathematics at one percentage or Mathematical Literacy at a higher percentage; the matcher evaluates each alternative against its own threshold.
- For UL, VUT and WSU programme records, the matcher passes required subject keys into the APS calculation where the documented method makes those subjects part of the score.
- A general APS score is not a university offer. Programmes may also have capacity limits, additional selection methods, portfolios, tests, NBTs, campus-specific requirements or later-year changes.
- The subject list now includes Home Language and First Additional Language keys for all 11 official South African languages so WSU language-category selection and general profile entry are not restricted to only a subset of languages.
- The sourceYear and verifiedOn fields are intended to make the cycle and last review visible in the product. Recheck every source before publishing the next admissions cycle.

## Current coverage snapshot

| Coverage | Count |
| --- | ---: |
| Public universities listed | 26 |
| APS formulas enabled | 12 |
| APS formulas still pending | 14 |
| Universities with programme records | 11 |
| Programme records in the catalogue | 89 |
| Public TVET colleges listed | 50 |
| Official South African languages represented with HL/FAL subject keys | 11 |
