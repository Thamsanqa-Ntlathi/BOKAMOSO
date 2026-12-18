# APS calculation contract — draft v1

**Status:** contract proposal; no HTTP API or server-side calculator is implemented by this document.  
**Consumers:** website, native Android app, native iOS app.  
**Source of truth:** official institution/prospectus data plus the shared vectors in `contracts/aps/aps-test-vectors.json`.

## Objective

All three clients must interpret the same learner profile and the same versioned admissions rules. A client must never invent its own institution formula, silently turn an unverified formula into a score, or infer a programme offer from a general APS result.

The first implementation can remain a local TypeScript module in the website. This document defines the transport-neutral shape to preserve when the backend/API is introduced.

## Request

A calculation request contains:

| Field | Type | Rule |
|---|---|---|
| `contractVersion` | string | Exact supported contract, initially `1.0`. |
| `institutionId` | string | Stable directory identifier, e.g. `nwu` or `up`. |
| `learnerProfile.grade` | enum | `11`, `12`, or `matriculated`. |
| `learnerProfile.admissionYear` | four-digit string | The intended intake year. |
| `learnerProfile.subjects` | array | Canonical CAPS subject key and mark for each selected subject. |

Each subject mark is either blank (`""`) or a finite number from 0 through 100 inclusive. Blank means “not entered”; zero is a valid entered result. The same subject key must not appear twice. Unknown subject keys, duplicates, non-finite values and values outside the range invalidate the profile.

The server must not trust a client-supplied readiness state, APS total, counted-subject list, or verification status. Those are calculated from server-held rules and source records.

## Response

Every response returns `contractVersion`, `institutionId`, `admissionYear`, `status`, `score`, `maximum`, `scaleLabel`, `counted`, `excluded`, `messages`, and `sourceEvidence`.

### Readiness status

| Status | Meaning | Numeric score |
|---|---|---|
| `ready` | Profile is valid and complete; the institution method is verified for this intake. | Required |
| `incomplete` | Required subject marks/slots are missing. | Must be `null` |
| `invalid` | A mark or profile field is invalid. | Must be `null` |
| `unverified` | No enabled and verified method exists for this institution. | Must be `null` |
| `review-required` | The source is conflicting, incomplete, stale, or needs programme/faculty interpretation. | Must be `null` |

A zero must never be used to represent a blocked calculation. The website's internal TypeScript result currently has a numeric default for the blocked state; the API adapter must map every non-`ready` state to `score: null` and `maximum: null`.

### Source evidence

The institution-method evidence includes:

- `status`: `verified` or `review-required`;
- `academicYear`: source year applicable to the requested intake;
- `sourceUrl`: HTTPS official institutional source;
- `lastCheckedAt`: ISO 8601 timestamp;
- `ruleVersion`: immutable identifier for the exact encoded rule.

The service returns a numeric score only when evidence is `verified`, the evidence year equals the requested intake year, and the rule version is enabled. A review-required evidence record may still include its official URL for transparency, but cannot produce a score.

## Programme matching is a separate operation

An institution APS result does not establish programme eligibility. Programme matching must independently verify:

- the exact programme and qualification type;
- campus and delivery mode where requirements differ;
- the programme's own intake year and dated official source;
- required and alternative subjects with their own thresholds;
- subject-count requirements and exclusions (including Life Orientation where specified);
- language-of-learning requirements;
- selection extras (NBT, portfolio, interview, capacity limits, or other published criteria).

Programme match states must remain distinct from APS readiness: `qualify`, `close`, `miss`, `incomplete`, `invalid`, `unverified`, and `review-required`. A result labelled `qualify` means the stored, source-verified minimums were met; it is not an offer or an admission guarantee.

## Shared calculation rules

1. The official institution method is the only source of score boundaries, subject slots, and exclusions.
2. Course/programme requirements are not silently folded into a general institution score unless the prospectus explicitly says the programme's required subjects must occupy APS slots.
3. All clients consume the same canonical subject keys; labels are display text, not identifiers.
4. Ties in selected subject marks may affect only display ordering, never the numerical total. Shared test vectors compare counted subjects as sets.
5. Each rule change increments `ruleVersion` and must add or update shared vectors before release.
6. Grade 11 predictions, when supported, must be labelled estimates and must not be represented as final NSC results.
7. No stale cached source may be represented as current. Offline screens must expose the saved source year and last-check time.

## Shared test vectors

`contracts/aps/aps-test-vectors.json` is the language-neutral regression fixture. The website runs it against the TypeScript calculators. Android and iOS must run the same fixture (or a lossless generated representation of it) against their adapters/calculation service before either native app is released.

The current vectors cover the official 2027 NWU prospectus worked example, UP's six-subject selection including Life Orientation/AP exclusions, and UWC's seven-slot maximum weighted score. These vectors test only the general institution APS calculation. They do not test programme-specific admission thresholds.

## Security and privacy

Learner profiles are personal educational information. Minimize collection, use TLS for remote transport, avoid putting marks or names in analytics/logs, require explicit consent before remote profile storage, document retention/deletion, and never store authentication tokens in ordinary browser local storage. A future account/sync design requires a separate privacy and security review.

## Implementation status

- Draft contract written: yes.
- Shared UP/NWU 2027 APS vectors committed: yes.
- Website vector regression test: added; exact-head CI pending.
- Backend endpoint, API authentication, Android client, iOS client: not implemented.
