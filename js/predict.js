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

// Formato venezolano: coma decimal y signo menos tipográfico (−).
function fmtTick(v) {
  const r = Math.round(v * 10) / 10 || 0;
  return (r % 1 === 0 ? String(r) : r.toFixed(1)).replace('.', ',').replace('-', '−');
}

// Valores exactos (sliders, datos de un reto): hasta 2 decimales, sin ceros de más. 1.25 → "1,25"
function fmtNum(v) {
  const r = Math.round(v * 100) / 100 || 0;
  return String(r).replace('.', ',').replace('-', '−');
}

function fmt(v, unit) {
  const r = Math.round(v * 10) / 10 || 0;
  return r.toFixed(1).replace('.', ',').replace('-', '−') + ' ' + unit;
}

// Widget "predice primero". Devuelve { report(medido) } para cerrar el ciclo:
// cuando el laboratorio termina, se compara lo medido con lo predicho.
function setupPredict(cfg) {
  const box = document.getElementById(cfg.optionsId);
  const fb = document.getElementById(cfg.feedbackId);
  const unit = cfg.unit ? ' ' + cfg.unit : '';
  document.getElementById(cfg.textId).textContent = cfg.text();
  fb.setAttribute('aria-live', 'polite');

  const range = cfg.range || [0, 100];
  const correctVal = cfg.correct();
  const target = fmtTick(correctVal);
  // Firma de los controles al acertar, para saber si luego los cambiaron (por defecto, el texto de la pregunta).
  const signature = cfg.state || cfg.text;
  let answered = null;

  const uniq = [];
  const push = (v) => {
    const s = fmtTick(v);
    if (v >= range[0] - 0.01 && v <= range[1] + 0.01 && !uniq.includes(s)) uniq.push(s);
  };
  cfg.options().forEach((o) => push(o.v));
  for (const d of (cfg.distractors || [10, -10, 20, -20, 30, 5])) {
    if (uniq.length >= 4) break;
    push(correctVal + d);
  }
  while (uniq.length < 4) uniq.push(fmtTick(correctVal + 3 * uniq.length + 2));
  const shuffled = uniq.slice(0, 4);
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const cmp = document.createElement('div');
  cmp.className = 'feedback compare';
  cmp.setAttribute('aria-live', 'polite');
  fb.after(cmp);

  box.innerHTML = '';
  let first = true;
  shuffled.forEach((label) => {
    const b = document.createElement('button');
    b.className = 'option-btn';
    b.textContent = label + unit;
    b.addEventListener('click', () => {
      if (b.disabled || b.classList.contains('correct')) return;
      if (label === target) {
        b.disabled = true;
        b.classList.remove('wrong');
        b.classList.add('correct');
        box.querySelectorAll('.option-btn').forEach((x) => { x.disabled = true; });
        fb.className = 'feedback show ok';
        fb.textContent = '✅ ' + cfg.explain() + ' Laboratorio desbloqueado: dale a Iniciar y comprueba.';
        answered = signature();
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

  return {
    // medido: número, o un texto si el laboratorio no pudo medirlo (p. ej. "chocó antes").
    report(medido) {
      if (answered === null) return;
      cmp.classList.add('show');
      if (typeof medido === 'string') {
        cmp.className = 'feedback compare show info';
        cmp.textContent = '🔎 ' + medido;
        return;
      }
      const got = fmtTick(medido) + unit;
      if (signature() !== answered) {
        cmp.className = 'feedback compare show info';
        cmp.textContent = `🔎 Con los controles nuevos el laboratorio midió ${got}. Tu predicción (${target}${unit}) era para los valores originales: ¿puedes calcular este caso antes de mirar?`;
      } else {
        cmp.className = 'feedback compare show ok';
        cmp.textContent = `🔎 Predijiste ${target}${unit} y el laboratorio midió ${got}. ¡La física funciona!`;
      }
    },
  };
}
