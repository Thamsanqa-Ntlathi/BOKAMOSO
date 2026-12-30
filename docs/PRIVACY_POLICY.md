# Bokamoso privacy policy (release candidate)

**Effective date:** 30 December 2026 · Applies to the Bokamoso web application, Guide service and Expo mobile applications.

> **Publication status: release draft.** A public-facing page is available at [BOKAMOSO Privacy](../privacy.html) (production URL: https://thamsanqa-ntlathi.github.io/BOKAMOSO/privacy.html). The operating organisation must review the wording, publish its responsible contact and hosting/processor details, and obtain appropriate South African legal/privacy review before treating it as final.


## 1. Information processed

- **Learner profile and marks:** grade/status, province, school quintile if entered, interests and subject marks.
- **Shortlists and planner state:** saved programmes, universities, TVET colleges and TVET listings, plus programme comparison choices.
- **Guide conversations:** questions and responses exchanged with the Guide.
- **Technical data:** standard server connection metadata such as IP address and request timestamps are visible transiently to hosting infrastructure and used for rate limiting/abuse prevention. Bokamoso’s application code does not write Guide request bodies, API keys or mark payloads to application logs.

## 2. How information is stored and used

- **Website:** profile marks are stored in browser `localStorage` (`bokamoso-profile-v1`) and shortlist state in `localStorage` (`bokamoso-planner-v1`). They remain on that browser/device and are not account-synchronised. Clearing site data or using **Start over** removes the local profile (Start over also clears the planner lists).
- **Mobile apps:** learner marks and saved shortlists are stored using `expo-secure-store` (iOS Keychain / Android Keystore-backed storage). Public university/programme search responses — not marks — are cached in AsyncStorage so previously viewed public pages can be read offline. The mobile Clear all local data control deletes saved secure keys and resets in-memory state.
- **Guide AI processing:** marks and interests are sent to `/api/guide` **only when the learner explicitly turns on the consent switch**, which defaults to off. When consent is off, Guide requests omit individual marks. Even with consent, marks are not used for advertising or model-training by Bokamoso. Third-party AI model processing depends on the API provider selected by the site operator; operators must configure a provider and data-processing agreement that meets POPIA requirements and does not train on submitted API prompts.

## 3. Purpose, legal grounds and sharing

Information is used to calculate planning estimates, retrieve relevant programmes, maintain shortlists and respond to Guide questions. We do not sell learner information. Service providers are limited to hosting infrastructure and the configured AI model provider. Official external links opened from the app are governed by those institutions’ own privacy policies.

## 4. User choices and deletion

- Do not enter marks on a shared/public device, or clear them afterwards.
- Use **Start over** on web or **Clear all local data** in mobile to remove locally stored learner data. Uninstalling a mobile app also removes its app sandbox and Keychain items subject to device backup settings.
- Downloaded text summaries are under your control; marks are omitted from these files unless you explicitly select the option to include them. Sharing a file sends data only to the person you choose — Bokamoso does not create public share URLs containing marks.
- Request data reports or corrections via the repository contact channel without posting your marks publicly. Because local profiles are device-local, operators cannot delete data they never received.

## 5. POPIA, children and security

Learners may be minors. Do not collect ID numbers, full unredacted transcripts or contact details inside Guide prompts. Public release operators should designate an accountable Information Officer/contact channel, publish hosting region and processor terms, apply HTTPS, minimum data retention and breach-response procedures, and avoid public error-reporting of personal records. Security safeguards include server-only API secrets, input validation, strict CORS, request-size limits, rate limits, non-logging of prompt bodies and no public admission decision database.
