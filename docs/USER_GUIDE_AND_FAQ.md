# Bokamoso user guide and FAQ

## Using the website

1. **Enter marks:** choose your grade (Grade 11, Grade 12 or already matriculated), province and subject marks. Marks from 0% to 100% inclusive are valid. Keep exactly seven NSC subjects for the national NSC pattern tool. Edit or clear the profile at any time; **Start over** resets both the profile and local planner lists.
2. **Choose universities:** select the public universities you want to explore. Results are lazy-loaded and grouped into listed minimums met, within reach, confirm/review and other programmes. Open a course card to see counted versus excluded subjects, point bands, subject prerequisites, bonus/review notes, campus/code details, application date status and source links.
3. **Understand labels:**
   - *Listed minimums met* means your entered marks meet the encoded minimums — it is **not** an offer.
   - *Within reach* is a narrow near-minimum guide, never permission to assume admission.
   - *Confirm with institution* covers incomplete input, pending methods, source conflicts, non-APS selection and manual-review conditions.
   - *Method pending* (MUT, SMU, SPU, UFH, UMP, UNIZULU and VUT) means Bokamoso refuses to invent a score.
4. **National NSC planner:** select your institution’s language of learning and teaching explicitly (it is not assumed to be English) and confirm your seven-subject NSC package. Compare the basic NSC, Higher Certificate, Diploma and Bachelor’s mark patterns. Grade 11 output is explicitly provisional school performance, not a certificate.
5. **Careers:** choose interest tags or search by job title. Open a career to see duties, useful subjects, alternative routes, linked university records and TVET colleges with related listings. Technical trades are included alongside professions.
6. **TVET:** filter by province, college, campus, programme name, NC(V)/NATED/occupational route and source status. Amber historical/profile badges and coral discovery-lead badges identify evidence that needs confirmation. Check new-entrant versus repeater/teach-out notes before applying.
7. **Planner:** save programmes and compare up to four side by side. Shortlist universities and TVET colleges/routes, review upcoming or historical application dates and read personalised next steps. Print or download a private summary. Marks are excluded from downloads unless you tick the option.
8. **Guide:** open the Guide for questions and follow-ups. Turn on mark consent only if you want the Guide service to use your marks/interests. Citations are shown with AI responses; when the live AI backend is unavailable, the app clearly labels its verified-data fallback.

## Mobile apps

- **BOKAMOSO mobile app** (`mobile/app`, one Android/iOS installation) combines Explorer and Planner in five tabs — Home, Explore, My Plan, Guide and Profile. It includes career/university/course/TVET discovery, SecureStore private marks, shared server-calculated APS, national NSC estimation, shortlists, comparison, a personal application tracker, reminders and Guide planning with an offline verified fallback. Configure `EXPO_PUBLIC_API_URL` for the hosted API. On Android emulator local development, `10.0.2.2` points to the host computer’s localhost.

## FAQ

**Does meeting an APS minimum guarantee university admission?**  
No. Minimums are thresholds, not offers. Competitive programmes select by additional points, subject combinations, NBTs, portfolios, placement tests and limited space.

**Why can’t Bokamoso calculate my APS for UFH (or one of the other seven)?**  
The official evidence available to the project still leaves conversion or subject-counting/Life Orientation rules unresolved or contradictory. Showing a number would look authoritative while being unreliable. Published programme minimums are shown only as unscored reference information.

**Is the NSC Bachelor’s pattern the same as a university APS?**  
No. The national pattern is a general statutory admission/endorsement pattern. Each university has its own scoring method and programme-specific subject and selection rules.

**Does appearing in TVET search mean applications are open?**  
No. It means the title appeared in a cited source. Source status, source edition and intake status are separate; confirm current application and campus availability on the official college site or admissions office.

**Can Bokamoso sync my profile across devices?**  
Not in this release. Profiles are stored locally on one browser/device (SecureStore on mobile) to minimise data exposure. Export a summary for your own records — remember marks are omitted by default.

**How do I delete my data?**  
Click **Start over** on the website, or use **Clear my marks only** / **Delete all my private data** in the mobile **Profile** tab. You can also clear browser site data or uninstall the mobile app. Deleting a downloaded summary is done through your file manager.

**How do I report an incorrect requirement?**  
Use the repository issue link with the institution, programme code, official source URL and exact discrepancy. Do not post your ID number or full marksheet publicly.
