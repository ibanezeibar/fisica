// Laboratorio "Frena a tiempo": un carro ve un semáforo en rojo (o un muro) a D metros.
// Primero REACCIONA (sigue a velocidad constante durante t_r: MRU) y después FRENA con
// aceleración NEGATIVA a (el slider va de −9 a −2 m/s²) hasta parar (MRUA). Distancia total:
//   d = v·t_r + v² ÷ (2·|a|)
class StopSim {
  constructor(opts) {
    this.opts = opts;
    this.canvas = document.getElementById(opts.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.vEl = document.getElementById(opts.v);
    this.trEl = document.getElementById(opts.tr);
    this.aEl = document.getElementById(opts.a);
    this.playBtn = document.getElementById(opts.playBtn);
    this.resetBtn = document.getElementById(opts.resetBtn);
    this.out = {
      t: document.getElementById(opts.tOut),
      v: document.getElementById(opts.vOut),
      d: document.getElementById(opts.dOut),
      r: document.getElementById(opts.resultOut),
    };
    this.D = opts.D || 70; // distancia al semáforo / muro (m)
    this.obstacle = opts.obstacle || 'semaforo'; // semaforo | muro
    this.L = 4.5; // largo del carro (m)
    this.t = 0;
    this.running = false;
    this.finished = false;
    this.result = null;
    this.hist = [];

    this.playBtn.addEventListener('click', () => this.toggle());
    this.resetBtn.addEventListener('click', () => this.reset());
    [this.vEl, this.trEl, this.aEl].forEach((el) => el.addEventListener('input', () => this.onInput()));
    window.addEventListener('resize', () => this.fit());
    window.addEventListener('unitschange', () => { this.updateOut(); this.draw(); });
    this.fit();
    this.onInput();
  }

  p() {
    // a se guarda como magnitud del frenado (el slider es negativo: frenar = aceleración negativa).
    return { v: parseFloat(this.vEl.value), tr: parseFloat(this.trEl.value), a: Math.abs(parseFloat(this.aEl.value)) };
  }

  // Tiempo total hasta parar y distancias de cada fase.
  plan() {
    const { v, tr, a } = this.p();
    const dr = v * tr;
    const db = (v * v) / (2 * a);
    return { v, tr, a, dr, db, d: dr + db, ts: tr + v / a };
  }

  posAt(t) {
    const { v, tr, a, ts, d } = this.plan();
    if (t <= tr) return v * t;
    if (t >= ts) return d;
    const tb = t - tr;
    return v * tr + v * tb - 0.5 * a * tb * tb;
  }

  velAt(t) {
    const { v, tr, a, ts } = this.plan();
    if (t <= tr) return v;
    if (t >= ts) return 0;
    return v - a * (t - tr);
  }

  // Momento en que el frente del carro llega al obstáculo (o null si para antes).
  hitTime() {
    const { v, tr, a, d } = this.plan();
    if (d < this.D) return null;
    if (v * tr >= this.D) return this.D / v;
    // v·tr + v·tb − ½a·tb² = D  →  resolver tb
    const c = this.D - v * tr;
    const tb = (v - Math.sqrt(v * v - 2 * a * c)) / a;
    return tr + tb;
  }

  setEnabled(on) {
    [this.vEl, this.trEl, this.aEl].forEach((el) => { el.disabled = !on; });
    this.playBtn.disabled = !on;
  }
  lock() { this.setEnabled(false); this.playBtn.dataset.locked = '1'; }
  unlock() { delete this.playBtn.dataset.locked; this.setEnabled(true); }

  onInput() {
    if (this.running) return;
    this.t = 0;
    this.finished = false;
    this.result = null;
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
    const pl = this.plan();
    const hit = this.obstacle === 'muro' ? this.hitTime() : null;

    if (hit !== null && this.t >= hit) {
      this.t = hit;
      this.finish({ type: 'crash', vImpact: this.velAt(hit), pl });
      return;
    }
    if (this.t >= pl.ts) {
      this.t = pl.ts;
      const margin = this.D - pl.d;
      this.finish({ type: margin >= 0 ? 'stopped' : 'passed', margin, pl });
      return;
    }
    this.hist.push([this.t, this.velAt(this.t)]);
    this.updateOut();
    this.draw();
    this.raf = requestAnimationFrame((n) => this.frame(n));
  }

  finish(result) {
    this.hist.push([this.t, this.velAt(this.t)]);
    this.running = false;
    this.finished = true;
    this.result = result;
    this.playBtn.textContent = '🔁 Reiniciar';
    this.updateOut();
    this.draw();
    if (this.opts.onFinish) this.opts.onFinish(result);
  }

  updateOut() {
    const pl = this.plan();
    if (this.out.t) this.out.t.textContent = fmt(this.t, 's');
    if (this.out.v) this.out.v.textContent = Units.speed(this.velAt(this.t));
    if (this.out.d) this.out.d.textContent = fmt(this.posAt(this.t), 'm');
    if (this.out.r) {
      const r = this.result;
      let txt = '—';
      let color = '';
      if (r && r.type === 'stopped') { txt = `✅ Paró a ${fmtTick(r.margin)} m`; color = '#4ade80'; }
      if (r && r.type === 'passed') { txt = `🚨 Se pasó ${fmtTick(-r.margin)} m`; color = '#f87171'; }
      if (r && r.type === 'crash') { txt = `💥 Chocó a ${Units.speed(r.vImpact)}`; color = '#f87171'; }
      if (!r && this.running) txt = this.t < pl.tr ? '⏱ reaccionando…' : '🛑 frenando…';
      this.out.r.textContent = txt;
      this.out.r.style.color = color;
    }
  }

  fit() {
    const dpr = window.devicePixelRatio || 1;
    const w = this.canvas.clientWidth || 640;
    this.w = w;
    this.h = 400;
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
    this.drawRoad(ctx);
    this.drawGraph(ctx, 10, 200, w - 20, h - 210);
  }

  drawRoad(ctx) {
    const { w } = this;
    const pl = this.plan();
    const worldMax = Math.max(this.D + 12, Math.min(pl.d + 8, this.D * 1.6));
    const left = 20 + this.L * ((w - 40) / worldMax);
    const sx = (x) => left + (x / worldMax) * (w - 40 - (left - 20));
    const road = 120;

    ctx.fillStyle = '#1b2340';
    ctx.fillRect(0, road - 4, w, 34);
    ctx.strokeStyle = '#4a5375';
    ctx.setLineDash([14, 12]);
    ctx.beginPath();
    ctx.moveTo(0, road + 13);
    ctx.lineTo(w, road + 13);
    ctx.stroke();
    ctx.setLineDash([]);

    // Metros recorridos: amarillo = reacción, rojo = frenado (se pintan a medida que pasan).
    const x = this.posAt(this.t);
    const xr = Math.min(x, pl.dr);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.fillRect(sx(0), road + 32, sx(xr) - sx(0), 8);
    if (x > pl.dr) {
      ctx.fillStyle = 'rgba(248, 113, 113, 0.65)';
      ctx.fillRect(sx(pl.dr), road + 32, sx(x) - sx(pl.dr), 8);
    }
    ctx.fillStyle = '#aab4d4';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'left';
    if (this.finished || x > 0) {
      ctx.fillText(`reacción ${fmtTick(xr)} m`, sx(0), road + 54);
      if (x > pl.dr) {
        ctx.textAlign = 'right';
        ctx.fillText(`frenado ${fmtTick(x - pl.dr)} m`, sx(x), road + 54);
      }
    }

    // Obstáculo.
    const ox = sx(this.D);
    if (this.obstacle === 'muro') {
      ctx.fillStyle = '#9a3412';
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 2; c++) {
          const bx = ox + (r % 2 ? 6 : 0) + c * 12 - 1;
          ctx.fillRect(bx, road + 26 - (r + 1) * 9, 11, 8);
        }
      }
    } else {
      ctx.fillStyle = '#f5f5f5';
      ctx.fillRect(ox - 2, road - 4, 4, 34); // línea de pare
      ctx.fillStyle = '#334155';
      ctx.fillRect(ox + 10, road - 70, 4, 66);
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.roundRect(ox + 3, road - 104, 18, 42, 5);
      ctx.fill();
      [['#ef4444', 0], ['#3f3f1a', 1], ['#173a24', 2]].forEach(([c, i]) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(ox + 12, road - 96 + i * 13, 5, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.fillStyle = '#aab4d4';
    ctx.textAlign = 'center';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(`${fmtTick(this.D)} m`, ox, road + 68);

    // Carro (el frente está en x).
    const fx = sx(Math.min(x, worldMax));
    const len = sx(this.L) - sx(0);
    ctx.fillStyle = '#a78bfa';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(fx - len, road - 2, len, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1c2130';
    [0.25, 0.75].forEach((f) => {
      ctx.beginPath();
      ctx.arc(fx - len * f, road + 15, 4, 0, Math.PI * 2);
      ctx.fill();
    });
    if (this.result && this.result.type === 'crash') {
      ctx.font = '26px sans-serif';
      ctx.fillText('💥', ox, road - 6);
    }

    ctx.fillStyle = '#aab4d4';
    ctx.font = '600 12px sans-serif';
    ctx.textAlign = 'center';
    const phase = !this.running && !this.finished && this.t > 0 ? '⏸ En pausa'
      : !this.running && !this.finished ? 'Pulsa Iniciar: el conductor ve el obstáculo en t = 0'
      : this.t < pl.tr ? '⏱ Reaccionando: todavía no frena (MRU, a = 0)' : this.finished ? 'Fin' : `🛑 Frenando (MRUA, a = −${fmtNum(pl.a)} m/s²)`;
    ctx.fillText(phase, w / 2, 22);
  }

  // Gráfica v–t: el área amarilla es la distancia de reacción; la roja, la de frenado.
  drawGraph(ctx, ox, oy, gw0, gh0) {
    const pl = this.plan();
    const pl0 = 46;
    const gx = ox + pl0;
    const gw = gw0 - pl0 - 10;
    const gy = oy + 18;
    const gh = gh0 - 18 - 22;
    const tMax = Math.max(pl.ts * 1.1, 4);
    const vMaxD = Units.speedVal(pl.v) * 1.15;
    const tx = (t) => gx + (t / tMax) * gw;
    const vy = (v) => gy + gh - (Units.speedVal(v) / vMaxD) * gh;

    ctx.strokeStyle = '#262b44';
    ctx.lineWidth = 1;
    for (let t = 0; t <= tMax; t += 1) {
      ctx.beginPath();
      ctx.moveTo(tx(t), gy);
      ctx.lineTo(tx(t), gy + gh);
      ctx.stroke();
    }
    ctx.fillStyle = '#aab4d4';
    ctx.font = '600 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`v (${Units.speedUnit()})`, ox, oy + 8);
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(fmtTick(Units.speedVal(pl.v)), gx - 6, vy(pl.v) + 4);
    ctx.fillText('0', gx - 6, gy + gh);
    ctx.textAlign = 'center';
    for (let t = 0; t <= tMax; t += 1) ctx.fillText(t + ' s', tx(t), gy + gh + 14);

    // Áreas bajo la curva, hasta el instante actual.
    const tNow = this.t;
    if (tNow > 0) {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
      ctx.fillRect(tx(0), vy(pl.v), tx(Math.min(tNow, pl.tr)) - tx(0), gy + gh - vy(pl.v));
      if (tNow > pl.tr) {
        ctx.fillStyle = 'rgba(248, 113, 113, 0.4)';
        ctx.beginPath();
        ctx.moveTo(tx(pl.tr), gy + gh);
        ctx.lineTo(tx(pl.tr), vy(pl.v));
        ctx.lineTo(tx(tNow), vy(this.velAt(tNow)));
        ctx.lineTo(tx(tNow), gy + gh);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    this.hist.forEach(([t, v], i) => (i ? ctx.lineTo(tx(t), vy(v)) : ctx.moveTo(tx(t), vy(v))));
    if (this.hist.length) ctx.stroke();
    if (this.finished) {
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 11px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Área = distancia recorrida', tx(0) + 6, gy + 12);
    }
  }
}
