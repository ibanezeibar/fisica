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

// ---------- Notación matemática ----------
// Las variables (a, v, x, y…) se confunden con palabras ("a", "y"). mathify() busca fórmulas
// ("algo = …") en un texto y las envuelve en <span class="m"> (cursiva con fuente de fórmulas);
// las unidades dentro de la fórmula (m, s, m/s, kg, N…) quedan rectas. [[…]] marca a mano.
const MATH_WORDS = new Set(['sen', 'cos', 'tan', 'máx', 'neta', 'kg', 'km', 'mi', 'h', 'fps', 'mg']);
const UNIT_RE = /^(m|s|ms|kg|g|N|km\/h|mi\/h|m\/s|m\/s²|°|%|cm)$/;

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function isMathToken(tok) {
  if (!tok) return false;
  if (/^[=÷·×+−\-→≈<>√]+$/.test(tok)) return true;
  if (!/^[A-Za-zÀ-ÿθμαβγδΔΣπ0-9₀-₉²³½¼·÷×+−\-=()√_,.°/%→≈'|]+$/.test(tok)) return false;
  const words = tok.match(/[A-Za-zÀ-ÿ]+/g) || [];
  return words.every((w) => w.length === 1 || MATH_WORDS.has(w.toLowerCase()) || UNIT_RE.test(w));
}

// ---------- Glosario de variables (tooltips) ----------
// Al pasar el mouse (o tocar, en el teléfono) una variable dentro de una fórmula, se ve qué es.
const VAR_INFO = {
  'v₀': 'velocidad inicial (m/s)',
  'v_y': 'velocidad vertical (m/s)',
  'x₀': 'posición inicial (m)',
  'y₀': 'altura inicial (m)',
  't_r': 'tiempo de reacción (s)',
  'F₁': 'fuerza 1 (N)',
  'F₂': 'fuerza 2 (N)',
  v: 'velocidad (m/s)',
  x: 'posición (m)',
  y: 'altura, posición vertical (m)',
  t: 'tiempo (s)',
  a: 'aceleración (m/s²); negativa si frena',
  g: 'aceleración de la gravedad (≈ 10 m/s² en la Tierra)',
  d: 'distancia recorrida (m)',
  h: 'altura (m)',
  R: 'alcance: distancia horizontal del tiro (m)',
  θ: 'ángulo (°)',
  F: 'fuerza (N)',
  f: 'fuerza de fricción (N)',
  m: 'masa (kg)',
  P: 'peso = m·g (N)',
  N: 'fuerza normal: el empuje de la superficie (N)',
  μ: 'coeficiente de fricción (sin unidades)',
  T: 'periodo: lo que dura una oscilación (s)',
  L: 'largo del hilo (m)',
};
// Variables con subíndice primero; letras sueltas que no formen parte de una palabra (sen, cos, kg…).
const VAR_RE = /(v₀|v_y|x₀|y₀|t_r|F₁|F₂)|(?<![A-Za-zÀ-ÿ_])([vxytadhgRFfmPNTL])(?![A-Za-zÀ-ÿ_₀₁₂])|(θ|μ)/g;

function varTip(sym) {
  const info = VAR_INFO[sym];
  return info ? `<span class="var" data-tip="${sym}: ${info}">${sym}</span>` : sym;
}

// Envuelve las variables del HTML de una fórmula (sin tocar etiquetas ni unidades).
function varify(html) {
  let unitDepth = 0;
  let depth = 0;
  return String(html).split(/(<[^>]+>)/).map((part) => {
    if (part.startsWith('<')) {
      if (part.startsWith('</')) { if (depth === unitDepth) unitDepth = 0; depth--; }
      else if (!part.endsWith('/>')) { depth++; if (part.includes('class="u"')) unitDepth = depth; }
      return part;
    }
    if (unitDepth) return part;
    return part.replace(VAR_RE, (m) => varTip(m));
  }).join('');
}

// Toque en el teléfono: muestra/oculta el tooltip (en computadora basta pasar el mouse).
document.addEventListener('click', (e) => {
  const v = e.target.closest && e.target.closest('.var');
  document.querySelectorAll('.var.tip-on').forEach((el) => { if (el !== v) el.classList.remove('tip-on'); });
  if (v) v.classList.toggle('tip-on');
});

// ---------- Fracciones ----------
// En Venezuela la división se escribe como fracción (numerador arriba, denominador abajo),
// no con ÷. fracify() convierte "a ÷ b" en una fracción apilada, buscando los operandos
// por paréntesis: "(v − v₀) ÷ a", "√(2h ÷ g)", "100 m ÷ 5 s", "x ÷ (cos(θ)·t)".
const U_OPEN = '\u0001';
const U_CLOSE = '\u0002';

function parenDepth(str) {
  let d = 0;
  for (const c of str) { if (c === '(') d++; else if (c === ')') d--; }
  return d;
}

// Quita los paréntesis de afuera si envuelven TODO el operando: "(v − v₀)" → "v − v₀".
function stripOuter(str) {
  if (!str.startsWith('(') || !str.endsWith(')')) return str;
  let d = 0;
  for (let i = 0; i < str.length; i++) {
    if (str[i] === '(') d++;
    else if (str[i] === ')') { d--; if (d === 0 && i < str.length - 1) return str; }
  }
  return str.slice(1, -1);
}

const isUnitTok = (t) => t.startsWith(U_OPEN);
const isNumTok = (t) => /^−?[0-9][0-9,]*$/.test(t);

function fracify(tokens) {
  const toks = tokens.slice();
  let k;
  while ((k = toks.indexOf('÷')) > 0 && k < toks.length - 1) {
    // Operando izquierdo.
    let a = k - 1;
    if (isUnitTok(toks[a]) && a > 0 && isNumTok(toks[a - 1])) a--;
    let left = toks.slice(a, k).join(' ');
    while (parenDepth(left) < 0 && a > 0) { a--; left = toks.slice(a, k).join(' '); }
    let prefix = '';
    if (parenDepth(left) > 0) {
      // Sobra un "(" (p. ej. "√(2h"): lo que va antes queda afuera de la fracción.
      let d = 0;
      for (let i = left.length - 1; i >= 0; i--) {
        if (left[i] === ')') d++;
        else if (left[i] === '(') { if (d === 0) { prefix = left.slice(0, i + 1); left = left.slice(i + 1); break; } d--; }
      }
    }
    // Operando derecho.
    let b = k + 1;
    if (isNumTok(toks[b]) && b + 1 < toks.length && isUnitTok(toks[b + 1])) b++;
    let right = toks.slice(k + 1, b + 1).join(' ');
    while (parenDepth(right) > 0 && b + 1 < toks.length) { b++; right = toks.slice(k + 1, b + 1).join(' '); }
    let suffix = '';
    if (parenDepth(right) < 0) {
      // Sobra un ")" (p. ej. "g)"): cierra algo de afuera.
      let d = 0;
      for (let i = 0; i < right.length; i++) {
        if (right[i] === '(') d++;
        else if (right[i] === ')') { if (d === 0) { suffix = right.slice(i); right = right.slice(0, i); break; } d--; }
      }
    }
    const frac = `<span class="frac"><span class="fn">${stripOuter(left)}</span><span class="fd">${stripOuter(right)}</span></span>`;
    toks.splice(a, b - a + 1, prefix + frac + suffix);
  }
  return toks;
}

const unitsToHtml = (s) => s.split(U_OPEN).join('<span class="u">').split(U_CLOSE).join('</span>');

// Fórmula escrita como texto plano ("(x − x₀) ÷ t") → HTML con fracciones.
function fracifyText(str) {
  return unitsToHtml(fracify(String(str).split(' ')).join(' '));
}

function wrapFormula(tokens) {
  const marked = tokens.map((t, i) => {
    const prevNum = i > 0 && /[0-9]$/.test(tokens[i - 1]);
    const core = t.replace(/[()]/g, '');
    return prevNum && UNIT_RE.test(core) ? t.replace(core, U_OPEN + core + U_CLOSE) : t;
  });
  return `<span class="m">${unitsToHtml(fracify(marked).join(' '))}</span>`;
}

// Recibe texto plano (o HTML ya escapado) y devuelve HTML con las fórmulas marcadas.
function mathify(text) {
  let s = String(text).replace(/\[\[(.+?)\]\]/g, (_, x) => `<span class="m">${fracifyText(x)}</span>`);
  s = s.replace(/Despeja (\S+?):/g, 'Despeja <span class="m">$1</span>:');
  // Nombres de gráficas: "x–t", "v–t", "a–t" (también con guion simple).
  s = s.replace(/(^|[\s(])([xvayd])[–-]([tx])(?=[\s,.;:)?]|$)/g, '$1<span class="m">$2</span>–<span class="m">$3</span>');
  // Se trabaja por "palabras", sin tocar lo que ya está dentro de etiquetas.
  const parts = s.split(/(<[^>]+>[^<]*<\/span>|<[^>]+>)/);
  s = parts.map((part) => {
    if (part.startsWith('<')) return part;
    const toks = part.split(' ');
    const out = [];
    let i = 0;
    let lastEnd = -1; // fin de la última fórmula (no se retrocede más allá)
    while (i < toks.length) {
      // ¿Empieza aquí una fórmula? Un token matemático seguido de "=".
      if (isMathToken(toks[i]) && toks[i + 1] === '=') {
        // Hacia atrás solo si hay un operador antes ("N − m·g = m·a").
        let a = i;
        while (a - 2 > lastEnd && /^[−+·÷×-]$/.test(toks[a - 1]) && isMathToken(toks[a - 2])) { a -= 2; out.pop(); out.pop(); }
        let b = i;
        let trail = '';
        while (b + 1 < toks.length) {
          const next = toks[b + 1];
          const m = next.match(/^(.*?)([.,;:]+)$/);
          const core = m ? m[1] : next;
          if (!isMathToken(core)) break;
          b++;
          if (m && core !== next) { toks[b] = core; trail = m[2]; break; }
        }
        // Una letra suelta al final suele ser una palabra ("a", "y"), no parte de la fórmula.
        // …salvo que venga justo después de un operador ("÷ a" sí es la variable a).
        while (b > i + 1 && /^[yoea]$/.test(toks[b]) && !/^[=÷·×+−\-→]$/.test(toks[b - 1])) { b--; trail = ''; }
        out.push(wrapFormula(toks.slice(a, b + 1)) + trail);
        lastEnd = b;
        i = b + 1;
        continue;
      }
      // Un término suelto que se ve claramente matemático (μ·m·g, v₀, t², mg·senθ).
      const m = toks[i].match(/^([(¿¡"]*)(.*?)([)?!.,;:"]*)$/);
      if (m && m[2] && isMathToken(m[2]) && !UNIT_RE.test(m[2]) && /[·÷²₀₁₂√½]/.test(m[2]) && /[A-Za-zθμ]/.test(m[2])) {
        out.push(`${m[1]}<span class="m">${m[2]}</span>${m[3]}`);
      } else out.push(toks[i]);
      i++;
    }
    return out.join(' ');
  }).join('');
  return varifyMath(s);
}

// Aplica los tooltips solo dentro de los <span class="m"> (no al texto normal).
function varifyMath(html) {
  let out = '';
  let i = 0;
  const open = '<span class="m">';
  while ((i = html.indexOf(open)) >= 0) {
    out += html.slice(0, i);
    // Busca el cierre que corresponde (puede haber spans anidados: fracciones, unidades).
    let depth = 0;
    let j = i;
    const re = /<span\b[^>]*>|<\/span>/g;
    re.lastIndex = i;
    let m;
    while ((m = re.exec(html))) {
      depth += m[0].startsWith('</') ? -1 : 1;
      if (depth === 0) { j = m.index + m[0].length; break; }
    }
    const inner = html.slice(i + open.length, j - '</span>'.length);
    out += open + varify(inner) + '</span>';
    html = html.slice(j);
  }
  return out + html;
}

// Aplica mathify a los textos estáticos de la página (descripciones, tarjetas, pistas)
// y convierte en fracciones las divisiones de los recuadros de fórmulas (.formula).
function mathifyStatic(selector) {
  document.querySelectorAll('.formula').forEach((el) => {
    if (el.dataset.frac) return;
    el.dataset.frac = '1';
    el.innerHTML = varify(fracifyText(escapeHtml(el.textContent)));
  });
  document.querySelectorAll(selector).forEach((el) => {
    if (el.dataset.math) return;
    el.dataset.math = '1';
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((n) => {
      if (n.parentElement.closest('.m, button, output, script, .formula')) return;
      const html = mathify(escapeHtml(n.nodeValue));
      if (html === escapeHtml(n.nodeValue)) return;
      const span = document.createElement('span');
      span.innerHTML = html;
      n.replaceWith(...span.childNodes);
    });
  });
}

// Widget "predice primero". Devuelve { report(medido) } para cerrar el ciclo:
// cuando el laboratorio termina, se compara lo medido con lo predicho.
//   kind: 'speed' | 'mass' → los números se muestran en la unidad elegida (📏).
//   state: firma de los controles; por defecto, los valores de los controles de la sección.
function setupPredict(cfg) {
  const box = document.getElementById(cfg.optionsId);
  const fb = document.getElementById(cfg.feedbackId);
  const textEl = document.getElementById(cfg.textId);
  const section = box.closest('section') || document;
  fb.setAttribute('aria-live', 'polite');

  // Conversión a la unidad de visualización (solo velocidades y masas).
  const conv = (v) => (cfg.kind === 'speed' ? Units.speedVal(v) : cfg.kind === 'mass' ? Units.massVal(v) : v);
  const unitLabel = () => {
    const u = cfg.kind === 'speed' ? Units.speedUnit() : cfg.kind === 'mass' ? Units.massUnit() : cfg.unit;
    return u ? ' ' + u : '';
  };
  const label = (v) => fmtTick(conv(v)) + unitLabel();

  const signature = cfg.state || (() => [...section.querySelectorAll('input')]
    .map((el) => (el.type === 'radio' ? (el.checked ? el.value : '') : el.value)).join('|'));
  let answered = null;
  let first = true;
  let targetLabel = '';

  const cmp = document.createElement('div');
  cmp.className = 'feedback compare';
  cmp.setAttribute('aria-live', 'polite');
  fb.after(cmp);

  // Arma la pregunta y las opciones (se rehace si cambian las unidades antes de responder).
  function render() {
    textEl.innerHTML = mathify(escapeHtml(cfg.text()));
    const range = cfg.range || [0, 100];
    const correctVal = cfg.correct();
    targetLabel = label(correctVal);
    const vals = [];
    const labels = [];
    const push = (v) => {
      const l = label(v);
      if (v >= range[0] - 0.01 && v <= range[1] + 0.01 && !labels.includes(l)) { vals.push(v); labels.push(l); }
    };
    cfg.options().forEach((o) => push(o.v));
    for (const d of (cfg.distractors || [10, -10, 20, -20, 30, 5])) {
      if (labels.length >= 4) break;
      push(correctVal + d);
    }
    let k = 2;
    while (labels.length < 4) { push(correctVal * k); k += 1; }
    const shown = labels.slice(0, 4);
    for (let i = shown.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shown[i], shown[j]] = [shown[j], shown[i]];
    }
    box.innerHTML = '';
    shown.forEach((l) => {
      const b = document.createElement('button');
      b.className = 'option-btn';
      b.textContent = l;
      b.addEventListener('click', () => choose(b, l));
      box.appendChild(b);
    });
  }

  function choose(b, l) {
    if (b.disabled || answered !== null) return;
    if (l === targetLabel) {
      b.classList.remove('wrong');
      b.classList.add('correct');
      box.querySelectorAll('.option-btn').forEach((x) => { x.disabled = true; });
      fb.className = 'feedback show ok';
      fb.innerHTML = mathify(escapeHtml('✅ ' + cfg.explain() + ' Laboratorio desbloqueado: dale a Iniciar y comprueba.'));
      answered = signature();
      if (typeof Fx !== 'undefined') Fx.good();
      // +5 XP solo la primera vez que aciertas esta predicción (recargar no lo repite).
      const page = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
      if (first && Progress.setFlag(`pred:${page}:${cfg.optionsId}`)) Progress.addXp(5);
      cfg.unlock();
      document.getElementById(cfg.lockId).classList.remove('show');
    } else {
      b.classList.add('wrong');
      b.disabled = true;
      if (typeof Fx !== 'undefined') Fx.bad();
      fb.className = 'feedback show bad';
      fb.innerHTML = mathify(escapeHtml('🤔 ' + (first ? cfg.hint() : 'Sigue pensando… revisa la pista.')));
    }
    first = false;
  }

  render();
  window.addEventListener('unitschange', () => { if (answered === null) render(); });

  return {
    // medido: número, o un texto si el laboratorio no pudo medirlo (p. ej. "chocó antes").
    report(medido) {
      if (answered === null) return;
      if (typeof medido === 'string') {
        cmp.className = 'feedback compare show info';
        cmp.innerHTML = mathify(escapeHtml('🔎 ' + medido));
        return;
      }
      const got = label(medido);
      if (signature() !== answered) {
        cmp.className = 'feedback compare show info';
        cmp.innerHTML = mathify(escapeHtml(`🔎 Con los controles nuevos el laboratorio midió ${got}. Tu predicción (${targetLabel}) era para los valores originales: ¿puedes calcular este caso antes de mirar?`));
      } else {
        cmp.className = 'feedback compare show ok';
        cmp.textContent = `🔎 Predijiste ${targetLabel} y el laboratorio midió ${got}. ¡La física funciona!`;
      }
    },
  };
}
