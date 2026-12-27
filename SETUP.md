# Setup

The app owner does **not** need a Fitbit/WHOOP/Gabbit. Owner registers the
developer apps once; every person the app is shared with then signs up with
their own email and connects **their own** wearable account. Their data and
tokens are private to their account — nobody else (including the owner)
sees them. No owner's personal data is in this repo.

## Owner one-time setup (~20 min)

### 1. Secure public database (Supabase, free)
1. Create a project at supabase.com.
2. SQL Editor → paste `supabase/schema.sql` → Run (Row-Level Security:
   each person reads/writes only their own row; wearable tokens table is
   server-only).
3. Deploy the wearable backend:
   `supabase functions deploy wearables`
4. Settings → API: copy Project URL + `anon` public key into `OWNER` at the
   top of `integrations.js` (safe to commit; NEVER commit `service_role`).

### 2. Fitbit (via Google Health API — legacy Fitbit API is shut down)
1. Google Cloud Console → create project → enable **Google Health API**.
2. OAuth consent screen: add scopes
   `googlehealth.activity_and_fitness.readonly`,
   `googlehealth.health_metrics_and_measurements.readonly`,
   `googlehealth.sleep.readonly` (full URLs in integrations.js).
   Note: unverified apps are capped at 100 users; public launch needs
   Google verification + CASA assessment.
3. Credentials → OAuth client ID (Web) → Authorized redirect URI = your
   hosted app URL (exact, e.g. `https://brahmani2104.github.io/HEALTH/`).
4. Put Client ID in `OWNER.googleClientId` (integrations.js, public) and
   set secrets: `supabase secrets set GOOGLE_CLIENT_ID=... GOOGLE_CLIENT_SECRET=...`

### 3. WHOOP
1. developer.whoop.com → create app (needs a WHOOP membership to build;
   sandbox allows limited members until approved for production).
2. Redirect URI = your hosted app URL. Scopes: `read:recovery read:sleep
   read:cycles read:workout offline`.
3. Client ID → `OWNER.whoopClientId`; secrets:
   `supabase secrets set WHOOP_CLIENT_ID=... WHOOP_CLIENT_SECRET=...`
   (secret stays server-side in the Edge Function, never in public code).

### 4. Gabbit Ring
No public Gabbit API. Shared users turn ON Apple Health (iPhone) /
Health Connect (Android) sharing in the Gabit app. Android Health Connect
data can then sync via the Google Health connection above. iOS limit: a
web app cannot read Apple Health directly — Gabbit-on-iPhone needs a
native wrapper passing metrics to `HealthIntegrations.applyAppleHealth()`.

## Shared user flow (what people you share with do)
1. Open app → **Settings** tab → sign up with own email/password.
2. Settings → Wearables → **Connect Fitbit** / **Connect WHOOP** /
   **Connect Gabbit Ring** → approve their own account (one time).
3. Done: steps, active kcal, sleep, HRV, resting HR, SpO₂ (plus WHOOP
   recovery/strain) sync automatically on open, every 15 min, and via
   the Sync pill. No manual entry. Disconnect anytime in Settings.

## Source priority (Apple Health vs wearables)
Per field, dedicated wearable data (Fitbit/WHOOP/Gabbit) wins over
Apple Health because it is more detailed. Apple Health fills only fields
no wearable supplied. Steps/calories are taken from the winning source
only — never added together. Each field's source is labelled
(`day.fieldSources`).

## AI extensions (5, Android + iOS)
Settings tab. ChatGPT, Gemini, Claude accept the user's own API key
(device-only). Copilot and Meta AI have no public consumer API key, so
they are sign-in links to their apps/web.

## Privacy
Demo seed data only (labelled in-app). No personal data, no embedded
secrets. AI keys stay on each user's device; wearable tokens stay
server-side under each user's account only.
