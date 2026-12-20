// Efectos: sonidos sintetizados (Web Audio, sin archivos) y confeti. Con botón 🔊/🔇 en la barra.
// Respeta "reducir movimiento" del sistema (sin confeti) y la preferencia guardada de silencio.
const Fx = {
  ctx: null,

  muted() { return !!Progress.get().muted; },

  setMuted(on) {
    const st = Progress.get();
    st.muted = on;
    Progress.save(st);
  },

  audio() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },

  // Secuencia de notas: [frecuencia Hz, duración s, retraso s].
  play(notes, type = 'sine', vol = 0.12) {
    if (this.muted()) return;
    const ac = this.audio();
    if (!ac) return;
    const t0 = ac.currentTime;
    notes.forEach(([f, d, delay]) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = type;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0 + delay);
      g.gain.exponentialRampToValueAtTime(vol, t0 + delay + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + delay + d);
      o.connect(g).connect(ac.destination);
      o.start(t0 + delay);
      o.stop(t0 + delay + d + 0.05);
    });
  },

  good() { this.play([[660, 0.12, 0], [990, 0.18, 0.09]]); },
  bad() { this.play([[220, 0.18, 0], [180, 0.22, 0.12]], 'triangle', 0.1); },
  pop() { this.play([[880, 0.08, 0]], 'square', 0.05); },
  fanfare() { this.play([[523, 0.14, 0], [659, 0.14, 0.12], [784, 0.14, 0.24], [1047, 0.35, 0.36]], 'triangle', 0.13); },

  // Celebración grande: fanfarria + confeti.
  celebrate() {
    this.fanfare();
    this.confetti();
  },

  confetti(n = 120) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas');
    c.className = 'confetti';
    c.width = innerWidth;
    c.height = innerHeight;
    document.body.appendChild(c);
    const ctx = c.getContext('2d');
    const colors = ['#5b5bd6', '#f472b6', '#facc15', '#4ade80', '#22d3ee', '#fb923c'];
    const ps = Array.from({ length: n }, () => ({
      x: innerWidth / 2 + (Math.random() - 0.5) * 200,
      y: innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 12,
      vy: -Math.random() * 12 - 4,
      s: 5 + Math.random() * 6,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      c: colors[Math.floor(Math.random() * colors.length)],
    }));
    let frames = 0;
    const step = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      ps.forEach((p) => {
        p.vy += 0.35; // gravedad del confeti 🙂
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        ctx.restore();
      });
      if (++frames < 150) requestAnimationFrame(step);
      else c.remove();
    };
    requestAnimationFrame(step);
  },

  // Botón 🔊/🔇 en la barra superior.
  mountToggle() {
    const bar = document.querySelector('.topbar');
    if (!bar || bar.querySelector('.fx-toggle')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'fx-toggle';
    const upd = () => {
      b.textContent = this.muted() ? '🔇' : '🔊';
      b.setAttribute('aria-label', this.muted() ? 'Activar sonido' : 'Silenciar');
      b.title = b.getAttribute('aria-label');
    };
    b.addEventListener('click', () => { this.setMuted(!this.muted()); upd(); if (!this.muted()) this.pop(); });
    upd();
    // Sin selector de unidades (p. ej. en el inicio), el botón se alinea a la derecha.
    if (!bar.querySelector('.units-toggle')) b.style.marginLeft = 'auto';
    const xp = bar.querySelector('.xp-pill');
    bar.insertBefore(b, xp);
  },
};
