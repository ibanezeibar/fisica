// Unidades de visualización (preferencia global, guardada en el navegador).
// La física se calcula SIEMPRE en el SI (m/s, kg); esto solo cambia cómo se MUESTRAN
// velocidades y masas en los laboratorios. Las predicciones, fórmulas y quizzes siguen en SI.
const Units = {
  SPEEDS: { 'm/s': 1, 'km/h': 3.6, 'mi/h': 2.236936 },
  MASSES: { kg: 1, g: 1000 },

  get() {
    const u = Progress.get().units || {};
    return {
      speed: this.SPEEDS[u.speed] ? u.speed : 'm/s',
      mass: this.MASSES[u.mass] ? u.mass : 'kg',
    };
  },

  set(kind, unit) {
    const state = Progress.get();
    state.units = { ...this.get(), [kind]: unit };
    Progress.save(state);
    window.dispatchEvent(new Event('unitschange'));
  },

  speedUnit() { return this.get().speed; },
  massUnit() { return this.get().mass; },
  speedVal(v) { return v * this.SPEEDS[this.speedUnit()]; },
  massVal(m) { return m * this.MASSES[this.massUnit()]; },

  // "18 km/h", "11,2 mi/h", "4000 g"… (con coma decimal y signo −).
  speed(v) { return fmtTick(this.speedVal(v)) + ' ' + this.speedUnit(); },
  mass(m) { return fmtTick(this.massVal(m)) + ' ' + this.massUnit(); },

  // Ejecuta fn ahora y cada vez que cambien las unidades.
  watch(fn) {
    fn();
    window.addEventListener('unitschange', fn);
  },

  // Selector en la barra superior: 📏 [m/s ▾] [kg ▾].
  mountToggle() {
    const bar = document.querySelector('.topbar');
    if (!bar || bar.querySelector('.units-toggle')) return;
    const box = document.createElement('div');
    box.className = 'units-toggle';
    box.title = 'Unidades de los laboratorios (las fórmulas siempre usan m/s y kg)';
    const make = (kind, options, label) => {
      const sel = document.createElement('select');
      sel.setAttribute('aria-label', label);
      Object.keys(options).forEach((u) => {
        const o = document.createElement('option');
        o.value = u;
        o.textContent = u;
        sel.appendChild(o);
      });
      sel.value = this.get()[kind];
      sel.addEventListener('change', () => this.set(kind, sel.value));
      window.addEventListener('unitschange', () => { sel.value = this.get()[kind]; });
      return sel;
    };
    const icon = document.createElement('span');
    icon.textContent = '📏';
    icon.setAttribute('aria-hidden', 'true');
    box.appendChild(icon);
    box.appendChild(make('speed', this.SPEEDS, 'Unidad de velocidad'));
    box.appendChild(make('mass', this.MASSES, 'Unidad de masa'));
    const xp = bar.querySelector('.xp-pill');
    bar.insertBefore(box, xp);
  },
};
