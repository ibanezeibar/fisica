// Laboratorio "El ascensor": una persona sobre una báscula. La báscula mide la NORMAL, no la masa.
// 2ª ley (hacia arriba positivo): N − m·g = m·a  →  N = m·(g + a).
// Fases: quieto (1 s) → arranca (2 s, a) → velocidad constante (2 s) → frena (2 s, −a) → quieto (1 s).
class ElevatorSim {
  constructor(opts) {
    this.opts = opts;
    this.canvas = document.getElementById(opts.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.mEl = document.getElementById(opts.m);
    this.aEl = document.getElementById(opts.a);
    this.dirEls = [...document.querySelectorAll(`input[name="${opts.dirName}"]`)];
    this.playBtn = document.getElementById(opts.playBtn);
    this.resetBtn = document.getElementById(opts.resetBtn);
    this.out = {
      phase: document.getElementById(opts.phaseOut),
      a: document.getElementById(opts.aOut),
      n: document.getElementById(opts.nOut),
      kg: document.getElementById(opts.kgOut),
    };
    this.g = 10;
    this.PH = [
      { name: 'quieto', dur: 1, s: 0 },
      { name: 'arrancando', dur: 2, s: 1 },
      { name: 'velocidad constante', dur: 2, s: 0 },
      { name: 'frenando', dur: 2, s: -1 },
      { name: 'quieto', dur: 1, s: 0 },
    ];
    this.T = this.PH.reduce((n, p) => n + p.dur, 0);
    this.t = 0;
    this.running = false;
    this.finished = false;
    this.hist = [];

    this.playBtn.addEventListener('click', () => this.toggle());
    this.resetBtn.addEventListener('click', () => this.reset());
    [this.mEl, this.aEl, ...this.dirEls].forEach((el) => el.addEventListener('input', () => this.onInput()));
    window.addEventListener('resize', () => this.fit());
    window.addEventListener('unitschange', () => { this.updateOut(); this.draw(); });
    this.fit();
    this.onInput();
  }

  m() { return parseFloat(this.mEl.value); }
  aMag() { return parseFloat(this.aEl.value); }
  dir() { const c = this.dirEls.find((e) => e.checked); return c && c.value === 'down' ? -1 : 1; }

  phaseAt(t) {
    let acc = 0;
    for (const p of this.PH) {
      if (t < acc + p.dur) return { ...p, t0: acc };
      acc += p.dur;
    }
    return { ...this.PH[this.PH.length - 1], t0: this.T - 1 };
  }

  // Aceleración con signo (hacia arriba +).
  accAt(t) { return this.phaseAt(t).s * this.aMag() * this.dir(); }
  normalAt(t) { return this.m() * (this.g + this.accAt(t)); }

  // Velocidad y altura (integración por fases, exacta).
  stateAt(t) {
    let v = 0;
    let y = 0;
    let acc = 0;
    for (const p of this.PH) {
      const a = p.s * this.aMag() * this.dir();
      const dt = Math.max(0, Math.min(p.dur, t - acc));
      y += v * dt + 0.5 * a * dt * dt;
      v += a * dt;
      acc += p.dur;
      if (t <= acc) break;
    }
    return { v, y };
  }

  setEnabled(on) { [this.mEl, this.aEl, ...this.dirEls].forEach((el) => { el.disabled = !on; }); this.playBtn.disabled = !on; }
  lock() { this.setEnabled(false); this.playBtn.dataset.locked = '1'; }
  unlock() { delete this.playBtn.dataset.locked; this.setEnabled(true); }

  onInput() {
    if (this.running) return;
    this.t = 0;
    this.finished = false;
    this.hist = [];
    this._reported = false;
    this.updateOut();
    this.draw();
  }

  toggle() {
    if (this.playBtn.dataset.locked) return;
    if (this.finished) { this.reset(); return; }
    this.running = !this.running;
    this.playBtn.textContent = this.running ? '⏸ Pausar' : '▶ Iniciar viaje';
    if (this.running) {
      this.lastFrame = performance.now();
      this.raf = requestAnimationFrame((n) => this.frame(n));
    } else cancelAnimationFrame(this.raf);
  }

  reset() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.playBtn.textContent = '▶ Iniciar viaje';
    this.onInput();
  }

  frame(now) {
    if (!this.running) return;
    const dt = Math.max(0, Math.min((now - this.lastFrame) / 1000, 0.05));
    this.lastFrame = now;
    this.t = Math.min(this.T, this.t + dt);
    this.hist.push([this.t, this.normalAt(this.t)]);
    // Aviso único al terminar el arranque (para comparar con la predicción).
    if (!this._reported && this.t >= 3) {
      this._reported = true;
      if (this.opts.onAccelPhase) this.opts.onAccelPhase(this.normalAt(2.9));
    }
    if (this.t >= this.T) {
      this.running = false;
      this.finished = true;
      this.playBtn.textContent = '🔁 Reiniciar';
      this.updateOut();
      this.draw();
      if (this.opts.onFinish) this.opts.onFinish({ m: this.m(), Nstart: this.normalAt(2), Nstop: this.normalAt(6), N0: this.m() * this.g });
      return;
    }
    this.updateOut();
    this.draw();
    this.raf = requestAnimationFrame((n) => this.frame(n));
  }

  updateOut() {
    const ph = this.phaseAt(this.t);
    const N = this.normalAt(this.t);
    const a = this.accAt(this.t);
    const going = this.dir() > 0 ? 'subiendo' : 'bajando';
    if (this.out.phase) this.out.phase.textContent = this.running || this.finished ? (ph.name === 'quieto' ? 'quieto' : `${ph.name} (${going})`) : 'quieto';
    // Hacia arriba es positivo: al frenar subiendo (o arrancar bajando) la aceleración es negativa.
    if (this.out.a) this.out.a.textContent = (a > 0 ? '+' : '') + fmtTick(a) + ' m/s²' + (a > 0 ? ' ↑' : a < 0 ? ' ↓' : '');
    if (this.out.n) this.out.n.textContent = fmtTick(N) + ' N';
    if (this.out.kg) this.out.kg.textContent = Units.mass(N / this.g);
  }

  fit() {
    const dpr = window.devicePixelRatio || 1;
    const w = this.canvas.clientWidth || 640;
    this.w = w;
    this.h = 360;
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
    const shaftW = Math.min(170, w * 0.36);
    this.drawShaft(ctx, 10, 10, shaftW, h - 20);
    this.drawGraph(ctx, shaftW + 24, 10, w - shaftW - 34, h - 20);
  }

  drawShaft(ctx, x0, y0, sw, sh) {
    // La cabina queda fija en pantalla y el edificio se mueve (pisos cada 3 m).
    const { y } = this.stateAt(this.t);
    const k = 9; // px por m
    const cabH = 120;
    const cabY = y0 + (sh - cabH) / 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, sw, sh);
    ctx.clip();
    ctx.fillStyle = '#141a30';
    ctx.fillRect(x0, y0, sw, sh);
    ctx.fillStyle = '#7f8cb5';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'left';
    for (let f = -12; f <= 12; f++) {
      const fy = cabY + cabH + (y - f * 3) * k;
      if (fy < y0 - 10 || fy > y0 + sh + 10) continue;
      ctx.fillStyle = '#2b3358';
      ctx.fillRect(x0, fy, sw, 2);
      ctx.fillStyle = '#7f8cb5';
      ctx.fillText(f === 0 ? 'PB' : `Piso ${f}`, x0 + 4, fy - 4);
    }
    // Cabina con persona sobre báscula.
    const cx = x0 + sw / 2;
    ctx.strokeStyle = '#c7d2fe';
    ctx.lineWidth = 2;
    ctx.fillStyle = '#1f2747';
    ctx.fillRect(cx - 42, cabY, 84, cabH);
    ctx.strokeRect(cx - 42, cabY, 84, cabH);
    ctx.fillStyle = '#334155';
    ctx.fillRect(cx - 22, cabY + cabH - 12, 44, 10); // báscula
    ctx.fillStyle = '#4ade80';
    ctx.font = '700 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(fmtTick(Units.massVal(this.normalAt(this.t) / this.g)), cx, cabY + cabH - 4);
    ctx.fillStyle = '#f5c6a5'; // persona
    ctx.beginPath();
    ctx.arc(cx, cabY + 30, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#60a5fa';
    ctx.fillRect(cx - 9, cabY + 40, 18, 34);
    ctx.fillStyle = '#334155';
    ctx.fillRect(cx - 8, cabY + 74, 6, 32);
    ctx.fillRect(cx + 2, cabY + 74, 6, 32);
    // Flecha de aceleración.
    const a = this.accAt(this.t);
    if (Math.abs(a) > 0.01 && (this.running || this.finished)) {
      const len = 14 + Math.abs(a) * 8;
      const ax = cx + 56;
      const ay = cabY + cabH / 2;
      const d = a > 0 ? -1 : 1;
      ctx.strokeStyle = ctx.fillStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ax, ay - (d * len) / 2);
      ctx.lineTo(ax, ay + (d * len) / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ax, ay + (d * len) / 2 + d * 8);
      ctx.lineTo(ax - 6, ay + (d * len) / 2);
      ctx.lineTo(ax + 6, ay + (d * len) / 2);
      ctx.closePath();
      ctx.fill();
      ctx.font = '700 11px sans-serif';
      ctx.fillText('a', ax, ay - d * (len / 2 + 14));
    }
    ctx.restore();
  }

  drawGraph(ctx, ox, oy, gw0, gh0) {
    const m = this.m();
    const a = this.aMag();
    const nMin = m * (this.g - a);
    const nMax = m * (this.g + a);
    const pad = m * 2;
    const lo = Math.max(0, nMin - pad);
    const hi = nMax + pad;
    const pl = 50;
    const gx = ox + pl;
    const gw = gw0 - pl - 6;
    const gy = oy + 22;
    const gh = gh0 - 22 - 24;
    const tx = (t) => gx + (t / this.T) * gw;
    const ny = (n) => gy + gh - ((n - lo) / (hi - lo)) * gh;

    ctx.fillStyle = '#aab4d4';
    ctx.font = '600 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Lo que marca la báscula: N (newtons)', ox, oy + 10);
    // Bandas de fase.
    let acc = 0;
    this.PH.forEach((p) => {
      if (p.s !== 0) {
        ctx.fillStyle = 'rgba(250, 204, 21, 0.07)';
        ctx.fillRect(tx(acc), gy, tx(acc + p.dur) - tx(acc), gh);
      }
      acc += p.dur;
    });
    ctx.strokeStyle = '#262b44';
    ctx.lineWidth = 1;
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    for (let t = 0; t <= this.T; t++) {
      ctx.beginPath();
      ctx.moveTo(tx(t), gy);
      ctx.lineTo(tx(t), gy + gh);
      ctx.stroke();
      if (t % 2 === 0) { ctx.fillStyle = '#aab4d4'; ctx.fillText(t + ' s', tx(t), gy + gh + 14); }
    }
    // Peso real m·g (línea punteada).
    const n0 = m * this.g;
    ctx.strokeStyle = '#c084fc';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(gx, ny(n0));
    ctx.lineTo(gx + gw, ny(n0));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#c084fc';
    ctx.textAlign = 'right';
    ctx.fillText(`m·g = ${fmtTick(n0)}`, gx - 4, ny(n0) + 4);
    ctx.fillStyle = '#aab4d4';
    ctx.fillText(fmtTick(nMax), gx - 4, ny(nMax) + 4);
    ctx.fillText(fmtTick(nMin), gx - 4, ny(nMin) + 4);

    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    this.hist.forEach(([t, n], i) => (i ? ctx.lineTo(tx(t), ny(n)) : ctx.moveTo(tx(t), ny(n))));
    if (this.hist.length) ctx.stroke();
  }
}
