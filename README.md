# CredPilot AI (React + TypeScript + Tailwind)
Two portals: MSME portal and Bank manager portal. No sample data: every form starts empty; results come only from your ML backend.

## Setup
1. Install Node.js 18+ (https://nodejs.org) and check: `node -v`
2. `cd credpilot && npm install`
3. `cp .env.example .env`, then set BACKEND_URL (e.g. your FastAPI/Flask address) and VITE_PREDICT_PATH (e.g. your predict route)
4. Edit `src/lib/fields.ts` so each `key` matches your pipeline's feature names, and SECTORS/STATES match training categories
5. Edit `parse()` in `src/lib/api.ts` if your response keys differ
6. `npm run dev` and open the printed URL (usually http://localhost:5173)
Build: `npm run build`.

## Data flow
MSME portal: owner enters business profile + all financial/tax/banking/credit details and submits.
Bank manager portal > Assess MSME: pick the application, click "Fetch MSME details" (fields fill read-only), review, click "Assess MSME".
