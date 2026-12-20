if (!CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    return this;
  };
}

function fmtTick(v) {
  const r = Math.round(v * 10) / 10;
  return (r % 1 === 0 ? String(r) : r.toFixed(1)).replace('.', ',');
}

function fmt(v, unit) {
  return (Math.round(v * 10) / 10).toFixed(1).replace('.', ',') + ' ' + unit;
}

function setupPredict(cfg) {
  const box = document.getElementById(cfg.optionsId);
  const fb = document.getElementById(cfg.feedbackId);
  document.getElementById(cfg.textId).textContent = cfg.text();

  const fmtV = (v) => {
    const r = Math.round(v * 10) / 10;
    return (r % 1 === 0 ? String(r) : r.toFixed(1)).replace('.', ',');
  };
  const range = cfg.range || [0, 100];
  const correctVal = cfg.correct();
  const target = fmtV(correctVal);

  const uniq = [];
  const push = (v) => {
    const s = fmtV(v);
    if (v >= range[0] - 0.01 && v <= range[1] + 0.01 && !uniq.includes(s)) uniq.push(s);
  };
  cfg.options().forEach((o) => push(o.v));
  for (const d of (cfg.distractors || [10, -10, 20, -20, 30, 5])) {
    if (uniq.length >= 4) break;
    push(correctVal + d);
  }
  while (uniq.length < 4) uniq.push(fmtV(correctVal + 3 * uniq.length + 2));
  const shuffled = uniq.slice(0, 4).sort(() => Math.random() - 0.5);

  box.innerHTML = '';
  let first = true;
  shuffled.forEach((label) => {
    const b = document.createElement('button');
    b.className = 'option-btn';
    b.textContent = label;
    b.addEventListener('click', () => {
      if (b.disabled || b.classList.contains('correct')) return;
      if (label === target) {
        b.disabled = true;
        b.classList.remove('wrong');
        b.classList.add('correct');
        box.querySelectorAll('.option-btn').forEach((x) => { x.disabled = true; });
        fb.className = 'feedback show ok';
        fb.textContent = '✅ ' + cfg.explain() + ' Laboratorio desbloqueado: dale a Iniciar y comprueba.';
        // +5 XP solo la primera vez que aciertas esta predicción (recargar no lo repite).
        const page = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
        if (first && Progress.setFlag(`pred:${page}:${cfg.optionsId}`)) Progress.addXp(5);
        cfg.unlock();
        document.getElementById(cfg.lockId).classList.remove('show');
      } else {
        b.classList.add('wrong');
        b.disabled = true;
        fb.className = 'feedback show bad';
        fb.textContent = '🤔 ' + (first ? cfg.hint() : 'Sigue pensando… revisa la pista.');
      }
      first = false;
    });
    box.appendChild(b);
  });
}
