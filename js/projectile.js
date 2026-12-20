class ProjectileSim {
  constructor(opts) {
    this.opts = opts;
    this.canvas = document.getElementById(opts.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.gEl = opts.g ? document.getElementById(opts.g) : null;
    this.vEl = document.getElementById(opts.v);
    this.aEl = document.getElementById(opts.a);
    this.yEl = opts.y0 ? document.getElementById(opts.y0) : null;
    this.tEl = document.getElementById(opts.tOut);
    this.xEl = document.getElementById(opts.xOut);
    this.hEl = document.getElementById(opts.hOut);
    this.playBtn = document.getElementById(opts.playBtn);
    this.resetBtn = document.getElementById(opts.resetBtn);

    this.worldW = 170;
    this.worldH = 90;
    this.t = 0;
    this.running = false;
    this.finished = false;
    this.trail = [];
    this.raf = null;
    this.lastFrame = null;

    this.playBtn.addEventListener('click', () => this.toggle());
    this.resetBtn.addEventListener('click', () => this.reset());
    [this.vEl, this.aEl, this.yEl, this.gEl].forEach((el) => { if (el) el.addEventListener('input', () => this.onInput()); });
    window.addEventListener('resize', () => this.fit());

    this.fit();
    this.onInput();
  }

  g() { return this.gEl ? parseFloat(this.gEl.value) : 10; }
  v0() { return parseFloat(this.vEl.value); }
  ang() { return parseFloat(this.aEl.value) * Math.PI / 180; }
  y0() { return this.yEl ? parseFloat(this.yEl.value) : 0; }

  setEnabled(on) {
    [this.vEl, this.aEl, this.yEl, this.gEl].forEach((el) => { if (el) el.disabled = !on; });
    this.playBtn.disabled = !on;
  }
  lock() { this.setEnabled(false); this.playBtn.dataset.locked = '1'; this.draw(); }
  unlock() { delete this.playBtn.dataset.locked; this.setEnabled(true); this.draw(); }

  flightTime() {
    const g = this.g();
    const vy = this.v0() * Math.sin(this.ang());
    const y0 = this.y0();
    return (vy + Math.sqrt(vy * vy + 2 * g * y0)) / g;
  }
  reachX(t) { return this.v0() * Math.cos(this.ang()) * t; }
  reachY(t) { return this.y0() + this.v0() * Math.sin(this.ang()) * t - 0.5 * this.g() * t * t; }
  range() { return this.reachX(this.flightTime()); }
  maxH() {
    const vy = this.v0() * Math.sin(this.ang());
    return this.y0() + (vy * vy) / (2 * this.g());
  }

  onInput() {
    if (this.running) return;
    this.t = 0;
    this.finished = false;
    this.trail = [];
    this.updateOut();
    this.draw();
  }

  toggle() {
    if (this.playBtn.dataset.locked) return;
    if (this.finished) { this.reset(); return; }
    this.running = !this.running;
    this.playBtn.textContent = this.running ? '⏸ Pausar' : '🎯 ¡Fuego!';
    if (this.running) {
      this.lastFrame = performance.now();
      this.raf = requestAnimationFrame((n) => this.frame(n));
    } else if (this.raf) cancelAnimationFrame(this.raf);
  }

  reset() {
    this.running = false;
    this.finished = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.playBtn.textContent = '🎯 ¡Fuego!';
    this.onInput();
  }

  frame(now) {
    if (!this.running) return;
    const dt = Math.max(0, Math.min((now - this.lastFrame) / 1000, 0.05)) * this.speed();
    this.lastFrame = now;
    this.t += dt;
    let x = this.reachX(this.t);
    const y = this.reachY(this.t);

    if (y <= 0 && this.t > 0.1) {
      // Se usa el punto exacto de caída, no el del último fotograma (que ya pasó el suelo).
      this.t = this.flightTime();
      x = this.range();
      this.finished = true;
      this.running = false;
      this.playBtn.textContent = '🔁 Reiniciar';
      this.trail.push([x, 0]);
      this.updateOut();
      this.draw();
      if (this.opts.onFinish) this.opts.onFinish(x);
      return;
    }
    this.trail.push([x, y]);
    if (x > this.worldW) {
      this.finished = true;
      this.running = false;
      this.playBtn.textContent = '🔁 Reiniciar';
      this.updateOut();
      this.draw();
      if (this.opts.onFinish) this.opts.onFinish(x);
      return;
    }
    this.updateOut();
    this.draw();
    this.raf = requestAnimationFrame((n) => this.frame(n));
  }

  speed() {
    const R = Math.max(this.range(), 1);
    return R > 100 ? 2.2 : R > 50 ? 1.4 : 1;
  }

  updateOut() {
    const x = this.reachX(this.t);
    const y = Math.max(0, this.reachY(this.t));
    if (this.tEl) this.tEl.textContent = fmt(this.t, 's');
    if (this.xEl) this.xEl.textContent = fmtTick(x) + ' m';
    if (this.hEl) this.hEl.textContent = fmtTick(y) + ' m';
  }

  fit() {
    const dpr = window.devicePixelRatio || 1;
    const w = this.canvas.clientWidth || 640;
    this.h = w < 640 ? 340 : 380;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.canvas.style.height = this.h + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.w = w;
    this.draw();
  }

  sx(x) { return 46 + (x / this.worldW) * (this.w - 60); }
  sy(y) { return (this.h - 34) - (y / this.worldH) * (this.h - 62); }

  draw() {
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    ctx.clearRect(0, 0, w, h);
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#16213e');
    grad.addColorStop(1, '#0f1220');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const ground = this.sy(0);
    ctx.fillStyle = '#1b2340';
    ctx.fillRect(0, ground, w, h - ground);

    ctx.strokeStyle = '#2b3358';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#7f8cb5';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    for (let x = 0; x <= this.worldW; x += 20) {
      const px = this.sx(x);
      ctx.beginPath();
      ctx.moveTo(px, ground);
      ctx.lineTo(px, ground - 6);
      ctx.stroke();
      ctx.fillText(x, px, ground + 16);
    }
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let y = 0; y <= this.worldH; y += 30) {
      const py = this.sy(y);
      ctx.fillText(y, 40, py);
      if (y > 0) {
        ctx.beginPath();
        ctx.moveTo(46, py);
        ctx.lineTo(w - 10, py);
        ctx.stroke();
      }
    }
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#9fb0e0';
    ctx.font = '600 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('altura (m)', 4, 16);
    ctx.fillText('distancia (m)', w - 84, ground + 16);

    this.drawCannon(ctx);
    this.drawTarget(ctx, ground);
    this.drawGhost(ctx);

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    let started = false;
    for (const p of this.trail) {
      if (!started) { ctx.moveTo(this.sx(p[0]), this.sy(p[1])); started = true; }
      else ctx.lineTo(this.sx(p[0]), this.sy(p[1]));
    }
    if (started) ctx.stroke();

    const bx = this.reachX(this.t);
    const by = Math.max(0, this.reachY(this.t));
    if (this.running || this.finished) {
      const px = this.sx(Math.min(bx, this.worldW));
      const py = this.sy(by);
      const grd = ctx.createRadialGradient(px - 2, py - 2, 1, px, py, 8);
      grd.addColorStop(0, '#fff');
      grd.addColorStop(1, '#f59e0b');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(px, py, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawCannon(ctx) {
    const cx = this.sx(0);
    const ground = this.sy(0);
    const cy = this.sy(this.y0());
    if (cy < ground) {
      // Torre: el cañón dispara desde la altura inicial y₀.
      ctx.fillStyle = '#2b3358';
      ctx.strokeStyle = '#4a5375';
      ctx.lineWidth = 1.5;
      ctx.fillRect(cx - 12, cy, 24, ground - cy);
      ctx.strokeRect(cx - 12, cy, 24, ground - cy);
    }
    const ang = this.ang();
    const len = 26;
    ctx.save();
    ctx.translate(cx, cy - 6);
    ctx.rotate(-ang);
    ctx.fillStyle = '#6366f1';
    ctx.strokeStyle = '#c7d2fe';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(0, -6, len, 12, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#4f46e5';
    ctx.strokeStyle = '#c7d2fe';
    ctx.beginPath();
    ctx.arc(cx, cy - 6, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1c2130';
    ctx.beginPath();
    ctx.arc(cx, cy - 6, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  drawTarget(ctx, ground) {
    if (this.opts.target == null) return;
    const tx = this.sx(this.opts.target);
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tx, ground);
    ctx.lineTo(tx, ground - 22);
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🎯', tx, ground - 26);
    ctx.fillStyle = '#fca5a5';
    ctx.font = '700 11px sans-serif';
    ctx.fillText(fmtTick(this.opts.target) + ' m', tx, ground + 16);
  }

  drawGhost(ctx) {
    if (this.running || this.finished) return;
    // Sin trayectoria de ayuda mientras está bloqueado (revelaría la predicción) o si se pidió ocultarla.
    if (this.playBtn.dataset.locked || this.opts.hideGhost) return;
    const T = this.flightTime();
    ctx.strokeStyle = 'rgba(251,191,36,0.4)';
    ctx.setLineDash([4, 5]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const t = (i / 40) * T;
      const x = this.reachX(t);
      const y = Math.max(0, this.reachY(t));
      if (i === 0) ctx.moveTo(this.sx(x), this.sy(y));
      else ctx.lineTo(this.sx(x), this.sy(y));
    }
    ctx.stroke();
    ctx.setLineDash([]);
    const R = this.range();
    if (R <= this.worldW) {
      const rx = this.sx(R);
      ctx.fillStyle = 'rgba(251,191,36,0.6)';
      ctx.beginPath();
      ctx.arc(rx, this.sy(0), 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
