class Playground {
  constructor(opts) {
    this.opts = opts;
    this.canvas = document.getElementById(opts.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.trackMax = opts.trackMax || 100;
    this.tMax = opts.tMax || 20;
    this.x0El = document.getElementById(opts.x0);
    this.v0El = document.getElementById(opts.v0);
    this.aEl = opts.a ? document.getElementById(opts.a) : null;
    this.tEl = document.getElementById(opts.tOut);
    this.xEl = document.getElementById(opts.xOut);
    this.vEl = document.getElementById(opts.vOut);
    this.aOutEl = opts.aOut ? document.getElementById(opts.aOut) : null;
    this.playBtn = document.getElementById(opts.playBtn);
    this.resetBtn = document.getElementById(opts.resetBtn);

    this.t = 0;
    this.x = 0;
    this.v = 0;
    this.running = false;
    this.finished = false;
    this.lastFrame = null;
    this.raf = null;
    this.hist = [];

    this.playBtn.addEventListener('click', () => this.toggle());
    this.resetBtn.addEventListener('click', () => this.reset());
    [this.x0El, this.v0El, this.aEl].forEach((el) => {
      if (el) el.addEventListener('input', () => this.onInput());
    });
    window.addEventListener('resize', () => this.fit());
    window.addEventListener('unitschange', () => { this.updateOut(); this.draw(); });

    this.fit();
    this.onInput();
  }

  params() {
    const x0 = this.x0El ? parseFloat(this.x0El.value) : 0;
    const v0 = parseFloat(this.v0El.value);
    const a = this.aEl ? parseFloat(this.aEl.value) : 0;
    return { x0, v0, a };
  }

  posAt(t) {
    const { x0, v0, a } = this.params();
    return x0 + v0 * t + 0.5 * a * t * t;
  }

  velAt(t) {
    const { v0, a } = this.params();
    return v0 + a * t;
  }

  setEnabled(on) {
    [this.x0El, this.v0El, this.aEl].forEach((el) => { if (el) el.disabled = !on; });
    this.playBtn.disabled = !on;
  }

  lock() {
    this.lockUntil();
  }

  lockUntil(unlockFn) {
    this.setEnabled(false);
    this.playBtn.dataset.locked = '1';
    this._unlockFn = unlockFn;
  }

  unlock() {
    delete this.playBtn.dataset.locked;
    this.setEnabled(true);
  }

  onInput() {
    if (this.running) return;
    this.t = 0;
    this.x = this.params().x0;
    this.v = this.velAt(0);
    this.finished = false;
    this._watched = false;
    this.hist = [];
    this.updateOut();
    this.draw();
  }

  toggle() {
    if (this.playBtn.dataset.locked) return;
    if (this.finished) { this.reset(); return; }
    this.running = !this.running;
    this.playBtn.textContent = this.running ? '⏸ Pausar' : '▶ Iniciar';
    if (this.running) {
      this.lastFrame = performance.now();
      this.raf = requestAnimationFrame((n) => this.frame(n));
    } else if (this.raf) {
      cancelAnimationFrame(this.raf);
    }
  }

  reset() {
    this.running = false;
    this.finished = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.playBtn.textContent = '▶ Iniciar';
    this.onInput();
  }

  frame(now) {
    if (!this.running) return;
    const dt = Math.max(0, Math.min((now - this.lastFrame) / 1000, 0.05));
    this.lastFrame = now;
    this.t += dt;
    this.x = this.posAt(this.t);
    this.v = this.velAt(this.t);
    this.hist.push([this.t, this.x, this.v]);

    // Aviso único al cruzar un instante dado (para comparar con la predicción).
    if (this.opts.watchT != null && !this._watched && this.t >= this.opts.watchT) {
      this._watched = true;
      if (this.opts.onWatch) this.opts.onWatch(this.posAt(this.opts.watchT), this.velAt(this.opts.watchT));
    }

    if (this.t >= this.tMax || this.x < 0 || this.x > this.trackMax) {
      this.t = Math.min(this.t, this.tMax);
      this.x = Math.max(0, Math.min(this.trackMax, this.x));
      this.x = this.posAt(this.t);
      this.running = false;
      this.finished = true;
      this.playBtn.textContent = '🔁 Reiniciar';
      this.updateOut();
      this.draw();
      if (this.opts.onFinish) this.opts.onFinish(this.x, this.t);
      return;
    }
    this.updateOut();
    this.draw();
    this.raf = requestAnimationFrame((n) => this.frame(n));
  }

  updateOut() {
    if (this.tEl) this.tEl.textContent = fmt(this.t, 's');
    if (this.xEl) this.xEl.textContent = fmt(this.x, 'm');
    if (this.vEl) this.vEl.textContent = Units.speed(this.v);
    if (this.aOutEl) this.aOutEl.textContent = fmt(this.params().a, 'm/s²');
  }

  fit() {
    const dpr = window.devicePixelRatio || 1;
    const w = this.canvas.clientWidth || 640;
    this.mobile = w < 640;
    this.h = this.mobile ? 560 : 420;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.canvas.style.height = this.h + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw();
  }

  xToPx(x, w) {
    const pad = 14;
    return pad + (x / this.trackMax) * (w - pad * 2);
  }

  draw() {
    const ctx = this.ctx;
    const w = this.canvas.clientWidth || this.canvas.width;
    const h = this.h;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0f1220';
    ctx.fillRect(0, 0, w, h);

    this.drawTrack(ctx, w);

    const gap = 12;
    const top = 128;
    if (this.mobile) {
      const gh = (h - top - gap * 2) / 2;
      this.drawGraph(ctx, 8, top, w - 16, gh, 'x', '#4ade80', 'x (m)');
      this.drawGraph(ctx, 8, top + gh + gap, w - 16, gh, 'v', '#f472b6', `v (${Units.speedUnit()})`);
    } else {
      const gw = (w - 24) / 2;
      const gh = h - top - 12;
      this.drawGraph(ctx, 8, top, gw, gh, 'x', '#4ade80', 'x (m)');
      this.drawGraph(ctx, 16 + gw, top, gw, gh, 'v', '#f472b6', `v (${Units.speedUnit()})`);
    }
  }

  drawTrack(ctx, w) {
    const ground = 104;
    ctx.strokeStyle = '#3b4266';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, ground);
    ctx.lineTo(w - 14, ground);
    ctx.stroke();

    ctx.fillStyle = '#8892b0';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    for (let m = 0; m <= this.trackMax; m += 10) {
      const px = this.xToPx(m, w);
      ctx.beginPath();
      ctx.moveTo(px, ground);
      ctx.lineTo(px, ground - 6);
      ctx.stroke();
      if (m % 20 === 0) ctx.fillText(m, px, ground + 14);
    }

    if (this.opts.ghost && !this.running) {
      const gx = this.xToPx(Math.max(0, Math.min(this.trackMax, this.posAt(this.opts.ghost.t))), w);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(gx, ground);
      ctx.lineTo(gx, ground - 46);
      ctx.stroke();
      ctx.setLineDash([]);
      this.drawCart(ctx, gx, ground, 'rgba(255,255,255,0.25)', 'rgba(255,255,255,0.6)');
    }

    if (this.opts.goal != null) {
      const fx = this.xToPx(this.opts.goal, w);
      ctx.fillStyle = '#facc15';
      ctx.font = '18px sans-serif';
      ctx.fillText('🚩', fx, ground - 34);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fx, ground);
      ctx.lineTo(fx, ground - 30);
      ctx.stroke();
    }

    const cx = this.xToPx(this.x, w);
    this.drawCart(ctx, cx, ground, '#a78bfa', '#fff');
  }

  drawCart(ctx, cx, ground, body, stroke) {
    const bw = 38;
    const bh = 20;
    const bx = cx - bw / 2;
    const by = ground - bh - 8;
    ctx.fillStyle = body;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1c2130';
    ctx.strokeStyle = '#cbd5e1';
    [-bw / 3, bw / 3].forEach((off) => {
      ctx.beginPath();
      ctx.arc(cx + off, ground - 6, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.fillStyle = stroke;
    ctx.beginPath();
    ctx.moveTo(bx + 3, by);
    ctx.lineTo(bx + 3, by - 12);
    ctx.lineTo(bx + 15, by - 8);
    ctx.closePath();
    ctx.fill();
  }

  drawGraph(ctx, ox, oy, w, h, kind, color, label) {
    const pl = 48;
    const pb = 22;
    const gw = w - pl - 10;
    const gh = h - 20 - pb;
    const gy = oy + 20;

    let yMin, yMax, yTick;
    if (kind === 'x') {
      yMin = 0;
      yMax = this.trackMax;
      yTick = 20;
    } else {
      const vA = Units.speedVal(this.velAt(0));
      const vB = Units.speedVal(this.velAt(this.tMax));
      const pad = Units.speedVal(2);
      yMin = Math.min(0, vA, vB) - pad;
      yMax = Math.max(0, vA, vB) + pad;
      const range = yMax - yMin;
      yTick = Math.max(5, Math.round(range / 4 / 5) * 5);
      if (yTick < 5) yTick = 5;
    }
    const yToPx = (val) => gy + gh - ((val - yMin) / (yMax - yMin)) * gh;
    const tToPx = (t) => ox + pl + (t / this.tMax) * gw;

    ctx.strokeStyle = '#262b44';
    ctx.lineWidth = 1;
    for (let t = 0; t <= this.tMax; t += 5) {
      const px = tToPx(t);
      ctx.beginPath();
      ctx.moveTo(px, gy);
      ctx.lineTo(px, gy + gh);
      ctx.stroke();
    }
    for (let val = Math.ceil(yMin / yTick) * yTick; val <= yMax; val += yTick) {
      const py = yToPx(val);
      ctx.beginPath();
      ctx.moveTo(ox + pl, py);
      ctx.lineTo(ox + pl + gw, py);
      ctx.stroke();
    }

    if (yMin < 0 && yMax > 0) {
      ctx.strokeStyle = '#4a5375';
      ctx.beginPath();
      ctx.moveTo(ox + pl, yToPx(0));
      ctx.lineTo(ox + pl + gw, yToPx(0));
      ctx.stroke();
    }

    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#aab4d4';
    ctx.font = '600 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, ox + 2, oy + 8);
    ctx.textAlign = 'right';
    ctx.font = '11px sans-serif';
    const yMid = (yMin + yMax) / 2;
    ctx.fillText(fmtTick(yMax), ox + pl - 7, gy);
    ctx.fillText(fmtTick(yMid), ox + pl - 7, yToPx(yMid));
    ctx.fillText(fmtTick(yMin), ox + pl - 7, gy + gh);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let t = 0; t <= this.tMax + 0.001; t += 5) {
      ctx.fillText(t + ' s', tToPx(t), gy + gh + 6);
    }
    ctx.textBaseline = 'alphabetic';

    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    let started = false;
    const conv = (val) => (kind === 'x' ? val : Units.speedVal(val));
    for (const p of this.hist) {
      const val = conv(kind === 'x' ? p[1] : p[2]);
      const px = tToPx(p[0]);
      const py = yToPx(Math.max(yMin, Math.min(yMax, val)));
      if (!started) { ctx.moveTo(px, py); started = true; }
      else ctx.lineTo(px, py);
    }
    if (started) ctx.stroke();

    if (started) {
      const last = this.hist[this.hist.length - 1];
      const val = conv(kind === 'x' ? last[1] : last[2]);
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(tToPx(last[0]), yToPx(Math.max(yMin, Math.min(yMax, val))), 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
