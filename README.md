# ⚛️ Física Play

**🌐 Live: <https://fisica.sileslab.com>**

A free, interactive physics site for **9th-grade (9no grado) students in Venezuela**, built in the
spirit of **Brilliant.org**: instead of memorizing formulas, students **predict → play with sliders →
compare → earn XP**. The whole site is in **Spanish**.

It is a **100% static site** (plain HTML/CSS/JS, **no build step, no framework, no backend, no
dependencies**). It collects **no data**: progress lives only in the visitor's browser.

---

## 🎯 The learning model

Every lab follows the same loop:

1. **🔮 Predict** — answer a prediction first; the lab (sliders, Start button, helper previews) stays
   locked until then.
2. **🎛️ Play** — move sliders and watch canvas simulations and live graphs react.
3. **🏆 Compare** — when the run ends: "Predijiste X · el laboratorio midió Y", plus the explanation.

Each module is a **step-by-step walk-through** (`js/stepper.js`): one section at a time, unlocked in
order, with a sticky index (a drawer on phones). Finished steps can be revisited, the formula sheet is
always open, and "🔓 Ver todo" opens everything for review.

---

## 📚 Modules

| # | Module | File | Steps | Highlights |
|---|--------|------|-------|-----------|
| 01 | 🛒 **MRU y MRUA** | `modulos/mru-mrua.html` | 15 | x–t / v–t labs · parking challenge · ⏱ catch-the-ruler reaction time · 🚦 stop in time (red light or wall) · 🚗 avoid the crash · 🔀 intersection · 🔄 unit-conversion game · 🧩 4 real-life problems · 🏠 4 home experiments · formula gym · question bank · 👾 boss: the ambulance |
| 02 | 🎯 **Lanzamiento de proyectiles** | `modulos/proyectiles.html` | 10 | 🎱 fall together (strobe) · cannon with planets · hit-the-target challenge · 🧩 4 problems · 🏠 4 experiments · formula gym · question bank · 👾 boss: rescue on the Ávila |
| 03 | 📦 **Leyes de Newton** | `modulos/newton.html` | 17 | grouped by law: tug-of-war with v₀ · push the block · inclined plane · 🛗 elevator scale · precision challenge · spring (3rd law) · 3 mini quizzes · 🧩 4 problems · 🏠 4 experiments · formula gym · 👾 boss: moving day |
| 04–06 | ⚡ Energía · 💥 Cantidad de movimiento · 🌀 Movimiento circular | — | — | coming soon (see roadmap) |

Plus:
- **🗓️ Reto del día** (home page): one guided problem per day; the date seeds the random generator, so
  everyone gets the same problem and numbers that day. Day streak 🔥.
- **🧪 Laboratorio libre** (`modulos/libre.html`): sandbox with 5 labs (cannon with planets, braking,
  intersection, elevator, inclined plane) and a 🔗 share link that restores the exact settings.
- **📊 Mi progreso** (`progreso.html`): printable report with steps, quiz scores, problems, bosses,
  the sticker album and the most frequent mistakes by topic; reset button.

---

## ✨ Features

**Learning**
- **🧩 Problemas de la vida real** (`js/problems.js`, `js/problems-data.js`): 12 guided word problems in
  Venezuelan settings (Metro de Caracas, Mukumbarí, Salto Ángel, béisbol, Parque Central…), in 5 steps:
  what is being asked → which data (incl. hidden data like "se detiene" → v = 0, and unit conversion)
  → which formula → calculate (typical mistakes detected) → an animation built from the student's
  numbers with "¿y si…?" sliders. New random values on every try.
- **👾 Jefe final** per module: a 3-stage mission with 3 lives; losing brings new numbers.
- **Quizzes**: numeric questions are templates with **random values on every attempt**; each wrong
  option **explains the specific mistake** behind it; ~40 % of numeric questions ask for a **typed
  answer** (2 tries). Conceptual questions stay fixed.
- **🏠 Experimentos en casa**: 12 experiments with a ruler, books, a tape measure, coins, a balloon
  and the phone (stopwatch, level app, the free *phyphox* sensor app), each with a calculator for the
  student's own measurements.
- **🔄 Conversor veloz** (`js/convert-game.js`): 60-second unit-conversion game.

**Notation and units**
- **📏 Units selector** (`js/units.js`): speeds in m/s, km/h or mi/h and masses in kg or g, everywhere
  (labs, predictions, quizzes, calculators). Physics always runs in SI; explanations show the
  conversion step ("126 km/h = 35 m/s").
- **Math typography** (`mathify()` in `js/predict.js`): formulas are set in an italic math serif with
  upright units, so variables like *a*, *y*, *v* are not confused with Spanish words.
- **Stacked fractions** (`fracify()`): "a ÷ b" in the source is drawn as numerator over denominator,
  as is customary in Venezuela.
- **Variable tooltips**: hover (or tap) any variable in a formula to see what it is and its unit
  (`VAR_INFO` glossary in `js/predict.js`).
- **Sign convention**: braking is always a negative acceleration (a = −5 m/s², "desacelera a
  5 m/s²"); in the elevator, up is positive.

**Motivation**
- XP and ranks (🌱 Semilla → 🔍 Mente curiosa → 📐 Aprendiz → 🔬 Mente científica → 🚀 Estrella de la
  física → 👑 Leyenda). XP is paid once per question, prediction, problem, boss and challenge, so it
  can't be farmed; repeating is for practice.
- **🏷️ 18 stickers** (`js/stickers.js`), **sound + confetti** with a 🔊/🔇 button (`js/fx.js`; no
  confetti with "reduce motion").
- Challenge hints (ghost car, dotted arc, live acceleration) only appear after a first miss.

---

## 🔒 Privacy

No accounts, no analytics, no cookies, no server. Everything (XP, stickers, scores, mistakes, units
and sound preferences) is stored in the browser's `localStorage` under the key `fisica-vzla-v1`.
"Mi progreso" can delete it.

---

## 🗂️ Project structure

```
fisica/
├── index.html               ← home: daily challenge, modules, extras
├── progreso.html            ← printable progress report
├── modulos/
│   ├── mru-mrua.html        ← module 01
│   ├── proyectiles.html     ← module 02
│   ├── newton.html          ← module 03
│   └── libre.html           ← free sandbox lab + share links
├── css/style.css            ← shared theme, responsive (laptop + phone), print styles
├── js/
│   ├── progress.js          ← XP, ranks, flags, best scores, mistakes, daily streak (localStorage)
│   ├── predict.js           ← number formatting, mathify/fracify/tooltips, predict-first widget
│   ├── units.js             ← display units (m/s · km/h · mi/h, kg · g)
│   ├── stepper.js           ← step-by-step walk-through of each module
│   ├── fx.js                ← synthesized sounds, confetti, mute button
│   ├── stickers.js          ← sticker catalog and awards
│   ├── formulas.js          ← interactive formula cards (tap a variable → solved formula)
│   ├── formulas-data.js     ← formula data per module
│   ├── quiz.js              ← quiz engine (random templates, typed answers) + question banks
│   ├── problems.js          ← guided real-life problems, bosses, problem animations
│   ├── problems-data.js     ← the 12 problems, 3 bosses, daily-challenge pool
│   ├── convert-game.js      ← unit-conversion mini game
│   ├── experiments.js       ← home-experiment cards with calculators
│   ├── experiments-data.js  ← the 12 home experiments
│   ├── sim.js               ← Playground: 1D cart + live x–t and v–t graphs
│   ├── collide.js           ← avoid the crash (two cars)
│   ├── reaction.js          ← catch the falling ruler
│   ├── stopping.js          ← reaction + braking before a red light / wall
│   ├── intersection.js      ← two cars at a crossing, occupancy time windows
│   ├── projectile.js        ← cannon (v₀, angle, height, gravity)
│   ├── twoballs.js          ← dropped vs. horizontally launched ball
│   ├── newton.js            ← tug-of-war / push / incline + spring (RecoilSim)
│   └── elevator.js          ← bathroom scale in an accelerating elevator
├── vercel.json              ← Vercel config (clean URLs, Cache-Control: no-cache)
├── .github/workflows/deploy.yml ← optional GitHub Pages deploy (disabled)
├── CNAME, .nojekyll          ← only used by GitHub Pages
├── CONTRIBUTING.md          ← how to report issues and send PRs (Spanish)
└── LICENSE                  ← MIT
```

---

## ▶️ Run locally

No build step, just serve the folder:

```bash
python3 -m http.server 8099
# open http://localhost:8099   (on a phone on the same Wi-Fi: http://<your-lan-ip>:8099)
```

If the browser shows an old version after editing, do a hard refresh (Ctrl+Shift+R).

---

## 🚀 Deployment

**Status (Dec 2026): ✅ live on Vercel at <https://fisica.sileslab.com>.**

- Vercel is connected to this repo and **redeploys automatically on every push to `main`**
  (framework preset "Other", no build command, output = repo root).
- **Caching:** `vercel.json` sends `Cache-Control: no-cache`, so browsers revalidate every file (cheap
  304s with ETags) and never mix a new page with an old script. All `js/` and `css/` links also carry
  a version tag (`?v=dev`).
- **Alternative — GitHub Pages:** the workflow in `.github/workflows/deploy.yml` is kept but
  **disabled**. If enabled (Settings → Pages → Source: GitHub Actions, then enable the workflow), it
  replaces `?v=dev` with the commit hash on each deploy, because Pages' cache headers can't be
  configured. Update `CNAME` if you use a custom domain there.

---

## 🛡️ Repository settings

The repo is **public** (MIT): anyone can view, fork and open pull requests; only the owner can push.

- `main` is protected against force-pushes and deletion (the owner can still push directly);
  review conversations must be resolved before merging; merged branches are deleted.
- GitHub Actions from outside contributors' PRs need the owner's approval; workflow tokens are
  read-only by default.
- Secret scanning and push protection are on. Issues are on; wiki and Projects are off.

---

## 🛠️ Conventions

- **No build step, no dependencies**: keep it a plain static site.
- **Spanish UI**, written **gender-neutral** where possible (masculine as the generic form otherwise);
  story characters are a mix.
- Numbers use a **decimal comma** and the typographic minus (`fmtTick`, `fmtNum`, `fmt`).
- Physics in **SI**, g = 10 m/s² in labs and problems (9,8 in real-world experiments).
- Write divisions with `÷` (they render as fractions); mark a lone variable in prose with `[[a]]`.
- Simulations are small classes in `js/`, created inline in each module's `<script>`; shared UI lives
  in the shared `js/` files. A section becomes a step with `data-step / data-title / data-icon /
  data-kind="read|task" / data-need`, and the page calls `stepper.complete(id)`.
- New module = one HTML file in `modulos/` + sims + question/formula/problem data, then a card in
  `index.html` and an entry in `progreso.html`.

---

## 🔜 Roadmap

**Content**
- [ ] Module 04 · Trabajo, energía y potencia (energy conservation, ramp + friction, roller coaster).
- [ ] Module 05 · Cantidad de movimiento / choques (elastic vs. inelastic, recoil) — extends
      `collide.js` / `RecoilSim`.
- [ ] Module 06 · Movimiento circular uniforme (period, frequency, centripetal acceleration).
- [ ] A "how to read graphs" intro mini-module.
- [ ] Cross-check wording and scope against the official MPPE / Colección Bicentenario program.

**Quality**
- [ ] Real-device testing on phones (layout, touch sliders, tooltips).
- [ ] Accessibility: colorblind-safe palette check, full keyboard / screen-reader pass.
- [ ] Automated checks for the math helpers and the random question/problem generators.

**Done recently** ✅ physics review · predict→compare loop · step-by-step modules · units selector ·
random quiz values with mistake explanations and typed answers · math typography, stacked fractions,
variable tooltips · real-life guided problems · bosses · daily challenge · stickers, sound, confetti ·
sandbox with share links · progress report · gender-neutral wording · MIT license · public repo ·
Vercel deployment.

---

## 📄 License & feedback

Física Play is free and open source under the [MIT License](LICENSE): anyone can use, copy, modify and
share it (also in schools and other projects), as long as the copyright notice is kept.

Ideas, corrections or bugs? Open an issue: <https://github.com/ibanezeibar/fisica/issues> ·
Contributions: see [CONTRIBUTING.md](CONTRIBUTING.md).
