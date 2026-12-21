# Health

A WHOOP-style health tracker as a clean, standalone static web app.
This is a **recreation** of a personal Muse app — not its original source —
and it contains **no personal data**. The seed data is invented demo data,
clearly labelled in the UI.

## Run it

No build step, no dependencies.

```bash
# any static server works, e.g.
python3 -m http.server 8000
# then open http://localhost:8000
```

Or just open `index.html` in a browser.

## What's inside

- **Today** — Recovery / Strain / Sleep dials, live fasting timer, day numbers, Coach
- **Recovery** — WHOOP-style bands (green 67–100 · yellow 34–66 · red 0–33),
  computed only from relevant signals that actually exist (sleep vs need,
  yesterday's strain, protein & deficit, water, weight trend). Missing
  signals renormalise the weights; tap the dial for the why-breakdown.
  HRV / resting HR are never faked — they need a wrist sensor.
- **Sleep** — 14-night chart coloured by Recovery band; hover/tap a bar for
  date, Recovery %, and bed → wake times. Manual edit.
- **Strain** — steps + gym, 0–21 scale, no double-counting burn.
  Gym logging by minutes or sets × reps, dumbbell kg, device-screen kcal,
  MET-based burn estimate.
- **Food** — log by grams / pieces / plate / bowl / cup, recent-food chips,
  sharing split, meal photo kept with the meal. South Indian curry oil is
  built into preset values.
- **Enough?** — verdict vs projected burn and protein, with one suggested
  meal only when under-fuelled, plus the why maths.
- **Fasting** — first/last meal, eating window, current stage only
  (tap a stage chip for the others), live kcal / fat-burn estimate and
  fuel-mix bar. Logging a meal auto-ends the fast; times editable; +1h extend.
- **Water** — 3 L target, warm-water-after-waking and before-meal ticks.
- **History** — saved days with food, steps, burn, sleep, water, weight,
  fasting window and a short verdict.
- **Cycle** (More) — start/end date pickers + calendar; single tap selects a
  date and shows cycle day, phase and how you may feel; double-tap a red day
  cancels it; ⓘ for today. Predictions are estimates.
- **Everywhere** — dark/light/auto theme (sun/moon in header + Appearance in
  More), cards collapse (⌄) and drag to reorder (⠿), layout saved,
  everything persisted in `localStorage`.

## Simplified vs the original

- No Apple Health sync (steps/sleep/period import) — demo data + manual entry.
- Meal-photo and equipment-screen calorie analysis are placeholders:
  photos are kept, values are typed/estimated from presets.
- Food lookup uses a small built-in preset table instead of a live
  nutrition database; unknown foods get a rough estimate.
- No home-screen widget, accounts, or cloud sync.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Structure: header, six tab pages, cards, tab bar |
| `styles.css` | WHOOP-style dark/light theme, dials, cards, calendar |
| `app.js` | State, recovery/fasting/cycle maths, rendering, wiring |

## Privacy

All data stays in your browser's `localStorage` under `health-app-v1`.
Use **More → Data → Reset demo data** to wipe it.
