# Setup (owner: one-time, ~10 min)

## 1. Secure public database (Supabase, free)
1. Create a project at supabase.com (only the owner can do this — account step).
2. SQL Editor → paste `supabase/schema.sql` → Run. This enables Row-Level
   Security: each signed-up person can read/write ONLY their own row.
3. Settings → API: copy Project URL + `anon` public key (safe to share;
   NEVER share the `service_role` key).
4. In the app: More → AI · Account · Wearables → paste URL + anon key.
   Each friend signs up with their own email/password and taps Sync.
   Nobody sees anybody else's data; no owner's data is in this repo.

## 2. AI extensions (5, Android + iOS)
More → AI · Account · Wearables. ChatGPT, Gemini and Claude accept your own
API key (stored only on your device). Copilot and Meta AI have no public
consumer API key, so they are sign-in links to their apps/web.

## 3. Wearables
- Fitbit: dev.fitbit.com → register app (OAuth 2.0, PKCE/public client),
  redirect URL = your hosted app URL. Paste Client ID in Settings → Connect.
  Steps/active kcal/sleep then sync into Today.
- WHOOP: developer.whoop.com → register app. WHOOP token exchange requires
  the client secret, which must never be in public code — run a tiny backend
  proxy (e.g. Supabase Edge Function) holding the secret, exchange the code
  there, and store the returned access token. Recovery/HRV/RHR then sync.
- Gabbit Ring: no public API is available yet. Toggle is ready; use manual
  entry until Gabbit publishes an API.

## Privacy
Demo seed data only (labelled in-app). No personal data, no embedded keys.
