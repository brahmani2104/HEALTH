# Health

A WHOOP-style health tracker as a clean, standalone static web app, matching
the personal Muse **Health** app as closely as a static page can:
Recovery / Strain / Sleep dials, food + fasting + "Enough?", gym, history,
cycle calendar, light/dark themes, movable collapsible cards.

> **Important:** this is a **recreation** of a personal Muse app — not its
> original source (Muse apps don't export their code). It contains **no
> personal data**: the seed data is invented and labelled **"demo data"** in
> the UI. Everything you log stays in your own browser.

## 📲 Install as an app (PWA)

**Live app: https://brahmani2104.github.io/HEALTH/**

Health is an installable PWA — full-screen, own icon, works offline after
first load. Your entries stay on your phone (localStorage).

- **iPhone (Safari):** open the live link → tap **Share ⬆** → **Add to
  Home Screen** → **Add**. Open "Health" from your home screen.
- **Android (Chrome):** open the live link → tap **Install** in the
  in-app hint, or ⋮ menu → **Install app / Add to Home screen**.

Note: the PWA has no Apple Health auto-sync and no Muse widget — steps and
sleep are manual/demo here. Photo AI needs your own free Gemini/OpenAI key
(More tab); Google Lens button included.

## Preview (demo data)

| Website — Today | Website — Food |
|---|---|
| ![Health website Today tab: Recovery, Strain and Sleep dials, fasting timer, steps and deficit](docs/images/website-today.svg) | ![Health website Food tab: Enough? card and fasting stage with fuel mix](docs/images/website-food.svg) |
| *Today: Recovery / Strain / Sleep dials, fasting timer* | *Food: "Enough?" verdict + fasting* |

![iPhone Home Screen widget, small and medium: Recovery %, kcal left, steps, deficit](docs/images/widget.svg)

*Home-screen widget (small + medium) — Recovery %, kcal left, steps and deficit at a glance. In Muse, add it via the Space widget; tap to open Health.*

![Health in dark and light mode side by side](docs/images/light-dark.svg)

*Dark and light mode — sun/moon toggle on Today, or Auto/Light/Dark in More.*

---

## 1. Run it as a website

No build step, no dependencies, no accounts. Three ways, easiest first:

### Option A — just open the file

Download/clone this repo, then double-click **`index.html`** (or right-click →
Open With → your browser). That's it — the app runs from the file.

### Option B — local web server (recommended for testing)

```bash
git clone https://github.com/brahmani2104/HEALTH.git
cd HEALTH
python3 -m http.server 8000
# open http://localhost:8000 in your browser
```

No Python? Any static server works, e.g. `npx serve .` (Node) or the
"Live Server" extension in VS Code. Press `Ctrl+C` to stop the server.

### Option C — put it online with GitHub Pages (free)

This gives you a public link anyone can open, like
`https://brahmani2104.github.io/HEALTH/`.

1. Open the repo on GitHub → **Settings** (top tab of the repo).
2. In the left sidebar, click **Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**.
4. Branch: **`main`**, folder: **`/ (root)`** → click **Save**.
5. Wait ~1 minute, refresh the Pages settings screen — your site URL appears
   at the top. Open it; the app should load.
6. Every future push to `main` updates the site automatically (give it a
   minute after pushing).

Notes: GitHub Pages sites are **public** — anyone with the link can open the
app, but they only ever see demo data plus whatever *they* log in *their*
browser. Your logged data is never uploaded (see Privacy below).

### Other deploy options

Any static host works — drag-and-drop the folder or connect the repo:

- **Netlify / Vercel / Cloudflare Pages** — "Add new site → import from
  GitHub", pick this repo, no build command, output directory = root.
- **Your own server** — copy `index.html`, `styles.css`, `app.js` to any
  web root (nginx/Apache/S3 static hosting).

---

## 2. Use it in Muse

There are two different things here — the **GitHub code** (this repo) and the
**Muse Health app** (the original, inside Muse). They don't sync.

### What the GitHub code does *not* do

- Opening or cloning this repo does **not** install anything into Muse.
- The website can't read your Apple Health, log to the Muse app, or appear
  as a Muse widget. It's a normal web page.

### How a Muse user gets their own copy inside Muse

1. Open Muse and paste the repo link with a prompt like:

   > Build me a Health app like this repo:
   > https://github.com/brahmani2104/HEALTH — WHOOP-style tabs
   > Today/Sleep/Strain/Food/History/More, Recovery/Strain/Sleep dials,
   > Recovery only from relevant data I actually have (never fake HRV),
   > food logging by grams/pieces/plate with South Indian curry oil counted,
   > meal-photo AI calories, Enough? card, intermittent fasting timer + stages,
   > gym + equipment-photo logging, sleep chart with hover tooltip, cycle
   > calendar, 3L water, history + verdict, dark/light mode, movable
   > collapsible cards, home-screen widget. Ask me my weight, height,
   > target and eating pattern with tap choices first.

2. Their Muse builds **their own** copy with **their own** data — nothing is
   shared between copies.
3. They can then connect Apple Health in their Muse so steps sync
   automatically (see Connectors below).

### Sharing the Muse app itself

- If the owner shares their Muse Space (share link or **Invite
  collaborators** in the Space's menu), invited people can open it in their
  own Muse. What they can do (view / use / edit) depends on the permission
  the owner gives.
- A shared copy still holds the owner's data unless the owner says
  otherwise — for a fresh personal copy, the paste-the-prompt route above
  is the right one.

### Home-screen widget (Muse version)

1. Long-press an empty area of the iPhone Home Screen → **Edit** →
   **Add Widget**.
2. Search **Muse**, choose the **Space** widget, add it.
3. Long-press the widget → **Edit Widget** → pick **Health**.
4. Tapping the widget opens the app; logging/typing happens inside the app
   (iOS widgets can't take text input).

The standalone website has no widget — but you can use Safari/Chrome
**Add to Home Screen** to get an app-like icon that opens the page.

---

## 3. Connectors (Muse version) vs this website

Connectors are how **Muse** (not this web page) talks to your accounts and
devices. The website uses none of them.

| Connector | What it enables in Muse | In this website |
| --- | --- | --- |
| **Apple Health** | Steps + active calories sync automatically into the Health app; sleep can be estimated from phone usage (last activity at night → first in the morning) and labelled as an estimate; menstrual/cycle dates import if they ever record in Apple Health (manual entries always win). Missing/unsynced data is treated as missing, never zero. | ❌ No access — steps/sleep/period are demo or manual (Sync pill). |
| **GitHub** | Muse can read/write repos you select: e.g. recreate an app as code and push it here, update files, open issues/PRs. Setup: connect your GitHub account in Muse, then **select which repositories** Muse may access (GitHub App installation). Muse can only touch repos you selected, under your own GitHub identity. | ❌ Not needed — plain files. |
| **Food ordering (Zomato/Swiggy etc.)** | Ordering food from chat in Muse. | ❌ Not included. |

**Privacy:** this repo contains **no personal data** — no real weights,
meals, period dates, step counts or handles. The demo seed (21 days of
invented steps/sleep/meals and a demo cycle) is labelled "demo data" in the
UI. Anything you log on the website is stored only in your browser
(see Data storage). The one exception: if you add your own AI key and tap
**Analyse** on a photo, that photo is sent to your chosen provider
(Google Gemini or OpenAI) for analysis — see AI photo analysis below.

---

## 4. Features

- **Shell** — max-width ~3xl, 28px rounded cards, near-black heroes
  (`#0b100d`, fasting hero `#171208`), exact light/dark palettes, header
  date, sun/moon toggle, manual **Sync** pill, bottom tabs
  Today/Sleep/Strain/Food/History/More with line icons and an active pill.
- **Every card** drags to reorder within its tab (⠿ handle, touch + mouse)
  and collapses (⌄); order/collapse persist. 7-day average pills, formatted
  numbers (separators, 1dp weight/water/strain, fasting `H:MM:SS`, `—` for
  missing).
- **Today** — Recovery % / Strain / Sleep dials (green 67–100 · yellow
  34–66 · red 0–33; strain sky /21; sleep violet, % of need), guidance,
  signals/confidence, kcal left / protein / water / weight→goal,
  steps/burnt/deficit, live fasting timer, Weight card (log, chart vs goal,
  recent, delete), final Verdict with pace kg/week and one fix line.
  Tap/long-press Recovery for the why sheet; Strain/Sleep dials jump tabs.
- **Recovery maths** — sleep need 7.75h + debt; weights Sleep 40 / Strain 25
  / Nutrition 20 / Hydration 10 / Weight 5, renormalised when signals are
  missing; HRV/RHR count only if manually entered (vs own baseline);
  "calibrating" under 7 nights; why sheet shows factors, points, bars,
  bands, biggest lever and an honesty note. Strain 0–21 from active kcal;
  active = larger of steps estimate vs gym (no double-count);
  total = resting + active.
- **Sleep** — dial, need, 7d debt, bed → wake, source label, 7d average,
  manual edit, 14-night chart coloured by Recovery band with dashed need
  line and hover/tap/drag tooltip (date, Recovery %, bed → wake, hours) +
  legend. No sleep stages.
- **Strain** — hero dial, steps/distance/active/gym/total tiles; Gym with
  quick chips (treadmill, cycling, mat core, walking, dumbbells
  back/thighs/legs), Min/Hrs/Sets/Reps/DB kg/Device kcal/note, live MET
  preview, edit/duplicate/delete, repeat last session, equipment photo AI analysis (below)
  with editable screen values; Coach week strip + session by Recovery.
- **Food** — **Enough?** dark card (activity pill, Why?, Enough / Eat a bit
  more / Too much / Done, bars, projection, conditional suggestion with
  portion −/+, Snack/Dinner log choice, Another, Not hungry, water +250);
  **Fasting** dark card (target stepper, first/window/last, Break/Extend/
  Start, editable started/ended, current stage only + tappable stage chips
  Body/Feel/Fuel, burn meter, fat range, glucose/fat/ketones fuel mix);
  meal segmented Lunch/Snack/Dinner + time, search + ~50 preset South
  Indian foods (curry oil built in), Recent chips, quantity by
  grams/pieces/plate/bowl/cup with slider + live preview, manual kcal for
  unknown foods, **Open Food Facts** no-key search for packaged foods
  (kcal/protein per 100 g, source labelled) next to the built-in presets,
  meal-photo **AI analysis** with sharing toggle / people / share % and
  editable item review, **Open Google Lens** button, items
  edit/duplicate/delete; Water habits
  (warm after waking, before meals), litres + %, bar, glasses, −/+250/+500.
- **History** — date picker + day chips; summary (kcal, protein, burnt,
  steps, sleep, water, fast, weight, recovery, cycle), meal/gym detail,
  verdict.
- **More** — Appearance Auto/Light/Dark; **AI photo analysis** key setup
  (Gemini/OpenAI, stored only on-device); Targets grid with Save/Reset;
  Cycle on/off, summary, ⓘ how-may-I-feel, phase chips explained only on
  tap, calendar with Start/End pickers + Log, hover pill, day strip + month
  calendar, logged flow filled / predicted outlined / ovulation marked,
  single tap selects, second tap fills the range, double-tap cancels a day,
  selected-day panel (cycle day, phase, how you may feel).

### Targets / defaults

Change any of these in **More → Targets** (Save), or Reset to defaults:

| Setting | Default |
| --- | --- |
| Start weight | 72 kg (demo) |
| Target weight | 68 kg (demo) |
| Calories | 1,550 kcal/day |
| Protein | 110 g/day |
| Water | 3,000 ml (3L)/day |
| Steps | 10,000/day |
| Resting burn | 1,455 kcal/day |
| Sleep need | 7.75 h |
| Lunch / Snack / Dinner | 13:00 / 17:00 / 20:00 |
| Stop eating | 20:30 |
| Fasting target | 16 h |

---

## 5. AI photo analysis (meal + equipment)

The website does the same photo analysis as the Muse app — identify foods,
estimate grams/pieces/plate, kcal + protein with South Indian curry oil
included, whole-photo total + confidence/range, sharing split, editable
review before saving; and read gym equipment screens (time, speed, incline,
distance, resistance, device kcal, mph/miles converted, unclear fields
flagged). It runs **bring-your-own-key, browser-only** — there is no backend
and no key in this repo.

### Why not a Muse key or Google Search?

- **No Muse key can go in public code.** Any key committed to GitHub could
  be copied and abused by anyone. Muse photo analysis works only inside
  the Muse app, where Muse itself does the analysis.
- **Google Search / Lens has no free programmatic calorie API.** So the
  Google option here is **Google Gemini AI** with your own free key, plus an
  **Open Google Lens** button next to the meal photo
  (<https://lens.google.com/upload>) — identify the dish there, then
  type/select it in the food form.
- **No-key fallback:** built-in South Indian presets (oil included) and
  **Search Open Food Facts** (packaged foods, kcal/protein per 100 g from
  <https://world.openfoodfacts.org>, source labelled in the preview).

### Setup — Google Gemini (default, free, 3 steps)

1. Open **Google AI Studio** → <https://aistudio.google.com/app/apikey> →
   **Create API key** (free tier; sign in with your Google account).
2. In the app: **More → AI photo analysis** → provider **Gemini (Google
   AI)** (default) → paste the key. Model default: `gemini-2.0-flash`.
3. Tap **Save key**. Then Food → meal photo → **Analyse**, or Strain →
   equipment photo → **Analyse**. Review/edit the items, then Save/Add.

### Setup — OpenAI (alternative)

1. Create a key at <https://platform.openai.com/api-keys> (needs an OpenAI
   account; API usage is billed to you, typically a fraction of a cent to a
   few cents per photo with the default model).
2. **More → AI photo analysis** → provider **OpenAI** → paste key. Model
   default: `gpt-4o-mini`.
3. Tap **Save key**, then Analyse as above.

### Privacy + costs

- Your key is stored **only in this browser's `localStorage`** on your
  device. It is never committed to GitHub and never sent anywhere except to
  Google/OpenAI as the auth header when you tap **Analyse**. Don't share
  screenshots showing it; **Clear** in More removes it from the device.
- A photo is sent to your chosen provider **only when you tap Analyse**
  (resized to max 1024 px first). Uploading/selecting a photo alone sends
  nothing. Google Lens / Open Food Facts are separate: Lens opens Google's
  site in a new tab; Open Food Facts search sends only the food name you
  typed.
- Gemini free tier has daily/rate quotas; OpenAI bills per use. Photo
  calories are a good estimate, not exact — oil and portion size can't be
  seen perfectly, which is why every item is editable before saving.

### If analysis fails

The app shows a plain error and keeps manual entry available. Common
causes: key invalid/rejected (re-paste it), wrong model name, quota/rate
limit (wait or check provider billing), network/CORS (check connection;
some strict browser/extension setups block direct API calls — try another
browser or disable blockers for the site). See Troubleshooting.

## 6. Data storage

- Everything (days, meals, gym, sleep, cycle, layout, theme, targets, and
  your AI key if you saved one) is saved in your browser's
  **`localStorage`** under the key **`health-app-v2`**. No server, no
  account, no analytics. The AI key never leaves the device except as the
  auth header to Google/OpenAI when you tap Analyse.
- Data is **per browser + per site**: opening the file locally, the
  `localhost` server, and the GitHub Pages URL are three separate stores.
  Clearing site data / browser storage deletes it.
- Photos are stored as data URLs in localStorage — a few photos are fine,
  but browsers cap storage (~5 MB), so don't archive hundreds of meal
  photos here.
- **More → Data → Reset demo data** wipes everything back to the demo seed.
  **Reset layout** only resets card order/collapse.

---

## 7. Limitations vs the Muse version

- **No Apple Health sync** — steps/sleep/period import don't exist here;
  demo data + manual entry (Sync pill) instead. Sleep is manual/demo, not
  estimated from phone usage.
- **AI photo analysis needs your own key** (free Gemini key, or OpenAI) —
  there is no Muse key in public code and no free Google Search/Lens
  calorie API. Without a key: Google Lens button + Open Food Facts search +
  built-in presets + manual entry. See AI photo analysis above.
- **Food/exercise lookup is partial** — built-in preset table (~50 foods,
  oil included), Open Food Facts for packaged foods, MET table for gym;
  other unknown foods need manual kcal.
- **No widget, accounts, cloud sync, reminders or check-ins** — in Muse
  those run on a schedule; here it's a single-browser page.
- **Recovery HRV/RHR are manual-entry only** (no wrist sensor), same
  honesty rule as the original: never faked.
- Estimates (photo calories in the original, burn/fat/fuel-mix here) are
  estimates — oil and portion size can't be seen perfectly.

---

## 8. Customisation

Everything is plain HTML/CSS/JS — edit and refresh:

- **Foods** — `FOODS` table at the top of `app.js` (kcal + protein per
  100 g as eaten, plus gram weights per piece/plate/bowl/cup). Add your own
  dishes; keep curry oil built into the values.
- **Exercises** — `EXERCISES` MET table in `app.js`.
- **Defaults** — `DEFAULT_TARGETS` in `app.js` (or just use More → Targets).
- **Colours** — CSS variables at the top of `styles.css`
  (`html[data-theme="dark"]` / `["light"]`, hero colours on `.card.hero`,
  `.card.fasting-hero`).
- **Demo seed** — `demoState()` in `app.js`; set `demo:false` handling is
  automatic once you reset/replace the seed. To ship with *no* demo data,
  return blank days from `demoState()`.
- **Name/icon** — `<title>` in `index.html`; add a favicon link if you like.

After editing, hard-refresh (Ctrl/Cmd+Shift+R) so the browser drops its
cached `app.js`/`styles.css`. If you changed the data shape, bump
`STORE_KEY` in `app.js` so old saved data doesn't clash.

---

## 9. Troubleshooting

| Problem | Fix |
| --- | --- |
| Page is blank / old version | Hard-refresh (Ctrl/Cmd+Shift+R). Check the browser console for errors. Make sure `index.html`, `styles.css`, `app.js` sit in the same folder. |
| GitHub Pages shows 404 | Settings → Pages: source = Deploy from branch, `main`, `/ (root)`. Wait a minute after saving/pushing. Repo must not be empty; `index.html` must be at the repo root. |
| My logged data disappeared | Different browser/site = different localStorage (file vs localhost vs Pages URL). Private/incognito windows discard storage on close. Clearing site data wipes it. |
| "Storage full" alert | Too many/large photos in localStorage. Delete photo entries or Reset demo data (More → Data). |
| Dragging cards doesn't work | Drag by the **⠿ handle** only (so forms stay usable). Works with touch and mouse, within the same tab. |
| Double-tap on cycle calendar selects instead of cancelling | Double-tap must be on an already-selected red (flow) day, quickly. Single tap selects, second tap on a later date fills the range. |
| Recovery looks low/high | Tap the Recovery dial — the why sheet shows each factor, points and the biggest lever. With few signals it's labelled low confidence / calibrating. |
| Food not found | Search covers the ~50 presets. Try **Search Open Food Facts** for packaged foods, or type the name and enter manual kcal/protein. |
| Analyse says "No API key saved" | More → AI photo analysis: paste a free Gemini key from <https://aistudio.google.com/app/apikey> (or an OpenAI key) and tap **Save key**. |
| "API key rejected" | Key was copied wrong, revoked, or belongs to the other provider. Re-create/re-paste it; check the provider toggle matches. |
| "Model not found" / "Bad request" | Model name typo or not available to your key. Reset to `gemini-2.0-flash` (Gemini) or `gpt-4o-mini` (OpenAI). |
| "Quota / rate limit" | Gemini free-tier or OpenAI limits hit. Wait, check quota/billing in Google AI Studio / OpenAI platform, or switch provider. |
| "Could not reach the AI provider (network/CORS)" | Connection, ad-blocker/privacy extension, or strict browser settings blocking direct API calls. Try another browser, disable blockers for the site, or enter items manually. |
| AI items look wrong | Edit grams/kcal/protein in the review list, delete/add items, or Discard and log manually. Photo calories are estimates (oil/portion). |
| Fasting timer not ticking | It refreshes every minute (and on any tap/render). Check the fast start time in Food → Fasting. |
| Theme stuck | Sun/moon in the header, or More → Appearance (Auto follows your phone). |

---

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Shell: header, notice, sheet, tab bar |
| `styles.css` | Exact palettes, heroes, dials, cards, calendar |
| `app.js` | State, recovery/strain/fasting/cycle maths, rendering, wiring |
| `README.md` | This guide |

## Settings: account · AI · wearables live sync
**Settings** tab (its own tab): sign up with your own email (secure
per-user Supabase DB, Row-Level Security — each person sees only their own
data), 5 AI options for Android + iOS (ChatGPT, Gemini, Claude via your
own API key; Copilot and Meta AI as sign-in links — no public consumer
API key), and **Fitbit / WHOOP / Gabbit Ring live sync**: connect your own
wearable account once, then steps, active kcal, sleep, HRV, resting HR,
SpO₂ and WHOOP recovery/strain sync automatically (on open, every 15 min,
Sync button) — no manual entry. The app owner needs no wearable; each
shared user connects theirs. Wearable tokens are stored server-side only
(Supabase Edge Function), per user, never in this public code.
Source priority: wearable data wins over Apple Health field-by-field;
Apple Health fills only gaps; steps/calories never double-counted.
Owner one-time developer setup: see [SETUP.md](SETUP.md). No personal
data in this repo — demo seed only, labelled.
