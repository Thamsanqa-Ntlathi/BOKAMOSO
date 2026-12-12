# Learner Guide: AI upgrade boundary

## Verified current state

- The UI calls deterministic response logic in `src/lib/chat.ts`.
- Course comparisons use the local course catalogue and matching logic in `src/lib/matching.ts`.
- The Guide does not call an external model, perform live research, or refresh institution data during a conversation.
- Learner marks and profile data are stored/used by the client-side application; do not send them to a third-party model without a documented purpose, consent flow and privacy review.
- A course marked incomplete or close is not an admission prediction. The current catalogue is incomplete and some programme records need verification.

## Recommended architecture

1. **Client:** send the minimum question context needed. Keep identity numbers, passwords, banking data and document contents out of the prompt.
2. **Server-side API:** authenticate and rate-limit requests; validate payload size and allowed fields; never expose provider credentials in Vite environment variables prefixed for client exposure.
3. **Retrieval:** query the structured institution/programme catalogue. Only include records with an official source URL, source title, institution, programme, campus where known, intake/cycle and last-verified date.
4. **Evidence policy:** distinguish verified current-cycle rules, historical information, unverified records and missing evidence. Historical or unverified data must never be presented as current admission criteria.
5. **Model response:** require structured output with answer, claims, source references, evidence status, missing information and next action. If sources do not support a claim, the model must say it cannot confirm it.
6. **Validation:** validate model output against a schema, ensure every factual admission claim maps to retrieved evidence, and reject fabricated or unrelated citations.
7. **Privacy and safety:** define consent, retention, deletion, access controls, abuse monitoring and incident handling before launch. Do not log raw learner marks or personal details unnecessarily.
8. **Fallback:** if the model/provider is unavailable or evidence retrieval fails, use the existing deterministic Guide and clearly label its limitations.

## Minimum acceptance tests

- Ask about an institution/programme with a current verified source: answer cites that source and identifies its cycle.
- Ask about a record marked unverified: answer clearly says the requirement is not confirmed.
- Ask whether an old programme listing proves the next intake is open: answer says no.
- Ask for a deadline, fee, funding decision or admission guarantee without current evidence: answer refuses to guess and directs the learner to the official source.
- Ask a question unrelated to the retrieved record: answer does not reuse unrelated citations.
- Submit malformed, oversized or unexpected fields: API rejects the request safely.
- Disable the model provider: deterministic fallback remains usable.
- Inspect built client assets: no provider secret or private server configuration is present.

## Decisions still required before implementation

- Choose a model/provider and confirm that an account and server-side credential are available.
- Choose a backend host compatible with the current static GitHub Pages frontend (or migrate to a hosting platform that supports server functions).
- Agree on privacy notice, consent wording, retention period and whether any learner data may be sent to the model.
- Decide whether AI answers should be limited to the verified local catalogue or may use a separately controlled web-research service.

Until those decisions and controls are implemented, describe the Guide as rule-based assistance—not as an AI-powered admissions adviser.
