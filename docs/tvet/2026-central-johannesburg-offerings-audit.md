# Central Johannesburg TVET College programme audit

**Checked:** 15 December 2026  
**Scope:** Current college-owned course index, ICT programme detail page, homepage notice and institutional information. The course index is an undated catalogue page; it is not a live campus capacity or intake feed.

## College-page NC(V) and NATED listing rows

The official [Courses page](https://cjc.edu.za/courses/) separates its catalogue into **16 NATED course headings** and **11 NC(V) course headings**. BOKAMOSO records these as 27 searchable listing rows. The rows represent the headings shown by the college, not 27 separately verified qualifications or guaranteed next-intake offerings.

### NATED / Report 191 — 16 course-index headings

| Programme heading | Campus label(s) shown on the course index |
| --- | --- |
| Art & Design | Smit Street |
| Building & Civil Engineering | Ellis Park |
| Business Management | Parktown |
| Mechanical Engineering | Alexandra; Ellis Park; Riverlea |
| Clothing Production | Alexandra |
| Cosmetology | Alexandra |
| Electrical Engineering (Heavy Current) | Alexandra; Ellis Park; Riverlea |
| Electrical Engineering (Light Current) | Alexandra; Ellis Park; Riverlea |
| Financial Management | Parktown |
| Haircare | Alexandra |
| Hospitality | Smit Street |
| Human Resource Management | Parktown |
| Studio Work | Smit Street |
| Travel & Tourism | Riverlea |
| Music Performance | Smit Street |
| Marketing Management | Parktown |

The course index does not assign a specific N-level stage to each heading. BOKAMOSO therefore uses “stage not specified on the course index” instead of assuming every route is N4–N6 or collapsing N1–N3 and N4–N6 where the college has not identified the stage.

### NC(V) — 11 course-index headings

| Programme heading | Campus label shown on the course index |
| --- | --- |
| Cosmetology | Alexandra |
| Civil Engineering & Building Construction | Ellis Park |
| Engineering & Related Design – Electrical | Ellis Park |
| Engineering & Related Design – Fitting & Turning | Ellis Park |
| Engineering & Related Design – Motor or Welding | Alexandra |
| Finance, Economics & Accounting | Langlaagte |
| Hospitality | Smit Street |
| Information & Communication Technology | Troyeville |
| Business Management | Langlaagte |
| Marketing Management | Langlaagte |
| Office Administration | Langlaagte |

The index does not state the level range for these NC(V) headings. The [ICT programme detail page](https://cjc.edu.za/top-courses-3/) independently confirms NC(V) Levels 2–4, a three-year full-time structure and Troyeville Campus. Only that ICT row is assigned a verified level range in BOKAMOSO; the other ten remain explicitly unspecified until their dedicated pages are checked.

## Campus and institutional naming cautions

The course index uses the spelling **Troyeville** for the ICT location. The [About page](https://cjc.edu.za/about/) renders the name as “Troyville” in its campus list. BOKAMOSO preserves the spelling used by the programme-specific page rather than silently normalising this discrepancy.

The About page says the college has eight campuses, but the visible excerpt lists Ellis Park, Parktown, Alexandra, Riverlea, Langlaagte, Smit Street and Troyville. This audit does not attempt to reconcile the campus count; it stores only the campus names attached to individual course-index rows.

The course index gives multiple campuses for some programme families, including Mechanical Engineering and both listed Electrical Engineering specialisations. These are stored together as source-listed campus options, not as evidence that each option runs every intake.

## Application and intake limitations

The college homepage currently carries a notice that 2027 applications have opened for **Ellis Park Campus**. That notice does not establish that every course in the catalogue is open, that every listed campus is accepting applicants, or that there is remaining capacity in a particular programme. It must not be converted into a college-wide “2027 applications open” status.

The dedicated [Registration page](https://cjc.edu.za/registration/) still contains a 2026 registration notice for new NC(V) Level 2 and NATED N4 entrants dated 7–9 January 2026. Those dates are historical by the audit date and are not 2027 registration guidance. The page also says programme places can close when targets are reached and directs learners to confirm their specific campus and programme.

Course index pages are undated and do not confirm whether an offering will run in the next trimester, semester or academic year. Learners should check current application notices and confirm the programme, level, campus, entry requirements and capacity with CJC before applying.

## BOKAMOSO transcription

- 27 searchable course-index rows: 16 NATED / Report 191 headings and 11 NC(V) headings.
- Every row links to the official CJC course index; the ICT route links to its official detail page.
- The campus labels shown on the course index are preserved.
- NATED stages and most NC(V) levels are left unspecified where the source does not state them.
- The CJC records in `src/data/tvet.ts` record the official-page review date as **2026-12-15**.
- The catalogue rows are not evidence of live 2027 intake availability or remaining seats.

## Official sources checked on 15 December 2026

- [CJC Courses — NATED and NC(V) programme index](https://cjc.edu.za/courses/) (undated current page).
- [ICT — NC(V) Information Technology & Computer Science](https://cjc.edu.za/top-courses-3/) (programme detail; specifies Levels 2–4 and Troyeville Campus).
- [CJC About page](https://cjc.edu.za/about/) (institutional campus description).
- [CJC homepage](https://cjc.edu.za/) (2027 application notice shown for Ellis Park Campus; not proof of all-programme availability).
- [CJC Registration page](https://cjc.edu.za/registration/) (visible 2026 notice is historical, not a 2027 schedule).
