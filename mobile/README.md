# Bokamoso mobile applications (Expo SDK 58)

Two distinct apps sharing verified logic in `mobile/shared`:

- **Bokamoso Explorer** (`explorer/`, `com.bokamoso.explorer`) — careers, subject interests and study discovery for Grades 8–11 and undecided learners.
- **Bokamoso Planner** (`planner/`, `com.bokamoso.planner`) — marks, verified server-side APS checks, shortlist and deadlines for Grade 12 and matriculants.

## Run locally

Requires Node 22.13+ or 24.3+.

```bash
cd mobile
npm install
npm run typecheck --workspace=@bokamoso/mobile-shared # or typecheck each app
npx expo start --config explorer/app.json
```

Neither app contains an AI key. Set `EXPO_PUBLIC_API_URL` to your deployed Guide/APS API origin; without it the apps fall back to bundled institution reference data and label online checks unavailable. A `mobile/package-lock.json` is included in the full source release archive for reproducible `npm ci`; the GitHub branch omits generated lockfiles and uses `npm install` for mobile dependency resolution.

Signed Android App Bundles and iOS archives are produced through EAS Build with the owner’s Expo/Apple/Google credentials using each app’s `eas.json` profiles. Store submission and physical-device review remain owner steps; see `docs/RELEASE_AND_QA_MANUAL.md`.
