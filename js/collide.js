class CollisionSim {
  constructor(opts) {
    this.opts = opts;
    this.canvas = document.getElementById(opts.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.tMax = opts.tMax || 12;
    this.vBEl = document.getElementById(opts.vB);
    this.aBEl = document.getElementById(opts.aB);
    this.tEl = document.getElementById(opts.tOut);
    this.gapEl = document.getElementById(opts.gapOut);
    this.vBOut = document.getElementById(opts.vBOut);
    this.playBtn = document.getElementById(opts.playBtn);
    this.resetBtn = document.getElementById(opts.resetBtn);

    this.t = 0;
    this.running = false;
    this.finished = false;
    this.crashed = false;
    this.hist = [];
    this.raf = null;
    this.lastFrame = null;

    this.playBtn.addEventListener('click', () => this.toggle());
    this.resetBtn.addEventListener('click', () => this.reset());
    [this.vBEl, this.aBEl].forEach((el) => el.addEventListener('input', () => this.onInput()));
    window.addEventListener('resize', () => this.fit());
    window.addEventListener('unitschange', () => { this.updateOut(); this.draw(); });

    this.fit();
    this.onInput();
  }

  scenario() {
    return {
      xA: this.opts.xA0,
      vA: this.opts.vA,
      vB: parseFloat(this.vBEl.value),
      aB: parseFloat(this.aBEl.value),
    };
  }

  fit() {
    const dpr = window.devicePixelRatio || 1;
    const w = this.canvas.clientWidth || 640;
    this.h = 380;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.canvas.style.height = this.h + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.w = w;
    this.draw();
  }

  // Posiciones en metros: xB = parachoques DELANTERO de B, xA = parachoques TRASERO de A.
  // Así la separación xA − xB es la distancia real entre los dos carros.
  xToPx(x) {
    const pad = 14 + 40;
    return pad + (x / 100) * (this.w - pad * 2);
  }

  // Tiempo en que B se detiene (los frenos no lo hacen retroceder).
  stopTime(s) {
    return s.aB < 0 ? s.vB / -s.aB : Infinity;
  }

  xAAt(t, s) {
    return s.xA + s.vA * t;
  }

  xBAt(t, s) {
    const tt = Math.min(t, this.stopTime(s));
    return s.vB * tt + 0.5 * s.aB * tt * tt;
  }

  vBAt(t, s) {
    return t >= this.stopTime(s) ? 0 : s.vB + s.aB * t;
  }

  gapAt(t, s) {
    return this.xAAt(t, s) - this.xBAt(t, s);
  }

  setEnabled(on) {
    this.vBEl.disabled = !on;
    this.aBEl.disabled = !on;
    this.playBtn.disabled = !on;
  }

  lock() { this.setEnabled(false); this.playBtn.dataset.locked = '1'; }

  unlock() { delete this.playBtn.dataset.locked; this.setEnabled(true); }

  onInput() {
    if (this.running) return;
    this.t = 0;
    this.finished = false;
    this.crashed = false;
    this._stopped = false;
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
    } else if (this.raf) cancelAnimationFrame(this.raf);
  }

  reset() {
    this.running = false;
    this.finished = false;
    this.crashed = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.playBtn.textContent = '▶ Iniciar';
    this.onInput();
  }

  frame(now) {
    if (!this.running) return;
    const dt = Math.max(0, Math.min((now - this.lastFrame) / 1000, 0.05));
    this.lastFrame = now;
    this.t += dt;
    const s = this.scenario();
    const xA = this.xAAt(this.t, s);
    const xB = this.xBAt(this.t, s);
    this.hist.push([this.t, xA, xB]);

    // Aviso único cuando B termina de frenar (para comparar con la predicción).
    const ts = this.stopTime(s);
    if (!this._stopped && this.t >= ts && xB < xA) {
      this._stopped = true;
      if (this.opts.onStop) this.opts.onStop(this.xBAt(ts, s));
    }

    if (xB >= xA) {
      this.crashed = true;
      this.stop();
      this.draw();
      if (this.opts.onFinish) this.opts.onFinish('crash', this.hist);
      return;
    }
    if (this.t >= this.tMax) {
      this.stop();
      this.draw();
      if (this.opts.onFinish) this.opts.onFinish('safe', this.hist);
      return;
    }
    this.updateOut();
    this.draw();
    this.raf = requestAnimationFrame((n) => this.frame(n));
  }

  stop() {
    this.running = false;
    this.finished = true;
    this.playBtn.textContent = '🔁 Reiniciar';
    this.updateOut();
  }

  updateOut() {
    const s = this.scenario();
    const gap = this.gapAt(this.t, s);
    if (this.tEl) this.tEl.textContent = fmt(this.t, 's');
    if (this.gapEl) this.gapEl.textContent = fmtTick(Math.max(0, gap)) + ' m';
    if (this.vBOut) {
      this.vBOut.textContent = Units.speed(this.vBAt(this.t, s));
    }
  }

  draw() {
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0f1220';
    ctx.fillRect(0, 0, w, h);

    this.drawTrack(ctx, w);
    this.drawGapGraph(ctx, w, h);
  }

  drawTrack(ctx, w) {
    const ground = 96;
    const s = this.scenario();
    const xA = this.xAAt(this.t, s);
    const xB = this.xBAt(this.t, s);
    const gap = xA - xB;
    const bw = 40;

    ctx.strokeStyle = '#3b4266';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, ground);
    ctx.lineTo(w - 14, ground);
    ctx.stroke();

    ctx.fillStyle = '#8892b0';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    for (let m = 0; m <= 100; m += 10) {
      const px = this.xToPx(m);
      ctx.beginPath();
      ctx.moveTo(px, ground);
      ctx.lineTo(px, ground - 6);
      ctx.stroke();
      if (m % 20 === 0) ctx.fillText(m, px, ground + 14);
    }

    if (this.crashed) {
      const cx = this.xToPx(Math.min(xA, 100));
      ctx.font = '26px sans-serif';
      ctx.fillText('💥', cx, ground - 26);
    } else if (gap > 0 && gap < 30) {
      const ax = this.xToPx(xB);
      const bx = this.xToPx(xA);
      ctx.strokeStyle = gap < 10 ? '#f87171' : '#facc15';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(ax, ground - 30);
      ctx.lineTo(bx, ground - 30);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = gap < 10 ? '#f87171' : '#facc15';
      ctx.font = '700 12px sans-serif';
      ctx.fillText('⚠ ' + fmtTick(gap) + ' m', (ax + bx) / 2, ground - 38);
    }

    // A se dibuja hacia adelante desde su parachoques trasero; B hacia atrás desde el delantero.
    this.drawCart(ctx, this.xToPx(Math.min(xA, 100)) + bw / 2, ground, '#22d3ee', 'A', '#04303c');
    this.drawCart(ctx, this.xToPx(Math.min(xB, 100)) - bw / 2, ground, '#a78bfa', 'B', '#241d52');
  }

  drawCart(ctx, cx, ground, body, tag, textColor) {
    const bw = 40;
    const bh = 22;
    const bx = cx - bw / 2;
    const by = ground - bh - 8;
    ctx.fillStyle = body;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = textColor;
    ctx.font = '700 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tag, cx, by + 16);
    ctx.fillStyle = '#1c2130';
    ctx.strokeStyle = '#cbd5e1';
    [-bw / 3, bw / 3].forEach((off) => {
      ctx.beginPath();
      ctx.arc(cx + off, ground - 6, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  drawGapGraph(ctx, w, h) {
    const ox = 10;
    const oy = 140;
    const pl = 48;
    const pb = 22;
    const gw = w - ox - pl - 14;
    const gh = h - oy - 24 - pb;
    const gy = oy + 20;
    const yMax = 100;
    const yMin = 0;
    const yToPx = (v) => gy + gh - ((v - yMin) / (yMax - yMin)) * gh;
    const tToPx = (t) => ox + pl + (t / this.tMax) * gw;

    ctx.strokeStyle = '#262b44';
    ctx.lineWidth = 1;
    for (let t = 0; t <= this.tMax; t += 5) {
      ctx.beginPath();
      ctx.moveTo(tToPx(t), gy);
      ctx.lineTo(tToPx(t), gy + gh);
      ctx.stroke();
    }
    for (let v = 0; v <= yMax; v += 20) {
      ctx.beginPath();
      ctx.moveTo(ox + pl, yToPx(v));
      ctx.lineTo(ox + pl + gw, yToPx(v));
      ctx.stroke();
    }

    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#aab4d4';
    ctx.font = '600 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('posición x (m)', ox + 2, oy + 8);
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('100', ox + pl - 7, gy);
    ctx.fillText('50', ox + pl - 7, yToPx(50));
    ctx.fillText('0', ox + pl - 7, gy + gh);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let t = 0; t <= this.tMax + 0.001; t += 5) {
      ctx.fillText(t + ' s', tToPx(t), gy + gh + 6);
    }
    ctx.textBaseline = 'alphabetic';

    const series = [
      { key: 1, color: '#22d3ee' },
      { key: 2, color: '#a78bfa' },
    ];
    for (const s of series) {
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      let started = false;
      for (const p of this.hist) {
        const py = yToPx(Math.max(0, Math.min(100, p[s.key])));
        if (!started) { ctx.moveTo(tToPx(p[0]), py); started = true; }
        else ctx.lineTo(tToPx(p[0]), py);
      }
      if (started) ctx.stroke();
    }

    const lg = (x, y, color, tag) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#aab4d4';
      ctx.font = '700 12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(tag, x + 9, y + 4);
    };
    lg(ox + pl + 8, gy + 12, '#22d3ee', 'Carro A (adelante)');
    lg(ox + pl + 140, gy + 12, '#a78bfa', 'Carro B (frena)');
  }
}
