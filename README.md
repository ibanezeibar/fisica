# ⚛️ Física Play

An interactive physics learning site for a **9th-grade (9no grado) student in Venezuela**, built
in the spirit of **Brilliant.org**: instead of reading formulas, you **predict → play with
sliders → compare → earn XP**. The whole site is in **Spanish**.

It is a **100% static site** (plain HTML/CSS/JS, **no build step, no framework, no backend**) so it
runs straight from a browser and can be hosted for free.

---

## 🎯 The learning model (Brilliant-style)

Every topic follows the same loop:

1. **🔮 Predict** — you must answer a prediction before the lab unlocks (sliders and Start are
   locked, and helper previews such as the projectile's dotted arc stay hidden). The prediction is
   built from the lab's default slider values.
2. **🎛️ Play** — move sliders (position, velocity, mass, angle, friction, gravity…) and watch
   canvas simulations + live graphs react.
3. **🏆 Compare** — when the run ends, the prediction box shows "Predijiste X · el laboratorio midió Y"
   (or notes that the controls were changed since the prediction). Get XP, build streaks, and read
   the explanation of why the answer is what it is.

Extras:
- **🧮 Fórmulas listas** — a card per formula; tap any letter to see the formula *solved for that variable* (a "despeje").
- **🧮 Gimnasio de fórmulas** — a quiz bank focused on rearranging formulas and deducing missing values.
- **🧠 Banco de preguntas** — logic/conceptual questions, not just plug-and-chug.

Progress (XP, rank, best score per quiz, one-time badges) is saved in the browser via `localStorage` —
no account needed, and nothing is sent to any server (the site collects no data).

**XP rules** (so ranks can't be farmed): each prediction pays +5 once; each quiz question pays
+10 (+5 on a 3+ streak) the first time it is answered correctly, wrong answers pay nothing; each
challenge pays once per new challenge ("Otro reto"/"Otro blanco"). Challenge hints (ghost car,
dotted arc, live acceleration) only appear after a first miss.

---

## 📚 Modules built

| # | Module | File | Labs / features |
|---|--------|------|-----------------|
| 01 | 🛒 **MRU y MRUA** | `modulos/mru-mrua.html` | Lab 1 MRU (graph x–t/v–t) · Lab 2 MRUA · 🅿️ parking challenge · ⏱ **catch-the-ruler reaction time** · 🚦 **stop in time** (red light or wall: reaction + braking distance, v–t areas) · 🚗 avoid the crash (two cars) · 🔀 **intersection** (time windows) · 🏠 4 home experiments · formula gym · 12 Q |
| 02 | 🎯 **Lanzamiento de proyectiles** | `modulos/proyectiles.html` | 🎱 **fall together** (dropped vs. launched ball, strobe) · 2D cannon (v₀, angle, height, **gravity** — Earth/Moon/Jupiter) · 🏆 hit-the-target challenge · 🏠 4 home experiments · formula gym · 8 Q |
| 03 | 📦 **Leyes de Newton** | `modulos/newton.html` | **Grouped by law**: 1ª inercia (tira-y-afloja with v₀ + quiz), 2ª F=ma (bloque + plano inclinado + 🛗 **elevator scale** + precision challenge + quiz), 3ª acción-reacción (resorte + quiz) · 🏠 4 home experiments · formula gym |

Every module also has **🏠 Experimentos en casa**: experiments with a ruler, books, a tape measure and the
phone (stopwatch, slow-motion camera, the free *phyphox* sensor app), each with a small calculator for
the student's own measurements (`js/experiments.js` + `js/experiments-data.js`).

**Learning extras** (all saved in `localStorage`):
- **🧩 Problemas de la vida real** (`js/problems.js`, `js/problems-data.js`): 12 guided word problems
  with Venezuelan settings (Metro de Caracas, Mukumbarí, Salto Ángel, béisbol, mangos, Parque Central…)
  in 5 steps: what is being asked → which data (incl. hidden ones like "se detiene" → v = 0, and unit
  conversion) → which formula → calculate (typical mistakes detected) → an animation built from the
  student's numbers with "¿y si…?" sliders. New random values on every try.
- **👾 Jefe final** per module: a 3-stage mission with 3 lives (ambulance on the Cota Mil, rescue on
  the Ávila, moving day).
- **🗓️ Reto del día** on the home page: the date seeds the random generator, so everyone gets the same
  problem and numbers that day; day streak 🔥.
- **🔄 Conversor veloz** (`js/convert-game.js`): 60 s unit-conversion mini game.
- Quizzes explain each **specific mistake** and sometimes ask for a **typed answer** (2 tries).
- **🏷️ Stickers** (`js/stickers.js`, 18 collectibles), **sound + confetti** with a mute button (`js/fx.js`).
- **🧪 Laboratorio libre** (`modulos/libre.html`): sandbox with 5 labs and a share link that restores
  the exact settings.
- **📊 Mi progreso** (`progreso.html`): printable report with steps, quiz scores, problems, bosses,
  stickers and the most frequent mistakes by topic; reset button.

A **📏 units selector** in the top bar (`js/units.js`) shows speeds in m/s, km/h or mi/h and masses in
kg or g everywhere: labs, predictions, quizzes and experiment calculators. Physics always runs in SI;
when a non-SI unit is chosen, quizzes show a reminder to convert first and explanations show the
conversion step (e.g. "126 km/h = 35 m/s").

**🎲 Randomized questions:** numeric quiz questions are templates (`gen()` picks fresh values in SI,
`make()` writes the question in the chosen units), so every retry brings new numbers. Conceptual
questions stay fixed. XP is still paid once per question.

**Math notation:** `mathify()` (in `js/predict.js`) detects formulas ("v = d ÷ t", "μ·m·g") in quiz,
prediction and static texts and sets them in an italic math serif with upright units, so variables
like *a*, *y*, *v* are not confused with Spanish words; graph names like *x*–*t* too. Divisions are
drawn as stacked fractions, as is customary in Venezuela (`fracify()`: "a ÷ b" in the source becomes
numerator over denominator; operands are found by parentheses). `[[…]]` marks math by hand.
Every variable inside a formula has a **tooltip** (hover, or tap on a phone) saying what it is and
its unit, from the `VAR_INFO` glossary in `js/predict.js`; formula cards also show the meaning of
the tapped letter under its solved formula.

**Sign convention:** braking is always a negative acceleration (e.g. a = −5 m/s², "desacelera a
5 m/s²"); the elevator uses up = positive.

> These map to the Venezuelan "Ciencias Físicas / Mecánica" curriculum (movimiento rectilíneo,
> proyectiles, leyes de Newton). Cross-check wording against the official MPPE / Colección
> Bicentenario program before sharing widely (see *To do*).

---

## 🧭 Step-by-step modules

Each module is a guided walk-through (`js/stepper.js`): one section at a time, unlocked in order,
with a sticky index on the left (a drawer on phones). Done steps can always be revisited, the
"Fórmulas" step is always open, and "🔓 Ver todo" opens everything for review. Progress is saved
per module and the URL tracks the step (`#paso-lab1`). A section becomes a step with
`data-step / data-title / data-icon / data-kind="read|task" / data-need`, and the page calls
`stepper.complete(id)` when a task is done (labs: one run; challenges: success or 3 tries;
quizzes: finished, any score).

## 🗂️ Project structure

```
fisica/
├── index.html              ← home: daily challenge, route of modules, XP/rank
├── progreso.html           ← printable progress report (localStorage)
├── css/style.css          ← shared "Brilliant-ish" theme + responsive (laptop + phone)
├── js/
│   ├── progress.js         ← XP, ranks, streaks, one-time badges (localStorage)
│   ├── predict.js          ← dynamic "predict-first" widget + number/format helpers
│   ├── stepper.js          ← step-by-step walk-through for each module
│   ├── formulas.js         ← interactive formula cards (tap a variable → despeje)
│   ├── formulas-data.js    ← formula data: MRU_FORMULAS, PROY_FORMULAS, NEWTON_FORMULAS
│   ├── quiz.js             ← Quiz engine + all question banks
│   ├── sim.js              ← Playground: 1D cart + live x–t and v–t graphs
│   ├── collide.js          ← CollisionSim: two cars, avoid the crash
│   ├── projectile.js       ← ProjectileSim: 2D cannon, ghost arc, target
│   ├── newton.js           ← NewtonSim (horizontal / balance / incline) + RecoilSim
│   ├── reaction.js         ← ReactionSim: catch the falling ruler (reaction time)
│   ├── stopping.js         ← StopSim: reaction + braking distance before a red light / wall
│   ├── intersection.js     ← IntersectionSim: two cars at a crossing, occupancy time windows
│   ├── twoballs.js         ← TwoBallsSim: dropped vs. horizontally launched ball
│   ├── elevator.js         ← ElevatorSim: bathroom scale in an accelerating elevator
│   ├── experiments.js      ← home-experiment cards with measurement calculators
│   ├── experiments-data.js ← MRU_EXPERIMENTS, PROY_EXPERIMENTS, NEWTON_EXPERIMENTS
│   └── units.js            ← display units (m/s · km/h · mi/h, kg · g)
├── modulos/
│   ├── mru-mrua.html
│   ├── proyectiles.html
│   └── newton.html
├── CNAME                   ← custom domain for GitHub Pages (sileslab.com)
├── .nojekyll               ← tells GitHub Pages not to process with Jekyll
├── vercel.json             ← clean URLs + cache headers (Vercel)
└── .github/workflows/deploy.yml  ← GitHub Pages auto-deploy on push to main
```

---

## ▶️ Run locally

No build step — just serve the folder:

```bash
cd fisica
python3 -m http.server 8099
# open http://localhost:8099
```

To view on a phone (same Wi‑Fi): `http://<your-lan-ip>:8099`.

---

## 🚀 Deploy status (Dec 2026): repo pushed, **not deployed yet**

- Repo: `github.com/ibanezeibar/fisica` (branch `main`), currently **private**; the plan is to make it **public** (MIT license) so it can be reused and receive feedback via issues. Once public, the free GitHub Pages option below works.
- ⚠️ **GitHub Pages on a private repo requires a paid plan** (free plan = Pages on public repos
  only). The deploy workflow is therefore **temporarily disabled** (Actions tab →
  "Deploy a GitHub Pages" → *Enable workflow*) until Pages is enabled.
- When we are ready to publish, choose one:
  - **Make the repo public** → re-enable the workflow → Pages serves `https://ibanezeibar.github.io/fisica/`;
    then add `sileslab.com` in Settings → Pages and point DNS at GitHub
    (`CNAME www → ibanezeibar.github.io`, `A @ → 185.199.108.153 185.199.109.153 185.199.110.153 185.199.111.153`), enforce HTTPS.
  - **Keep it private + Vercel (Hobby is free)** → import the repo at vercel.com (framework preset:
    Other, no build), add `sileslab.com` under Vercel → Domains and follow its DNS hints
    (apex `A` + `www CNAME`). Code stays private; the site is still public.

### To deploy via GitHub Pages later (manual steps)
1. Repo **Settings → Pages → Source: GitHub Actions** (or `gh api -X POST repos/ibanezeibar/fisica/pages -f build_type=workflow`).
2. Actions tab → "Deploy a GitHub Pages" → **Enable workflow** → run it.
3. Settings → Pages → Custom domain → `sileslab.com` (the `CNAME` file already matches).
4. Enforce HTTPS once DNS resolves.

---

## ✅ What's done

- Home hub with XP + rank system, 3 of 6 module cards live.
- Full predict‑before‑play flow with dynamic, live‑updating predictions and locks.
- Interactive formula cards (tap a variable → solved formula).
- 3 modules / ~6 interactive labs, all with graphs, ghost previews, challenges, and XP.
- Formula‑gym + conceptual question banks (~75 questions total).
- Responsive theme (laptop + phone), no external assets, no tracking: progress stays in the browser.
- Deploy config for GitHub Pages + Vercel with `sileslab.com`.

---

## 🔜 What's left

### Content
- [ ] **Module 04 · Trabajo, energía y potencia** — energy‑conservation playground (height ↔
      speed, ramp + friction, roller‑coaster challenge).
- [ ] **Module 05 · Cantidad de movimiento / choques** — momentum + collisions (two carts colliding,
      elastic vs inelastic, recoil/explosion) — extends `collide.js`/`RecoilSim`.
- [ ] **Module 06 · Movimiento Circular Uniforme (MCU)** — centripetal acceleration, frequency/period,
      spinning disc.
- [ ] Add home‑page module cards for 04–06 and unlock as they are built.
- [ ] Cross‑check all wording/units against the official **MPPE / Colección Bicentenario** physics
      program for 9no grado.

### Quality / correctness
- [x] Physics review pass (normal force on incline, static friction, braking car stops, formula parentheses).
- [x] After each run, compare the result with the prediction ("Predijiste X, resultó Y").
- [x] Accessibility basics: focus outlines, canvas labels, `aria-live` feedback/toasts, reduced motion.
- [ ] Accessibility: colorblind‑safe palette check, full keyboard/screen-reader pass on a real device.
- [ ] Real‑device testing on a phone (layout, touch sliders).
- [x] Remove the now‑unused `NEWTON_QUESTIONS` bank (module 03 was split into `NEWTON_Q1/2/3`).
- [ ] Optional: a small `tests/` page or unit checks for the math helpers.

### Polish (nice to have)
- [ ] Sound effects + subtle animation on correct answers / XP gain.
- [ ] A "how to read graphs" intro mini‑module (shared prerequisite).
- [ ] PWA manifest + service worker for true offline install ("add to home screen").
- [ ] Optional lightweight analytics (privacy‑friendly, no personal data).

### Ship it
- [x] Initial commit + push to `github.com/ibanezeibar/fisica` (private, branch `main`).
- [ ] Choose public+Pages **or** private+Vercel and publish (see *Deploy status* above).
- [ ] Wire up the custom domain `sileslab.com` + enforce HTTPS.
- [x] Add a `LICENSE` (MIT).

---

## 🛠️ Conventions

- **No build step / no dependencies** — keep it a plain static site so it stays trivially hostable.
- **Spanish UI strings**; `fmtTick`/`fmt` render decimals with a comma (`,`) for Venezuelan locale.
- Simulations are small ES classes in `js/`, instantiated inline in each module's `<script>`;
  shared UI (progress, predictions, formula cards, quiz) lives in the shared `js/` files.
- New modules = one HTML file in `modulos/` + one or more sim classes + question/formula banks,
  then link the card from `index.html`.

---

## 📄 License & feedback

Física Play is free and open source under the [MIT License](LICENSE): anyone can use, copy, modify
and share it (also in schools and other projects), as long as the copyright notice is kept.

Ideas, corrections or bugs? Open an issue: <https://github.com/ibanezeibar/fisica/issues>.
