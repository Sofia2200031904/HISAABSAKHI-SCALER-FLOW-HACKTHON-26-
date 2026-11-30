<div align="center">

# HisaabSakhi

### Your work. Your words. Your record.

**A voice-first pay diary for India's domestic workers. She speaks her day in her own language, and finally has proof of what she's owed.**

![Voice first](https://img.shields.io/badge/voice-first-0c514a) ![Telugu](https://img.shields.io/badge/Telugu-supported-orange) ![Hindi](https://img.shields.io/badge/Hindi-supported-orange) ![English](https://img.shields.io/badge/English-supported-orange) ![No API keys](https://img.shields.io/badge/API%20keys-not%20needed-success) ![Tests](https://img.shields.io/badge/tests-28%20passing-success) ![Docker](https://img.shields.io/badge/docker-one%20command-blue)

**[Live app](https://ha-gamma-eight.vercel.app)** · **[Demo video](ADD_YOUTUBE_LINK)** · **[Pitch deck](docs/HisaabSakhi-Pitch-Exact-9-Slides.pdf)**

Built for **Scaler x Wispr Flow: Build for Bharat**. Theme: Livelihoods and small business.

</div>

---

## Run it in one command

No API keys. No `.env` file. No account.

```sh
docker compose up --build
```

Open **http://localhost:3000** in Chrome → **Continue as guest** → **Load demo data** → tap the mic and talk.

<details>
<summary>Without Docker</summary>

```sh
npm ci
npm run dev      # http://localhost:3000
npm test         # 28 tests
```

Node 20 or newer.
</details>

---

## The problem: India's invisible payroll

Every morning, millions of women across India walk from house to house, cleaning, cooking and washing dishes. Each house pays a different monthly salary. Each house counts leaves differently. Advances are handed over in cash at the door.

**Not one rupee of it is written down by the worker.**

The employer keeps a rough count in their head or a notebook. On payday, if the numbers don't match, it's her memory against theirs. She has no proof, so she usually takes whatever she's given.

- The ILO, using India's labour survey data, counts about **4.76 million** domestic workers. Many researchers and worker groups believe the real number is several times higher, because most of this work is never recorded at all.
- ILO estimates say **75 to 80 percent** of domestic workers are the main earners in their families. A few hundred rupees lost each month hits the whole household.
- The confusion builds **every single day** (a leave here, an advance there) and blows up **every single month**, separately with every house she works in.

This isn't a rare edge case. It's the default payroll system for one of India's largest informal workforces, and it runs entirely on memory.

## Why every existing app fails her

| What exists | Why it doesn't work for her |
| --- | --- |
| Ledger and khata apps | Built for shopkeepers, in English, with forms and keyboards |
| Notebooks | Many workers aren't comfortable reading or writing |
| Employer's records | Kept by the other side of the dispute |
| WhatsApp messages | Scattered, unsearchable, no totals |

She already owns a smartphone. She uses it for calls and WhatsApp voice notes. **Voice is already how she uses her phone, so voice has to be how she uses this app.**

---

## The solution

HisaabSakhi is a pay diary she fills by talking, in 30 seconds a day.

```
  "Flat 204 lo pani chesanu, 500 advance ichharu, Reddy garu illu selavu."
                                     │
                                     ▼
      ┌──────────────────────────────────────────────────────┐
      │  Flat 204      ✓ worked today    ₹500 advance          │
      │  Reddy garu    ✗ leave today                           │
      │                                                        │
      │  "Is this correct?"        [ Avunu ]   [ Say again ]   │
      └──────────────────────────────────────────────────────┘
                                     │
                                     ▼
         Flat 204 this month: 18 days · 1 leave · ₹500 advance
                        Amount still due: ₹2,400
```

1. **Set up once.** She adds the houses she works in and the monthly salary for each.
2. **Speak the day.** Telugu, Hindi, English or a mix, the way she'd talk to a friend.
3. **App understands.** Houses, dates, leaves, advances and salary received are picked out.
4. **Read back, then save.** Nothing is saved until she confirms. She corrects anything by speaking again.
5. **Ask anything.** *"Flat 204 ki ee nela entha raavali?"* gets a spoken answer.
6. **Share proof.** One tap sends a clean monthly summary to the employer on WhatsApp.

Corrections never erase anything. The original entry stays visible, so the record can be trusted.

---

## What's built and working today

| Feature | Status |
| --- | --- |
| Voice entry with pause, resume and review | ✅ Working |
| Rule-based understanding of Telugu, Hindi and English, including number words | ✅ Working |
| Fuzzy house matching ("flat 204", "flat no. 204", "Reddy garu") | ✅ Working |
| Spoken read-back and confirm before saving | ✅ Working |
| Asks "which house?" when unsure, instead of guessing | ✅ Working |
| Workdays, leaves, counted batches ("2 days leave") | ✅ Working |
| Advances and salary received tracked separately | ✅ Working |
| Live amount-due per house | ✅ Working |
| Correction history that never overwrites | ✅ Working |
| Calendar view by month, date and house | ✅ Working |
| Original voice recordings saved on device | ✅ Working |
| Activity log of everything she said or typed | ✅ Working |
| WhatsApp summary sharing | ✅ Working |
| Typing fallback when voice isn't possible | ✅ Working |
| Interface in Telugu, Hindi and English | ✅ Working |
| Guest mode, no account or keys needed | ✅ Working |
| Optional email login with Supabase | ⚙️ Needs setup |

### Try it yourself

| Say or type | What gets saved |
| --- | --- |
| `Flat 204 worked` | Worked today at Flat 204 |
| `Flat 204 gave 500 advance` | ₹500 advance |
| `Flat 204 add 2 days leave` | 2 more leave days |
| `Flat 204 salary credited 1000` | ₹1,000 salary received |
| `ఫ్లాట్ 204 ఐదు రోజులు పని చేశాను` | 5 worked days |
| `ఫ్లాట్ 204 జీతం వెయ్యి రూపాయలు వచ్చింది` | ₹1,000 salary received |
| `फ्लैट 204 पांच सौ एडवांस` | ₹500 advance |
| `How much does Flat 204 owe me this month?` | Shows and speaks the amount due |

### How pay is worked out

```text
leave deduction = monthly salary / 30 x leave days
total received  = advances + salary received
amount due      = monthly salary - leave deduction - total received
```

| Flat 204, this month | Amount |
| --- | ---: |
| Monthly salary | ₹3,000 |
| 3 leave days (3 x 3,000 / 30) | - ₹300 |
| Advance | - ₹500 |
| Salary already received | - ₹1,000 |
| **Still due to her** | **₹1,200** |

---

## How it works

```mermaid
flowchart TD
    A[She speaks in Telugu, Hindi or English] --> B[Browser speech recognition]
    T[Or she types] --> C[Transcript]
    B --> C
    A --> R[Original audio saved on device]
    C --> D[Rule-based parser]
    D --> M[Fuzzy house matching]
    M --> E{Anything unclear?}
    E -- yes --> F[Ask: which house? which amount?]
    F --> D
    E -- no --> G[Speak it back and confirm]
    G --> H[Append to ledger, never overwrite]
    H --> I[Totals, calendar, amount due]
    I --> J[Read aloud or share on WhatsApp]
```

Everything runs on her phone, in the browser. No server, no running cost, no data leaving the device unless she sends it.

### Built to survive failure

| Dependency | Used now | If it gets costly or goes down |
| --- | --- | --- |
| Speech to text | Browser Web Speech API (`te-IN`, `hi-IN`, `en-IN`) | Typing always works. Swap to open Indian-language models like AI4Bharat, or the government's Bhashini platform. |
| Understanding | Our own rule-based parser | Needs no AI and no key. The optional AI parser falls back to rules on any failure. |
| Read-back | Browser speech synthesis | Everything is also shown on screen. |
| Storage | localStorage and IndexedDB on the device | Zero server cost. Works for one user or ten million. |
| Login | Supabase (optional) | Guest mode runs everything without it. |

**Stack:** React 19 · Vite 6 · JavaScript · Web Speech API · MediaRecorder · IndexedDB · Supabase (optional) · Docker + nginx · Node test runner

---

## The bigger vision: a work record for every informal worker in India

HisaabSakhi starts with domestic workers because their pain is daily, their numbers are huge and nobody has built for them. But the core idea is bigger: **anyone paid in cash, by memory, by multiple employers, needs a record they own.**

### Roadmap

| Phase | What | Goal |
| --- | --- | --- |
| **1. Prove it** (months 1 to 2) | Pilot with 30 domestic workers in Vijayawada, onboarded in person | 70% logging 5+ days a week, 90% entries saved without correction |
| **2. Partner** (months 2 to 4) | Work with domestic workers' unions and community groups who already meet these women weekly | Group onboarding, Telugu and Hindi phrase coverage widened from real speech |
| **3. Spread** (months 4 to 6) | Every WhatsApp summary carries the app name, so employers pass it to other helpers | 1,000 active workers across Vijayawada, Hyderabad and Bengaluru |
| **4. Every language** (6 to 12 months) | Server-side Indian-language speech (Bhashini, AI4Bharat) for Tamil, Kannada, Marathi, Bengali and more | Usable in any major Indian language, on low-end phones |
| **5. Beyond domestic work** (12+ months) | Same diary for construction workers, drivers, farm labourers, cooks and security guards | One voice record for India's cash-paid workforce |

### Where it goes from there

- **Daily voice reminder.** At a time she picks, her phone asks "Aaj kitne ghar gaye?" and she answers in 20 seconds.
- **A work history she owns.** Months of dated records become proof of steady income, useful when asking for a raise, joining a new house or showing reliability.
- **Help when she's cheated.** One tap to export her record for a union, helpline or community group to act on.
- **Access to government schemes.** India's e-Shram portal is building a national database of unorganised workers. A verified work history could help her register and prove eligibility.
- **Path to credit.** A steady, dated income record is the first thing a microfinance lender asks for, and today she has nothing to show.
- **Works offline.** On-device speech so she can log her day even without data.

### How we'll know it's working

| Signal | Target |
| --- | --- |
| Workers logging 5+ days a week | 70% by week 4 |
| Voice entries saved without correction | 90% |
| Payday disputes reported | At least half of what they were before |
| Still using it after 8 weeks | 60% |
| Money recovered that would've been lost | Tracked per worker, per month |

### Sustainability

Always **free for workers**. Running cost stays near zero because everything runs on the phone. Later, optional paid tools for employers and housing societies (clean records, automatic monthly summaries) can fund growth without ever charging the worker.

---

## Privacy and trust

- Her data stays on her phone by default.
- Nothing is shared unless she taps send, and WhatsApp only opens a draft.
- Corrections are added, never overwritten, so the history can't be quietly changed.
- Browser speech recognition may process audio through the browser's speech service.
- Never put a real `VITE_OPENAI_API_KEY` in a public build, because Vite includes it in the downloaded JavaScript.

## Known limits today

We'd rather be honest than oversell:

- Speech recognition needs Chrome and internet, and accuracy depends on the browser.
- Mixed-language speech uses one main recognition language. Full automatic bilingual detection isn't built yet.
- Leave is always deducted at salary / 30. Paid leave and custom house rules aren't supported yet.
- It's her personal record, not a payroll system an employer is legally bound by.
- We haven't run the pilot with real workers yet. That's phase 1.

## Tests

```sh
npm test
```

28 automated tests cover house matching, Telugu and Hindi number words, leave and payment parsing, correction chains, month boundaries, pay calculations and the calendar.

## Project structure

```text
src/
  App.jsx                Main diary flow
  components/            Mic, confirm card, house cards, calendar, history, activities, setup, login
  lib/parser.js          Rule-based parser and fuzzy house matching
  lib/speech.js          Speech recognition and read-back
  lib/readAloud.js       Spoken summaries in her language
  lib/calc.js            Pay calculations
  lib/entries.js         Corrections and leave reversal
  lib/calendar.js        Calendar data
  lib/activity.js        Activity log and audio storage
  lib/storage.js         On-device storage
  lib/i18n.js            Telugu, Hindi and English text
  lib/seed.js            Demo data
tests/                   Automated tests
docs/                    Pitch deck
Dockerfile · docker-compose.yml · nginx.conf
```

## Team

**OOPS We coded again**

- Challa Smile Sofia ([GitHub](https://github.com/Sofia2200031904))


<div align="center">

*Every rupee she earns deserves a record. Now she can keep one with just her voice.*

</div>
