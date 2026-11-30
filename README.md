# HisaabSakhi

**Your work. Your words. Your record.**

A voice-first attendance and salary diary for domestic workers who work in multiple homes. Built by **Challa Smile Sofia** for the **Scaler × Wispr Flow hackathon**.

[Open the live app](https://ha-gamma-eight.vercel.app) · [View deployment runs](https://github.com/Sofia2200031904/HISAABSAKHI-SCALER-FLOW-HACKTHON-26-/actions) · [Authentication setup](SETUP_AUTH.md)

> **Demo status:** Use **Continue as guest**. Verified email/mobile login requires Supabase configuration. Telugu phrase parsing is tested, but live speech recognition and spoken playback depend on the browser, network, and available voices. The language menu does not guarantee audio support for every listed language.

## Hackathon submission

**Event:** Scaler × Wispr Flow — Build for Bharat, Round 2.  
**Project:** HisaabSakhi.  
**Recommended theme:** Livelihoods and small business.

The supplied submission brief asks for one working voice-first flow for India. It requires three items; a live link is optional. The project targets recording household work and payments by voice, reviewing the interpretation, and updating a personal ledger.

| Submission item | Link / instructions | Status |
| --- | --- | --- |
| 1. Code on GitHub | [Public repository](https://github.com/Sofia2200031904/HISAABSAKHI-SCALER-FLOW-HACKTHON-26-) · [Dockerfile](Dockerfile) · [Compose setup](docker-compose.yml) | Available; Docker execution still needs verification on a Docker-enabled machine. |
| 2. YouTube demo | **Pending — recording and YouTube URL not yet provided.** Show the product working in **3 minutes or less**. | Pending |
| 3. Pitch deck PDF | [Download the exact nine-slide pitch deck](docs/HisaabSakhi-Pitch-Exact-9-Slides.pdf). Uses the required wording and stays below 10 MB. | Available |
| Editable pitch deck | [Download the visual PowerPoint](docs/HisaabSakhi-Pitch-Exact-9-Slides-Visual.pptx). Nine editable slides with clean text, prototype screenshots and speaker notes. | Available |
| 4. Live link | [Open HisaabSakhi on Vercel](https://ha-gamma-eight.vercel.app) — public production deployment. Use **Continue as guest**. | Available |

### One-command startup for reviewers

After cloning this repository, with Docker Desktop running:

```sh
docker compose up --build
```

Open **http://localhost:3000**. Guest mode starts without secret keys. Browser microphone permission and a working recognition service are needed for live dictation; typing remains available. Email/mobile OTP is optional and not configured in the demo.

### YouTube demo plan (2:30–2:50 maximum)

**Demo video URL:** Pending — record in Chrome and upload as Unlisted or Public. Do not submit this placeholder as the final URL.

1. **0:00–0:20 — Problem:** Say: “Domestic workers in India work in four or five houses a day. Their pay depends on leaves and advances that nobody writes down. On payday, if the numbers don't match, she has no proof and usually accepts less. We built HisaabSakhi to fix that, using just her voice.”
2. **0:20–0:40 — Setup:** Choose Telugu and show the houses. Say: “She picks her language and adds the houses she works in, once.” Use **Load demo data** if setup would take too long.
3. **0:40–1:40 — Voice entry:** Speak: “Flat 204 lo pani chesanu, 500 advance ichharu, Reddy garu illu selavu.” Show the transcript, confirmation card, spoken read-back, and updated days, leaves, advance, and amount due. Confirm with “avunu” or the Yes button.
4. **1:40–2:05 — Question:** Ask: “Flat 204 ki ee nela entha raavali?” Show and play the spoken answer.
5. **2:05–2:25 — Mistake handling:** Use an unclear or unknown house name and show the app asking which house, then correct it.
6. **2:25–2:50 — Share and close:** Tap **Share on WhatsApp** and say: “No typing, no forms. She speaks for 30 seconds a day and finally has her own record. It runs with no API keys, and data stays on her phone. Thank you.”

Record Chrome with microphone and system audio enabled (Xbox Game Bar or OBS), use the mobile preview, keep the final video below three minutes, and test the uploaded link in an incognito window. If recognition fails, label the fallback as typed rather than presenting it as speech.

### Planned pitch PDF content

1. **Problem:** Informal attendance/payment records across several households make month-end reconciliation difficult.
2. **Users:** Domestic workers managing monthly salaries, leave, advances, and payments across homes.
3. **Solution and core flow:** Speak → review → confirm → record → inspect balance and history.
4. **Dependencies and current limits:** Browser recognition, microphone access, installed playback voices, local storage; optional Supabase for authentication/activity backup. Reliable all-language audio and full account sync are not implemented.
5. **Launch plan:** Recruit a small consenting pilot group with a local worker/community organization; test supported phrases on their devices; compare ledger calculations against agreed household records; refine language handling and leave rules before expanding. This is a proposed plan, not a completed partnership or pilot.
6. **Validation measures:** Entry completion rate, corrections needed, time to record, balance accuracy, and user understanding. No measured results are claimed yet.

**Submission is not complete until the YouTube URL and pitch PDF are added.** The supplied form says submission is allowed only once and links must remain public and working through 2 December. Confirm the current deadline in the dashboard; the screenshots show conflicting open/closed indicators. This README update does not submit the hackathon form.

## Contents

- [Why this project exists](#why-this-project-exists)
- [Who it is for](#who-it-is-for)
- [Features](#features)
- [Using the app](#using-the-app)
- [Example entries](#example-entries)
- [Attendance and salary calculations](#attendance-and-salary-calculations)
- [Language and audio support](#language-and-audio-support)
- [Architecture](#architecture)
- [Data model and privacy](#data-model-and-privacy)
- [Run locally](#run-locally)
- [Authentication and optional services](#authentication-and-optional-services)
- [Deployment](#deployment)
- [Testing](#testing)
- [Project structure](#project-structure)
- [Limitations and roadmap](#limitations-and-roadmap)
- [Author and rights](#author-and-rights)

## Why this project exists

A domestic worker may clean, cook, or wash dishes in several homes each day. Each household has its own salary, leave count, and advance payments. When records are informal, remembering who paid what and which days were worked can become difficult. Month-end disagreements are harder to resolve without a consistent personal record.

HisaabSakhi gives the worker a diary she controls. She can speak or type an entry, review the interpreted details, and save it against the correct house. The app brings attendance, payments, original inputs, and estimated balances together.

Voice matters because navigating forms between jobs may be inconvenient, especially for users who are more comfortable speaking than typing. Confirmation and a text fallback keep the workflow usable when recognition makes a mistake.

This is a **personal record and estimate**, not independently verified proof of attendance, an employer-approved payroll system, or a payment-transfer service. The intended benefit is clearer records and easier month-end conversations; real-world impact has not yet been measured in a user study.

## Who it is for

- Domestic workers managing work across multiple households.
- Users who prefer Telugu, Hindi, or English interfaces.
- People who want a simple house-by-house record of work, leave, advances, and salary received.

The prototype focuses on monthly salary arrangements with a fixed leave-deduction rule. Other employment arrangements need additional modelling.

## Features

| Area | Current implementation |
| --- | --- |
| Guest access | Start without creating an account; records stay in the browser. |
| Verified login | Email and phone OTP forms with an optional Supabase integration; configuration required. |
| House management | Owner name, optional flat number/address, and monthly salary. |
| Voice entry | Tap to record, pause/hold, resume, and stop for review. |
| Text entry | Type entries when speaking is inconvenient or recognition is unavailable. |
| Review before saving | Confirm the house, date, attendance, and amounts before ledger changes apply. |
| Attendance | Daily work/leave entries and explicitly counted additions such as “2 days leave.” |
| Payments | Separate advances and salary received; combined total received. |
| Corrections | New records supersede old records; original history remains visible. |
| Calendar | Browse months and inspect entries by date and house. |
| Activities | Read-only app view of original input, confirmed entries, retries, and recorded changes. |
| Audio history | Original recordings stored when microphone capture and browser storage succeed. |
| Read-aloud | House and entry summaries where a matching voice and translation exist. |
| Save notifications | House-specific details and updated attendance/balance totals. |
| WhatsApp sharing | Opens a prepared summary; the user chooses the recipient and sends it. |
| Device previews | Mobile, tablet, and laptop layout widths, constrained by the current window. |

## Using the app

1. Open the [live website](https://hisaabsakhi-smile-sofia.auralbrush256.chatgpt.site) and choose **Continue as guest**.
2. Select an interface language, then add a house or load the labelled demo records.
3. Enter the owner's name and monthly salary. Flat number and address are optional.
4. On Home, select a house if you do not want to name it in every sentence. Select an entry date for historical records.
5. Tap the microphone, speak, and choose **Stop & review**, or use **Type instead**.
6. Check the interpreted facts. Choose **Yes, save** or retry if anything is wrong.
7. Review the save notification, house balance, Calendar, and Activities.
8. To replace a saved record, open its calendar history and choose **Add a correction**.

A clear house name should resolve the house without another house-selection question. The final confirmation is still intentional: recognizing a house is not permission to save an incorrect amount.

### Quick demonstration

Use the demo diary, then enter “Flat 204 add 2 days leave.” Review the quantity and save. The new quantity adds to the existing leave count. Next enter “Flat 204 salary credited 1000” and observe the received amount and remaining balance. Open Calendar to inspect the original input, then demonstrate a correction and the preserved history.

## Example entries

These examples can be **typed** or used as speech targets. Successful parsing of a transcript does not guarantee a browser will transcribe every spoken version accurately.

| Input | Intended interpretation |
| --- | --- |
| `Flat no. 204 worked` | Work at Flat 204 on the selected/default date. |
| `Flat 204 add 2 days leave` | Add two leave days to the month's existing count. |
| `Flat 204 worked 5 days` | Add five worked days. |
| `Flat 204 gave 500 advance` | Record a ₹500 advance. |
| `Flat 204 salary credited 1000` | Record ₹1,000 salary received without inventing a worked day. |
| `Flat 204 Nov 1st I didn't take leave` | Correct the matching leave on November 1 when it can be resolved. |
| `How much does Flat 204 owe me this month?` | Show the estimated current-month balance. |
| `ఫ్లాట్ నంబర్ 204 రెండు రోజులు సెలవు` | Two leave days for Flat 204. |
| `ఫ్లాట్ 204 ఐదు రోజులు పని చేశాను` | Five worked days for Flat 204. |
| `ఫ్లాట్ 204 జీతం వెయ్యి రూపాయలు వచ్చింది` | ₹1,000 salary received. |
| `ఫ్లాట్ 204 సెలవు తీసుకోలేదు` | Leave cancellation for the applicable date. |
| `फ्लैट 204 पांच सौ एडवांस` | ₹500 advance for Flat 204. |

Use the date picker for dates that are not recognized reliably. Complex, ambiguous, or unsupported phrases should be reviewed and corrected rather than assumed correct.

## Attendance and salary calculations

For each house and the current local-calendar month:

```text
leave deduction = monthly salary ÷ 30 × leave days
salary received = sum of active salary-payment entries
advances = sum of active advance entries
total received = advances + salary received
estimated amount due = round(monthly salary − leave deduction − total received)
```

### Worked example

| Item | Amount |
| --- | ---: |
| Monthly salary | ₹3,000 |
| Existing leaves | 1 day |
| Newly added leaves | 2 days |
| Total leaves | 3 days |
| Leave deduction: 3 × ₹3,000 ÷ 30 | ₹300 |
| Advances | ₹500 |
| Salary received separately | ₹1,000 |
| Total received | ₹1,500 |
| Estimated amount due | **₹1,200** |

Advances are already included in total received. Do not record the same payment again as salary received, or it will be counted twice as two separate transactions.

### Daily entries versus counted additions

- Ordinary daily attendance counts once per house/date. The latest active daily attendance determines that day's status.
- An explicit quantity such as “2 days leave” is an **additive batch**. One existing leave plus two added leaves becomes three, including when the batch is logged on the same entry date.
- A counted batch is stored against its entry date; it does not assign each counted day to a separate calendar date. Use individual dated entries when exact dates matter.
- Separate payments are summed. Re-entering a payment adds another transaction; use a correction to replace an amount.
- Corrected records are excluded from active calculations, but remain in history. A cancellation resolves against the matching house/date and preserves money from the replaced leave record.
- The displayed estimate uses the full monthly salary, not wages accrued to today. Negative balances remain visible.

The fixed 30-day rule deducts every recorded leave. Paid leave, partial-month employment, household-specific policies, historical salary rates, and automatic prevention of overlapping batch/day counts are not implemented.

## Language and audio support

| Layer | Support and limits |
| --- | --- |
| Interface | Telugu, Hindi, English. |
| Spoken preferences | 22 scheduled Indian languages, English, and four ordered mixed-language choices: Telugu–English, English–Telugu, Hindi–English, English–Hindi. |
| Built-in parser | Selected English, Hindi, and Telugu phrases and number forms; not unrestricted conversation. |
| Speech recognition | Browser Web Speech API; the selected preference sets a recognition locale such as `te-IN`. Availability and accuracy depend on the browser/service. |
| House-summary translations | English, Telugu, Hindi, Malayalam, Tamil, Kannada, Marathi, Gujarati, Bengali, Punjabi, Urdu, Nepali, Odia, Assamese. |
| Salary-payment read-back | Dedicated salary-received wording currently covers English, Telugu, and Hindi. |
| Playback | Requires a matching browser voice; missing support is reported instead of silently substituting English. |
| Mixed speech | Uses the first language as the recognition language; it is not automatic bilingual detection. |

The language page shows whether a browser voice is detected. A detected voice still needs translated content for the requested operation.

If recognition fails but audio capture works, recording can continue. On the diary page, stopping can preserve the audio in Activities without changing attendance or money. You can listen to the recording and type the entry instead. This is a fallback, not an alternative transcription engine.

The app currently uses browser speech APIs, **not a Wispr Flow SDK/API integration**. It was built for the Scaler × Wispr Flow hackathon context.

## Architecture

The default app is a static React application. Parsing and calculations run in the browser; no application server is required for guest use.

```mermaid
flowchart TD
    A[Voice input] --> B[Browser speech recognition]
    A --> C[MediaRecorder audio capture]
    D[Typed input] --> E[Transcript and activity log]
    B --> E
    E --> F[Rule parser and house matching]
    F --> G[Clarify unclear details]
    G --> H[Review and confirmation]
    H --> I[Append ledger entry or correction]
    I --> J[Calendar and salary calculations]
    J --> K[Read-aloud or WhatsApp summary]
    C --> L[IndexedDB recordings]
    I --> M[localStorage diary]
    E -. configured signed-in account .-> N[Supabase activity backup]
    L -. configured signed-in account .-> N
```

| Technology | Purpose |
| --- | --- |
| React 19 | Components, navigation state, forms, and interactive diary. |
| Vite 6 | Development server and production bundle. |
| JavaScript / CSS | Application logic and responsive styling. |
| Web Speech API | Browser recognition and speech synthesis. |
| MediaRecorder | Original audio capture. |
| localStorage / IndexedDB | Local diary state and audio persistence. |
| Supabase JS | Optional OTP authentication and account activity backup. |
| Node test runner | Parser, calculation, storage, and calendar regression tests. |
| GitHub Actions / Pages | Test, build, and public deployment. |
| Docker / nginx | Alternative local container build and static serving. |

## Data model and privacy

**House:** identifier, name/owner name, optional flat number and address, monthly salary.

**Ledger entry:** identifier, house, date, status (`worked`, `leave`, or `payment`), advance amount, salary received, optional day quantity/additive flag, source text, optional audio reference, and an optional reference to the entry being corrected.

**Activity:** original input or recorded change, event identifier/type, timestamp, and associated entry/audio details. Typing drafts are recorded on input changes; Activities can show these drafts.

- Guest diary data is kept locally in the current browser profile and origin. Clearing browser storage can remove it.
- Localhost, GitHub Pages, and the separate ChatGPT Sites deployment have separate storage. Their diaries do not automatically transfer.
- Guest and signed-in accounts use separate local namespaces. Signing in does not migrate guest records automatically.
- Activities has no app edit/delete controls, but local browser storage is not tamper-proof.
- With Supabase configured, new signed-in account activities and recordings can be backed up. Full diary synchronization and restore are not implemented.
- The supplied SQL restricts client activity access to the owner and blocks updates/deletes. Database administrators still retain control.
- Browser speech services may process audio remotely. The optional AI adapter, if enabled, sends transcript and house information to its provider.
- WhatsApp sharing opens a draft message; the app does not send it automatically.

## Run locally

Use **Node.js 22** to match the GitHub Actions environment, and npm.

```sh
git clone https://github.com/Sofia2200031904/HISAABSAKHI-SCALER-FLOW-HACKTHON-26-.git
cd HISAABSAKHI-SCALER-FLOW-HACKTHON-26-
npm ci
npm run dev
```

Open `http://localhost:3000`. Choose guest access. Microphone use requires browser permission; recognition may require internet connectivity. A Chromium browser such as Chrome is a useful demo target, but voice availability must still be checked on the actual device.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite on port 3000. |
| `npm test` | Run the automated regression suite. |
| `npm run build` | Build static production assets in `dist/`. |
| `npm run preview` | Serve a local preview of the production build on port 3000. |

### Docker alternative

```sh
docker compose up --build
```

The multi-stage build uses Node 20 Alpine, then nginx to serve the application on port 3000 with SPA fallback. Guest mode needs no credentials. Docker execution has not been verified in the authoring environment.

## Authentication and optional services

### Supabase email and phone OTP

Follow [SETUP_AUTH.md](SETUP_AUTH.md) and review [supabase/setup.sql](supabase/setup.sql).

1. Create a Supabase project and configure email OTP delivery and a phone/SMS provider.
2. Apply the owner-scoped activity/storage policies in the supplied SQL.
3. Set the public project URL and public publishable key in a local `.env`:

```dotenv
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR-PUBLIC-PUBLISHABLE-KEY
```

4. Restart development or rebuild for deployment. Set the deployed HTTPS URL in the authentication configuration as appropriate.
5. Test email/SMS delivery and access policies with real configured accounts.

The current GitHub Actions workflow does **not** inject Supabase configuration. A local `.env` is not uploaded or automatically available to GitHub Actions. Deployment build configuration must be added before verified login will work online.

Never put a Supabase service-role key, database password, or other secret in browser variables. Public client configuration still requires appropriate access policies.

### Optional AI parser

The default parser needs no paid API key. A legacy optional adapter exists in `src/lib/aiParser.js`; failed or invalid AI responses fall back to rules.

**Do not configure a real `VITE_OPENAI_API_KEY` in a public deployment.** Vite embeds these variables into the downloadable JavaScript bundle. A production AI integration needs a server-side endpoint that protects its credentials. The public demo uses the built-in parser and does not have an AI transcription backend.

## Deployment

### Primary public live app

**https://hisaabsakhi-smile-sofia.auralbrush256.chatgpt.site**

The primary submission link is hosted on ChatGPT Sites, not github.io. GitHub remains the source repository. A secondary GitHub Pages deployment remains configured as a backup.

The workflow in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs on pushes to `main` or manual dispatch:

1. Check out the source and configure Node 22.
2. Install exact lockfile dependencies with `npm ci`.
3. Run tests.
4. Build using the repository's GitHub Pages base path.
5. Upload `dist/` and deploy to GitHub Pages.

GitHub Pages must use **GitHub Actions** as its publishing source. If this repository is renamed or forked under a different name, update the workflow's `--base` path and the links in this README.

The primary ChatGPT Sites deployment at `https://hisaabsakhi-smile-sofia.auralbrush256.chatgpt.site` is public. GitHub pushes update GitHub Pages; they do not automatically update that separate deployment. `.openai/hosting.json` describes the primary Sites project and is not required by GitHub Pages.

## Testing

The current automated suite contains **28 tests**. It covers:

- House matching, flat-number wording, multilingual numbers, and ambiguity handling.
- Telugu transcript examples for attendance, payments, leave cancellation, and spoken flat/advance numbers.
- Day quantities adding to existing totals and salary payments reducing the balance without adding work days.
- Correction chains, month boundaries, advance preservation, and leave deduction refunds.
- Calendar layout, leap years, and corrected attendance markers.
- Guest/account storage isolation, language preference persistence, and translation-key parity.
- Matching-voice fallback behavior and a mocked recognition lifecycle.

Automated tests do not establish real-world speech accuracy. Before a presentation, manually test microphone permission, Telugu/Hindi/English recognition, pause/resume, playback, corrections, and storage persistence on the presentation device. Email/SMS verification requires configured providers and separate live testing.

## Project structure

```text
.github/workflows/deploy.yml   GitHub Pages pipeline
.openai/hosting.json           Separate ChatGPT Sites configuration
src/
  main.jsx                    App entry point
  App.jsx                     Main diary workflow and persistence
  styles.css                  Responsive styles
  components/
    AuthGate.jsx              Guest and OTP login screens
    DevicePreview.jsx         Mobile/tablet/laptop width controls
    Sidebar.jsx               Navigation
    HouseSetup.jsx            Add houses and salary details
    LanguagePicker.jsx        Spoken-language preferences
    MicButton.jsx             Capture, pause/resume, and playback
    ConfirmCard.jsx           Review before saving
    HouseCard.jsx             Balance and calculation breakdown
    DiaryCalendar.jsx         Calendar navigation and filtering
    HistoryList.jsx           Entries and corrections
    Activities.jsx            Original inputs and activity history
  lib/
    parser.js                 Rule parser and house matching
    aiParser.js               Optional AI adapter
    speech.js                 Recognition and speech synthesis
    readAloud.js               Translated summaries
    calc.js                   Attendance and salary calculations
    entries.js                Leave reversal resolution
    calendar.js               Calendar cells and totals
    storage.js                Local diary persistence
    activity.js               Activity events and audio storage
    auth.js                   Optional Supabase client/auth helpers
    auditSync.js              Account activity backup
    i18n.js                   Interface strings
    languages.js              Language metadata
    seed.js                   Labelled demo data
supabase/setup.sql            Activity and recording access policies
tests/                        Automated regression tests
SETUP_AUTH.md                 Authentication setup guide
.env.example                  Placeholder configuration
Dockerfile                    Container build
nginx.conf                    Static server configuration
docker-compose.yml            Local Docker startup
```

## Limitations and roadmap

The following are **future work**, not claims about the current demo:

- Reliable server-backed speech recognition and synthesis with verified language coverage.
- Broader Telugu/Hindi phrase coverage and usability testing with domestic workers.
- Configurable household leave policies, paid leave, partial months, and historical salary changes.
- Better detection of overlapping counted-day batches and individual dates.
- Full account diary synchronization, restore, and export/import.
- Production OTP configuration and end-to-end account security testing.
- More accessible spoken onboarding and additional translated transaction summaries.

## Author and rights

**Challa Smile Sofia** · [GitHub: Sofia2200031904](https://github.com/Sofia2200031904)

Created for the **Scaler × Wispr Flow hackathon**.

© Challa Smile Sofia. All rights reserved. No open-source license is currently included in this repository. The project does not claim a granted patent.
