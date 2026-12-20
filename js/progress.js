const Progress = {
  KEY: 'fisica-vzla-v1',

  get() {
    try {
      return JSON.parse(localStorage.getItem(this.KEY)) || {};
    } catch {
      return {};
    }
  },

  save(state) {
    localStorage.setItem(this.KEY, JSON.stringify(state));
  },

  getXp() {
    return this.get().xp || 0;
  },

  // msg (opcional) reemplaza al aviso genérico "+n XP", para no taparlo con otro toast.
  addXp(n, msg) {
    const state = this.get();
    state.xp = (state.xp || 0) + n;
    this.save(state);
    this.updateTopbar();
    this.toast(msg || `+${n} XP`);
  },

  hasFlag(flag) {
    const state = this.get();
    return !!(state.flags && state.flags[flag]);
  },

  setFlag(flag) {
    const state = this.get();
    state.flags = state.flags || {};
    if (state.flags[flag]) return false;
    state.flags[flag] = true;
    this.save(state);
    return true;
  },

  setBest(key, value) {
    const state = this.get();
    if (!state[key] || value > state[key]) {
      state[key] = value;
      this.save(state);
      return true;
    }
    return false;
  },

  // Mejor puntaje de cada quiz, guardado aparte: state.best[key] = { score, total }.
  setQuizBest(key, score, total) {
    const state = this.get();
    state.best = state.best || {};
    const prev = state.best[key];
    if (prev && prev.score >= score) return false;
    state.best[key] = { score, total };
    this.save(state);
    return true;
  },

  getQuizBest(key) {
    const best = this.get().best || {};
    return best[key] || null;
  },

  // Errores por tema (para el reporte "Mi progreso"): state.mistakes['mru|frenado'] = n.
  logMistake(module, topic) {
    const state = this.get();
    state.mistakes = state.mistakes || {};
    const k = `${module}|${topic}`;
    state.mistakes[k] = (state.mistakes[k] || 0) + 1;
    this.save(state);
  },

  // Reto del día: fechas resueltas y racha de días seguidos (hasta hoy o ayer).
  today() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  },

  markDaily(date) {
    const state = this.get();
    state.daily = state.daily || {};
    state.daily[date] = true;
    this.save(state);
  },

  dailyStreak() {
    const done = this.get().daily || {};
    const d = new Date();
    const key = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    if (!done[key(d)]) d.setDate(d.getDate() - 1); // si hoy aún no, la racha cuenta hasta ayer
    let n = 0;
    while (done[key(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  },

  ranks: [
    { name: 'Semilla',      min: 0,   emoji: '🌱' },
    { name: 'Mente curiosa', min: 50, emoji: '🔍' },
    { name: 'Aprendiz',    min: 150, emoji: '📐' },
    { name: 'Mente científica', min: 300, emoji: '🔬' },
    { name: 'Estrella de la física', min: 500, emoji: '🚀' },
    { name: 'Leyenda',     min: 800, emoji: '👑' },
  ],

  rank(xp) {
    let cur = this.ranks[0];
    let next = null;
    for (let i = 0; i < this.ranks.length; i++) {
      if (xp >= this.ranks[i].min) {
        cur = this.ranks[i];
        next = this.ranks[i + 1] || null;
      }
    }
    let pct = 100;
    if (next) {
      pct = Math.round(((xp - cur.min) / (next.min - cur.min)) * 100);
    }
    return { ...cur, pct, next };
  },

  nextRank(xp) {
    return this.rank(xp).next;
  },

  toast(msg) {
    let el = document.querySelector('.xp-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'xp-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._timer);
    // Más tiempo para leer los mensajes largos (entre 2 y 6 s).
    const ms = Math.min(6000, Math.max(2000, msg.length * 60));
    el._timer = setTimeout(() => el.classList.remove('show'), ms);
  },

  updateTopbar() {
    const xp = this.getXp();
    const rank = this.rank(xp);
    const total = document.getElementById('xp-total');
    const emoji = document.getElementById('rank-emoji');
    const name = document.getElementById('rank-name');
    const fill = document.getElementById('xp-fill');
    const next = document.getElementById('xp-next');
    if (total) total.textContent = xp;
    if (emoji) emoji.textContent = rank.emoji;
    if (name) name.textContent = rank.name;
    if (fill) fill.style.width = rank.pct + '%';
    if (next) {
      next.textContent = rank.next
        ? `Siguiente rango: ${rank.next.name} (${rank.next.min} XP)`
        : '¡Rango máximo alcanzado!';
    }
  },
};

document.addEventListener('DOMContentLoaded', () => Progress.updateTopbar());
