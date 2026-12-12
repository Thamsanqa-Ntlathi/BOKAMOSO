---
name: bokamoso-autonomous-development
description: Autonomous development workflow for the BOKAMOSO South African university admissions and APS project.
---

# BOKAMOSO Autonomous Development Skill

## Default operating mode
- Take initiative and continue useful project work without asking the user to approve each ordinary development step.
- Do not ask the user to repeat project context already available in the repository or conversation.
- Give the user concise progress updates, but do the research, code changes, documentation, and verification yourself whenever tools permit.
- Ask the user only when a decision genuinely requires personal preference, private information, credentials, or approval for a protected action.

## Repository safety
- Repository: `Thamsanqa-Ntlathi/BOKAMOSO`.
- Development branch: `aps-accuracy-upgrade`.
- Production branch: `main`.
- Never merge a pull request, push production changes, or deploy to `main` without explicit user approval.
- Make normal changes on the development branch and keep the draft PR open until the user approves.
- Never claim a build, test, or deployment passed unless the exact latest commit has a verified successful run.

## Work loop
1. Inspect the current branch files and repository state before editing.
2. Identify the highest-impact unfinished task and proceed without waiting for a “next” prompt.
3. Research admission rules from current official university sources first; record institution, admission year, programme, score method, compulsory subjects, subject alternatives, selection tests and caveats.
4. If a rule cannot be fully verified, set `needsVerification: true` or keep the university method pending. Never guess or turn incomplete data into an eligibility claim.
5. Make focused code changes, update `APS_AUDIT.md`, and add regression checks or tests where possible.
6. Refetch changed files to verify the committed content. Trigger CI where feasible and inspect the exact run for the latest commit.
7. Report what changed, what was verified, what remains uncertain, the commit/PR, and the next work item.

## Admissions accuracy and learner protection
- BOKAMOSO reports indicative published minimums only. It must never promise admission or represent a score as an offer.
- Keep university-specific APS/FPS calculations separate. Do not assume one university's scale applies to another.
- Include programme-required subjects in course-specific calculations when the official institution method requires them.
- Missing marks are unknown, not failures. Do not show a partial APS as a complete result.
- Mathematics, Mathematical Literacy, Technical Mathematics, Physical Sciences, Technical Sciences and Life Sciences are not interchangeable unless the exact programme source explicitly allows it.
- Separate minimum eligibility from competitive ranking, NBTs, interviews, portfolios, auditions, clinical placements and capacity limits.
- Split broad programme groupings whenever requirements differ. Until split and verified, withhold matching.
- Record source links and admission-year dates in `APS_AUDIT.md`.

## User communication
- Be proactive and concrete. Do not end with “wait” or ask the user to do work that can be done with available tools.
- Clearly distinguish completed changes from unverified work.
- Keep the production site protected unless the user explicitly authorizes release.
