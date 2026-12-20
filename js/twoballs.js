// Laboratorio "Caen juntas": desde el borde de una mesa, la pelota A se suelta (cae recta)
// y la B sale disparada en horizontal. Las dos llegan al suelo AL MISMO TIEMPO, porque
// la caída depende solo de la altura: t = √(2h ÷ g). Lo horizontal (MRU) no la apura ni la frena.
class TwoBallsSim {
  constructor(opts) {
    this.opts = opts;
    this.canvas = document.getElementById(opts.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.hEl = document.getElementById(opts.h);
    this.vEl = document.getElementById(opts.v);
    this.playBtn = document.getElementById(opts.playBtn);
    this.resetBtn = document.getElementById(opts.resetBtn);
    this.out = {
      t: document.getElementById(opts.tOut),
      yA: document.getElementById(opts.yAOut),
      yB: document.getElementById(opts.yBOut),
      x: document.getElementById(opts.xOut),
    };
    this.g = 10;
    this.slow = 0.4; // cámara lenta: 1 s de física dura 2,5 s en pantalla
    this.t = 0;
    this.running = false;
    this.finished = false;

    this.playBtn.addEventListener('click', () => this.toggle());
    this.resetBtn.addEventListener('click', () => this.reset());
    [this.hEl, this.vEl].forEach((el) => el.addEventListener('input', () => this.onInput()));
    window.addEventListener('resize', () => this.fit());
    window.addEventListener('unitschange', () => { this.updateOut(); this.draw(); });
    this.fit();
    this.onInput();
  }

  h() { return parseFloat(this.hEl.value); }
  v() { return parseFloat(this.vEl.value); }
  tLand() { return Math.sqrt((2 * this.h()) / this.g); }
  yAt(t) { return Math.max(0, this.h() - 0.5 * this.g * t * t); }

  setEnabled(on) { [this.hEl, this.vEl].forEach((el) => { el.disabled = !on; }); this.playBtn.disabled = !on; }
  lock() { this.setEnabled(false); this.playBtn.dataset.locked = '1'; }
  unlock() { delete this.playBtn.dataset.locked; this.setEnabled(true); }

  onInput() {
    if (this.running) return;
    this.t = 0;
    this.finished = false;
    this.updateOut();
    this.draw();
  }

  toggle() {
    if (this.playBtn.dataset.locked) return;
    if (this.finished) { this.reset(); return; }
    this.running = !this.running;
    this.playBtn.textContent = this.running ? '⏸ Pausar' : '▶ Soltar';
    if (this.running) {
      this.lastFrame = performance.now();
      this.raf = requestAnimationFrame((n) => this.frame(n));
    } else cancelAnimationFrame(this.raf);
  }

  reset() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.playBtn.textContent = '▶ Soltar';
    this.onInput();
  }

  frame(now) {
    if (!this.running) return;
    const dt = Math.max(0, Math.min((now - this.lastFrame) / 1000, 0.05)) * this.slow;
    this.lastFrame = now;
    this.t += dt;
    if (this.t >= this.tLand()) {
      this.t = this.tLand();
      this.running = false;
      this.finished = true;
      this.playBtn.textContent = '🔁 Reiniciar';
      this.updateOut();
      this.draw();
      if (this.opts.onFinish) this.opts.onFinish(this.t, this.v() * this.t);
      return;
    }
    this.updateOut();
    this.draw();
    this.raf = requestAnimationFrame((n) => this.frame(n));
  }

  updateOut() {
    const y = this.yAt(this.t);
    if (this.out.t) this.out.t.textContent = fmt(this.t, 's');
    if (this.out.yA) this.out.yA.textContent = fmt(y, 'm');
    if (this.out.yB) this.out.yB.textContent = fmt(y, 'm');
    if (this.out.x) this.out.x.textContent = fmt(this.v() * this.t, 'm');
  }

  fit() {
    const dpr = window.devicePixelRatio || 1;
    const w = this.canvas.clientWidth || 640;
    this.w = w;
    this.h0 = 380;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(this.h0 * dpr);
    this.canvas.style.height = this.h0 + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw();
  }

  draw() {
    const ctx = this.ctx;
    const w = this.w;
    const H = this.h0;
    ctx.clearRect(0, 0, w, H);
    ctx.fillStyle = '#0f1220';
    ctx.fillRect(0, 0, w, H);

    const h = this.h();
    // La escala se ajusta a la altura y al avance de B (misma escala en x e y).
    const worldW = Math.max(2, this.v() * this.tLand() + 0.8);
    const worldH = h + 0.6;
    const k = Math.min((w - 120) / worldW, (H - 90) / worldH); // px por m
    const edge = 90; // borde de la mesa en px
    const ground = H - 34;
    const sx = (x) => edge + x * k;
    // A cae justo pasando el borde; B arranca a su lado (desplazada un diámetro para que se vean las dos).
    const r = 7;
    const ax = edge + r + 1;
    const bx = (x) => edge + 3 * r + 3 + x * k;
    const sy = (y) => ground - y * k;

    // Suelo con marcas cada metro.
    ctx.fillStyle = '#1b2340';
    ctx.fillRect(0, ground, w, H - ground);
    ctx.fillStyle = '#7f8cb5';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    const stepM = worldW > 6 ? 2 : worldW > 3 ? 1 : 0.5;
    for (let m = 0; m <= worldW; m += stepM) ctx.fillText(fmtNum(m) + ' m', sx(m), ground + 14);

    // Mesa (o balcón) de altura h.
    ctx.fillStyle = '#3b2f5e';
    ctx.fillRect(10, sy(h), edge - 10, 10);
    ctx.fillRect(18, sy(h) + 10, 8, ground - sy(h) - 10);
    ctx.fillRect(edge - 16, sy(h) + 10, 8, ground - sy(h) - 10);
    ctx.fillStyle = '#aab4d4';
    ctx.textAlign = 'left';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(`h = ${fmtNum(h)} m`, 12, sy(h) - 24);

    // "Estroboscopio": posiciones cada 0,1 s, unidas por una línea (¡siempre a la misma altura!).
    for (let ts = 0.1; ts < this.t - 1e-9; ts += 0.1) {
      const y = sy(this.yAt(ts));
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(ax, y);
      ctx.lineTo(bx(this.v() * ts), y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(34, 211, 238, 0.35)';
      ctx.beginPath();
      ctx.arc(ax, y, r - 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
      ctx.beginPath();
      ctx.arc(bx(this.v() * ts), y, r - 2, 0, Math.PI * 2);
      ctx.fill();
    }

    const y = sy(this.yAt(this.t)) - r;
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(ax, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(bx(this.v() * this.t), y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '700 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#22d3ee';
    ctx.fillText('A: se suelta', w - 190, 22);
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`B: sale a ${Units.speed(this.v())} →`, w - 190, 40);
    if (this.finished) {
      ctx.fillStyle = '#4ade80';
      ctx.font = '700 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`¡Llegaron juntas a los ${fmtNum(this.t)} s!`, (sx(0) + w) / 2, 70);
    } else {
      ctx.fillStyle = '#aab4d4';
      ctx.font = '600 11px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('🎥 cámara lenta · puntos cada 0,1 s', 10, 22);
    }
  }
}
