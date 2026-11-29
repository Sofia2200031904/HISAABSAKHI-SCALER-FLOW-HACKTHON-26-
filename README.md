# HisaabSakhi

A voice-first work and advance diary for domestic workers, in Telugu, Hindi and English.

## Deployment

The app is deployed through ChatGPT Sites. Its current deployment has owner-only access:
https://hisaabsakhi-smile-sofia.auralbrush256.chatgpt.site

This repository contains source code, not personal diary records. Guest data stays in each browser and does not move between localhost and a deployed domain. Verified email/mobile login is not configured in the demo.

## Latest app behavior

- Houses support owner name, optional flat number and address.
- Explicit day quantities are additive: one existing leave plus “add 2 days leave” becomes three. Salary received and advances are separate; total received includes both once.
- A save notification names the house and updated totals. Use the date picker or a calendar correction for past dates.
- Telugu phrase parsing is tested, but live dictation and spoken output depend on browser services and available voices. Selecting a language is not a guarantee of audio support.


- Start with guest access or real Supabase email/mobile OTP sign-in. Verified login requires project configuration; see `SETUP_AUTH.md`. Guest mode remains key-free. Guest and signed-in users use separate local diary namespaces.
- The top-right interface picker contains Telugu, Hindi and English only. The Languages page retains all 27 spoken-language preferences. House summaries and confirmation facts have translated read-back templates for 14 languages. A matching installed voice is required; missing voices/translations are reported and never silently replaced with English audio.
- Tap the mic once to start, use Pause / hold and Resume, and Stop & review when finished. A second tap on the main mic stops. When supported, the original audio is kept in IndexedDB alongside the immutable-in-app transcript.
- Activities shows original submissions, every textarea change (enable “Show every typing change”), confirmations and retries. There are no edit/delete controls. Calendar shows original text and recordings for each saved entry. New corrections reference old records rather than overwrite them.
- “Flat 204 I'm not taking leave” cancels the current day's latest leave via a new correction, preserves the original advance, and restores the leave deduction. A house selector provides context for phrases without a house name. Historical changes require selecting the original entry's Add a correction action.
- `supabase/setup.sql` supplies account-scoped, append-only activity backup rules. Browser storage is not tamper-proof, and database administrators retain control. Account audit backups do not yet provide full diary sync/restore.


## Navigation, calendar and language preferences

The left menu opens Home, Calendar, My Houses and Languages. It stays visible in wide Laptop view and opens from the menu button on narrow screens. Calendar replaces the full diary list: move between months, filter by house, and tap a date to inspect or correct that day's records. Green, amber and blue markers show work, leave and advances. Corrections retain the original record.

The Languages page includes the [22 scheduled Indian languages](https://www.mha.gov.in/sites/default/files/Eighth_Schedule.pdf), English, Telugu–English, English–Telugu, Hindi–English and English–Hindi. These are 27 spoken-language preferences, not a claim to cover every language spoken in India. The top-right picker controls the English/Hindi/Telugu interface and resets the spoken preference to that language. Languages can then choose a different spoken preference without changing the interface. Full diary parsing remains English/Hindi/Telugu; translated house summaries cover 14 languages. Mixed preferences use the first language for recognition; the [browser recognition API takes a single language](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/lang), so reliable automatic switching is not promised.

## The problem

A worker visiting several homes needs her own consistent record of attendance, leave and advances. Typing between jobs can be difficult. HisaabSakhi turns short spoken entries into a personal diary, reads them back, and saves only after confirmation. It is a personal record and estimated balance, not independently verified proof of work.

## Run with Docker

Install Docker Desktop (with Linux containers) and run from this folder:

```sh
docker compose up --build
```

Open **http://localhost:3000 in Chrome**. First launch shows the HisaabSakhi language picker, then house setup. Choose a language and load demo data to open the diary. Returning users go directly to their diary.

The multi-stage Dockerfile builds with `node:20-alpine`, then serves `dist` using `nginx:alpine`. The custom nginx config listens on **3000** with SPA fallback to `index.html`. Compose maps **3000:3000**. No API key or `.env` is required.

## Run without Docker

Use Node.js 20.19+ or a current supported Node version:

```sh
npm install
npm run dev
```

Open **http://localhost:3000 in Chrome**. Permit microphone access when prompted. Browser dictation generally requires an internet connection. Tap the large mic to start; use Pause / hold, Resume and Stop & review. Keyboard users can activate these buttons with Enter or Space. Typing is always available as a fallback, including when speech recognition is unsupported.

```sh
npm test
npm run build
npm run preview
```

## A 90-second demo

1. Choose English (or Telugu/Hindi), then **Load demo data**. The three sample houses have salaries of ₹3,000, ₹2,500 and ₹2,000. Sample records are labelled as a demo diary.
2. Tap the microphone and speak: **“Flat 204 worked, Reddy garu leave, Sharma ji worked.”** Stop & review, listen to the read-back, then tap Yes or tap the confirmation mic and say “yes”, “avunu” or “haan”, then stop. The original input is kept in Activities, but no pay or attendance entry is applied until confirmation.
3. Speak: **“Flat 204 gave five hundred advance.”** Confirm. Tap Flat 204 to inspect the pay calculation and history.
4. Speak: **“How much does Flat 204 owe me this month?”** The estimated balance appears and is read aloud.
5. In history, choose **Correct entry** on the ₹500 record. Speak **“Flat 204 worked, 300 advance.”** Confirm. The old ₹500 entry remains struck through and a new ₹300 entry references its ID. The estimate uses only the replacement.
6. Select **Share on WhatsApp** to open the prepared summary. The user chooses the recipient and sends it in WhatsApp.

Other supported examples: “Ninna Reddy garu selavu”, “Flat rendu sunna naalugu aidu vandalu advance”, “फ्लैट 204 पांच सौ एडवांस”, and “ఫ్లాట్ 204 ఐదు వందలు అడ్వాన్స్”. Set the recognition language to match the language being spoken. Mixed-language accuracy depends on Chrome's speech service.

## Pay calculation

```text
amount_due = round(monthly_salary - monthly_salary / 30 * current_month_leaves - current_month_advances - current_month_salary_received)
```

The prototype uses the requested fixed 30-day deduction rule. Every recorded leave is deducted; it does not model paid leave, partial months, salary payments, different household contracts, or salary changes over time. A displayed balance is the full monthly estimate, not wages accrued to today's date. A negative balance is retained rather than hidden.

Only active entries dated in the current local-calendar month count. An entry is inactive when another entry points to it with `corrects_entry_id`. Attendance counts once per house per date; if multiple active attendance entries exist, the latest appended record determines that day's status. Separate advances are summed. Repeated entries show a warning before saving; use a correction when replacing an existing amount rather than adding a second advance.

## Implementation

- React + Vite; plain JavaScript, no backend.
- Web Speech API for recognition and speech synthesis; selected locales `te-IN`, `hi-IN`, `en-IN`.
- Rule-based parsing with house-name normalization, Levenshtein matching, simple multilingual numbers, ambiguity prompts, and today/yesterday handling.
- `localStorage` persistence with failed-save feedback; no silent success if storage fails.
- Append-only corrections, localized WhatsApp summaries, and mobile-first accessible controls.
- Node's built-in test runner for parser, translation parity, demo data and calculations.

## Optional AI

The default is **AI mode off, using built-in parser**. `.env.example` documents the optional variable. For a private local experiment, set `VITE_OPENAI_API_KEY` to an actual key in a local `.env` and restart Vite. Missing keys, placeholder values, failed requests, invalid model output and timeouts fall back to the built-in parser. The optional adapter uses the [OpenAI Chat Completions API](https://developers.openai.com/api/reference/resources/chat).

**Vite variables are embedded in browser code. Do not put a real key into a publicly shared build.** This no-backend prototype cannot keep a browser API key secret. The Docker build deliberately excludes `.env`, keeping the judge's build key-free. A production AI integration needs a server-side proxy. No paid API requests are made in default mode.

## Known limits

- Chrome speech recognition availability, network access and OS voice packs vary. Telugu/Hindi read-back needs an installed matching voice; the UI reports when one is missing. A real microphone and all three OS voices need manual testing on the demo machine.
- The built-in parser handles listed phrases and simple numbers, not unrestricted conversation. Say each house separately using a comma/pause or “and / aur / inka / mariyu”. Unclear entries require clarification, and confirmation is always required.
- Demo data includes 12 days in the current month; during the first 11 days of a month it stops at today to avoid future records. Loading demo data appends sample houses and never replaces personal entries.
- Guest data stays in this browser profile and can be lost if browser storage is cleared. Configured signed-in accounts can back up activities and recordings to Supabase; full diary sync/restore is not implemented. Speech services may process audio remotely; optional AI sends the transcript and house list to OpenAI.
- No real WhatsApp integration or automatic messages: the share link opens a user-reviewed message.
- The configured Docker image must be tested on a machine with Docker installed. Docker was unavailable in the authoring environment.

## Files

```text
HisaabSakhi/
├── package.json
├── package-lock.json
├── index.html
├── vite.config.js
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── .dockerignore
├── .env.example
├── .gitignore
├── README.md
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── styles.css
│   ├── components/
│   │   ├── LanguagePicker.jsx
│   │   ├── HouseSetup.jsx
│   │   ├── MicButton.jsx
│   │   ├── ConfirmCard.jsx
│   │   ├── HouseCard.jsx
│   │   └── HistoryList.jsx
│   └── lib/
│       ├── speech.js
│       ├── parser.js
│       ├── aiParser.js
│       ├── storage.js
│       ├── calc.js
│       ├── i18n.js
│       └── seed.js
└── tests/
    └── core.test.js
```
