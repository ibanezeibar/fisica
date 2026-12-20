// ---------- Problemas de la vida real (guiados) y jefes finales ----------
// Un problema se resuelve en 5 pasos: ¿qué te preguntan? → ¿qué datos tienes? → ¿qué fórmula?
// → calcula → ¡míralo! (animación con tus números y "¿y si…?"). Datos en js/problems-data.js.
// Todos los valores se trabajan en SI (las fórmulas usan m, s, m/s, kg); la historia puede
// traer km/h u otras unidades, y convertirlas es parte del ejercicio.

// Números al azar; con semilla (texto) dan siempre la misma secuencia: así el reto del día
// es igual para todos en la misma fecha.
function makeRng(seed) {
  let a = 0x9e3779b9;
  if (seed != null) for (const ch of String(seed)) a = Math.imul(a ^ ch.charCodeAt(0), 2654435761);
  const rnd = seed == null ? Math.random : () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    rnd,
    int: (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(rnd() * arr.length)],
  };
}

const PB = {
  close: (u, v) => Math.abs(u - v) <= Math.max(0.02 * Math.abs(v), 0.051),
  num: (raw) => parseFloat(String(raw).replace('−', '-').replace(',', '.').trim()),
  // Pistas para errores típicos al escribir un número.
  mistake(u, v) {
    if (PB.close(u, -v) && v !== 0) return 'Revisa el signo. (Frenar = aceleración negativa.)';
    if (PB.close(u, v * 3.6)) return '¿Usaste km/h? Las fórmulas van en m/s: divide entre 3,6.';
    if (PB.close(u, v / 3.6)) return 'Parece que dividiste entre 3,6 una vez de más.';
    if (PB.close(u, v * 3.6 * 3.6)) return '¿Usaste la velocidad en km/h? Pásala a m/s antes de elevar al cuadrado.';
    if (PB.close(u, v * 2)) return 'Te dio el doble: revisa el 2 (¿½ o 2·a?).';
    if (PB.close(u, v / 2)) return 'Te dio la mitad: revisa el 2 (¿½ o 2·a?).';
    if (PB.close(u * u, v)) return 'Ese número al cuadrado sería la respuesta: ¿sacaste raíz de más?';
    if (PB.close(u, v * v)) return '¿Olvidaste sacar la raíz cuadrada?';
    return null;
  },
  // Resalta los números de la historia para que se vean los datos.
  highlight: (txt) => mathify(escapeHtml(txt)).replace(/(^|[\s(])(\d+(?:,\d+)?)(\s?(?:km\/h|m\/s²|m\/s|kg|km|cm|m|s|N|%|°|min)?)(?=[\s.,;:)?!]|$)/g, '$1<b class="pnum">$2$3</b>'),
};

// ---------- Animaciones ----------
class ProblemScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.raf = null;
    window.addEventListener('resize', () => this.fit());
  }

  fit() {
    const dpr = window.devicePixelRatio || 1;
    this.w = this.canvas.clientWidth || 600;
    this.h = 250;
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.canvas.style.height = this.h + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.p) this.draw(this.tNow || 0);
  }

  // Duración física de la escena (s).
  duration(p) {
    if (p.type === 'car') {
      if (p.a < 0) return p.v0 / -p.a;
      if (p.tEnd) return p.tEnd;
      return p.d / Math.max(p.v0, 0.01);
    }
    if (p.type === 'fall') return Math.sqrt((2 * p.h) / (p.g || 10));
    if (p.type === 'proj') {
      const vy = p.v * Math.sin((p.ang * Math.PI) / 180);
      return (vy + Math.sqrt(vy * vy + 20 * (p.h0 || 0))) / 10;
    }
    return 3;
  }

  play(p) {
    cancelAnimationFrame(this.raf);
    this.p = p;
    this.fit();
    const T = this.duration(p);
    this.T = T;
    // Animaciones de 2 a 6 s en pantalla: si la física dura más, se acelera (y el reloj lo dice).
    this.speed = T > 6 ? T / 6 : T < 1.5 ? T / 1.5 : 1;
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(T, ((now - t0) / 1000) * this.speed);
      this.draw(t);
      if (t < T) this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }

  draw(t) {
    this.tNow = t;
    const { ctx, w, h } = this;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0f1220';
    ctx.fillRect(0, 0, w, h);
    const p = this.p;
    if (!p) return;
    this['draw_' + p.type](t, p);
    ctx.fillStyle = '#aab4d4';
    ctx.font = '600 12px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`t = ${fmt(t, 's')}${this.speed > 1.05 ? `  (×${fmtTick(this.speed)} más rápido)` : this.speed < 0.95 ? '  (cámara lenta)' : ''}`, w - 12, 20);
  }

  emoji(e, x, y, size = 30) {
    const { ctx } = this;
    ctx.font = `${size}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(e, x, y);
    ctx.textBaseline = 'alphabetic';
  }

  // Vehículo en línea recta: frena hasta parar, acelera durante tEnd, o va a velocidad constante.
  draw_car(t, p) {
    const { ctx, w } = this;
    const T = this.T;
    const pos = (tt) => p.v0 * tt + 0.5 * p.a * tt * tt;
    const total = Math.max(pos(T), p.d || 0, 1);
    const left = 40;
    const sx = (x) => left + (x / (total * 1.12)) * (w - left - 30);
    const road = 150;
    ctx.fillStyle = '#1b2340';
    ctx.fillRect(0, road - 18, w, 36);
    ctx.strokeStyle = '#4a5375';
    ctx.setLineDash([14, 12]);
    ctx.beginPath();
    ctx.moveTo(0, road);
    ctx.lineTo(w, road);
    ctx.stroke();
    ctx.setLineDash([]);
    // Regla.
    ctx.fillStyle = '#7f8cb5';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    const stepM = Math.pow(10, Math.floor(Math.log10(total))) / (total / Math.pow(10, Math.floor(Math.log10(total))) < 3 ? 2 : 1);
    for (let m = 0; m <= total * 1.1; m += stepM) {
      ctx.fillRect(sx(m), road + 20, 1, 6);
      ctx.fillText(fmtNum(m) + ' m', sx(m), road + 38);
    }
    if (p.d) {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx(p.d), road - 40);
      ctx.lineTo(sx(p.d), road + 18);
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.font = '700 12px sans-serif';
      ctx.fillText(`${p.dLabel || 'd'} = ${fmtNum(p.d)} m`, sx(p.d), road - 46);
    }
    const x = pos(t);
    ctx.fillStyle = 'rgba(167,139,250,0.35)';
    ctx.fillRect(sx(0), road + 12, sx(x) - sx(0), 5);
    this.emoji(p.emoji || '🚗', sx(x) - 14, road - 4, 34);
    const v = p.v0 + p.a * t;
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`v = ${fmtTick(Math.max(0, v))} m/s (${fmtTick(Math.max(0, v) * 3.6)} km/h)   x = ${fmtTick(x)} m`, 12, 20);
  }

  // Caída libre desde una altura h (g = 10 m/s², o la que se indique: Luna 1,6).
  draw_fall(t, p) {
    const g = p.g || 10;
    const { ctx, w, h } = this;
    const top = 30;
    const ground = h - 24;
    const sy = (yy) => ground - (yy / p.h) * (ground - top);
    const cx = w * 0.55;
    if (p.cliff) {
      ctx.fillStyle = '#3b2f5e';
      ctx.fillRect(cx - 120, top, 70, ground - top);
      ctx.fillStyle = 'rgba(56,189,248,0.35)';
      ctx.fillRect(cx - 52, top, 14, ground - top);
    }
    ctx.fillStyle = '#1b2340';
    ctx.fillRect(0, ground, w, h - ground);
    const y = Math.max(0, p.h - 0.5 * g * t * t);
    this.emoji(p.emoji || '🪨', cx, sy(y) - 10, 26);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`altura = ${fmtTick(y)} m   v = ${fmtTick(g * t)} m/s${g !== 10 ? `   (g = ${fmtNum(g)} m/s²)` : ''}`, 12, 20);
    ctx.fillStyle = '#7f8cb5';
    ctx.font = '11px sans-serif';
    ctx.fillText(`${fmtNum(p.h)} m`, cx + 30, top + 4);
    ctx.fillText('0 m', cx + 30, ground - 4);
  }

  // Tiro: velocidad v, ángulo ang (°), altura inicial h0; g = 10 m/s².
  draw_proj(t, p) {
    const { ctx, w, h } = this;
    const T = this.T;
    const th = (p.ang * Math.PI) / 180;
    const vx = p.v * Math.cos(th);
    const vy = p.v * Math.sin(th);
    const X = (tt) => vx * tt;
    const Y = (tt) => (p.h0 || 0) + vy * tt - 5 * tt * tt;
    const R = Math.max(X(T), p.target || 0, 1);
    const H = Math.max((p.h0 || 0) + (vy * vy) / 20, 1);
    const ground = h - 30;
    const k = Math.min((w - 70) / (R * 1.1), (ground - 40) / (H * 1.15));
    const sx = (x) => 40 + x * k;
    const sy = (y) => ground - y * k;
    ctx.fillStyle = '#1b2340';
    ctx.fillRect(0, ground, w, h - ground);
    if (p.h0) { ctx.fillStyle = '#3b2f5e'; ctx.fillRect(sx(0) - 26, sy(p.h0), 26, ground - sy(p.h0)); }
    ctx.strokeStyle = 'rgba(251,191,36,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const tt = (i / 60) * t;
      i ? ctx.lineTo(sx(X(tt)), sy(Math.max(0, Y(tt)))) : ctx.moveTo(sx(X(tt)), sy(Y(tt)));
    }
    ctx.stroke();
    if (p.target) {
      ctx.fillStyle = '#facc15';
      ctx.font = '700 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${p.targetLabel || 'meta'}: ${fmtNum(p.target)} m`, sx(p.target), ground + 18);
      this.emoji(p.targetEmoji || '🚩', sx(p.target), ground - 14, 22);
    }
    this.emoji(p.emoji || '⚾', sx(X(t)), sy(Math.max(0, Y(t))) - 8, 22);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`x = ${fmtTick(X(t))} m   y = ${fmtTick(Math.max(0, Y(t)))} m`, 12, 20);
  }

  // Bloque empujado: F (N), fricción f (N), masa m (kg) → a = (F − f) ÷ m durante 3 s.
  draw_block(t, p) {
    const { ctx, w } = this;
    const a = Math.max(0, (p.F - (p.f || 0)) / p.m);
    const x = 0.5 * a * t * t;
    const ground = 170;
    const sx = (xx) => 70 + xx * ((w - 160) / Math.max(0.5 * a * 9, 1));
    ctx.fillStyle = '#1b2340';
    ctx.fillRect(0, ground, w, 30);
    const bx = sx(x);
    ctx.fillStyle = '#60a5fa';
    ctx.fillRect(bx - 30, ground - 50, 60, 50);
    ctx.fillStyle = '#0b2440';
    ctx.font = '700 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${fmtNum(p.m)} kg`, bx, ground - 22);
    this.emoji(p.emoji || '🧍', bx - 52, ground - 26, 30);
    const arrow = (x0, len, color, label) => {
      ctx.strokeStyle = ctx.fillStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x0, ground - 64); ctx.lineTo(x0 + len, ground - 64); ctx.stroke();
      const d = Math.sign(len);
      ctx.beginPath(); ctx.moveTo(x0 + len + d * 8, ground - 64); ctx.lineTo(x0 + len, ground - 70); ctx.lineTo(x0 + len, ground - 58); ctx.fill();
      ctx.font = '700 11px sans-serif';
      ctx.fillText(label, x0 + len / 2, ground - 74);
    };
    arrow(bx, 30 + p.F * 0.3, '#f87171', `F = ${fmtNum(p.F)} N`);
    if (p.f) arrow(bx, -(20 + p.f * 0.3), '#60a5fa', `f = ${fmtNum(p.f)} N`);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`a = ${fmtNum(a)} m/s²   v = ${fmtTick(a * t)} m/s`, 12, 20);
  }

  // Báscula en el ascensor: N = m·(g + a), con a positiva hacia arriba.
  draw_scale(t, p) {
    const { ctx, w, h } = this;
    const N = p.m * (10 + p.a);
    const cx = w / 2;
    const y = 40 - 0.5 * p.a * t * t * 12;
    ctx.fillStyle = '#141a30';
    ctx.fillRect(cx - 70, 0, 140, h);
    const cabY = Math.max(30, Math.min(h - 140, 90 + y));
    ctx.strokeStyle = '#c7d2fe';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 50, cabY, 100, 120);
    this.emoji(p.emoji || '🧍', cx, cabY + 62, 44);
    ctx.fillStyle = '#334155';
    ctx.fillRect(cx - 28, cabY + 104, 56, 12);
    ctx.fillStyle = '#4ade80';
    ctx.font = '700 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${fmtTick(N)} N`, cx, cabY + 114);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`a = ${p.a > 0 ? '+' : ''}${fmtNum(p.a)} m/s² (${p.a > 0 ? 'arranca hacia arriba' : p.a < 0 ? 'frena / baja' : 'quieto'})`, 12, 20);
    ctx.fillText(`la báscula marca ${fmtTick(N)} N (como ${fmtTick(N / 10)} kg)`, 12, 40);
  }
}

// ---------- Tarjeta de problema guiado ----------
const PB_STEPS = ['¿Qué te preguntan?', '¿Qué datos tienes?', '¿Qué fórmula usas?', 'Calcula', '¡Míralo!'];

class ProblemCard {
  // opts: { rng, onSolve(problem, firstTime), label }
  constructor(el, problem, opts = {}) {
    this.el = el;
    this.pr = problem;
    this.opts = opts;
    this.rng = opts.rng || makeRng();
    this.p = problem.gen(this.rng);
    this.stage = 0;
    this.render();
  }

  render() {
    const pr = this.pr;
    this.el.innerHTML = `
      <div class="pb-head">
        <span class="pb-emoji">${pr.emoji}</span>
        <div><h3>${escapeHtml(pr.title)}</h3>${pr.place ? `<span class="pb-place">📍 ${escapeHtml(pr.place)}</span>` : ''}</div>
        ${this.opts.label ? `<span class="pb-label">${escapeHtml(this.opts.label)}</span>` : ''}
      </div>
      <p class="pb-story">${PB.highlight(pr.story(this.p))}</p>
      <ol class="pb-steps">${PB_STEPS.map((s, i) => `<li class="${i < this.stage ? 'done' : i === this.stage ? 'cur' : ''}">${s}</li>`).join('')}</ol>
      <div class="pb-stage"></div>`;
    this.box = this.el.querySelector('.pb-stage');
    [this.stageAsk, this.stageData, this.stageFormula, this.stageCalc, this.stageScene][this.stage].call(this);
  }

  next() {
    this.stage++;
    if (typeof Fx !== 'undefined') Fx.pop();
    this.render();
  }

  // Paso 1: identificar la incógnita.
  stageAsk() {
    const ask = this.pr.ask;
    this.box.innerHTML = `
      <p class="pb-q">Lee con calma: <b>¿qué te están pidiendo calcular?</b></p>
      <div class="pb-choices">${ask.choices.map(([sym, label]) => `<button class="option-btn" data-sym="${sym}">${escapeHtml(label)}</button>`).join('')}</div>
      <p class="pb-why" aria-live="polite"></p>`;
    const why = this.box.querySelector('.pb-why');
    this.box.querySelectorAll('.option-btn').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.sym === ask.answer) {
        b.classList.add('correct');
        this.box.querySelectorAll('.option-btn').forEach((x) => { x.disabled = true; });
        why.className = 'pb-why ok';
        why.innerHTML = mathify(escapeHtml('✅ ' + ask.why(this.p)));
        if (typeof Fx !== 'undefined') Fx.good();
        this.continueBtn();
      } else {
        b.classList.add('wrong');
        b.disabled = true;
        why.className = 'pb-why bad';
        why.innerHTML = mathify(escapeHtml(`🤔 No exactamente. Busca la frase con signo de pregunta: ¿qué cantidad quieren saber?`));
        if (typeof Fx !== 'undefined') Fx.bad();
        Progress.logMistake(this.opts.module || 'problemas', 'identificar qué piden');
      }
    }));
  }

  // Paso 2: los datos (incluidos los escondidos, como "se detiene" → v = 0).
  stageData() {
    const data = this.pr.data(this.p);
    this.tries = data.map(() => 0);
    this.box.innerHTML = `
      <p class="pb-q">Escribe el valor de cada dato <b>en unidades del SI</b> (m, s, m/s, kg). 💡 Si no sabes, pide una pista.</p>
      <div class="pb-data">${data.map((d, i) => `
        <div class="pb-row" data-i="${i}">
          <label for="pbd-${i}"><span class="m">${d.sym}</span> <span class="pb-name">${escapeHtml(d.name)}${d.hidden ? ' 🕵️' : ''}</span></label>
          <span class="pb-field"><input id="pbd-${i}" type="text" inputmode="decimal" autocomplete="off"><span class="pb-unit">${escapeHtml(d.unit)}</span></span>
          <button class="pb-hint" type="button" aria-label="Pista para ${escapeHtml(d.name)}">💡</button>
          <p class="pb-clue"></p>
        </div>`).join('')}</div>
      <button class="btn btn-primary pb-check" type="button">Comprobar datos</button>
      <p class="pb-why" aria-live="polite"></p>`;
    this.box.querySelectorAll('.pb-row').forEach((row) => {
      const i = +row.dataset.i;
      row.querySelector('.pb-hint').addEventListener('click', () => {
        row.querySelector('.pb-clue').innerHTML = mathify(escapeHtml('💡 ' + data[i].clue));
      });
    });
    this.box.querySelector('.pb-check').addEventListener('click', () => {
      let allOk = true;
      data.forEach((d, i) => {
        const row = this.box.querySelector(`.pb-row[data-i="${i}"]`);
        const inp = row.querySelector('input');
        if (row.classList.contains('ok')) return;
        const u = PB.num(inp.value);
        if (Number.isFinite(u) && PB.close(u, d.value)) {
          row.classList.add('ok');
          row.classList.remove('bad');
          inp.disabled = true;
          return;
        }
        allOk = false;
        this.tries[i]++;
        row.classList.add('bad');
        const clue = row.querySelector('.pb-clue');
        const tip = Number.isFinite(u) ? PB.mistake(u, d.value) : 'Escribe un número.';
        if (this.tries[i] >= 2) {
          inp.value = fmtNum(d.value);
          inp.disabled = true;
          row.classList.remove('bad');
          row.classList.add('ok', 'revealed');
          clue.innerHTML = mathify(escapeHtml(`👀 Era ${fmtNum(d.value)} ${d.unit}: ${d.clue}`));
        } else {
          clue.innerHTML = mathify(escapeHtml(`🤔 ${tip ? tip + ' ' : ''}Pista: ${d.clue}`));
          Progress.logMistake(this.opts.module || 'problemas', `datos: ${d.name}`);
        }
      });
      const done = [...this.box.querySelectorAll('.pb-row')].every((r) => r.classList.contains('ok'));
      const why = this.box.querySelector('.pb-why');
      if (done) {
        this.V = Object.fromEntries(data.map((d) => [d.sym, d.value]));
        why.className = 'pb-why ok';
        why.textContent = allOk ? '✅ ¡Datos completos!' : '✅ Listo: ya tienes todos los datos.';
        this.box.querySelector('.pb-check').disabled = true;
        if (typeof Fx !== 'undefined') Fx.good();
        this.continueBtn();
      } else if (typeof Fx !== 'undefined') Fx.bad();
    });
  }

  // Paso 3: elegir la fórmula que conecta los datos con la incógnita.
  stageFormula() {
    const fs = this.pr.formulas.map((f, i) => ({ ...f, i }));
    for (let i = fs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [fs[i], fs[j]] = [fs[j], fs[i]]; }
    this.box.innerHTML = `
      <p class="pb-q">¿Qué fórmula conecta tus datos con lo que te piden?</p>
      <div class="pb-choices">${fs.map((f) => `<button class="option-btn" data-i="${f.i}">${mathify(escapeHtml(f.f))}</button>`).join('')}</div>
      <p class="pb-why" aria-live="polite"></p>`;
    const why = this.box.querySelector('.pb-why');
    this.box.querySelectorAll('.option-btn').forEach((b) => b.addEventListener('click', () => {
      const f = this.pr.formulas[+b.dataset.i];
      if (f.ok) {
        b.classList.add('correct');
        this.box.querySelectorAll('.option-btn').forEach((x) => { x.disabled = true; });
        why.className = 'pb-why ok';
        why.innerHTML = mathify(escapeHtml('✅ ' + f.why));
        if (typeof Fx !== 'undefined') Fx.good();
        this.continueBtn();
      } else {
        b.classList.add('wrong');
        b.disabled = true;
        why.className = 'pb-why bad';
        why.innerHTML = mathify(escapeHtml('🤔 ' + f.why));
        if (typeof Fx !== 'undefined') Fx.bad();
        Progress.logMistake(this.opts.module || 'problemas', 'elegir la fórmula');
      }
    }));
  }

  // Paso 4: despejar, sustituir y calcular.
  stageCalc() {
    const s = this.pr.solve;
    const ans = s.fn(this.V);
    this.ans = ans;
    this.calcTries = 0;
    this.box.innerHTML = `
      <p class="pb-q">Despeja y sustituye tus datos:</p>
      <p class="pb-formula">${mathify(escapeHtml(s.expr))}</p>
      <p class="pb-formula">${mathify(escapeHtml(s.sub(this.V)))}</p>
      <div class="typed-row"><span class="m">${s.sym}</span> =
        <input type="text" inputmode="decimal" autocomplete="off" class="typed-in" aria-label="Resultado">
        <span class="typed-unit">${escapeHtml(s.unit)}</span>
        <button class="btn btn-primary pb-go" type="button">Comprobar</button></div>
      <p class="pb-why" aria-live="polite"></p>`;
    const inp = this.box.querySelector('.typed-in');
    const why = this.box.querySelector('.pb-why');
    const go = () => {
      const u = PB.num(inp.value);
      if (!Number.isFinite(u)) { why.className = 'pb-why bad'; why.textContent = 'Escribe un número (puedes usar coma: 2,5).'; return; }
      if (PB.close(u, ans)) return this.solved(true);
      this.calcTries++;
      const tip = PB.mistake(u, ans);
      if (this.calcTries >= 2) {
        why.className = 'pb-why bad';
        why.innerHTML = mathify(escapeHtml(`👀 El resultado es ${s.sym} = ${fmtNum(ans)} ${s.unit}. ${tip || ''}`));
        Progress.logMistake(this.opts.module || 'problemas', 'calcular');
        return this.solved(false);
      }
      if (typeof Fx !== 'undefined') Fx.bad();
      why.className = 'pb-why bad';
      why.innerHTML = mathify(escapeHtml(`🤔 Todavía no. ${tip || 'Revisa la cuenta paso a paso (¿cuadrados? ¿signos?).'} Otro intento.`));
    };
    this.box.querySelector('.pb-go').addEventListener('click', go);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  }

  solved(first) {
    this.box.querySelector('.typed-in').disabled = true;
    this.box.querySelector('.pb-go').disabled = true;
    if (first) {
      const why = this.box.querySelector('.pb-why');
      why.className = 'pb-why ok';
      why.textContent = `✅ ¡Exacto! ${this.pr.solve.sym} = ${fmtNum(this.ans)} ${this.pr.solve.unit}`;
      if (typeof Fx !== 'undefined') Fx.good();
    }
    if (this.opts.onSolve) this.opts.onSolve(this.pr, first);
    this.continueBtn('¡Míralo en acción! →');
  }

  // Paso 5: animación con los números del problema y sliders "¿y si…?".
  stageScene() {
    const s = this.pr.solve;
    const V = { ...this.V };
    this.box.innerHTML = `
      <canvas class="pb-canvas" role="img" aria-label="Animación del problema con tus números"></canvas>
      <p class="pb-result" aria-live="polite"></p>
      ${(this.pr.whatif || []).length ? '<p class="pb-q">🎛️ ¿Y si…? Cambia un dato y mira cómo cambia la respuesta:</p>' : ''}
      <div class="pb-whatif">${(this.pr.whatif || []).map((wf, i) => `
        <div class="slider-row"><label><span><span class="m">${wf.sym}</span> ${escapeHtml(wf.label)}</span> <output data-i="${i}"></output></label>
        <input type="range" data-i="${i}" min="${wf.min}" max="${wf.max}" step="${wf.step}" value="${V[wf.sym]}"></div>`).join('')}</div>
      <div class="btn-row">
        <button class="btn btn-ghost pb-replay" type="button">🔁 Repetir</button>
        ${this.opts.onNext ? '<button class="btn btn-primary pb-next" type="button">➡️ Otro problema</button>' : ''}
      </div>`;
    const scene = new ProblemScene(this.box.querySelector('.pb-canvas'));
    const res = this.box.querySelector('.pb-result');
    const update = () => {
      const ans = s.fn(V);
      const changed = (this.pr.whatif || []).some((wf) => !PB.close(V[wf.sym], this.V[wf.sym]));
      res.innerHTML = mathify(escapeHtml(changed
        ? `Con tus cambios: ${s.sym} = ${fmtNum(ans)} ${s.unit} (antes: ${fmtNum(this.ans)} ${s.unit}).`
        : `Tu respuesta en acción: ${s.sym} = ${fmtNum(ans)} ${s.unit}. ${this.pr.outro ? this.pr.outro(this.p, ans) : ''}`));
      scene.play(this.pr.scene(V, ans, this.p));
    };
    this.box.querySelectorAll('.pb-whatif input').forEach((inp) => {
      const wf = this.pr.whatif[+inp.dataset.i];
      const out = this.box.querySelector(`output[data-i="${inp.dataset.i}"]`);
      const show = () => { out.textContent = `${fmtNum(+inp.value)} ${wf.unit || ''}`; };
      show();
      inp.addEventListener('input', () => { V[wf.sym] = +inp.value; show(); update(); });
    });
    this.box.querySelector('.pb-replay').addEventListener('click', update);
    if (this.opts.onNext) this.box.querySelector('.pb-next').addEventListener('click', () => this.opts.onNext());
    requestAnimationFrame(update);
  }

  continueBtn(label = 'Siguiente paso →') {
    const b = document.createElement('button');
    b.className = 'btn btn-primary pb-continue';
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', () => this.next());
    this.box.appendChild(b);
    b.focus({ preventScroll: true });
  }
}

// Monta los problemas de un módulo: uno a la vez, con "Otro problema" (valores nuevos cada vez).
function mountProblems(containerId, list, opts = {}) {
  const box = document.getElementById(containerId);
  if (!box) return;
  let idx = 0;
  const show = () => {
    const pr = list[idx % list.length];
    box.innerHTML = '<div class="pb-card"></div>';
    new ProblemCard(box.firstChild, pr, {
      module: opts.module,
      label: `Problema ${(idx % list.length) + 1} de ${list.length}`,
      onSolve: (problem, first) => {
        // XP la primera vez que se resuelve cada problema; contador para el sticker 🧩.
        if (Progress.setFlag(`problema:${problem.id}`)) Progress.addXp(15, '🧩 ¡Problema resuelto! +15 XP');
        if (typeof Stickers !== 'undefined') Stickers.bump('problemas', problem.id, 5, 'problemas');
        if (opts.onSolve) opts.onSolve(problem, first);
      },
      onNext: () => { idx++; show(); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    });
  };
  show();
}

// ---------- Jefe final: misión en etapas con 3 vidas ----------
class BossCard {
  constructor(el, boss, opts = {}) {
    this.el = el;
    el.bossCard = this; // referencia (útil para depurar y para pruebas)
    this.boss = boss;
    this.opts = opts;
    this.start();
  }

  start() {
    this.p = this.boss.gen(makeRng());
    this.A = [];
    this.lives = 3;
    this.stage = 0;
    this.render();
  }

  hearts() { return '❤️'.repeat(this.lives) + '🖤'.repeat(3 - this.lives); }

  render() {
    const b = this.boss;
    const st = b.stages[this.stage];
    this.el.innerHTML = `
      <div class="boss-head">
        <span class="pb-emoji">${b.emoji}</span>
        <div><h3>${escapeHtml(b.title)}</h3><span class="pb-place">Etapa ${this.stage + 1} de ${b.stages.length}</span></div>
        <span class="boss-lives" aria-label="${this.lives} vidas">${this.hearts()}</span>
      </div>
      <p class="pb-story">${PB.highlight(b.intro(this.p))}</p>
      <div class="boss-stage">
        <p class="pb-q">${mathify(escapeHtml(st.q(this.p, this.A)))}</p>
        <div class="typed-row">
          <input type="text" inputmode="decimal" autocomplete="off" class="typed-in" aria-label="Respuesta">
          <span class="typed-unit">${escapeHtml(st.unit)}</span>
          <button class="btn btn-primary boss-go" type="button">Comprobar</button>
          <button class="btn btn-ghost boss-hint" type="button">💡 Pista</button>
        </div>
        <p class="pb-why" aria-live="polite"></p>
        ${this.A.length ? `<p class="boss-log">${this.A.map((a, i) => `✅ Etapa ${i + 1}: ${fmtNum(a)} ${escapeHtml(b.stages[i].unit)}`).join(' · ')}</p>` : ''}
      </div>`;
    const inp = this.el.querySelector('.typed-in');
    const why = this.el.querySelector('.pb-why');
    this.el.querySelector('.boss-hint').addEventListener('click', () => {
      why.className = 'pb-why';
      why.innerHTML = mathify(escapeHtml('💡 ' + st.hint(this.p, this.A)));
    });
    const go = () => {
      const u = PB.num(inp.value);
      if (!Number.isFinite(u)) { why.textContent = 'Escribe un número.'; return; }
      const ans = st.ans(this.p, this.A);
      if (PB.close(u, ans)) {
        this.A.push(ans);
        if (typeof Fx !== 'undefined') Fx.good();
        if (this.stage + 1 < b.stages.length) { this.stage++; this.render(); } else this.win();
        return;
      }
      this.lives--;
      if (typeof Fx !== 'undefined') Fx.bad();
      Progress.logMistake(this.opts.module || 'jefe', `jefe: etapa ${this.stage + 1}`);
      if (this.lives <= 0) return this.lose(ans);
      this.el.querySelector('.boss-lives').textContent = this.hearts();
      const tip = PB.mistake(u, ans);
      why.className = 'pb-why bad';
      why.innerHTML = mathify(escapeHtml(`💔 ¡Pierdes una vida! ${tip || ''} Pista: ${st.hint(this.p, this.A)}`));
    };
    this.el.querySelector('.boss-go').addEventListener('click', go);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  }

  lose(ans) {
    this.el.querySelector('.boss-stage').innerHTML = `
      <p class="pb-why bad">💥 ¡Misión fallida! La respuesta de esta etapa era ${fmtNum(ans)} ${escapeHtml(this.boss.stages[this.stage].unit)}.</p>
      <p>No pasa nada: los jefes se vencen practicando. La próxima misión trae números nuevos.</p>
      <button class="btn btn-primary boss-retry" type="button">🔁 Intentar otra misión</button>`;
    this.el.querySelector('.boss-retry').addEventListener('click', () => this.start());
  }

  win() {
    const b = this.boss;
    this.el.querySelector('.boss-stage').innerHTML = `
      <p class="pb-why ok">🏆 ¡MISIÓN CUMPLIDA! ${mathify(escapeHtml(b.outro(this.p, this.A)))}</p>
      <canvas class="pb-canvas" role="img" aria-label="Animación de la misión"></canvas>
      <div class="btn-row"><button class="btn btn-ghost boss-retry" type="button">🔁 Otra misión (números nuevos)</button></div>`;
    new ProblemScene(this.el.querySelector('.pb-canvas')).play(b.scene(this.p, this.A));
    this.el.querySelector('.boss-retry').addEventListener('click', () => this.start());
    if (Progress.setFlag(`jefe:${b.id}`)) Progress.addXp(50, '🏆 ¡Jefe vencido! +50 XP');
    if (typeof Stickers !== 'undefined') Stickers.award(b.sticker);
    else if (typeof Fx !== 'undefined') Fx.celebrate();
    if (this.opts.onWin) this.opts.onWin();
  }
}
