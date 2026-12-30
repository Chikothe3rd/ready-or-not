# Ready or Not

Job practice for graduates in Zambia. **[Open the app](https://ready-or-not-ashy.vercel.app)**. No account is needed to start.

![The Today screen: four steps, today's session, and the nearest closing date](docs/images/today.png)

## Why

Many graduates meet their first aptitude test and their first panel interview on the day it counts. Nobody told them what the steps would be, and nobody tells them why they failed. General interview websites don't help much, because employers here choose people in their own ways.

## What it does

One path, in four steps:

1. **Choose a job.** What it asks for, when it closes, and how people are chosen, with a link to the source.
2. **Get your documents ready.** A checklist, and a plan for each day that ends one day before the deadline.
3. **Practice 15 minutes a day.** Five quick questions, one answer spoken aloud, and five cards, picked for your field.
4. **Do a mock interview.** Then see which of six parts needs the most work.

There is more to practice when you want it: timed tests, 51 spoken questions with recording, 12 Python tasks that run in the browser, flashcards, short lessons, and a full run through one employer's process.

## What it won't do

- **It never writes an application for you.** Where an employer bans AI, as KoBold Metals does, the server refuses every request for help with the text, and no AI model sees the statement.
- **It doesn't pretend to know.** Three employers publish their steps or requirements, and those have sources. The other eleven show a typical process and say so.
- **It doesn't call a word count a judgment.** Written answers are marked by looking for key ideas, and the result says that.

## How it works

Next.js 16, React 19, TypeScript, Tailwind CSS 4 and Supabase (sign-in, Postgres and file storage).

| Part | Where |
| --- | --- |
| Marking, readiness, day plans, practice runs | `src/lib/scoring.ts`, `readiness.ts`, `plan.ts`, `journey.ts` |
| The daily session | `src/lib/session.ts` |
| Practice content | `src/lib/practice/`, `src/lib/data/assessment-banks.ts` |
| Jobs and sources | `src/lib/data/seed-data.ts` |
| Interviewer and AI limits | `src/lib/ai/engine.ts` |
| Tables and access rules | `supabase/migrations/` |

- **Guests** keep results in cookies on their own device. When they create an account, the results move into it.
- **Accounts** can only reach their own rows, enforced by Postgres row-level security.
- **AI** (through Vercel AI Gateway) is used only for signed-in people, up to 60 calls an hour each. Emails, phone numbers and NRC numbers are removed first. Without AI, the interviewer follows fixed rules.
- **Python** runs in a Web Worker with Pyodide. A loop that never ends is stopped after five seconds.

## Run it

You need Node 22 or newer.

```bash
npm install
npm run dev        # http://localhost:3000, no setup needed
npm test
npm run build
```

For accounts, copy `.env.example` to `.env.local`, add your Supabase address and publishable key, and run the files in `supabase/migrations/` in order. [More about the database](supabase/README.md).

## Known limits

- Closing dates were checked on 30 December 2026. Always check the employer's page.
- The AI interviewer can be wrong. Ask a person to listen to you too.
- Content is in English only.

## How it was built

By Chikoma Sakala, with Claude, an AI assistant, helping with the code, the tests and the practice questions. The original plan is in [docs](docs/PRODUCT_BLUEPRINT_AND_PRD.md). This is independent practice, and no employer listed here made or approved it.
