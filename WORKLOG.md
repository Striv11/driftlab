# Work log

Newest entries at the bottom. Each entry records what actually changed, what was learned, and what comes next.

## 2026-11-23, Day 1

- Chose a cognitive-psychology lab (TypeScript): differs from this week's other projects and from recent audio/meal-planning apps.
- Scaffolded Vite + TypeScript, Prettier, ESLint, Vitest; `check.sh` runs format, lint, typecheck, tests and build; CI and a Pages workflow are in place.
- Implemented the model core: seeded mulberry32 RNG with Box–Muller normals, Euler–Maruyama diffusion simulator, summary statistics, and EZ-diffusion fitting with edge correction.
- Tests: the published Wagenmakers et al. (2007) worked example is reproduced, and simulated data recover v, a and Ter within tolerance.
- Learned: with s = 0.1 and dt = 1 ms, 3000 trials is enough for tight recovery; the Euler discretisation slightly biases RTs, which is something to keep an eye on in the day-5 fit.
- Next: Stroop task engine with a fake-clock tested scheduler.

## 2026-11-23, Day 2

- Added `src/tasks/engine.ts`: `TrialScheduler` (fixation → stimulus → response/timeout → ITI) with an injectable `Clock`; RT is measured from stimulus onset in seconds, matching the model core. Anticipations and double presses are ignored; timeouts are recorded as incorrect with `rt: null`.
- Added `src/tasks/stroop.ts`: seeded, condition- and colour-balanced Stroop generator with no triple ink repeats, and a case-insensitive key map (r/g/b/y).
- Tests use a fake clock to check RT arithmetic, timeouts, ignored input and hook ordering; generator tests check balance, determinism and edge counts.
- Learned: keeping the scheduler free of DOM/timer globals makes timing logic trivially testable; key lookup needed a guard against prototype keys like `toString`.
- Next (day 3): UI shell with design tokens, make Stroop playable end-to-end, wire results into the EZ fit, deploy via Pages.

## 2026-11-24, Day 3

- Added `src/analysis.ts`: per-condition Stroop analysis (valid-trial filtering of timeouts and <150 ms anticipations, accuracy, correct mean RT, EZ fit guarded against degenerate data) plus a plain-language interpretation, with unit tests including zero-variance and perfect-accuracy cases.
- Added the UI shell (`src/ui/app.ts`, `style.css`): intro/empty state, keyboard + on-screen Stroop, progress, results table, light/dark tokens with a persisted toggle, visible focus styles. DOM is built without innerHTML.
- Learned: `types: []` in tsconfig needs an explicit `vite/client` reference for CSS imports. EZ fit on ~20 trials per condition is noisy, so the UI says so.
- Not done: I could not run a browser here, so the UI is typechecked and built but not manually played; the Pages deploy is unconfirmed, so PLAN day 3 is marked partial.
- Next: verify deploy, then n-back (d') and visual search (set-size slopes).

## 2026-11-25, Day 4 (part 1)

- Added `src/tasks/nback.ts`: seeded n-back generator (exact target count, first n trials never targets, non-targets never equal the n-back letter), correctness, and scoring with hits/misses/FAs/CRs and d′ using the log-linear correction (stays finite for perfect runs), with an Acklam inverse-normal implementation checked against known quantiles.
- Added `src/tasks/search.ts`: seeded feature/conjunction visual-search generator (set size × presence balanced, distractors never identical to the target) and per-presence RT-by-set-size OLS slopes using only correct, timed trials.
- Tests: `nback-search.test.ts` (15 cases) incl. hand-computed d′, chance d′ = 0, exact slope recovery, junk-trial exclusion.
- Learned: the tests caught a real bug: the key lookup `KEYS[k] ?? null` returns `Object.prototype.constructor` for "constructor"; fixed with `Object.hasOwn`. The same pattern in `keyToColor` (stroop.ts) is guarded only because its keys are single letters after lowercasing... worth hardening.
- Not done: the n-back and visual-search UIs are not built, so day 4 stays partial (logic only; nothing manually played).
- Next: wire both tasks into the UI shell (task picker, stimulus rendering, results with d′ and slopes), then harden `keyToColor`.

## 2026-11-26, Day 4 (part 2)

- Hardened `keyToColor` with `Object.hasOwn` (tests for `constructor`, `__proto__`).
- Added `src/tasks/summaries.ts` (+ tests): plain-language readings of d′ (with response-bias hint) and set-size slopes (pop-out vs serial, absent/present ratio), tolerant of missing data.
- Added `src/ui/tasks.ts`: 2-back and feature/conjunction search playable through a shared run shell (progress, keyboard J/F + buttons, cancel, results card); extracted `el` to `src/ui/dom.ts`; intro now lists all tasks; grid styles use the existing colour tokens.
- Learned: the scheduler/hook split made adding tasks mostly rendering code; the logic stayed under test.
- Not done: still no browser here, so the new screens are typechecked/built but not manually played; Pages deploy still unconfirmed. Feature search relies on red/green colour, which is a colour-blind accessibility gap.
- Next: day 5 simulated-quantile fit (v, a, Ter, z) in a Web Worker; consider shape cue for accessibility.

## 2026-11-27, Day 5

- Added optional starting-point bias `z` to `DdmParams`/`simulateTrials` (validated to (0, 1)).
- Added `src/ddm/fit.ts`: Nelder-Mead minimiser and `fitQuantiles` (v, a, Ter, optional z) minimising a quantile-bin chi-square against common-random-number simulations, starting from the EZ estimate with a fallback for degenerate data.
- Added `fit.worker.ts` (pure `handleFit` + message protocol) and `fitClient.ts` (`fitInWorker`) so the UI can fit off-thread.
- Tests: Nelder-Mead on a quadratic, determinism, recovery of v/a/Ter on unbiased data, and on biased data (z = 0.7) the fit recovers z and has lower parameter error than EZ.
- Not done: the worker is not exercised in a real browser and is not yet wired into the UI; no timing budget measured yet (day 7). Pages deploy still unconfirmed.
- Next: day 6 results explainer using the fit, RT histograms with model overlay, localStorage history, CSV export.

## 2026-11-28, Day 6

- Added `src/history.ts` (localStorage run history, injectable store, validated on load, capped at 50, tolerant of corrupt data and throwing storage), `src/export.ts` (RFC 4180 CSV with formula-injection guard) and `src/histogram.ts` (correct/error RT densities, model-predicted histogram via simulation). 8 new tests.
- Stroop results now save to history, show an SVG histogram of correct RTs with the fitted model's outline, and offer a CSV download; the intro lists past runs with a clear button.
- Learned: normalising densities by total trial count (not in-range count) keeps observed and simulated histograms comparable.
- Not done: the overlay uses the EZ fit, not the quantile fit (worker not wired into UI yet); n-back/search results lack history/CSV; loading/error states for the fit; nothing browser-verified.
- Next: wire `fitInWorker` into results with a loading state, extend history/CSV to the other tasks, then day 7 (Playwright, perf budget).

## 2026-11-29, Day 6 (part 2)

- Wired `fitInWorker` into the Stroop results: the EZ overlay shows immediately, a status line says the full model is fitting, then the histogram overlay is replaced by the simulated-quantile fit (free start bias z) with a plain-language line from the new `src/fitSummary.ts` (+ tests). Worker failure falls back to the EZ overlay with a message; results are ignored if the user already left the screen.
- Learned: keeping the cheap EZ result as the first paint means the loading state is never an empty box.
- Not done: still not browser-verified (no browser here), so the worker path is untested end to end; n-back/search lack history/CSV; no perf budget yet.
- Next: history/CSV for n-back and search, then day 7 (Playwright, fit < 1 s benchmark, screenshots).
