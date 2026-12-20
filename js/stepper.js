// Recorrido paso a paso de un módulo: muestra una sección a la vez, la desbloquea en orden
// y deja volver a cualquier paso ya hecho. El progreso se guarda en localStorage (vía Progress).
//
// Marcado: <section class="section" data-step="id" data-title="Título" data-icon="🧪"
//            data-kind="read|task" data-need="Qué falta para seguir" [data-always]>
//   - read: se completa con el botón "Entendido →".
//   - task: la página llama a stepper.complete(id) cuando se cumple la meta.
//   - data-always: siempre abierto (material de consulta, como las fórmulas).
//
// Uso: const stepper = Stepper.mount({ module: 'mru', root: document.getElementById('steps') });
const Stepper = {
  mount(opts) {
    const s = Object.create(Stepper.proto);
    s.init(opts);
    return s;
  },
};

Stepper.proto = {
  init({ module, root }) {
    this.module = module;
    this.root = root;
    this.sections = [...root.querySelectorAll('section[data-step]')];
    this.steps = this.sections.map((el) => ({
      id: el.dataset.step,
      title: el.dataset.title,
      icon: el.dataset.icon || '•',
      kind: el.dataset.kind || 'task',
      need: el.dataset.need || 'Completa este paso para seguir.',
      always: el.hasAttribute('data-always'),
      el,
    }));
    this.load();
    this.buildLayout();
    this.steps.forEach((st, i) => this.buildNav(st, i));
    window.addEventListener('hashchange', () => this.fromHash());
    const start = this.idFromHash() || this.state.current || this.steps[0].id;
    this.show(this.canOpen(start) ? start : this.firstOpen(), { replace: true, scroll: false });
  },

  // ---------- estado ----------
  load() {
    const all = Progress.get().steps || {};
    const st = all[this.module] || {};
    this.state = { done: st.done || [], current: st.current || null, free: !!st.free };
  },

  save() {
    const state = Progress.get();
    state.steps = state.steps || {};
    // total/doneCount cuentan solo los pasos del recorrido (los de consulta no bloquean ni suman).
    state.steps[this.module] = { ...this.state, total: this.tracked().length, doneCount: this.doneCount() };
    Progress.save(state);
  },

  isDone(id) { return this.state.done.includes(id); },
  tracked() { return this.steps.filter((st) => !st.always); },
  doneCount() { return this.tracked().filter((st) => this.isDone(st.id)).length; },
  allDone() { return this.tracked().every((st) => this.isDone(st.id)); },
  reviewMode() { return this.state.free || this.allDone(); },
  index(id) { return this.steps.findIndex((st) => st.id === id); },

  // Un paso se abre si es de consulta, ya está hecho, estamos en repaso,
  // o si todos los pasos anteriores (que no son de consulta) están hechos.
  canOpen(id) {
    const i = this.index(id);
    if (i < 0) return false;
    const st = this.steps[i];
    if (st.always || this.isDone(id) || this.reviewMode()) return true;
    return this.steps.slice(0, i).every((p) => p.always || this.isDone(p.id));
  },

  firstOpen() {
    const pending = this.steps.find((st) => !st.always && !this.isDone(st.id) && this.canOpen(st.id));
    return (pending || this.steps[0]).id;
  },

  blocker(id) {
    const i = this.index(id);
    return this.steps.slice(0, i).find((p) => !p.always && !this.isDone(p.id));
  },

  complete(id) {
    if (this.isDone(id)) return;
    this.state.done.push(id);
    this.save();
    this.refresh();
    const st = this.steps[this.index(id)];
    if (st && st.nextBtn) st.nextBtn.classList.add('pulse');
    if (this.allDone()) Progress.toast('🎉 ¡Módulo completado! Ahora puedes repasar cualquier paso.');
  },

  // ---------- interfaz ----------
  buildLayout() {
    const layout = document.createElement('div');
    layout.className = 'step-layout';
    this.root.parentNode.insertBefore(layout, this.root);

    // Índice lateral (escritorio) / cajón (teléfono).
    const nav = document.createElement('nav');
    nav.className = 'step-index';
    nav.id = 'step-index';
    nav.setAttribute('aria-label', 'Pasos del módulo');
    nav.innerHTML = `
      <div class="step-index-head">
        <strong>Recorrido</strong>
        <span class="step-count"></span>
      </div>
      <div class="xp-bar step-bar-fill"><div class="xp-fill"></div></div>
      <ol class="step-list"></ol>
      <button type="button" class="step-free"></button>`;
    this.list = nav.querySelector('.step-list');
    this.countEl = nav.querySelector('.step-count');
    this.fillEl = nav.querySelector('.xp-fill');
    this.freeBtn = nav.querySelector('.step-free');
    this.freeBtn.addEventListener('click', () => {
      this.state.free = !this.state.free;
      this.save();
      this.refresh();
    });

    this.steps.forEach((st) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'step-link';
      b.innerHTML = `<span class="step-icon">${st.icon}</span><span class="step-title">${st.title}</span><span class="step-state"></span>`;
      b.addEventListener('click', () => {
        this.go(st.id);
        nav.classList.remove('open');
      });
      li.appendChild(b);
      this.list.appendChild(li);
      st.link = b;
    });

    // Barra superior para teléfono: "Paso 3 de 8 · Título" y abre el índice.
    const bar = document.createElement('button');
    bar.type = 'button';
    bar.className = 'step-mobile-bar';
    bar.setAttribute('aria-controls', 'step-index');
    bar.setAttribute('aria-expanded', 'false');
    bar.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      bar.setAttribute('aria-expanded', String(open));
    });
    this.mobileBar = bar;

    const body = document.createElement('div');
    body.className = 'step-body';
    layout.appendChild(nav);
    layout.appendChild(body);
    body.appendChild(bar);
    body.appendChild(this.root);
    this.layout = layout;
  },

  buildNav(st, i) {
    const nav = document.createElement('div');
    nav.className = 'step-nav';
    const prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'btn btn-ghost';
    prev.textContent = '← Anterior';
    prev.disabled = i === 0;
    prev.addEventListener('click', () => this.go(this.steps[i - 1].id));

    const need = document.createElement('p');
    need.className = 'step-need';

    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'btn btn-primary';
    const last = i === this.steps.length - 1;
    next.addEventListener('click', () => {
      if (st.kind === 'read') this.complete(st.id);
      if (!last) this.go(this.steps[i + 1].id);
      else window.location.href = '../index.html';
    });

    nav.appendChild(prev);
    nav.appendChild(need);
    nav.appendChild(next);
    st.el.appendChild(nav);
    st.nextBtn = next;
    st.needEl = need;
    st.last = last;
  },

  refresh() {
    const total = this.tracked().length;
    const done = this.doneCount();
    const curIdx = this.index(this.current);
    this.countEl.textContent = `${done}/${total}`;
    this.fillEl.style.width = Math.round((done / total) * 100) + '%';

    this.steps.forEach((st, i) => {
      const open = this.canOpen(st.id);
      const isCur = st.id === this.current;
      st.link.classList.toggle('current', isCur);
      st.link.classList.toggle('done', this.isDone(st.id));
      st.link.classList.toggle('locked', !open);
      st.link.setAttribute('aria-disabled', String(!open));
      if (isCur) st.link.setAttribute('aria-current', 'step');
      else st.link.removeAttribute('aria-current');
      st.link.querySelector('.step-state').textContent = this.isDone(st.id) ? '✓' : open ? '' : '🔒';
      st.link.title = open ? st.title : `🔒 Primero: ${this.blocker(st.id)?.title || ''}`;

      // Botón "Siguiente": los pasos de lectura siempre avanzan; las tareas, al cumplirse.
      const doneOrFree = this.isDone(st.id) || st.always || this.reviewMode();
      if (st.kind === 'read') {
        st.nextBtn.textContent = st.last ? 'Volver a los módulos' : 'Entendido →';
        st.nextBtn.disabled = false;
        st.needEl.textContent = '';
      } else {
        st.nextBtn.textContent = st.last ? (this.allDone() ? '🎉 Volver a los módulos' : 'Volver a los módulos') : 'Siguiente →';
        st.nextBtn.disabled = !doneOrFree && !st.last;
        st.needEl.textContent = doneOrFree ? (this.isDone(st.id) ? '✓ Paso completado' : '') : '🔒 ' + st.need;
      }
    });

    const cur = this.steps[curIdx];
    if (cur) this.mobileBar.innerHTML = `<span>Paso ${curIdx + 1} de ${this.steps.length} · ${cur.icon} ${cur.title}</span><span class="step-mobile-count">${done}/${total} ✓ ☰</span>`;

    // En repaso (módulo terminado o "ver todo") no hace falta el interruptor... salvo para volver al recorrido.
    if (this.allDone()) {
      this.freeBtn.hidden = true;
    } else {
      this.freeBtn.hidden = false;
      this.freeBtn.textContent = this.state.free ? '🔒 Volver al recorrido en orden' : '🔓 Ver todo (modo repaso)';
    }
  },

  // ---------- navegación ----------
  idFromHash() {
    const m = location.hash.match(/^#paso-(.+)$/);
    return m && this.index(m[1]) >= 0 ? m[1] : null;
  },

  fromHash() {
    const id = this.idFromHash();
    if (id && id !== this.current) this.go(id, { fromHash: true });
  },

  go(id, { fromHash = false } = {}) {
    if (!this.canOpen(id)) {
      const b = this.blocker(id);
      Progress.toast(`🔒 Primero termina: ${b ? b.title : 'el paso anterior'}`);
      if (fromHash) history.replaceState(null, '', '#paso-' + this.current);
      return;
    }
    this.show(id, { replace: fromHash });
  },

  show(id, { replace = false, scroll = true } = {}) {
    this.current = id;
    this.state.current = id;
    this.save();
    this.steps.forEach((st) => { st.el.hidden = st.id !== id; });
    const url = '#paso-' + id;
    if (location.hash !== url) {
      if (replace) history.replaceState(null, '', url);
      else history.pushState(null, '', url);
    }
    this.refresh();
    // Los canvas se dimensionan al mostrarse (ocultos miden 0 px de ancho).
    window.dispatchEvent(new Event('resize'));
    if (scroll) {
      const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.layout.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    }
  },
};
