// Laboratorio "El cruce": dos carros en calles perpendiculares, ambos en MRU.
// El carro A (dado) va hacia el este; tú eliges la velocidad del carro B, que va hacia el norte.
// Un carro ocupa el cruce desde que su frente entra (t = d ÷ v) hasta que su cola sale
// (t = (d + W + L) ÷ v). Si esos dos intervalos de tiempo se enciman, chocan.
class IntersectionSim {
  constructor(opts) {
    this.opts = opts;
    this.canvas = document.getElementById(opts.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.vBEl = document.getElementById(opts.vB);
    this.playBtn = document.getElementById(opts.playBtn);
    this.resetBtn = document.getElementById(opts.resetBtn);
    this.out = {
      t: document.getElementById(opts.tOut),
      a: document.getElementById(opts.aOut),
      b: document.getElementById(opts.bOut),
      r: document.getElementById(opts.resultOut),
    };
    this.W = 8; // ancho de cada calle = tamaño del cruce (m)
    this.L = 4.5; // largo de un carro (m)
    this.scenario = { dA: 40, vA: 10, dB: 30, ...(opts.scenario || {}) };
    this.showB = false; // la ventana de B se muestra después de la primera corrida
    this.t = 0;
    this.running = false;
    this.finished = false;
    this.result = null;

    this.playBtn.addEventListener('click', () => this.toggle());
    this.resetBtn.addEventListener('click', () => this.reset());
    this.vBEl.addEventListener('input', () => this.onInput());
    window.addEventListener('resize', () => this.fit());
    window.addEventListener('unitschange', () => { this.updateOut(); this.draw(); });
    this.fit();
    this.onInput();
  }

  vB() { return parseFloat(this.vBEl.value); }

  windowOf(d, v) {
    return { tin: d / v, tout: (d + this.W + this.L) / v };
  }

  windows() {
    const s = this.scenario;
    return { A: this.windowOf(s.dA, s.vA), B: this.windowOf(s.dB, this.vB()) };
  }

  // Instante del choque (el segundo carro entra mientras el otro sigue adentro), o null.
  crashTime() {
    const { A, B } = this.windows();
    const start = Math.max(A.tin, B.tin);
    return start < Math.min(A.tout, B.tout) ? start : null;
  }

  // Margen en segundos entre las dos ventanas (positivo = no se encimaron).
  margin() {
    const { A, B } = this.windows();
    return Math.max(A.tin - B.tout, B.tin - A.tout);
  }

  setScenario(s) {
    this.scenario = { ...this.scenario, ...s };
    this.showB = false;
    this.reset();
  }

  setEnabled(on) { this.vBEl.disabled = !on; this.playBtn.disabled = !on; }
  lock() { this.setEnabled(false); this.playBtn.dataset.locked = '1'; this.updateOut(); this.draw(); }
  unlock() { delete this.playBtn.dataset.locked; this.setEnabled(true); this.updateOut(); this.draw(); }

  onInput() {
    if (this.running) return;
    this.t = 0;
    this.finished = false;
    this.result = null;
    this._aIn = false;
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
    } else cancelAnimationFrame(this.raf);
  }

  reset() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.playBtn.textContent = '▶ Iniciar';
    this.onInput();
  }

  frame(now) {
    if (!this.running) return;
    const dt = Math.max(0, Math.min((now - this.lastFrame) / 1000, 0.05));
    this.lastFrame = now;
    this.t += dt;
    const crash = this.crashTime();
    const { A, B } = this.windows();
    // Aviso único cuando el frente de A entra al cruce (para comparar con la predicción).
    if (!this._aIn && this.t >= A.tin) {
      this._aIn = true;
      if (this.opts.onAEnter) this.opts.onAEnter(A.tin);
    }
    if (crash !== null && this.t >= crash) {
      this.t = crash;
      this.finish({ type: 'crash' });
      return;
    }
    if (this.t >= Math.max(A.tout, B.tout) + 0.5) {
      this.finish({ type: 'safe', margin: this.margin(), first: A.tin < B.tin ? 'A' : 'B' });
      return;
    }
    this.updateOut();
    this.draw();
    this.raf = requestAnimationFrame((n) => this.frame(n));
  }

  finish(result) {
    this.running = false;
    this.finished = true;
    this.result = result;
    this.showB = true;
    this.playBtn.textContent = '🔁 Reiniciar';
    this.updateOut();
    this.draw();
    if (this.opts.onFinish) this.opts.onFinish(result);
  }

  updateOut() {
    const { A, B } = this.windows();
    const win = (x) => `${fmtTick(x.tin)} – ${fmtTick(x.tout)} s`;
    if (this.out.t) this.out.t.textContent = fmt(this.t, 's');
    if (this.out.a) this.out.a.textContent = this.playBtn.dataset.locked ? '🔒' : win(A);
    if (this.out.b) this.out.b.textContent = this.showB ? win(B) : '? (tras correr)';
    if (this.out.r) {
      const r = this.result;
      this.out.r.textContent = !r ? '—' : r.type === 'crash' ? '💥 ¡Choque!' : `✅ Pasó ${r.first} primero`;
      this.out.r.style.color = !r ? '' : r.type === 'crash' ? '#f87171' : '#4ade80';
    }
  }

  fit() {
    const dpr = window.devicePixelRatio || 1;
    const w = this.canvas.clientWidth || 640;
    this.w = w;
    this.h = 430;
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
    this.drawMap(ctx, 300);
    this.drawTimeline(ctx, 310, h - 310);
  }

  // Vista desde arriba: el cruce cerca de la esquina superior derecha.
  drawMap(ctx, mapH) {
    const { w } = this;
    const s = this.scenario;
    const cx = w * 0.62;
    const cy = 70;
    const k = Math.min((cx - 14) / (s.dA + this.W / 2 + 4), (mapH - cy - 14) / (s.dB + this.W / 2 + 4)); // px por m
    const half = (this.W / 2) * k;

    ctx.fillStyle = '#1b2340';
    ctx.fillRect(0, cy - half, w, 2 * half);
    ctx.fillRect(cx - half, 0, 2 * half, mapH);
    ctx.fillStyle = '#26305a';
    ctx.fillRect(cx - half, cy - half, 2 * half, 2 * half);
    // Paso de cebra en la entrada de cada carro.
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = -3; i <= 3; i++) {
      ctx.fillRect(cx - half - 6, cy + i * (half / 3.5) - 1.5, 4, 3);
      ctx.fillRect(cx + i * (half / 3.5) - 1.5, cy + half + 2, 3, 4);
    }

    // Frentes: A avanza en x desde la izquierda, B sube en y desde abajo.
    const pA = -s.dA + s.vA * this.t; // metros pasados la entrada del cruce
    const pB = -s.dB + this.vB() * this.t;
    const ax = cx - half + pA * k;
    const by = cy + half - pB * k;
    const len = this.L * k;
    const wid = Math.max(6, 2 * k);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#fff';
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.roundRect(ax - len, cy - wid / 2 - half / 2, len, wid, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#a78bfa';
    ctx.beginPath();
    ctx.roundRect(cx + half / 2 - wid / 2, by, wid, len, 3);
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#22d3ee';
    ctx.fillText('A →', Math.max(24, ax - len / 2), cy - half - 8);
    ctx.fillStyle = '#a78bfa';
    ctx.fillText('B ↑', cx + half + 22, Math.min(mapH - 8, by + len / 2));

    if (this.result && this.result.type === 'crash') {
      ctx.font = '30px sans-serif';
      ctx.fillText('💥', cx, cy + 10);
    }

    ctx.fillStyle = '#aab4d4';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`A: ${fmtTick(s.dA)} m del cruce, ${Units.speed(s.vA)}`, 10, mapH - 24);
    ctx.fillText(`B: ${fmtTick(s.dB)} m del cruce, ${Units.speed(this.vB())}`, 10, mapH - 8);
  }

  // Línea de tiempo: cuándo está cada carro DENTRO del cruce.
  drawTimeline(ctx, oy, th) {
    const { w } = this;
    const { A, B } = this.windows();
    const locked = !!this.playBtn.dataset.locked;
    const tMax = Math.max(8, Math.ceil(Math.max(A.tout, this.showB ? B.tout : 0) + 1));
    const gx = 60;
    const gw = w - gx - 14;
    const tx = (t) => gx + (Math.min(t, tMax) / tMax) * gw;
    const rowA = oy + 26;
    const rowB = oy + 56;

    ctx.fillStyle = '#aab4d4';
    ctx.font = '600 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('¿Cuándo está cada carro dentro del cruce?', 10, oy + 10);
    ctx.strokeStyle = '#262b44';
    ctx.lineWidth = 1;
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    for (let t = 0; t <= tMax; t++) {
      ctx.beginPath();
      ctx.moveTo(tx(t), rowA - 10);
      ctx.lineTo(tx(t), rowB + 12);
      ctx.stroke();
      if (t % 2 === 0) ctx.fillText(t + ' s', tx(t), rowB + 26);
    }
    ctx.textAlign = 'right';
    ctx.fillStyle = '#22d3ee';
    ctx.fillText('A', gx - 10, rowA + 4);
    ctx.fillStyle = '#a78bfa';
    ctx.fillText('B', gx - 10, rowB + 4);

    const bar = (win, y, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(tx(win.tin), y - 8, Math.max(2, tx(win.tout) - tx(win.tin)), 16, 4);
      ctx.fill();
    };
    if (!locked) bar(A, rowA, 'rgba(34, 211, 238, 0.75)');
    if (this.showB) {
      bar(B, rowB, 'rgba(167, 139, 250, 0.8)');
      const o1 = Math.max(A.tin, B.tin);
      const o2 = Math.min(A.tout, B.tout);
      if (o1 < o2) {
        ctx.fillStyle = 'rgba(248, 113, 113, 0.45)';
        ctx.fillRect(tx(o1), rowA - 10, tx(o2) - tx(o1), rowB - rowA + 20);
      }
    } else {
      ctx.fillStyle = '#5a6478';
      ctx.textAlign = 'left';
      ctx.fillText(locked ? '🔒 Responde la predicción' : '¿Dónde quedará la barra de B? Corre para verla', gx + 4, rowB + 4);
    }
    // Cursor del tiempo actual.
    if (this.t > 0) {
      ctx.strokeStyle = '#fff';
      ctx.beginPath();
      ctx.moveTo(tx(this.t), rowA - 12);
      ctx.lineTo(tx(this.t), rowB + 12);
      ctx.stroke();
    }
  }
}
