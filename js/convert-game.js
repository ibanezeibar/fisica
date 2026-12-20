// Minijuego "Conversor veloz": 60 segundos de conversiones de unidades (km/h ↔ m/s, g ↔ kg,
// min ↔ s, cm ↔ m). Se escribe la respuesta; cada acierto suma 1. Mejor puntaje guardado.
const CONV_TYPES = [
  { gen: (R) => { const k = R.int(2, 30); return { q: `${fmtNum(k * 3.6)} km/h`, a: k, u: 'm/s', rule: 'km/h → m/s: divide entre 3,6' }; } },
  { gen: (R) => { const k = R.int(2, 30); return { q: `${k} m/s`, a: k * 3.6, u: 'km/h', rule: 'm/s → km/h: multiplica por 3,6' }; } },
  { gen: (R) => { const g = R.pick([250, 500, 750, 1500, 2000, 3500, 4000, 12000]); return { q: `${g} g`, a: g / 1000, u: 'kg', rule: 'g → kg: divide entre 1000' }; } },
  { gen: (R) => { const kg = R.pick([0.2, 0.5, 1.5, 2, 3, 7, 12]); return { q: `${fmtNum(kg)} kg`, a: kg * 1000, u: 'g', rule: 'kg → g: multiplica por 1000' }; } },
  { gen: (R) => { const m = R.int(1, 15); return { q: `${m} min`, a: m * 60, u: 's', rule: 'min → s: multiplica por 60' }; } },
  { gen: (R) => { const cm = R.pick([5, 20, 35, 50, 120, 250, 1000]); return { q: `${cm} cm`, a: cm / 100, u: 'm', rule: 'cm → m: divide entre 100' }; } },
  { gen: (R) => { const km = R.pick([0.5, 1.2, 2, 3.5, 10, 42]); return { q: `${fmtNum(km)} km`, a: km * 1000, u: 'm', rule: 'km → m: multiplica por 1000' }; } },
];

class ConvertGame {
  constructor(el) {
    this.el = el;
    this.R = makeRng();
    this.idle();
  }

  best() { return Progress.get().convBest || 0; }

  idle() {
    this.el.innerHTML = `
      <div class="cg-idle">
        <p>⏱ Tienes <b>60 segundos</b>. Convierte todas las unidades que puedas (usa coma si quieres: 2,5).</p>
        <p>Tu mejor puntaje: <b>${this.best()}</b> ${this.best() >= 10 ? '🔄' : '· meta: 10 para el sticker 🔄'}</p>
        <button class="btn btn-primary cg-start" type="button">▶ Empezar</button>
      </div>`;
    this.el.querySelector('.cg-start').addEventListener('click', () => this.start());
  }

  start() {
    this.score = 0;
    this.left = 60;
    this.el.innerHTML = `
      <div class="cg-top"><span class="cg-time">⏱ 60 s</span><span class="cg-score">✅ 0</span></div>
      <p class="cg-q" aria-live="polite"></p>
      <div class="typed-row"><input type="text" inputmode="decimal" autocomplete="off" class="typed-in cg-in" aria-label="Respuesta">
        <span class="typed-unit cg-u"></span><button class="btn btn-primary cg-go" type="button">OK</button></div>
      <p class="cg-msg" aria-live="polite"></p>`;
    this.inp = this.el.querySelector('.cg-in');
    const go = () => this.check();
    this.el.querySelector('.cg-go').addEventListener('click', go);
    this.inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    this.nextQ();
    this.timer = setInterval(() => {
      this.left--;
      this.el.querySelector('.cg-time').textContent = `⏱ ${this.left} s`;
      if (this.left <= 0) this.end();
    }, 1000);
  }

  nextQ() {
    this.cur = this.R.pick(CONV_TYPES).gen(this.R);
    this.el.querySelector('.cg-q').textContent = `${this.cur.q} = ¿?`;
    this.el.querySelector('.cg-u').textContent = this.cur.u;
    this.inp.value = '';
    this.inp.focus({ preventScroll: true });
  }

  check() {
    const v = PB.num(this.inp.value);
    if (!Number.isFinite(v)) return;
    const msg = this.el.querySelector('.cg-msg');
    if (PB.close(v, this.cur.a)) {
      this.score++;
      this.el.querySelector('.cg-score').textContent = `✅ ${this.score}`;
      msg.className = 'cg-msg ok';
      msg.textContent = '¡Bien!';
      if (typeof Fx !== 'undefined') Fx.pop();
    } else {
      msg.className = 'cg-msg bad';
      msg.textContent = `${this.cur.q} = ${fmtNum(this.cur.a)} ${this.cur.u} (${this.cur.rule})`;
      if (typeof Fx !== 'undefined') Fx.bad();
      Progress.logMistake('mru', 'conversión de unidades');
    }
    this.nextQ();
  }

  end() {
    clearInterval(this.timer);
    const record = Progress.setBest('convBest', this.score);
    if (this.score >= 10 && typeof Stickers !== 'undefined') Stickers.award('conversor');
    if (this.score >= 5 && Progress.setFlag('conversor1')) Progress.addXp(10, '🔄 ¡Buen conversor! +10 XP');
    if (this.onEnd) this.onEnd(this.score);
    this.el.innerHTML = `
      <div class="cg-idle">
        <p class="cg-final">⏱ ¡Tiempo! Convertiste <b>${this.score}</b> ${record ? '· 🏆 ¡Nuevo récord!' : ''}</p>
        <p>Mejor puntaje: <b>${this.best()}</b></p>
        <button class="btn btn-primary cg-start" type="button">🔁 Otra vez</button>
      </div>`;
    this.el.querySelector('.cg-start').addEventListener('click', () => this.start());
  }
}
