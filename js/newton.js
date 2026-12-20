class NewtonSim {
  constructor(opts) {
    this.opts = opts;
    this.canvas = document.getElementById(opts.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.g = 10;
    this.mode = opts.mode || 'h';
    this.mEl = document.getElementById(opts.m);
    this.muEl = document.getElementById(opts.mu);
    this.fEl = opts.F ? document.getElementById(opts.F) : null;
    this.flEl = opts.FL ? document.getElementById(opts.FL) : null;
    this.thEl = opts.theta ? document.getElementById(opts.theta) : null;
    this.v0El = opts.v0 ? document.getElementById(opts.v0) : null;
    this.aEl = document.getElementById(opts.aOut);
    this.nEl = document.getElementById(opts.nOut);
    this.vEl = document.getElementById(opts.vOut);
    this.playBtn = document.getElementById(opts.playBtn);
    this.resetBtn = document.getElementById(opts.resetBtn);

    this.t = 0;
    this.x = 0;
    this.v = 0;
    this.running = false;
    this.finished = false;
    this.static = false;
    this.raf = null;
    this.lastFrame = null;

    this.playBtn.addEventListener('click', () => this.toggle());
    this.resetBtn.addEventListener('click', () => this.reset());
    [this.mEl, this.muEl, this.fEl, this.flEl, this.thEl, this.v0El].forEach((el) => { if (el) el.addEventListener('input', () => this.onInput()); });
    window.addEventListener('resize', () => this.fit());
    window.addEventListener('unitschange', () => { if (this.updateOut) this.updateOut(); this.draw(); });

    this.fit();
    this.onInput();
  }

  calc() {
    const m = parseFloat(this.mEl.value);
    const mu = this.muEl ? parseFloat(this.muEl.value) : 0;
    if (this.mode === 'b') {
      const fl = parseFloat(this.flEl.value);
      const fr = parseFloat(this.fEl.value);
      const N = m * this.g;
      const a = (fr - fl) / m;
      // v0: velocidad inicial (1ª ley: con F neta = 0, lo que se mueve sigue moviéndose).
      const v0 = this.v0El ? parseFloat(this.v0El.value) : 0;
      return { m, mu: 0, fl, fr, N, f: 0, a, v0, moving: Math.abs(a) > 0.01 || Math.abs(v0) > 0.01, balance: true };
    }
    if (this.mode === 'h') {
      const F = parseFloat(this.fEl.value);
      const N = m * this.g;
      const fmax = mu * N;
      const moving = F > fmax + 0.01;
      const Fnet = moving ? F - fmax : 0;
      // Si no se mueve, la fricción estática iguala al empuje (f = F ≤ μ·N).
      return { m, mu, F, N, fmax, f: moving ? fmax : F, a: Fnet / m, moving };
    }
    const th = (parseFloat(this.thEl.value) * Math.PI) / 180;
    const N = m * this.g * Math.cos(th);
    const Fp = m * this.g * Math.sin(th);
    const a = Math.max(0, this.g * (Math.sin(th) - mu * Math.cos(th)));
    const moving = a > 0.01;
    // Deslizando: fricción cinética μ·N. Quieto: la estática iguala a mg·senθ.
    const f = moving ? mu * N : Fp;
    return { m, mu, th, N, Fp, f, a, moving };
  }

  setEnabled(on) {
    [this.mEl, this.muEl, this.fEl, this.flEl, this.thEl, this.v0El].forEach((el) => { if (el) el.disabled = !on; });
    this.playBtn.disabled = !on;
  }
  lock() { this.setEnabled(false); this.playBtn.dataset.locked = '1'; }
  unlock() { delete this.playBtn.dataset.locked; this.setEnabled(true); }

  onInput() {
    if (this.running) return;
    this.t = 0;
    this.x = 0;
    this.v = this.calc().v0 || 0;
    this.finished = false;
    this.static = false;
    this.updateOut();
    this.draw();
  }

  toggle() {
    if (this.playBtn.dataset.locked) return;
    if (this.finished) { this.reset(); return; }
    const c = this.calc();
    if (!c.moving) {
      this.static = true;
      this.finished = true;
      this.draw();
      if (this.opts.onFinish) this.opts.onFinish('static', c);
      return;
    }
    this.running = !this.running;
    this.playBtn.textContent = this.running ? '⏸ Pausar' : '▶ Iniciar';
    if (this.running) {
      this.lastFrame = performance.now();
      this.raf = requestAnimationFrame((n) => this.frame(n));
    } else if (this.raf) cancelAnimationFrame(this.raf);
  }

  reset() {
    this.running = false;
    this.finished = false;
    this.static = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.playBtn.textContent = '▶ Iniciar';
    this.onInput();
  }

  frame(now) {
    if (!this.running) return;
    const c = this.calc();
    const dt = Math.max(0, Math.min((now - this.lastFrame) / 1000, 0.05));
    this.lastFrame = now;
    this.t += dt;
    const v0 = c.v0 || 0;
    this.v = v0 + c.a * this.t;
    this.x = v0 * this.t + 0.5 * c.a * this.t * this.t;
    const limit = this.mode === 'h' ? 60 : this.mode === 'b' ? 30 : 20;
    // En el tira y afloja también se corta a los 20 s (por si va muy lento o se devuelve).
    const atEnd = this.mode === 'b' ? (Math.abs(this.x) >= limit || this.t >= 20) : this.x >= limit;
    if (atEnd) {
      if (this.mode !== 'b' || Math.abs(this.x) >= limit) this.x = this.mode === 'b' ? Math.sign(this.x) * limit : limit;
      this.running = false;
      this.finished = true;
      this.playBtn.textContent = '🔁 Reiniciar';
      this.updateOut();
      this.draw();
      if (this.opts.onFinish) this.opts.onFinish('done', c);
      return;
    }
    this.updateOut();
    this.draw();
    this.raf = requestAnimationFrame((n) => this.frame(n));
  }

  updateOut() {
    const c = this.calc();
    if (this.aEl) this.aEl.textContent = fmtTick(c.a) + ' m/s²';
    if (this.nEl) {
      const val = this.mode === 'h' ? c.f : this.mode === 'b' ? c.fr - c.fl : c.N;
      this.nEl.textContent = (val < 0 ? '−' : '') + fmtTick(Math.abs(val)) + ' N';
    }
    if (this.vEl) this.vEl.textContent = Units.speed(c.moving ? this.v : 0);
  }

  fit() {
    const dpr = window.devicePixelRatio || 1;
    const w = this.canvas.clientWidth || 640;
    this.w = w;
    this.h = this.mode === 'h' ? 250 : 320;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.canvas.style.height = this.h + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw();
  }

  arrow(ctx, x, y, dx, dy, color, label) {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + dx, y + dy);
    ctx.stroke();
    const ang = Math.atan2(dy, dx);
    ctx.beginPath();
    ctx.moveTo(x + dx, y + dy);
    ctx.lineTo(x + dx - 10 * Math.cos(ang - 0.4), y + dy - 10 * Math.sin(ang - 0.4));
    ctx.lineTo(x + dx - 10 * Math.cos(ang + 0.4), y + dy - 10 * Math.sin(ang + 0.4));
    ctx.closePath();
    ctx.fill();
    if (label) {
      ctx.font = '700 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, x + dx / 2, y + dy / 2 - 8);
    }
  }
}

NewtonSim.prototype.draw = function () {
  const ctx = this.ctx;
  ctx.clearRect(0, 0, this.w, this.h);
  ctx.fillStyle = '#0f1220';
  ctx.fillRect(0, 0, this.w, this.h);
  if (this.mode === 'h') this.drawH(ctx);
  else if (this.mode === 'b') this.drawBalance(ctx);
  else this.drawIncline(ctx);
};

NewtonSim.prototype.drawH = function (ctx) {
  const c = this.calc();
  const ground = this.h - 70;
  ctx.strokeStyle = '#3b4266';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14, ground);
  ctx.lineTo(this.w - 14, ground);
  ctx.stroke();

  const bw = Math.min(54, 26 + c.m * 1.4);
  const bh = Math.min(42, 24 + c.m * 0.9);
  const px = 60 + (this.x / 60) * (this.w - 140);
  const bx = px - bw / 2;
  const by = ground - bh;
  const cy = by + bh / 2;

  this.arrow(ctx, bx + bw + 4, cy, 24 + c.F * 0.45, 0, '#f87171', 'F = ' + fmtTick(c.F) + ' N');
  if (c.f > 0) this.arrow(ctx, bx - 4, cy + 10, -(18 + c.f * 0.5), 0, '#60a5fa', 'f = ' + fmtTick(c.f) + ' N');
  this.arrow(ctx, px, cy, 0, -(16 + c.N * 0.12), '#4ade80', 'N');
  this.arrow(ctx, px, cy, 0, 16 + c.N * 0.12, '#c084fc', 'P = ' + fmtTick(c.N) + ' N');

  ctx.fillStyle = '#60a5fa';
  ctx.strokeStyle = '#dbeafe';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0b2440';
  ctx.font = '700 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(Units.mass(c.m), px, cy + 4);

  ctx.fillStyle = '#aab4d4';
  ctx.font = '600 12px sans-serif';
  if (!this.opts.hideA) ctx.fillText('a = ' + fmtTick(c.a) + ' m/s²', px, by - 58 - c.N * 0.12);

  if (this.static) {
    ctx.font = '22px sans-serif';
    ctx.fillText('🔒', px, by - 16);
    ctx.fillStyle = '#facc15';
    ctx.font = '700 13px sans-serif';
    ctx.fillText('¡No se mueve! La fricción aguanta tu empuje', px, by - 40);
  }
};

NewtonSim.prototype.drawIncline = function (ctx) {
  const c = this.calc();
  const ground = this.h - 40;
  const L = Math.min(this.w - 140, 380);
  const bx = this.w - 70;
  const by = ground;
  const tx = bx - L * Math.cos(c.th);
  const ty = ground - L * Math.sin(c.th);

  ctx.strokeStyle = '#3b4266';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14, ground);
  ctx.lineTo(this.w - 14, ground);
  ctx.stroke();

  ctx.fillStyle = '#182136';
  ctx.strokeStyle = '#4a5375';
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(bx, by);
  ctx.lineTo(tx, by);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#aab4d4';
  ctx.font = '600 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('θ = ' + fmtTick(c.th * 180 / Math.PI) + '°', bx - 34, by - 8);

  const s = Math.max(0, Math.min(1, this.x / 20));
  const px = tx + (bx - tx) * s;
  const py = ty + (by - ty) * s;

  const bw = Math.min(46, 24 + c.m * 1.2);
  const bh = Math.min(38, 20 + c.m * 0.8);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(c.th);
  ctx.fillStyle = '#60a5fa';
  ctx.strokeStyle = '#dbeafe';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-bw / 2, -bh, bw, bh, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0b2440';
  ctx.font = '700 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(Units.mass(c.m), 0, -bh / 2 + 4);
  ctx.restore();

  // Centro del bloque: (0, −bh/2) en el marco rotado → lienzo.
  const cx = px + (bh / 2) * Math.sin(c.th);
  const cyy = py - (bh / 2) * Math.cos(c.th);
  this.arrow(ctx, cx, cyy, (24 + c.Fp * 0.5) * Math.cos(c.th), (24 + c.Fp * 0.5) * Math.sin(c.th), '#f87171', 'mg·senθ = ' + fmtTick(c.Fp) + ' N');
  if (c.f > 0.01) this.arrow(ctx, cx, cyy, -(18 + c.f * 0.5) * Math.cos(c.th), -(18 + c.f * 0.5) * Math.sin(c.th), '#60a5fa', 'f = ' + fmtTick(c.f) + ' N');
  // La normal sale perpendicular a la superficie, hacia afuera del plano.
  this.arrow(ctx, cx, cyy, (16 + c.N * 0.12) * Math.sin(c.th), -(16 + c.N * 0.12) * Math.cos(c.th), '#4ade80', 'N');
  this.arrow(ctx, cx, cyy, 0, 16 + c.N * 0.12, '#c084fc', 'P = ' + fmtTick(c.m * this.g) + ' N');

  ctx.fillStyle = '#aab4d4';
  ctx.font = '600 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('a = ' + fmtTick(c.a) + ' m/s²', this.w / 2, 22);

  if (this.static) {
    ctx.font = '22px sans-serif';
    ctx.fillText('🔒', px, py - 60);
    ctx.fillStyle = '#facc15';
    ctx.font = '700 13px sans-serif';
    ctx.fillText('¡Se queda quieto! Sube el ángulo o baja la fricción', this.w / 2, 44);
  }
};

NewtonSim.prototype.drawBalance = function (ctx) {
  const c = this.calc();
  const ground = this.h - 70;
  ctx.strokeStyle = '#3b4266';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14, ground);
  ctx.lineTo(this.w - 14, ground);
  ctx.stroke();

  const bw = Math.min(54, 26 + c.m * 1.4);
  const bh = Math.min(42, 24 + c.m * 0.9);
  const px = this.w / 2 + this.x * ((this.w - 160) / 60);
  const bx = px - bw / 2;
  const by = ground - bh;
  const cy = by + bh / 2;

  this.arrow(ctx, px + bw / 2 + 4, cy - 6, 20 + c.fr * 0.5, 0, '#f87171', 'F₁ = ' + fmtTick(c.fr) + ' N');
  this.arrow(ctx, px - bw / 2 - 4, cy - 6, -(20 + c.fl * 0.5), 0, '#fbbf24', 'F₂ = ' + fmtTick(c.fl) + ' N');
  this.arrow(ctx, px, cy, 0, -(14 + c.N * 0.1), '#4ade80', 'N');
  this.arrow(ctx, px, cy, 0, 14 + c.N * 0.1, '#c084fc', 'P');

  ctx.fillStyle = c.balance && Math.abs(c.a) <= 0.01 ? '#34d399' : '#60a5fa';
  ctx.strokeStyle = '#dbeafe';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0b2440';
  ctx.font = '700 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(Units.mass(c.m), px, cy + 4);

  ctx.fillStyle = '#aab4d4';
  ctx.font = '600 12px sans-serif';
  const dir = c.a > 0.01 ? ' →derecha' : c.a < -0.01 ? ' ←izquierda' : '';
  ctx.fillText('F neta = ' + fmtTick(c.fr - c.fl) + ' N   ·   a = ' + fmtTick(c.a) + ' m/s²' + dir, this.w / 2, 24);

  if (this.static) {
    ctx.font = '22px sans-serif';
    ctx.fillText('⚖️', px, by - 18);
    ctx.fillStyle = '#34d399';
    ctx.font = '700 13px sans-serif';
    ctx.fillText('¡Equilibrio! Las fuerzas se anulan: a = 0', this.w / 2, 46);
  }
};

class RecoilSim {
  constructor(opts) {
    this.opts = opts;
    this.canvas = document.getElementById(opts.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.m1El = document.getElementById(opts.m1);
    this.m2El = document.getElementById(opts.m2);
    this.fEl = document.getElementById(opts.F);
    this.playBtn = document.getElementById(opts.playBtn);
    this.resetBtn = document.getElementById(opts.resetBtn);

    this.t = 0;
    this.running = false;
    this.finished = false;
    this.raf = null;
    this.lastFrame = null;

    this.playBtn.addEventListener('click', () => this.toggle());
    this.resetBtn.addEventListener('click', () => this.reset());
    [this.m1El, this.m2El, this.fEl].forEach((el) => el.addEventListener('input', () => this.onInput()));
    window.addEventListener('resize', () => this.fit());
    window.addEventListener('unitschange', () => { if (this.updateOut) this.updateOut(); this.draw(); });
    this.fit();
    this.onInput();
  }

  // El resorte empuja solo durante PUSH segundos; después los bloques deslizan sin fricción
  // con velocidad constante (v = a·PUSH). Nota: m₁·v₁ = m₂·v₂ = F·PUSH (adelanto del módulo 05).
  calc() {
    const m1 = parseFloat(this.m1El.value);
    const m2 = parseFloat(this.m2El.value);
    const F = parseFloat(this.fEl.value);
    const a1 = F / m1;
    const a2 = F / m2;
    return { m1, m2, F, a1, a2, v1: a1 * RecoilSim.PUSH, v2: a2 * RecoilSim.PUSH };
  }

  // Distancia recorrida a los t segundos por un bloque con aceleración a durante el empujón.
  dist(a, t) {
    const tp = RecoilSim.PUSH;
    return t <= tp ? 0.5 * a * t * t : 0.5 * a * tp * tp + a * tp * (t - tp);
  }

  setEnabled(on) { [this.m1El, this.m2El, this.fEl].forEach((el) => { el.disabled = !on; }); this.playBtn.disabled = !on; }
  lock() { this.setEnabled(false); this.playBtn.dataset.locked = '1'; }
  unlock() { delete this.playBtn.dataset.locked; this.setEnabled(true); }

  onInput() {
    if (this.running) return;
    this.t = 0;
    this.finished = false;
    this.draw();
  }

  toggle() {
    if (this.playBtn.dataset.locked) return;
    if (this.finished) { this.reset(); return; }
    this.running = !this.running;
    this.playBtn.textContent = this.running ? '⏸ Pausar' : '💥 ¡Separar!';
    if (this.running) {
      this.lastFrame = performance.now();
      this.raf = requestAnimationFrame((n) => this.frame(n));
    } else if (this.raf) cancelAnimationFrame(this.raf);
  }

  reset() {
    this.running = false;
    this.finished = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.playBtn.textContent = '💥 ¡Separar!';
    this.onInput();
  }

  frame(now) {
    if (!this.running) return;
    const dt = Math.max(0, Math.min((now - this.lastFrame) / 1000, 0.05));
    this.lastFrame = now;
    this.t += dt;
    const c = this.calc();
    const far = Math.max(this.dist(c.a1, this.t), this.dist(c.a2, this.t));
    if (far >= 30 || this.t >= 8) {
      this.running = false;
      this.finished = true;
      this.playBtn.textContent = '🔁 Reiniciar';
      this.draw();
      if (this.opts.onFinish) this.opts.onFinish(c);
      return;
    }
    this.draw();
    this.raf = requestAnimationFrame((n) => this.frame(n));
  }

  fit() {
    const dpr = window.devicePixelRatio || 1;
    const w = this.canvas.clientWidth || 640;
    this.w = w;
    this.h = 250;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.canvas.style.height = this.h + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw();
  }

  draw() {
    const ctx = this.ctx;
    const c = this.calc();
    ctx.clearRect(0, 0, this.w, this.h);
    ctx.fillStyle = '#0f1220';
    ctx.fillRect(0, 0, this.w, this.h);

    const ground = this.h - 70;
    ctx.strokeStyle = '#3b4266';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, ground);
    ctx.lineTo(this.w - 14, ground);
    ctx.stroke();

    const scale = (this.w - 140) / 60;
    const cx = this.w / 2;
    const x1 = Math.min(30, this.dist(c.a1, this.t)) * scale;
    const x2 = Math.min(30, this.dist(c.a2, this.t)) * scale;
    const w1 = Math.min(52, 24 + c.m1 * 1.4);
    const w2 = Math.min(52, 24 + c.m2 * 1.4);
    const bh = 34;
    const l1 = cx - x1 - w1;
    const r2 = cx + x2;

    if (this.t < RecoilSim.PUSH || (!this.running && !this.finished)) {
      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💥', cx, ground - 46);
    }

    ctx.fillStyle = '#34d399';
    ctx.strokeStyle = '#d1fae5';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(l1, ground - bh, w1, bh, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#06281e';
    ctx.font = '700 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(Units.mass(c.m1), l1 + w1 / 2, ground - bh / 2 + 4);

    ctx.fillStyle = '#fb923c';
    ctx.strokeStyle = '#ffedd5';
    ctx.beginPath();
    ctx.roundRect(r2, ground - bh, w2, bh, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#431407';
    ctx.fillText(Units.mass(c.m2), r2 + w2 / 2, ground - bh / 2 + 4);

    const pushing = (this.running || this.finished) && this.t < RecoilSim.PUSH;
    const gliding = (this.running || this.finished) && this.t >= RecoilSim.PUSH;
    if (pushing) {
      this.arrowR(ctx, l1 - 4, ground - bh / 2, -(20 + c.a1 * 3), 0, '#34d399', 'a₁ = ' + fmtTick(c.a1) + ' m/s²');
      this.arrowR(ctx, r2 + w2 + 4, ground - bh / 2, 20 + c.a2 * 3, 0, '#fb923c', 'a₂ = ' + fmtTick(c.a2) + ' m/s²');
    } else if (gliding) {
      ctx.font = '700 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#34d399';
      ctx.fillText('v₁ = ' + Units.speed(c.v1) + ' ←', l1 + w1 / 2, ground - bh - 10);
      ctx.fillStyle = '#fb923c';
      ctx.fillText('→ v₂ = ' + Units.speed(c.v2), r2 + w2 / 2, ground - bh - 10);
    }

    ctx.fillStyle = '#aab4d4';
    ctx.font = '600 12px sans-serif';
    ctx.textAlign = 'center';
    const narrow = this.w < 520;
    const msg = gliding
      ? (narrow ? 'Ya sin resorte: velocidad constante' : 'El resorte ya soltó: sin fuerza, cada bloque sigue a velocidad constante (1ª ley)')
      : (narrow ? 'MISMA fuerza para los dos: ' + fmtTick(c.F) + ' N' : 'El resorte empuja a los dos con la MISMA fuerza (' + fmtTick(c.F) + ' N) durante ' + fmtTick(RecoilSim.PUSH) + ' s');
    ctx.fillText(msg, this.w / 2, 26);
  }

  arrowR(ctx, x, y, dx, dy, color, label) {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + dx, y + dy);
    ctx.stroke();
    const ang = Math.atan2(dy, dx);
    ctx.beginPath();
    ctx.moveTo(x + dx, y + dy);
    ctx.lineTo(x + dx - 10 * Math.cos(ang - 0.4), y + dy - 10 * Math.sin(ang - 0.4));
    ctx.lineTo(x + dx - 10 * Math.cos(ang + 0.4), y + dy - 10 * Math.sin(ang + 0.4));
    ctx.closePath();
    ctx.fill();
    if (label) {
      ctx.font = '700 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, x + dx / 2, y + dy / 2 - 8);
    }
  }
}

RecoilSim.PUSH = 0.5; // segundos que dura el empujón del resorte
