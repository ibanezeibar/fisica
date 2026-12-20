// Laboratorio "Atrapa la regla": mide el tiempo de reacción como en el experimento real.
// Una regla de 50 cm cae desde el reposo (caída libre, g = 10 m/s²); la distancia que cae
// antes de atraparla da el tiempo: d = ½·g·t²  →  t = √(2d ÷ g).
class ReactionSim {
  constructor(opts) {
    this.opts = opts;
    this.canvas = document.getElementById(opts.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.startBtn = document.getElementById(opts.startBtn);
    this.catchBtn = document.getElementById(opts.catchBtn);
    this.dOut = document.getElementById(opts.dOut);
    this.tOut = document.getElementById(opts.tOut);
    this.bestOut = document.getElementById(opts.bestOut);
    this.msgOut = document.getElementById(opts.msgOut);
    this.g = 10;
    this.L = 0.5; // largo de la regla (m)
    this.state = 'idle'; // idle | waiting | falling | caught | missed | early
    this.d = 0;
    this.best = null;
    this.timer = null;
    this.raf = null;

    this.startBtn.addEventListener('click', () => this.start());
    this.catchBtn.addEventListener('click', () => this.grab());
    // Toque/clic sobre la regla también atrapa (más rápido en el teléfono).
    this.canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); this.grab(); });
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && (this.state === 'waiting' || this.state === 'falling')) {
        e.preventDefault();
        this.grab();
      }
    });
    window.addEventListener('resize', () => this.fit());
    this.fit();
    this.setMsg('Pulsa "Empezar". Cuando la regla caiga, atrápala lo más rápido que puedas (botón, toque o barra espaciadora).');
  }

  lock() { this.startBtn.disabled = true; this.startBtn.dataset.locked = '1'; this.catchBtn.disabled = true; }
  unlock() { delete this.startBtn.dataset.locked; this.startBtn.disabled = false; }

  setMsg(m) { if (this.msgOut) this.msgOut.textContent = m; }

  start() {
    if (this.startBtn.dataset.locked) return;
    clearTimeout(this.timer);
    cancelAnimationFrame(this.raf);
    this.state = 'waiting';
    this.d = 0;
    this.catchBtn.disabled = false;
    this.startBtn.textContent = '🔁 Otra vez';
    this.setMsg('¡Atención! La regla caerá sin aviso.');
    this.draw();
    // Espera al azar (1 a 3 s) para que no se pueda adivinar el momento.
    this.timer = setTimeout(() => {
      this.state = 'falling';
      this.t0 = performance.now();
      this.raf = requestAnimationFrame((n) => this.frame(n));
    }, 1000 + Math.random() * 2000);
  }

  frame(now) {
    if (this.state !== 'falling') return;
    const t = (now - this.t0) / 1000;
    this.d = 0.5 * this.g * t * t;
    if (this.d >= this.L) {
      this.d = this.L;
      this.state = 'missed';
      this.catchBtn.disabled = true;
      this.setMsg('😮 ¡Se te cayó! Pasó toda la regla (más de 0,32 s). Prueba otra vez.');
      this.draw();
      return;
    }
    this.draw();
    this.raf = requestAnimationFrame((n) => this.frame(n));
  }

  grab() {
    if (this.state === 'waiting') {
      clearTimeout(this.timer);
      this.state = 'early';
      this.catchBtn.disabled = true;
      this.setMsg('✋ ¡Muy pronto! Espera a que la regla empiece a caer.');
      this.draw();
      return;
    }
    if (this.state !== 'falling') return;
    const t = (performance.now() - this.t0) / 1000;
    // Si ya pasó toda la regla (la animación no alcanzó a marcarlo), cuenta como caída.
    if (0.5 * this.g * t * t >= this.L) {
      this.state = 'falling';
      this.frame(this.t0 + Math.sqrt((2 * this.L) / this.g) * 1000);
      return;
    }
    this.d = 0.5 * this.g * t * t;
    this.state = 'caught';
    cancelAnimationFrame(this.raf);
    this.catchBtn.disabled = true;
    const cm = this.d * 100;
    const ms = Math.sqrt((2 * this.d) / this.g) * 1000;
    if (this.best === null || ms < this.best) this.best = ms;
    if (this.dOut) this.dOut.textContent = fmtTick(cm) + ' cm';
    if (this.tOut) this.tOut.textContent = Math.round(ms) + ' ms';
    if (this.bestOut) this.bestOut.textContent = Math.round(this.best) + ' ms';
    this.setMsg(`✋ La atrapaste a los ${fmtTick(cm)} cm → t = √(2·${fmtTick(this.d)} ÷ 10) = ${Math.round(ms)} ms. ` +
      `A ${Units.speed(60 / 3.6)}, un carro recorre ${fmtTick((60 / 3.6) * (ms / 1000))} m en ese tiempo… ¡sin frenar todavía!`);
    this.draw();
    if (this.opts.onCatch) this.opts.onCatch(cm, ms);
  }

  fit() {
    const dpr = window.devicePixelRatio || 1;
    const w = this.canvas.clientWidth || 640;
    this.w = w;
    this.h = 340;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.canvas.style.height = this.h + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw();
  }

  draw() {
    const ctx = this.ctx;
    const { w, h } = this;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0f1220';
    ctx.fillRect(0, 0, w, h);

    // La regla mide 50 cm en pantalla; el 0 queda entre los dedos al empezar.
    const scale = (h - 90) / (this.L * 100); // px por cm
    const fingersY = h - 40;
    const cx = w / 2;
    const rw = 46;
    const bottom = fingersY + this.d * 100 * scale; // borde inferior (marca 0) baja al caer
    const top = bottom - this.L * 100 * scale;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - rw / 2, top, rw, bottom - top, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#422006';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'left';
    for (let cm = 0; cm <= 50; cm++) {
      const y = bottom - cm * scale;
      const len = cm % 10 === 0 ? 16 : cm % 5 === 0 ? 11 : 6;
      ctx.fillRect(cx - rw / 2, y, len, 1);
      if (cm % 10 === 0 && cm > 0) ctx.fillText(cm, cx - rw / 2 + 18, y + 4);
    }
    ctx.restore();

    // Dedos (pulgar e índice) a los lados de la regla.
    const closed = this.state === 'caught';
    const gap = closed ? rw / 2 + 2 : rw / 2 + 16;
    ctx.fillStyle = '#f5c6a5';
    ctx.strokeStyle = '#b07a5a';
    ctx.lineWidth = 1.5;
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.roundRect(cx + side * gap - (side < 0 ? 40 : 0), fingersY - 7, 40, 14, 7);
      ctx.fill();
      ctx.stroke();
    });

    if (this.state === 'caught' || this.state === 'missed') {
      ctx.strokeStyle = '#4ade80';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cx + 70, fingersY);
      ctx.lineTo(w - 20, fingersY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#4ade80';
      ctx.font = '700 14px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(this.state === 'caught' ? `${fmtTick(this.d * 100)} cm` : '¡se cayó!', cx + 78, fingersY - 8);
    }

    ctx.fillStyle = '#aab4d4';
    ctx.font = '600 12px sans-serif';
    ctx.textAlign = 'center';
    const label = {
      idle: 'Pulsa Empezar',
      waiting: 'Prepárate…',
      falling: '¡CAYENDO!',
      caught: '¡Atrapada!',
      missed: 'Se cayó',
      early: 'Muy pronto',
    }[this.state];
    ctx.fillText(label, cx, 22);
  }
}
