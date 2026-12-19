# Sahara AI — integrated frontend and original Supabase backend
**Start here.** This separate integration branch combines the supplied animated frontend with the existing Supabase/Gemini prototype from the saved sahara-ai-clean.zip. No old database migrations have been run. No existing project files are overwritten.

## Step 1 — Extract and open
Extract this ZIP into Downloads so that the folder containing package.json is:
`C:\Users\subas\Downloads\Sahara-AI-Integrated`
If Windows adds an extra extraction folder, open the inner folder containing package.json instead.
In VS Code PowerShell, check with:
```powershell
Set-Location "$env:USERPROFILE\Downloads\Sahara-AI-Integrated"
Test-Path package.json
```

## Step 2 — Reuse the old Supabase connection
Only copy the public browser configuration from the recovered existing project. These commands copy matching lines into a new .env.local without displaying their values.
```powershell
$old = "$env:USERPROFILE\Downloads\SaharaAI -1\.env.local"
if (!(Test-Path -LiteralPath $old)) { throw "Old .env.local not found" }
$public = Get-Content -LiteralPath $old | Where-Object { $_ -match '^\s*VITE_SUPABASE_(URL|PUBLISHABLE_KEY|ANON_KEY)\s*=' }
if ($public.Count -lt 2) { throw "Old public Supabase URL/key missing" }
$public | Set-Content -LiteralPath .env.local -Encoding UTF8
```

Do NOT copy the Gemini key, database password, service-role key, test password, or full environment file. The existing Supabase Edge Functions keep their current API secrets. Do not deploy new Edge Functions or alter the old database for this step. Use the existing fictional patient account (ram@sahara.example), not the previous simulated demo credentials.

## Step 3 — Install and start
Requires Node 22.13+ (Node 24 recommended). Use npm.cmd if PowerShell blocks npm.ps1:
```powershell
npm.cmd ci
npm.cmd run dev
```
Open the URL printed in the terminal (usually http://localhost:5173). Do not open an offline HTML file as the live app. The previous standalone START.html is not included because it would bypass the live server. The public animated homepage and assets remain in landing/ and public/.

## Step 4 — Verify one feature at a time
1. Open the redesigned login screen and sign in with the existing test patient email and password. The app loads one fictional patient profile using the original RLS-based access and the medical_history demo marker. A failed profile query is shown as an error, not fake data.
2. In Home, click Talk to Sahara. Consent to sending fictional details/audio to Gemini and generating short notes; Answer. Allow microphone access. Speak simple Nepali. Confirm that the old create-live-token Edge Function succeeds and audio returns. End the call; select or edit only accurate short notes and save them. Return to dashboard to refresh stored memory. No full conversation is displayed or saved by this live UI. The existing extraction Edge Function receives a bounded patient-only transcript.
3. Click Calls, choose the 1 min quick timer. Keep the browser open and logged in. A real due call is checked every three seconds, using the old 14-minute grace period; the incoming window uses the supplied ringing animation and sound. Answer/Decline updates the original respond_to_call RPC. Answer starts the existing Gemini voice workflow. A browser permission or autoplay restriction can still prevent playback: retry from a direct user gesture.
4. Open Medicines: load existing medicines and add a fictional prescribed medicine through add_patient_medicine. Verify that the original schema rejects unapproved/invalid entries correctly. No OCR or automatic medication intake confirmation is added yet.
5. Open Reports: real saved memory and scheduled-call status appear. This is not yet a clinical report or dose adherence calculator.
6. Family page is explicitly pending real access-policy integration. No fake account registration, family approval or shared patient records are presented as a real feature.

## What remains from each source
| Area | Source |
|---|---|
| Animated homepage, illustrations, accessibility, login design | Supplied animated frontend |
| Dashboard shell, tabs, call dialog, ringing effect | Supplied frontend, adapted to live patient workflow |
| Authentication | Original Supabase |
| Gemini Live / Nepali audio / ephemeral token | Original service, with cancellation and audio gating changes |
| Scheduler | Original schedule_patient_call and respond_to_call |
| Health notes | Original extract-health-memory and save_health_memory (review required) |
| Medicines | Original get/add medicine implementation |
| Sample call | Existing separate scripted guided sample, not Gemini and not connected to patient records |

src/services/ contains the original service wrappers plus patientService.js, which reads the original patient, call history and health memory. src/components/ contains the original working components adapted to the new visual shell. src/LiveDashboard.jsx links them together. The supplied Dashboard.jsx, Meds.jsx, demo.js and Call.jsx remain as design/source references for the guided sample or later family/report/OCR integration; do not reconnect them to simulated data for live accounts.

The existing server functions and RLS definitions were not included in the old backup: supabase/README.md explains those dependencies. Verify on the old project that patients, patient_memory, medicines, medicine_schedules and call_sessions have effective patient-specific RLS. The client code assumes a patient_id relation in medicines and call_sessions, as well as the original RPC signatures and demo marker. If a real schema differs, inspect it before changing the adapter. No database setup is bundled that would replace those tables.

## Validation and limits
- Three unit tests for helper logic passed, along with syntax checks of standalone JS modules.
- The existing dependency lock was preserved from the old project, with the supplied frontend's locked lucide-react version. npm ci could not complete in the packaging workspace because the npm registry packages were not cached; do npm.cmd ci on your computer. The full Vite build, browser UI, Supabase authentication/RLS and Gemini call were NOT tested live here.
- Live microphone uses the original ScriptProcessor method. It remains half-duplex (microphone gated while Sahara speaks, to reduce speaker feedback); natural interruption/barge-in needs a later live test and redesign.
- The call status in Supabase records accepted/declined reservations, not a guarantee that Gemini answered or that a patient took medication. Calls only ring in the open signed-in browser. The original token model/config is retained; model availability and quotas depend on the existing project. The existing call timer is capped at three minutes.
- Use only fictional data. This is a hackathon prototype, not a medical, monitoring or emergency service. Verify RLS/server authorization, consent, privacy, clinical safety and service reliability before any real-world trial. Keep original open-source attribution, supplied assets and licenses. The separate Hachi design assets retain their LICENSE and NOTICE.

## Tests
```powershell
npm.cmd test
npm.cmd run build
```
