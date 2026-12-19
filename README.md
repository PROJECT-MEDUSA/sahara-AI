# सहारा AI · Sahara / Sara Nepal — combined edition

This is an original monochrome family web app plus a Nepal adaptation of the Apache-licensed [Hachi](https://github.com/japan-gse-builders/hachi) telephone care services, revision 25ef61ce810e238cad096688a45629eee1996ee1. See phone/LICENSE and phone/NOTICE.md. Use fictional data. No credentials, contacts, recordings or accounts are supplied.

## Frontend preview — no setup required

Open **Sahara-Homepage.html** (in this folder) in a modern browser. This is a fully self-contained version of the merged public homepage. It includes the original monochrome Himalayan illustration and self-hosted fonts together with the newer accessible public site and guided sample call. The standalone demo uses fictional details and does not submit records, schedule reminders, or dial real phones. Browser speech availability depends on the device; typed/numbered answers work without speech. Login and dashboard links explain how to start the local server.

**Color-blind mode (रङ दृष्टि मोड):** Turn it on from the top accessibility bar of the homepage, the React companion, or the telephone portal. Status labels remain readable and receive distinguishing symbols or outline styles; the telephone portal also switches severity colors to a neutral palette. The setting is saved in local browser storage and shared by pages served from the same origin. High contrast and text enlargement on the homepage remain independently selectable. Medication photos are not recolored. The standalone HTML preview supports the same toggle.

The canonical homepage source is `sara/public/landing/index.html`, `style.css` and `script.js` in that same landing directory. Update those files to change the hosted homepage. Run `npm run preview:html` to regenerate the standalone preview. The companion app still uses the original Sara AI name in some screens and audio clips. The implementation and original telephone adaptation remain in their existing folders.

## Start the full app

Use a computer with Node.js 24 LTS, npm and an internet connection for installation. Unzip everything. Open a terminal **in the folder that contains this file**.

    node --version
    npm run setup
    npm start

Visit **http://localhost:3000** for the merged homepage. The original React companion is served at **http://localhost:3000/index.html**; the public Get started, Log in and full companion call links lead there. Keep this terminal running. Use Ctrl+C to stop. Run the first two commands only during setup or after changing dependencies. Run `npm run build` and restart after editing. To check your install, run `npm test` with DATABASE_URL unset. The installed app uses a few hundred MB of dependencies. The first run starts PostgreSQL inside the app.

### Windows PowerShell

    Expand-Archive -Path .\Sahara-AI-Combined.zip -DestinationPath .\SaraKit
    Set-Location .\SaraKit\Sara-AI
    npm.cmd run setup
    npm.cmd start

You can double-click Sahara-Homepage.html for the standalone public preview. The full React companion uses the server for sessions, storage, invitations, audio and analysis.

### Working from a phone

1. Use a private Linux cloud development workspace with a terminal and Node 24, such as a GitHub Codespace on a private repository. Upload the ZIP with its file explorer. Opening desktop mode in the mobile browser can help. Check billing and workspace limits.
2. In its terminal run `unzip Sahara-AI-Combined.zip`, then `cd Sara-AI`, then `npm run setup` and `HOST=0.0.0.0 npm start`.
3. Forward port 3000 privately. Open its HTTPS address in the phone browser, outside the editor frame. Allow the microphone for a voice call. The camera button enables a self-view. Use the site menu to install or add to Home Screen where available. Leave the page open, interact once and turn up media volume to try ringing. A sleeping workspace stops scheduling.
4. Edit sara/public/landing/index.html, style.css or script.js, save, stop the server, then run `npm run build` and `npm start` again. Keep credentials out of the repository. The tablet or phone needs a modern browser. An Android terminal alone may not have the native modules required by Vite and sharp.

### Fast web-only start

    cd sara
    npm ci
    npm run build
    npm start

This starts only the browser companion on port 5173 unless PORT is set. Phone links lead to the guide unless PHONE_PORTAL_URL is defined. Embedded PostgreSQL and the Web Push key pair live in sara/data by default. Keep this directory private and persistent. Use a single server process per data directory. Copy .env.example to .env for optional integrations.

## A four-minute presentation

- Select **नमुना कल** or **Try a sample call** on the homepage. Answer the fictional call with the buttons or the number keys 1 or 2, and see the companion family summary update. For the original full voice and camera demo, click **Try the full companion call** when the server is running.
- In a normal browser create a **Parent** account with a made-up email and a unique test password. No email is sent. Set a daily time two minutes ahead in Nepal time. Clear both quiet fields for the test. Save. In Family, copy the code.
- In a different browser profile or a private window create a **Son / Daughter** account with different fictional credentials. Request access. On the parent screen approve the request. The dashboards refresh about every four seconds. A connection code by itself reveals no records. Accounts in this local prototype have no email verification. Check the requester independently before approval.
- On the family side choose Medicines, Scan and **Try sample label**. Confirm the fictional printed text. Enter “सानो रातो बट्टा” in the packet field, “demo only” as the purpose and “test only, do not consume” as instructions. The B&W sample itself contains no colour. Use a fictional coloured package for testing the rough colour suggestion. Enter a future time. Send the proposal. A parent checks it and saves a schedule. Confirming the label never marks a dose taken.
- Show the automatic in-app invitation at the scheduled minute. Open, confirm one status, talk about meals and sleep, then choose End call, review and save. If the message is private, clear it before saving. Full transcripts are opt-in and stay on the parent's account. Family sees standard answers, the message and medicine records. Family call history is limited to 14 days. In Reports choose Day, 7 days or Month and use Print / PDF to save a confidential report. Future doses are excluded from the calculation.
- Show **/staff** and **/family** for the telephone service. The combined demo uses a separate in-memory set of synthetic residents. It makes zero telephone calls or external alerts. The demo switcher is deliberately unauthenticated. Do not expose it to the public. At /family, propose a packet for Kamala Sharma. Under /staff choose Patients, Kamala Sharma, then verify the proposal. Open a queue case. The telephone app supports one reviewed packet per resident in the daily chat. A new proposal pauses the previous reminder. The web companion supports multiple independent medicines and times. The two databases do not synchronize.
- A safe example of a spoken reminder is “सानो रातो बट्टामा भएको Samplex को नाम र शक्ति लेबलमा मिलाएर हेर्नुहोस् है। तोकिएको समयमा लिनुभयो?” Packaging is only a secondary cue. Never tell someone to take a pill on the basis of a shape or colour. Never infer a prescription, double a dose or change treatment.

## Source map

| File or folder | What to change |
| --- | --- |
| sara/public/landing/index.html, style.css, script.js | Merged public homepage, accessibility and guided demo |
| sara/src/Home.jsx, style.css | Original companion home/sign-in and typography |
| sara/src/Call.jsx, voice.js, shared.js | Call UI, guide questions, interruption, calendar math |
| sara/src/Dashboard.jsx, Meds.jsx | Family access, settings, reports and labels |
| sara/server/index.mjs, schema.sql, db.mjs | Express API, scrypt sessions, private database |
| sara/server/time.mjs | Daily jobs, quiet hours, one retry and idempotency |
| sara/server/live.mjs, speech.mjs, scan.mjs | Gemini relay, local voice fallback, OCR |
| sara/public | Self-hosted fonts, illustrations, speech clips, sample and PWA |
| phone/apps/web | Care-team and family React app |
| phone/packages/core | R1 immediate danger, R2 low food intake, R3 changes in speech, R4 silence, ranking, consent and budgets |
| phone/services | Telephony, audio gateway, API, analysis, alert delivery |
| phone/infra, phone/firebase.json | Separate cloud deployment |
| phone/scripts/nepal-demo.mjs | Synthetic staff and family demo only |

## Live browser AI

Copy sara/.env.example to sara/.env and set GEMINI_API_KEY, GEMINI_LIVE_MODEL and a suitable GEMINI_MODEL for images. Confirm model availability, language support, terms, regions, prices and quotas in your own account. Live is optional and may not support Nepali on your selected model. For hosted use set PUBLIC_ORIGIN to the exact HTTPS origin, no trailing slash. The reverse proxy must support WebSockets on /live. Only authenticated parents can open the relay. Choose Gemini Live in the call dialog to send audio. The session is capped at five minutes. Browser recognition may send speech to the browser vendor. Guided buttons work without recognition. Local speech and guided questions are distinct from real-time generative conversation.

The API does not expose the Gemini key. The pharmacy label feature offers an opt-in Gemini image reader when a key exists. The default OCR runs on the app server using English and Nepali language data. Manually enter the prescribed purpose and packet size. The colour hint measures prominent pixels across the image and can be thrown off by lighting, background, branding or glare. Do not rely on it. Upload only artificial examples.

For a hosted web companion use a long-running Node process behind HTTPS, private storage and a managed PostgreSQL connection in DATABASE_URL if desired. The server applies the schema on startup. Use a private SQL role with access to the sara schema. For strict TLS configure a trusted database CA. Never place the database URL in Vite variables. Point PHONE_PORTAL_URL at the separate deployed telephone console. Only run `npm run web` for this configuration. Never turn on SYNTHETIC_PHONE_DEMO in production. Web Push requires service worker support and permission. iOS may require installation first. The web app cannot override silent mode or force a closed browser to ring.

## Telephone installation and privacy

Read **PHONE-SETUP.md** and **TESTING.md**. Physical dialing and emergency bridges require external paid services and approval. No phone numbers are dialled by this download on startup. This is a hackathon prototype. It does not guarantee monitoring, emergency response, speech accuracy, delivery, clinical safety or a free bill. Do not use it for real care without legal, privacy, security, language, accessibility, telecom and clinical review.

## Troubleshooting

- Node errors usually mean an old Node version, an incomplete extraction, or dependencies installed in the wrong folder. Use version 24 and repeat setup from the kit root.
- A blank page on another device often means localhost is pointing at that device. Use a privately forwarded HTTPS address. Do not publish the demo server.
- For a silent call tap once, turn up media volume and check permissions. Avoid speaker echo, use a headset and select the matching language. If recognition fails, tap replies. An unanswered invitation does not mean a missed medicine.
- If camera input opens a file picker, your browser controls capture support. Select a clear, straight-on PNG, JPEG or WebP under 12 MB. A private self-view is never shown to family.
- For missing reminders check Nepal time, quiet hours, the start and end dates, consent and that the Node process is awake. The in-app scheduler runs about every four seconds and expires a ringing invitation after 90 seconds. A retry may follow after ten minutes. A dose already confirmed will not produce a new invitation.
- To reset a family code use New code. Revoke an existing link separately. Settings includes permanent account deletion. For demo-only accounts there is no password recovery. Make a fresh fictional account if needed.
