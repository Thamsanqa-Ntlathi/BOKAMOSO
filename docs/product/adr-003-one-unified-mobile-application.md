# ADR-003: One unified BOKAMOSO mobile application

**Status:** Superseded on 30 December 2026 by [ADR-004](adr-004-two-distinct-mobile-applications.md). This decision is retained as a historical record.

## Context

ADR-002 (27 December 2026) established two separate Expo applications, Bokamoso Explorer and Bokamoso Planner, with distinct bundle/package identifiers, icons, entry points and planned store listings. That decision required maintaining two native projects, duplicating store assets and release runs, and asking learners to move between two installations for discovery versus marks/planning.

The consolidated product roadmap sets consolidation of Explorer and Planner as the highest structural priority: one website, one Android/iOS mobile project and one shared backend, with all features accessible from a single learner profile.

## Decision

- Maintain a **single Expo project** at `mobile/app` inside the `mobile/` npm workspace (`workspaces: ["shared", "app"]`).
- Use one application name (`BOKAMOSO`), one Android package and iOS bundle identifier (`com.bokamoso.app`), one URL scheme (`bokamoso`), one icon/splash colour system and one EAS project per environment lifecycle (development, preview, production build profiles — never separate Explorer/Planner apps).
- Render one unified experience, `UnifiedBokamosoApp`, from `mobile/shared` with five main tabs: **Home, Explore, My Plan, Guide, Profile**.
- Keep pure domain and planner logic in `mobile/shared/src/core.ts` and `mobile/shared/src/plannerCore.ts` so Node regression tests can verify behaviour without a device runtime.
- Adapt Home guidance to the learner’s selected school level (Grades 8–10, 11, 12, matriculated) without locking any tab or feature. Grade 11 and non-final marks are explicitly labelled provisional in NSC estimation.
- Store private marks, shortlists, tracker stages and personal reminders in `expo-secure-store` on device; cache only public catalogue and exact-fingerprint APS responses in `AsyncStorage`. No cloud account system is introduced for the first release.
- Remove `mobile/explorer`, `mobile/planner` and the legacy two-variant `MobileExperience` component only after verifying feature migration with unit tests, strict TypeScript and Metro Hermes bundle exports for Android and iOS.

## Migration verification gate (completed in code)

1. Explorer discovery migrated: careers (with reasoned matching and linked programme search), universities (26 directory + official links), courses/programmes (thresholds, requirements, filters), TVET colleges directory and TVET programme listings with separate listing/intake status, and CAPS subject exploration.
2. Planner features migrated: private marks validation (0 and 100 accepted, out-of-range/duplicates rejected), shared server APS engine with fail-closed status mapping and per-subject points, local reference score clearly separated, explicit 7-subject + LOIT national NSC projection, shortlists, up-to-four comparison matrix across eight published fields, seven-stage application tracker, classified deadlines and personal reminders, and PDF export omitting marks by default.
3. Legacy projects removed only after `test-mobile-core`, `test-mobile-api`, strict `tsc --noEmit` and Android/iOS `expo export` passed on Node 24. Legacy local SecureStore keys for profile and saved items are migrated on first read where possible.

## Consequences

- One codebase, one store listing per platform and one EAS build pipeline reduce release cost and eliminate cross-app profile duplication.
- Grade guidance changes emphasis rather than enforcing separate products.
- Bundle size and screen breadth are larger than either single-purpose predecessor; catalogue requests are paginated and narrowed by search/filter to keep mobile rendering manageable.
- External release gates remain unchanged and honest: EAS project initialization on the owner’s Expo account, signed `.aab` and `.ipa` builds, TestFlight/closed-track testing, physical-device accessibility QA and store approval all require owner accounts and hardware and are not simulated here.
