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
      msg: document.getElementById(opts.msgOut),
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

  // Rangos de velocidad de B que funcionan: pasar ANTES (salir antes de que A entre)
  // o DESPUÉS (entrar cuando A ya salió).
  advice() {
    const s = this.scenario;
    const { A } = this.windows();
    return {
      before: (s.dB + this.W + this.L) / A.tin, // B necesita MÁS que esto
      after: s.dB / A.tout, // o MENOS que esto
      max: parseFloat(this.vBEl.max),
      min: parseFloat(this.vBEl.min),
    };
  }

  explain(result) {
    const { A, B } = this.windows();
    const ad = this.advice();
    const win = (x) => `de ${fmtTick(x.tin)} s a ${fmtTick(x.tout)} s`;
    if (result.type === 'safe') {
      return result.first === 'B'
        ? `✅ B pasó PRIMERO: salió del cruce a los ${fmtTick(B.tout)} s y A entró a los ${fmtTick(A.tin)} s (${fmtTick(result.margin)} s de margen).`
        : `✅ B esperó: entró al cruce a los ${fmtTick(B.tin)} s, cuando A ya había salido (a los ${fmtTick(A.tout)} s). Margen: ${fmtTick(result.margin)} s.`;
    }
    const before = ad.before <= ad.max ? `más de ${Units.speed(ad.before)}` : `más de ${Units.speed(ad.before)} (¡no alcanza, el máximo es ${Units.speed(ad.max)}!)`;
    const after = ad.after >= ad.min ? `menos de ${Units.speed(ad.after)}` : 'ir más lento que el mínimo (no se puede)';
    return `💥 B estuvo en el cruce ${win(B)} y A ${win(A)}: ¡al mismo tiempo! ` +
      `Para pasar ANTES que A, B necesita ${before}. Para pasar DESPUÉS, ${after}.`;
  }

  setScenario(s) {
    this.scenario = { ...this.scenario, ...s };
    this.showB = false;
    this.clearMsg();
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

  clearMsg() {
    if (this.out.msg) { this.out.msg.textContent = ''; this.out.msg.className = 'cr-msg'; }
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
    if (this.out.msg) {
      this.out.msg.textContent = this.explain(result);
      this.out.msg.className = 'cr-msg show ' + (result.type === 'crash' ? 'bad' : 'ok');
    }
    this.updateOut();
    this.draw();
    if (this.opts.onFinish) this.opts.onFinish(result);
  }

  updateOut() {
    const { A, B } = this.windows();
    const win = (x) => `${fmtTick(x.tin)} – ${fmtTick(x.tout)} s`;
    if (this.out.t) this.out.t.textContent = fmt(this.t, 's');
    if (this.out.a) this.out.a.textContent = this.playBtn.dataset.locked ? '🔒' : win(A);
    if (this.out.b) this.out.b.textContent = this.showB ? win(B) : '? (corre para ver)';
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
    this.h = 470;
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
    this.drawMap(ctx, 340);
    this.drawTimeline(ctx, 350, h - 350);
  }

  // Vista desde arriba: A llega por la izquierda, B por abajo; el cruce arriba a la derecha.
  drawMap(ctx, mapH) {
    const { w } = this;
    const s = this.scenario;
    const cx = w - 110;
    const cy = 78;
    const k = Math.min((cx - 40) / (s.dA + this.W / 2 + 6), (mapH - cy - 30) / (s.dB + this.W / 2 + 6)); // px por m
    const half = (this.W / 2) * k;
    const { A, B } = this.windows();
    const inA = this.t >= A.tin && this.t < A.tout;
    const inB = this.t >= B.tin && this.t < B.tout;

    // Calles y cruce (se pinta del color del carro que está adentro; rojo si están los dos).
    ctx.fillStyle = '#1b2340';
    ctx.fillRect(0, cy - half, w, 2 * half);
    ctx.fillRect(cx - half, 0, 2 * half, mapH);
    ctx.fillStyle = inA && inB ? 'rgba(248,113,113,0.6)' : inA ? 'rgba(34,211,238,0.35)' : inB ? 'rgba(167,139,250,0.4)' : '#2a3563';
    ctx.fillRect(cx - half, cy - half, 2 * half, 2 * half);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.setLineDash([5, 4]);
    ctx.strokeRect(cx - half, cy - half, 2 * half, 2 * half);
    ctx.setLineDash([]);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CRUCE', cx, cy + 4);

    // Posiciones de los frentes (metros pasada la entrada del cruce).
    const pA = -s.dA + s.vA * this.t;
    const pB = -s.dB + this.vB() * this.t;
    const ax = cx - half + pA * k;
    const by = cy + half - pB * k;
    const len = this.L * k;
    const wid = Math.max(9, 2 * k);
    const laneA = cy + half / 2; // A va por el carril de abajo (hacia la derecha)
    const laneB = cx + half / 2; // B va por el carril de la derecha (hacia arriba)

    // Cotas de distancia al inicio (antes de correr).
    if (this.t === 0) {
      ctx.strokeStyle = 'rgba(34,211,238,0.8)';
      ctx.fillStyle = '#22d3ee';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(ax + 2, laneA + wid);
      ctx.lineTo(cx - half, laneA + wid);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(167,139,250,0.85)';
      ctx.beginPath();
      ctx.moveTo(laneB + wid, by - 2);
      ctx.lineTo(laneB + wid, cy + half);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '700 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#22d3ee';
      ctx.fillText(`${fmtTick(s.dA)} m`, (ax + cx - half) / 2, laneA + wid + 16);
      ctx.fillStyle = '#a78bfa';
      ctx.textAlign = 'left';
      ctx.fillText(`${fmtTick(s.dB)} m`, laneB + wid + 6, (by + cy + half) / 2);
    }

    // Carros con su etiqueta y velocidad.
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#fff';
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.roundRect(ax - len, laneA - wid / 2, len, wid, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#a78bfa';
    ctx.beginPath();
    ctx.roundRect(laneB - wid / 2, by, wid, len, 3);
    ctx.fill();
    ctx.stroke();
    ctx.font = '700 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#22d3ee';
    ctx.fillText(`A → ${Units.speed(s.vA)}`, Math.max(54, Math.min(cx - half - 60, ax - len / 2)), laneA - wid / 2 - 30);
    ctx.fillStyle = '#a78bfa';
    ctx.textAlign = 'right';
    ctx.fillText(`B ↑ ${Units.speed(this.vB())}`, laneB - wid / 2 - 8, Math.min(mapH - 8, Math.max(cy + half + 40, by + len / 2 + 4)));

    if (this.result && this.result.type === 'crash') {
      ctx.font = '34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💥', cx, cy + 12);
    }

    ctx.fillStyle = '#aab4d4';
    ctx.font = '600 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(this.t > 0 ? `t = ${fmt(this.t, 's')}` : '🎯 Que B cruce sin chocar con A', 12, 22);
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
    ctx.fillText('¿Cuándo está cada carro DENTRO del cruce? Si las barras se enciman, chocan.', 10, oy + 10);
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

    const bar = (win, y, color, name) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(tx(win.tin), y - 9, Math.max(2, tx(win.tout) - tx(win.tin)), 18, 4);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 11px sans-serif';
      ctx.textAlign = tx(win.tout) > w - 150 ? 'right' : 'left';
      const lx = tx(win.tout) > w - 150 ? tx(win.tin) - 6 : tx(win.tout) + 6;
      ctx.fillText(`${name}: ${fmtTick(win.tin)} s → ${fmtTick(win.tout)} s`, lx, y + 4);
    };
    if (!locked) bar(A, rowA, 'rgba(34, 211, 238, 0.75)', 'A entra y sale');
    if (this.showB) {
      bar(B, rowB, 'rgba(167, 139, 250, 0.8)', 'B entra y sale');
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
