# Real telephone service

**No real calls were placed or authorized during development.** The local phone dashboard is a synthetic fixture. A resident using the separate telephone deployment can receive a call on a landline or ordinary mobile without installing this web app.

## Before enabling any outbound traffic

Use an isolated Google Cloud project with billing alerts, a new Firebase project linked to it, a controlled Twilio account with a voice-capable caller ID and an approved SMS sender, and an authorized tester's phone. Check Nepal destination permissions, number availability, local recording and communications rules, consent scripts and costs. Trial accounts may only call verified numbers. Verify the emergency path locally with the care team. Confirm that 102 reaches an ambulance service in the intended area. Do not make emergency test calls to emergency services. Avoid real health information. Keep the system out of service until regional delivery, safety and voice quality have been validated.

## Provision the cloud services

1. Use a Linux terminal with Node 24, npm, gcloud, Firebase CLI and a project administrator. Start in the phone directory. Run `npm ci --ignore-scripts`, `npm run build`, `npm run typecheck`, then `npm test -- --maxWorkers=2`. Review the deploy scripts and roles before running them. They create billable resources.
2. Configure Firebase Auth with Google, email/password and email-link sign-in. Create Firestore in Native mode. Create a private Cloud Storage bucket with public access prevention and a retention policy suitable for the trial. Check bucket region, backup retention and soft delete. Add your own Hosting site ID in firebase.json, replacing the placeholder. Configure Firebase authorized domains and your OAuth redirect domain.
3. In Google Secret Manager create the secrets `twilio-account-sid`, `twilio-auth-token`, `twilio-api-key-sid` and `twilio-api-key-secret`. For email, optionally set `sendgrid-api-key` and an approved EMAIL_FROM. Do not put secret values in source files, screenshots, chat or VITE variables.
4. Inspect services/voice-gateway/src/config.ts, services/analyzer/src/config.ts and the infra scripts. Set models your project can actually use. The upstream model defaults are examples. Verify Nepali live and transcript capability before enrolling a tester. Check whether your Live version supports the ne-NP speech configuration. The gateway uses Vertex AI with a service identity, separately from the companion's Gemini API key. Review region defaults, U.S. gateway processing and global analysis against your data policy.
5. Set your deployment variables and run the following in the phone directory after replacing the placeholders. Authenticate using your own gcloud and firebase accounts. Review the IAM and budget configuration first.

~~~bash
export PROJECT_ID=your-project-id
export RECORDINGS_BUCKET=your-private-bucket
export TWILIO_VOICE_FROM=your-approved-E164-number
export TWILIO_SMS_FROM=your-approved-E164-sender
gcloud config set project "$PROJECT_ID"
firebase deploy --only firestore:rules,firestore:indexes --project "$PROJECT_ID"
bash infra/deploy-telephony.sh
bash infra/deploy-voice-gateway.sh
bash infra/deploy-analyzer.sh
bash infra/deploy-notifier.sh
bash infra/deploy-api.sh
~~~

6. Note the resulting API URL. Put only public client values in phone/apps/web/.env.local. Set VITE_API_BASE, VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID and VITE_FIREBASE_MESSAGING_SENDER_ID. If using push, check the web certificate setting in apps/web/src/push.ts. Run `npm run build -w @hachi/web` and `firebase deploy --only hosting --project "$PROJECT_ID"`. Only apps/web/dist uses real sign-in. Never deploy demo-build.
7. Check the Cloud Run service URLs, task invoker roles, Twilio signature validation, Voice Media Streams, callback URLs, scheduled dispatch and notification workers. Set the spending policy, prices, alert recipients and timeouts in the services as well as billing alerts. The application budget is not a provider spending cap. Verify SMS carrier restrictions and Nepal routing. Local simulated recipients are never a valid live target.
8. Sign in as a staff owner and create a team with Asia/Kathmandu. Invite staff. Verify the organization and its contact numbers independently. After operator verification, follow the dry-run and apply procedure documented at the top of infra/verify-organization.mjs. Complete the staff phone profile. Set retention and record the resident’s affirmative agreement before any calls. Use the separate family contact permission. Have the family sign in with a verified matching address. Do not backfill consent or call strangers.
9. With approved fictional data and consenting testers only, enroll a Nepali-speaking resident, set the next daily slot, and verify a normally answered call before testing interruptions, silence and reconnects. Check separate audio channels, delivery outcomes, staff visibility, retention expiry, permission withdrawal, private family summaries and the next call. For a medicine, the family proposes a label and packet description. An authorized staff member compares the exact revision with the prescription before enabling it. Only the daily call includes that prompt. No medication is identified by colour alone.
10. Simulate emergency cases only with prearranged test destinations and an operator present. Validate the press-1 bridge and disconnected call flow, assess false alarms and missed detections with Nepali speakers and clinicians, and disable outbound jobs when the trial ends. SMS, phone time, storage, analysis and deployment can cost money even after a demo. Remove test data under the agreed retention policy.

## Limits of this adaptation

The phone stack preserves the Hachi implementation of audio conversion, barge-in, resumption, recording, speech baselines, triage, staff actions, family views, notifications, roles and cost checks. The Nepali prompts and danger phrases are a starting point, not a validated clinical instrument. The original English-only standardized questionnaires are not re-scored in another language. The operator console has a partial Nepali translation and retains English for some content, including certain technical fallback messages, phone-system prompts and seeded examples. The default infrastructure regions inherited from Hachi are outside Nepal. Do not treat the upstream Japan evaluation as evidence about Nepal.
