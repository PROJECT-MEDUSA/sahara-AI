# Verification notes

The local checks used Node 24, a Linux cloud workspace, Chromium at mobile and desktop dimensions, fictional data and synthetic media. No outbound phone calls or external messages were sent.

## Verified locally

- Built the React companion, the TypeScript phone services, the Firebase console bundle and the isolated synthetic console.
- Phone tests checked the inherited scheduling, gateway, authorization, notification and analysis paths with test doubles. Nepal tests check urgent phrases, denials, local numbers, endings, Devanagari tokenization and the condition that a pending packet does not enter the call prompt. Locale-specific fixtures were updated for the new brand, dial plan, timezone and emergency guidance. The saved run had 1,892 passes and 36 skips. Emulator-only integrations were not exercised.
- Companion tests cover a real OCR pass on a generated sample, Nepal time calculations, confirmed versus unconfirmed doses, grouped scheduler delivery, retry and duplicate protection, generated WAV audio and cancellation of queued speech in response to simulated voice activity.
- Browser walkthrough used separate parent and family sessions. It exercised request and approval, label upload, medicine review, saved check-in, calendar, PDF print and family summaries without the private transcript. The isolated telephone dashboard was tested with its separate family and staff views. A synthetic camera was used for preview. Browser speech recognition was unavailable in that setup. Buttons and typed replies were used.
- A real timer on the test server brought up a web invitation at the next scheduled Nepal minute. The browser received a generated voice response containing a custom package description. The check-in and a taken dose were independently saved. No push server or telephone carrier was involved.

## Before a real trial

Test an actual Android phone and iPhone, desktop and feature phone, different Nepali dialects and speech rates, echo cancellation, hearing aids, noise, packet loss, call transfers, meeting quiet hours, notification permissions and revocation, denial of medical consent, and recovery after an outage. Verify real storage permissions and security, budget limits, telecom policies, model availability, safety, emergency response and clinical performance. Verify deletion and backups independently. Do not assume the original Japanese results transfer to Nepali residents.

The guided browser mode is scripted. It is separate from Gemini Live. Its simple urgent keyword check only displays guidance and a flag. It does not place emergency calls. Family summaries and messages are web records, not external WhatsApp or SMS deliveries. The staff queue, emergency bridge and automated external channels belong to the separately configured phone stack. PDF export in the companion uses the browser print dialog. Scheduled PDF delivery, direct WhatsApp, a native store binary, third-party identity verification for companion accounts and on-device medical diagnosis are not included.
