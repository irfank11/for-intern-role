# GrowEasy — AI-Powered CRM CSV Importer

An AI-powered CSV importer that intelligently maps **any** lead export (Facebook
Lead Ads, Google Ads, Excel sheets, real-estate CRM exports, manually created
spreadsheets, etc.) into the fixed GrowEasy CRM lead format — regardless of
column names or layout.

Built for the GrowEasy Software Developer assignment.

---

## 1. What's inside

```
groweasy-csv-importer/
├── backend/      Node.js + Express API. Parses CSVs and calls an AI model
│                 (Gemini / OpenAI / Claude) in batches to map fields.
├── frontend/     Next.js (App Router) + TypeScript + Tailwind UI.
│                 4-step wizard: Upload → Preview → Confirm → Result.
└── docker-compose.yml   Optional: run both services with one command.
```

### How it satisfies the assignment, step by step

| Requirement (from the PDF) | Where it's implemented |
|---|---|
| Drag & drop + file picker upload | `frontend/components/FileDropzone.tsx` |
| CSV preview table, no AI yet, sticky header, scroll | `frontend/components/DataTable.tsx`, used in the "preview" step of `app/page.tsx` |
| Confirm button before calling backend | `app/page.tsx` → `handleConfirmImport` |
| Backend accepts any CSV, doesn't assume fixed columns | `backend/src/services/csvParser.js` (parses to raw header→value objects) |
| AI extraction in batches, intelligent field mapping | `backend/src/services/aiExtractor.js` + `promptBuilder.js` |
| Allowed `crm_status` / `data_source` enums enforced | `sanitizeRecord()` in `aiExtractor.js` — enforced in code, not just prompted |
| `created_at` must work with `new Date(...)` | Prompt instructs a normalized format; also passed through as-is |
| Multiple emails/phones → first used, rest appended to `crm_note` | Instructed in `promptBuilder.js` (rule 4 & 5) |
| Skip rows with no email AND no mobile | Enforced independently in code via `hasUsableContact()` — **never trusts the AI alone** |
| No unintended line breaks in any field | `sanitizeRecord()` replaces raw newlines with the two characters `\n` |
| Return structured JSON: imported / skipped / totals | `backend/src/routes/leads.js` |
| **Bonus:** progress indicator + streaming | Backend streams NDJSON per-batch progress; frontend shows a live progress bar |
| **Bonus:** retry mechanism for failed batches | `callAiWithRetry()` retries, and a batch that still fails is gracefully skipped (with a reason) instead of crashing the whole import |
| **Bonus:** dark mode | Toggle in the header, persisted via `localStorage` |
| **Bonus:** Docker setup | `backend/Dockerfile`, `frontend/Dockerfile`, `docker-compose.yml` |

---

## 2. One-time setup (do this once)

You'll need **Node.js 18 or newer** installed. Check with:

```bash
node -v
```

If that fails or shows an older version, install Node from https://nodejs.org
(pick the "LTS" version).

You'll also need an **API key from one AI provider**. Pick ONE:

- **Gemini (recommended, has a generous free tier):** https://aistudio.google.com/app/apikey
- **OpenAI:** https://platform.openai.com/api-keys
- **Anthropic (Claude):** https://console.anthropic.com/settings/keys

---

## 3. Configure your API key (the only thing you must edit)

1. Go into the `backend` folder and copy the example env file:

   ```bash
   cd backend
   cp .env.example .env
   ```

2. Open the new `backend/.env` file in any text editor and:
   - Leave `AI_PROVIDER=gemini` as-is if you got a Gemini key (default), or
     change it to `openai` or `claude` if you got a key for those instead.
   - Paste your key into the matching line, e.g.:
     ```
     GEMINI_API_KEY=AIzaSy...your...real...key...
     ```
   - Leave everything else as the default.

That is the **only required change**. Everything else already works out of the box.

---

## 4. Run it locally

Open **two terminals**.

**Terminal 1 — backend:**
```bash
cd backend
npm install
npm start
```
You should see:
```
GrowEasy CSV Importer backend running on port 5000
```

**Terminal 2 — frontend:**
```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```
Open **http://localhost:3000** in your browser. Upload a CSV, preview it, click
"Confirm & Import with AI", and watch the AI-mapped result appear.

A sample CSV compatible with the assignment's format is described in the PDF;
any CSV with lead-like columns (name, email, phone, etc.) will work regardless
of the exact header names.

---

## 5. Deploying so you can submit a live URL

You need a **publicly hosted URL** for submission. The easiest free options:

### Backend → Render.com
1. Push this project to a GitHub repo (see step 6).
2. On https://render.com, create a **New Web Service**, connect your repo,
   set the **Root Directory** to `backend`.
3. Build command: `npm install` — Start command: `npm start`.
4. Add the same environment variables from your local `.env` file
   (`AI_PROVIDER`, `GEMINI_API_KEY` etc., and set `CORS_ORIGIN` to your
   frontend's deployed URL once you have it, e.g. `https://your-app.vercel.app`).
5. Deploy. Copy the resulting URL, e.g. `https://groweasy-backend.onrender.com`.

### Frontend → Vercel
1. On https://vercel.com, import the same GitHub repo.
2. Set the **Root Directory** to `frontend`.
3. Add environment variable `NEXT_PUBLIC_API_URL` = your Render backend URL
   from above.
4. Deploy. Vercel gives you a public URL like `https://your-app.vercel.app`.
5. Go back to Render and update `CORS_ORIGIN` to this exact Vercel URL, then
   redeploy the backend so it accepts requests from your frontend.

### Alternative: Docker (if you have Docker installed)
```bash
cp backend/.env.example backend/.env   # then edit it with your API key
docker compose up --build
```
This runs both services locally on ports 3000 (frontend) and 5000 (backend).
Render and Railway both also support deploying directly from a Dockerfile if
you prefer that over the Node buildpacks above.

---

## 6. Push to GitHub (needed for both deployment and submission)

```bash
cd groweasy-csv-importer
git init
git add .
git commit -m "GrowEasy AI CSV importer"
git branch -M main
git remote add origin https://github.com/irfank11/YOUR_REPO_NAME.git
git push -u origin main
```

Create the empty repo on GitHub first (github.com → New repository), then run
the commands above from inside the `groweasy-csv-importer` folder.

**Important:** `.env` is already excluded via `.gitignore` so your real API key
never gets pushed to GitHub. Only `.env.example` (with placeholder text) is
committed.

---

## 7. Submitting

Email **varun@groweasy.ai** with:
- Hosted application URL (your Vercel frontend link)
- GitHub repository URL
- Position: Software Developer Intern *or* Software Developer (Full-Time)

Deadline: **12 July 2026**.

---

## 8. Design notes / things you can mention in your submission

- **Why field validation happens in code, not just in the prompt:** the AI is
  asked to follow the enum rules and skip rule, but the backend independently
  re-validates every field (`crm_status`, `data_source`) and independently
  decides whether a row has a usable contact — so the system is correct even
  if the AI occasionally hallucinates or ignores an instruction. This is
  called out in the README on purpose since "production readiness" is an
  evaluation criterion.
- **Why batching + retry:** large CSVs are chunked (`AI_BATCH_SIZE` in
  `.env`, default 15 rows/batch) so a single AI call never times out or hits
  token limits, and a batch that fails is retried before being gracefully
  marked as skipped — one bad batch never crashes the whole import.
- **Why NDJSON streaming instead of a single JSON response:** the frontend
  gets a real live progress bar ("batch 3 of 9") instead of a blank loading
  spinner, satisfying the "progress indicators" and "streaming / incremental
  parsing" bonus points genuinely, not cosmetically.

---

## 9. Troubleshooting

| Problem | Fix |
|---|---|
| `Cannot GET /` or blank page | Make sure you ran `npm run dev` inside `frontend`, not `backend`. |
| "Could not reach the backend" error in the browser | Backend isn't running, or `NEXT_PUBLIC_API_URL` in `frontend/.env.local` doesn't match where the backend is running. |
| "GEMINI_API_KEY is not set" (or OpenAI/Claude equivalent) | You skipped step 3 — edit `backend/.env` with a real key. |
| CORS error in browser console after deploying | Update `CORS_ORIGIN` in the backend's environment variables to exactly match your deployed frontend URL, then redeploy the backend. |
| Import finishes but everything is in "Skipped" | Your CSV likely has no email or phone-like columns at all — check the source file. |
