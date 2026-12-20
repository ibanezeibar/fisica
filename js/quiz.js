// ---------- Ayudas para preguntas con valores al azar ----------
// Una pregunta puede ser fija ({ q, options, correct, why }) o generada:
//   { gen: () => p, make: (p) => ({ q, answer, wrong: [...], why }), units: 'speed' }
// gen() elige valores nuevos (en SI) cada vez que aparece la pregunta; make() la escribe
// mostrando velocidades y masas en la unidad elegida arriba (📏). Así se puede volver a
// practicar con números distintos. La respuesta correcta es `answer`; `wrong` trae
// candidatos de errores típicos (se usan los 3 primeros distintos).
const QU = {
  int: (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
  pick: (arr) => arr[Math.floor(Math.random() * arr.length)],
  n: (v, unit) => `${fmtNum(v)} ${unit}`,
  sp: (v) => Units.speed(v),
  ms: (m) => Units.mass(m),
  // Para las explicaciones: muestra el paso a SI si la unidad elegida no es m/s o kg.
  spSI: (v) => (Units.speedUnit() === 'm/s' ? `${fmtNum(v)} m/s` : `${Units.speed(v)} = ${fmtNum(v)} m/s`),
  msSI: (m) => (Units.massUnit() === 'kg' ? `${fmtNum(m)} kg` : `${Units.mass(m)} = ${fmtNum(m)} kg`),
  // Paso previo a SI para una explicación ("Primero en m/s: 126 km/h = 35 m/s. ").
  first: (v) => (Units.speedUnit() === 'm/s' ? '' : `Primero en m/s: ${Units.speed(v)} = ${fmtNum(v)} m/s. `),
  // Recordatorio para pasar a SI antes de usar las fórmulas (solo de lo que usa la pregunta).
  tip(kind) {
    const parts = [];
    const su = Units.speedUnit();
    if (kind === 'speed' && su === 'km/h') parts.push('km/h → m/s: divide entre 3,6');
    if (kind === 'speed' && su === 'mi/h') parts.push('mi/h → m/s: divide entre 2,237');
    if (kind === 'mass' && Units.massUnit() === 'g') parts.push('g → kg: divide entre 1000');
    return parts.length ? `📏 Las fórmulas usan m/s y kg. ${parts.join(' · ')}.` : '';
  },
};

const MRU_QUESTIONS = [
  {
    units: 'speed',
    topic: 'velocidad (v = d ÷ t)',
    gen: () => { const v = QU.int(4, 25); const t = QU.int(2, 9); return { v, t, d: v * t }; },
    make: ({ v, t, d }) => ({
      q: `Un carrito recorre ${d} m en ${t} s con velocidad constante. ¿Cuál es su velocidad?`,
      answer: QU.sp(v),
      wrong: [[QU.sp(d * t), 'multiplicaste distancia × tiempo; la velocidad es distancia ÷ tiempo.'], [QU.sp(t / d), 'dividiste al revés (tiempo ÷ distancia); es d ÷ t.'], [QU.sp(v * 2), 'te dio el doble: revisa la división.'], [QU.sp(v / 2), 'te dio la mitad: revisa la división.'], [QU.sp(d - t), 'restaste; la velocidad es una división, d ÷ t.']],
      why: `v = d ÷ t = ${d} m ÷ ${t} s = ${QU.spSI(v)}. En el MRU la velocidad nunca cambia.`,
    }),
  },
  {
    q: 'En un gráfico v–t, ¿cómo se ve un MRU?',
    options: ['Una línea horizontal', 'Una línea inclinada', 'Una parábola', 'Una escalera'],
    correct: 0,
    why: 'Si la velocidad no cambia, su gráfica es una línea recta paralela al eje del tiempo.',
  },
  {
    // Pregunta de conversión: siempre en km/h y m/s (es lo que se practica).
    topic: 'conversión km/h ↔ m/s',
    gen: () => { const k = QU.int(5, 35); return { k, X: k * 3.6 }; },
    make: ({ k, X }) => ({
      q: `¿Cuánto es ${fmtNum(X)} km/h expresado en m/s?`,
      answer: `${k} m/s`,
      wrong: [[`${fmtNum(X)} m/s`, 'dejaste el mismo número: hay que dividir entre 3,6.'], [`${fmtNum(X * 3.6)} m/s`, 'multiplicaste por 3,6; de km/h a m/s se DIVIDE entre 3,6.'], [`${fmtNum(X / 2)} m/s`, 'dividiste entre 2; el factor es 3,6.'], [`${k * 10} m/s`, 'el factor de conversión es 3,6, no 0,1.']],
      why: `${fmtNum(X)} ÷ 3,6 = ${k} m/s. Truco: para pasar km/h a m/s se divide entre 3,6 (y para volver, se multiplica).`,
    }),
  },
  {
    q: 'El área bajo la curva de un gráfico v–t representa…',
    options: ['la aceleración', 'la distancia recorrida', 'la posición inicial', 'el tiempo'],
    correct: 1,
    why: 'El área (velocidad × tiempo) es el desplazamiento. Por eso el área de un rectángulo v·t da la distancia.',
  },
  {
    units: 'speed',
    topic: 'velocidad en MRUA',
    gen: () => ({ a: QU.int(1, 5), t: QU.int(2, 9) }),
    make: ({ a, t }) => ({
      q: `Un auto parte del reposo con a = ${a} m/s². ¿Qué velocidad tendrá a los ${t} s?`,
      answer: QU.sp(a * t),
      wrong: [[QU.sp(a + t), 'sumaste a + t; la aceleración se MULTIPLICA por el tiempo: v = a·t.'], [QU.sp(0.5 * a * t * t), 'usaste ½·a·t², que es la distancia recorrida, no la velocidad.'], [QU.sp(a * t * 2), 'multiplicaste por 2 de más: v = v₀ + a·t.'], [QU.sp(t / a), 'dividiste t ÷ a; es multiplicación: a·t.'], [QU.sp(a), 'esa es la aceleración; falta multiplicar por el tiempo.']],
      why: `v = v₀ + a·t = 0 + ${a} × ${t} = ${QU.spSI(a * t)}.`,
    }),
  },
  {
    q: 'La pendiente (inclinación) de un gráfico x–t nos dice…',
    options: ['la velocidad', 'la aceleración', 'la posición', 'el tiempo'],
    correct: 0,
    why: 'La pendiente del gráfico de posición es la velocidad: si es más inclinada, el objeto se mueve más rápido.',
  },
  {
    units: 'speed',
    topic: 'frenado: tiempo',
    gen: () => { const a = QU.int(2, 5); const t = QU.int(2, 8); return { a, t, v0: a * t }; },
    make: ({ a, t, v0 }) => ({
      q: `Un auto que va a ${QU.sp(v0)} frena con a = −${a} m/s² ("desacelera a ${a} m/s²", que es lo mismo). ¿Cuánto tarda en detenerse?`,
      answer: `${t} s`,
      wrong: [[`${v0 * a} s`, 'multiplicaste v₀ × a; para el tiempo se divide: t = v₀ ÷ |a|.'], [`${fmtNum(a / v0)} s`, 'dividiste al revés (a ÷ v₀); es v₀ ÷ |a|.'], [`${fmtNum(t / 2)} s`, 'te dio la mitad: revisa la división.'], [`${v0} s`, 'ese número es la velocidad en m/s, no el tiempo.'], [`${t * 2} s`, 'te dio el doble: revisa la división.']],
      why: `Frenar es aceleración NEGATIVA (opuesta a la velocidad). ${QU.first(v0)}Queremos v = 0: 0 = ${v0} + (−${a})·t → t = ${v0} ÷ ${a} = ${t} s. Cada segundo, la velocidad baja ${a} m/s.`,
    }),
  },
  {
    q: 'En un MRU, ¿cuál es la aceleración?',
    options: ['Constante positiva', 'Cero', 'Igual a la velocidad', 'Cada vez mayor'],
    correct: 1,
    why: 'En el MRU la velocidad no cambia. Si no cambia, no hay aceleración: a = 0.',
  },
  {
    q: 'Dos amigas parten juntas del mismo punto y caminan a la misma velocidad en la misma dirección, pero una tiene más masa. Después de 10 s…',
    options: ['va adelante la de más masa', 'va adelante la de menos masa', 'están en el mismo lugar', 'no se puede saber'],
    correct: 2,
    why: 'La cinemática no depende de la masa: misma velocidad y mismo tiempo significa la misma posición.',
  },
  {
    units: 'speed',
    topic: 'alcanzar a otro (MRU)',
    gen: () => { const vs = QU.int(8, 20); const dv = QU.int(2, 6); const t = QU.int(2, 10); return { vs, vf: vs + dv, dv, t, gap: dv * t }; },
    make: ({ vs, vf, dv, t, gap }) => ({
      q: `Un carrito va a ${QU.sp(vf)} y otro a ${QU.sp(vs)} en la misma dirección. El más rápido está ${gap} m detrás. ¿En cuánto tiempo lo alcanza?`,
      answer: `${t} s`,
      wrong: [[`${fmtNum(gap / vf)} s`, 'usaste solo la velocidad del rápido; lo que importa es cuánto MÁS rápido va (la diferencia).'], [`${fmtNum(gap / vs)} s`, 'usaste solo la velocidad del lento; usa la diferencia de velocidades.'], [`${fmtNum(gap / (vf + vs))} s`, 'sumaste las velocidades: eso sería si fueran uno hacia el otro. Aquí van en la misma dirección: se restan.'], [`${gap * dv} s`, 'multiplicaste; el tiempo es distancia ÷ velocidad.'], [`${t * 2} s`, 'te dio el doble: revisa la división.']],
      why: `Se acerca a ${QU.spSI(dv)} (${vf} − ${vs} en m/s). Cada segundo acorta ${dv} m: ${gap} ÷ ${dv} = ${t} s.`,
    }),
  },
  {
    q: 'En un MRUA, la gráfica x–t es…',
    options: ['una recta', 'una parábola', 'una onda', 'un punto fijo'],
    correct: 1,
    why: 'Como x = x₀ + v₀·t + ½·a·t², la posición depende del tiempo al cuadrado: la curva es una parábola.',
  },
  {
    units: 'speed',
    topic: 'caída libre: velocidad',
    gen: () => ({ t: QU.int(2, 7) }),
    make: ({ t }) => ({
      q: `Una piedra cae en caída libre con g = 10 m/s² desde el reposo. ¿Qué velocidad tendrá a los ${t} s?`,
      answer: QU.sp(10 * t),
      wrong: [[QU.sp(t), 'ese es el tiempo; falta multiplicar por g.'], [QU.sp(10), 'ese es el valor de g; la velocidad es g·t.'], [QU.sp(5 * t * t), 'usaste ½·g·t², que es la distancia que cae, no la velocidad.'], [QU.sp(20 * t), 'multiplicaste por 2 de más: v = g·t.'], [QU.sp(10 / t), 'dividiste g ÷ t; es multiplicación: g·t.']],
      why: `v = g·t = 10 × ${t} = ${QU.spSI(10 * t)}. Cada segundo de caída suma 10 m/s de velocidad.`,
    }),
  },
];

const PROJECTILE_QUESTIONS = [
  {
    q: 'Un proyectil se lanza en diagonal. ¿Cómo es su movimiento hacia los lados (horizontal)?',
    options: ['Uniforme (velocidad constante)', 'Acelerado', 'Se detiene arriba', 'Primero frena y luego apura'],
    correct: 0,
    why: 'Ignorando el aire, no hay fuerza hacia los lados, así que avanza con velocidad constante: MRU.',
  },
  {
    q: 'En la parte más alta del tiro, la velocidad vertical vale…',
    options: ['Su máximo', 'Cero', 'Lo mismo que al inicio', 'La mitad'],
    correct: 1,
    why: 'Arriba del todo deja de subir por un instante: la velocidad vertical es 0 (la horizontal sigue igual).',
  },
  {
    q: '¿Qué ángulo da el MÁXIMO alcance (sin aire)?',
    options: ['30°', '45°', '60°', '90°'],
    correct: 1,
    why: 'El alcance R = v²·sen(2θ) ÷ g es máximo cuando sen(2θ) = 1, es decir 2θ = 90°, o sea θ = 45°.',
  },
  {
    units: 'speed',
    topic: 'tiempo de vuelo',
    gen: () => ({ v: 2 * QU.int(5, 20) }),
    make: ({ v }) => ({
      q: `Se lanza a ${QU.sp(v)} y 30° (g = 10 m/s²). ¿Cuánto tarda en volver al suelo? (t = 2·v·senθ ÷ g, con sen 30° = 0,5)`,
      answer: QU.n(v / 10, 's'),
      wrong: [[QU.n(v / 20, 's'), 'te dio la mitad: eso es solo el tiempo de SUBIDA (falta el ×2).'], [QU.n(v / 5, 's'), 'olvidaste el sen 30° = 0,5.'], [QU.n(v, 's'), 'olvidaste dividir entre g.'], [QU.n(v / 2, 's'), 'olvidaste dividir entre g = 10.'], [QU.n((2 * v) / 10 + 1, 's'), 'revisa la multiplicación por sen 30° = 0,5.']],
      why: `t = 2·v·senθ ÷ g = 2 × ${QU.spSI(v)} × 0,5 ÷ 10 = ${fmtNum(v / 10)} s.`,
    }),
  },
  {
    q: 'Dos tiros con la misma velocidad, uno a 30° y otro a 60°. ¿Cuál llega más lejos?',
    options: ['El de 30°', 'El de 60°', 'Llegan igual de lejos', 'Depende de la masa'],
    correct: 2,
    why: '30° y 60° suman 90°, así que dan el mismo alcance. ¡Se compensan!',
  },
  {
    q: 'Si el aire NO se desprecia, ¿qué cambia?',
    options: ['Nada cambia', 'El proyectil pierde velocidad y llega menos lejos', 'Sube más alto', 'Pesa menos'],
    correct: 1,
    why: 'El aire frena (roce), así que el proyectil pierde velocidad y su alcance es menor que en el caso ideal.',
  },
  {
    q: 'Desde la misma altura y velocidad, un proyectil en la Luna (g = 1,6) vs la Tierra (g = 9,8)…',
    options: ['Llega menos lejos en la Luna', 'Llega igual', 'Llega MUCHO más lejos en la Luna', 'Depende del ángulo'],
    correct: 2,
    why: 'Menos gravedad = cae más lento = pasa más tiempo en el aire = llega más lejos (alcance con g en el denominador).',
  },
  {
    q: '¿De qué depende la ALTURA máxima del tiro?',
    options: ['De la parte vertical de la velocidad', 'De la parte horizontal', 'Solo del ángulo', 'De la masa'],
    correct: 0,
    why: 'Solo sube lo que le da la componente vertical: h = v²·sen²(θ) ÷ (2g). La parte horizontal no sube nada.',
  },
];

class Quiz {
  // key identifica el quiz: separa su mejor puntaje y el XP ya ganado por pregunta.
  constructor(container, questions, key) {
    this.el = container;
    this.questions = questions;
    this.key = key;
    this.reset();
    this.el.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.action === 'next') this.next();
      if (btn.dataset.action === 'retry') this.retry();
    });
    // Si cambian las unidades y la pregunta aún no se respondió, se reescribe (mismos valores).
    window.addEventListener('unitschange', () => {
      if (!this.answered && this.idx < this.order.length) this.render();
    });
  }

  static shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  reset() {
    this.order = Quiz.shuffle(this.questions.map((_, i) => i));
    this.params = {}; // valores al azar de cada pregunta generada en esta ronda
    this.idx = 0;
    this.answered = false;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.xpEarned = 0;
  }

  // Convierte una pregunta (fija o generada) en { q, options, correct, why }.
  resolve(i) {
    const def = this.questions[i];
    if (!def.make) return def;
    if (!(i in this.params)) {
      this.params[i] = def.gen();
      // A veces la respuesta se ESCRIBE en vez de elegirla (40 %): así no se puede adivinar.
      this.params[i]._typed = Math.random() < 0.4;
    }
    const p = this.params[i];
    const o = def.make(p);
    const { options, whys } = Quiz.buildOptions(o.answer, o.wrong);
    const num = Quiz.parseNum(o.answer);
    return {
      q: o.q, options, whys, correct: 0, why: o.why, units: def.units,
      typed: p._typed && num !== null, answerNum: num, unit: Quiz.unitOf(o.answer), topic: def.topic,
    };
  }

  // "36 km/h" → 36 ; "0,25 s" → 0.25 ; null si no es un número.
  static parseNum(label) {
    const m = String(label).match(/^(−?-?[\d.,]+)/);
    if (!m) return null;
    const n = parseFloat(m[1].replace('−', '-').replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  }

  static unitOf(label) {
    const m = String(label).match(/^−?-?[\d.,]+\s*(.*)$/);
    return m ? m[1] : '';
  }

  // Respuesta + 3 distractores distintos. Si los errores típicos coinciden (pasa con algunos
  // valores al azar), se completan con múltiplos de la respuesta: doble, mitad, triple…
  // wrong: etiquetas o pares [etiqueta, "por qué está mal"] (el error típico que lleva a ese número).
  static buildOptions(answer, wrong) {
    const options = [answer];
    const whys = [null];
    const add = (w, why) => { if (options.length < 4 && !options.includes(w)) { options.push(w); whys.push(why || null); } };
    wrong.forEach((w) => (Array.isArray(w) ? add(w[0], w[1]) : add(w)));
    const m = String(answer).match(/^(−?[\d,]+)\s*(.*)$/);
    if (m) {
      const n = parseFloat(m[1].replace('−', '-').replace(',', '.'));
      const unit = m[2] ? ' ' + m[2] : '';
      [2, 0.5, 3, 1.5, 10, 0.25, 4].forEach((f) => add(fmtNum(n * f) + unit));
      [1, 2, 5].forEach((d) => add(fmtNum(n + d) + unit));
    }
    return { options, whys };
  }

  render() {
    if (this.idx >= this.order.length) return this.renderSummary();
    const q = this.resolve(this.order[this.idx]);
    this.cur = q;
    const paid = Progress.hasFlag(this.xpFlag());
    const tip = q.units ? QU.tip(q.units) : '';
    // Las opciones se barajan en cada pregunta; data-i guarda el índice original.
    const optOrder = Quiz.shuffle(q.options.map((_, i) => i));
    this.el.innerHTML = `
      <div class="quiz-progress">
        <span>Pregunta ${this.idx + 1} de ${this.order.length}</span>
        <span class="streak">${this.streak > 1 ? `🔥 Racha de ${this.streak}` : paid ? '✔ XP de esta pregunta ya ganado' : 'Acierta para +10 XP'}</span>
      </div>
      <p class="quiz-question">${mathify(escapeHtml(q.q))}</p>
      ${tip ? `<p class="quiz-tip">${tip}</p>` : ''}
      ${q.typed ? `
      <div class="quiz-typed">
        <label>✍️ Escribe tu respuesta:
          <span class="typed-row"><input type="text" inputmode="decimal" autocomplete="off" class="typed-in" aria-label="Tu respuesta">
          <span class="typed-unit">${escapeHtml(q.unit)}</span>
          <button class="btn btn-primary typed-go" type="button">Comprobar</button></span>
        </label>
        <p class="typed-msg" aria-live="polite"></p>
      </div>` : `
      <div class="quiz-options">
        ${optOrder.map((i) => `<button class="option-btn" data-i="${i}">${mathify(escapeHtml(q.options[i]))}</button>`).join('')}
      </div>`}
      <div class="quiz-explain" aria-live="polite"><strong class="verdict"></strong><span class="mistake"></span>${mathify(escapeHtml(q.why))}</div>
      <div class="quiz-nav">
        <button class="btn btn-primary btn-block" data-action="next">
          ${this.idx === this.order.length - 1 ? 'Ver resultado →' : 'Siguiente →'}
        </button>
      </div>
    `;
    this.answered = false;
    this.tries = 0;
    this.el.querySelectorAll('.quiz-options .option-btn').forEach((b) => {
      b.addEventListener('click', () => this.answer(parseInt(b.dataset.i, 10), b));
    });
    if (q.typed) {
      const inp = this.el.querySelector('.typed-in');
      const go = () => this.answerTyped(inp.value);
      this.el.querySelector('.typed-go').addEventListener('click', go);
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    }
  }

  // Respuesta escrita: 2 intentos. Si el número coincide con un error típico, se explica ese error.
  answerTyped(raw) {
    if (this.answered) return;
    const q = this.cur;
    const msg = this.el.querySelector('.typed-msg');
    const v = parseFloat(String(raw).replace('−', '-').replace(',', '.'));
    if (!Number.isFinite(v)) { msg.textContent = 'Escribe un número (puedes usar coma: 2,5).'; return; }
    const close = (a, b) => Math.abs(a - b) <= Math.max(0.02 * Math.abs(b), 0.051);
    if (close(v, q.answerNum)) return this.finish(true, null);
    this.tries++;
    const k = q.options.findIndex((o, i) => i > 0 && q.whys[i] && close(v, Quiz.parseNum(o)));
    const hint = k > 0 ? q.whys[k] : 'Revisa la fórmula y los pasos.';
    if (this.tries < 2) {
      if (typeof Fx !== 'undefined') Fx.bad();
      msg.innerHTML = mathify(escapeHtml(`🤔 Todavía no. ${hint} Tienes otro intento.`));
      return;
    }
    this.finish(false, k > 0 ? `Escribiste ${fmtNum(v)}: ${q.whys[k]}` : null);
  }

  answer(i, btn) {
    if (this.answered) return;
    const ci = this.cur.correct;
    const buttons = this.el.querySelectorAll('.quiz-options .option-btn');
    buttons.forEach((b) => { b.disabled = true; });
    this.el.querySelector(`.quiz-options .option-btn[data-i="${ci}"]`).classList.add('correct');
    if (i !== ci) btn.classList.add('wrong');
    const why = this.cur.whys && this.cur.whys[i];
    this.finish(i === ci, i !== ci && why ? `Elegiste ${this.cur.options[i]}: ${why}` : null);
  }

  // Cierra la pregunta: puntaje, XP, racha, errores para el reporte y la explicación.
  finish(ok, mistake) {
    if (this.answered) return;
    this.answered = true;
    const typedIn = this.el.querySelector('.typed-in');
    if (typedIn) {
      typedIn.disabled = true;
      this.el.querySelector('.typed-go').disabled = true;
      const msg = this.el.querySelector('.typed-msg');
      msg.innerHTML = ok ? '✅ ¡Exacto!' : mathify(escapeHtml(`La respuesta era ${this.cur.options[0]}.`));
      msg.className = 'typed-msg ' + (ok ? 'ok' : 'bad');
    }
    if (typeof Fx !== 'undefined') (ok ? Fx.good() : Fx.bad());
    if (!ok) Progress.logMistake(this.key.split('-')[0].replace(/\d+$/, ''), this.cur.topic || this.key);
    if (mistake) this.el.querySelector('.mistake').innerHTML = mathify(escapeHtml(mistake)) + '<br>';

    if (ok) {
      this.score++;
      this.streak++;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;
      // El XP de cada pregunta se gana una sola vez (repetir el quiz no lo duplica).
      if (Progress.setFlag(this.xpFlag())) {
        const bonus = this.streak >= 3 ? 5 : 0;
        this.xpEarned += 10 + bonus;
        Progress.addXp(10 + bonus, bonus ? `+${10 + bonus} XP · racha de ${this.streak} 🔥` : null);
      }
    } else {
      this.streak = 0;
    }
    this.el.querySelector('.verdict').textContent = ok ? '✅ ¡Correcto! ' : '❌ No era esa. ';
    this.el.querySelector('.quiz-explain').classList.add('show');
    this.el.querySelector('.quiz-nav').classList.add('show');
  }

  xpFlag() {
    return `quiz:${this.key}:${this.order[this.idx]}`;
  }

  next() {
    this.idx++;
    this.render();
  }

  retry() {
    this.reset();
    this.render();
  }

  renderSummary() {
    const total = this.order.length;
    const pct = Math.round((this.score / total) * 100);
    let emoji = '🌱';
    let msg = 'Buen comienzo: vuelve a intentarlo, la física premia la paciencia.';
    if (pct >= 90) { emoji = '👑'; msg = '¡Impecable! Dominas este tema.'; }
    else if (pct >= 70) { emoji = '🚀'; msg = '¡Muy bien! Casi perfecto. Repasa las que fallaste.'; }
    else if (pct >= 50) { emoji = '📐'; msg = 'Vas por buen camino. Vuelve a los simuladores y reintenta.'; }
    const record = Progress.setQuizBest(this.key, this.score, total);
    if (this.score === total && typeof Stickers !== 'undefined') Stickers.award('perfecto');
    if (this.onDone) this.onDone(this.score, total);
    const fresh = this.questions.some((q) => q.make);
    this.el.innerHTML = `
      <div class="quiz-summary">
        <div class="big">${emoji}</div>
        <h3>${this.score} / ${total} correctas</h3>
        <p>${msg}</p>
        <p>${this.xpEarned ? `<strong>${this.xpEarned} XP</strong> ganados` : 'Ya habías ganado el XP de estas preguntas'}${record ? ' · 🏆 ¡Nuevo mejor puntaje!' : ''}</p>
        <p>Mejor racha: ${this.bestStreak} 🔥</p>
        ${fresh ? '<p>🎲 Al jugar de nuevo, los problemas numéricos traen valores nuevos.</p>' : ''}
        <button class="btn btn-primary" data-action="retry">Jugar de nuevo</button>
      </div>
    `;
  }
}

const MRU_FORMULA_QUESTIONS = [
  {
    q: 'Despeja t:  v = v₀ + a·t',
    options: ['t = (v − v₀) ÷ a', 't = v − v₀ − a', 't = a ÷ (v − v₀)', 't = v·a − v₀'],
    correct: 0,
    why: 'Primero resta v₀ a los dos lados: v − v₀ = a·t. Después divide entre a: t = (v − v₀) ÷ a. Primero se deshacen sumas, luego multiplicaciones.',
  },
  {
    q: 'Despeja v:  x = x₀ + v·t',
    options: ['v = (x − x₀) ÷ t', 'v = x − x₀ − t', 'v = (x + x₀) ÷ t', 'v = x ÷ t + x₀'],
    correct: 0,
    why: 'Resta x₀: x − x₀ = v·t. Divide entre t: v = (x − x₀) ÷ t.',
  },
  {
    q: 'Despeja d:  v² = v₀² + 2a·d',
    options: ['d = (v² − v₀²) ÷ (2a)', 'd = v² − v₀² − 2a', 'd = (v − v₀)² ÷ (2a)', 'd = 2a ÷ (v² − v₀²)'],
    correct: 0,
    why: 'Resta v₀²: v² − v₀² = 2a·d. Divide entre 2a: d = (v² − v₀²) ÷ (2a). Ojo: [[v² − v₀²]] NO es [[(v − v₀)²]].',
  },
  {
    units: 'speed',
    topic: 'frenado: velocidad inicial',
    gen: () => { const v0 = 2 * QU.int(3, 15); const a = QU.int(2, 5); return { v0, a, d: (v0 * v0) / (2 * a) }; },
    make: ({ v0, a, d }) => ({
      q: `Un carrito frena con a = −${a} m/s² y se detiene tras recorrer ${fmtNum(d)} m. ¿Con qué velocidad venía? (v₀ = √(v² − 2a·d), con v = 0)`,
      answer: QU.sp(v0),
      wrong: [[QU.sp(Math.sqrt(a * d)), 'olvidaste el 2 de 2·|a|·d dentro de la raíz.'], [QU.sp(2 * a * d), 'olvidaste sacar la raíz cuadrada: eso es v₀², no v₀.'], [QU.sp(d), 'ese número es la distancia, no la velocidad.'], [QU.sp(v0 * 2), 'te dio el doble: revisa la raíz.'], [QU.sp(v0 / 2), 'te dio la mitad: revisa el 2 de 2·|a|·d.']],
      why: `v₀ = √(0 − 2·(−${a})·${fmtNum(d)}) = √${fmtNum(2 * a * d)} = ${QU.spSI(v0)}. Como [[a]] es negativa (frena), −2a·d queda positivo dentro de la raíz.`,
    }),
  },
  {
    q: 'Conoces x₀, x y v, y necesitas el tiempo. ¿Qué despeje usas?',
    options: ['t = (x − x₀) ÷ v', 't = v ÷ (x − x₀)', 't = x·v − x₀', 'x = x₀ + v·t no tiene t'],
    correct: 0,
    why: 'De x = x₀ + v·t: despeja t restando x₀ y dividiendo entre v.',
  },
  {
    q: 'Despeja a:  x = x₀ + v₀·t + ½·a·t²',
    options: ['a = 2·(x − x₀ − v₀·t) ÷ t²', 'a = 2(x − x₀) ÷ t² − v₀', 'a = (x − x₀ − v₀·t) ÷ t', 'a = 2·(x − v₀) ÷ t²'],
    correct: 0,
    why: 'Resta x₀ y v₀·t (queda el término con a), luego divide entre ½t², que es lo mismo que multiplicar por [[2 ÷ t²]]: a = 2(x − x₀ − v₀·t) ÷ t².',
  },
  {
    units: 'speed',
    topic: 'MRU: tiempo',
    gen: () => { const v = QU.int(2, 12); const t = QU.int(3, 9); return { v, t, d: v * t }; },
    make: ({ v, t, d }) => ({
      q: `Un carrito con v = ${QU.sp(v)} recorre ${d} m en MRU desde x₀ = 0. ¿En cuánto tiempo? (t = (x − x₀) ÷ v)`,
      answer: `${t} s`,
      wrong: [[`${d * v} s`, 'multiplicaste distancia × velocidad; el tiempo es distancia ÷ velocidad.'], [`${fmtNum(v / d)} s`, 'dividiste al revés (v ÷ d); es d ÷ v.'], [`${d - v} s`, 'restaste; el tiempo es una división, d ÷ v.'], [`${t * 2} s`, 'te dio el doble: revisa la división.'], [`${t + 1} s`, 'te pasaste por 1: revisa la división.']],
      why: `t = ${d} ÷ ${v} = ${t} s (con v = ${QU.spSI(v)}). Despejar es elegir la fórmula y mover letras: los números después caen solos.`,
    }),
  },
  {
    units: 'speed',
    topic: 'MRUA: tiempo',
    gen: () => { const a = QU.int(2, 5); const t = QU.int(2, 8); return { a, t, v: a * t }; },
    make: ({ a, t, v }) => ({
      q: `De reposo (v₀ = 0) acelera con a = ${a} m/s² hasta llegar a ${QU.sp(v)}. ¿Cuánto tiempo tarda? (t = (v − v₀) ÷ a)`,
      answer: `${t} s`,
      wrong: [[`${v * a} s`, 'multiplicaste v × a; el tiempo es (v − v₀) ÷ a.'], [`${v + a} s`, 'sumaste; el tiempo es (v − v₀) ÷ a.'], [`${v - a} s`, 'restaste v − a; el tiempo es (v − v₀) ÷ a.'], [`${fmtNum(a / v)} s`, 'dividiste al revés (a ÷ v); es v ÷ a.'], [`${t * 2} s`, 'te dio el doble: revisa la división.']],
      why: `t = (${QU.spSI(v)} − 0) ÷ ${a} = ${t} s.`,
    }),
  },
  {
    units: 'speed',
    topic: 'MRUA: distancia',
    gen: () => ({ v0: QU.int(2, 10), a: QU.int(1, 4), t: QU.int(2, 8) }),
    make: ({ v0, a, t }) => {
      const x = v0 * t + 0.5 * a * t * t;
      return {
        q: `Un carrito va a ${QU.sp(v0)} y acelera con a = ${a} m/s² durante ${t} s. ¿Cuánto recorre? (x = v₀·t + ½·a·t²)`,
        answer: QU.n(x, 'm'),
        wrong: [[QU.n(v0 * t, 'm'), 'solo sumaste lo que "ya traía" (v₀·t); falta lo que ganó acelerando, ½·a·t².'], [QU.n(0.5 * a * t * t, 'm'), 'solo calculaste ½·a·t²; falta v₀·t (lo que avanza por la velocidad que ya traía).'], [QU.n(v0 * t + a * t * t, 'm'), 'olvidaste el ½ de ½·a·t².'], [QU.n((v0 + a * t) * t, 'm'), 'usaste la velocidad FINAL todo el tiempo; la velocidad fue cambiando.'], [QU.n(v0 + a * t, 'm'), 'eso es la velocidad final (v₀ + a·t), no la distancia.']],
        why: `x = ${v0}·${t} + ½·${a}·${t}² = ${v0 * t} + ${fmtNum(0.5 * a * t * t)} = ${fmtNum(x)} m (con v₀ = ${QU.spSI(v0)}). Lo que "ya traía" más lo que "ganó".`,
      };
    },
  },
  {
    q: 'La pendiente de un gráfico x–t y el área bajo un gráfico v–t son…',
    options: ['velocidad y distancia', 'distancia y velocidad', 'aceleración y velocidad', 'tiempo y posición'],
    correct: 0,
    why: 'La pendiente de x–t es la velocidad; el área bajo v–t es la distancia. Son los dos "secretos" de las gráficas.',
  },
];

const PROY_FORMULA_QUESTIONS = [
  {
    q: 'Despeja v₀:  R = v₀²·sen(2θ) ÷ g',
    options: ['v₀ = √(R·g ÷ sen(2θ))', 'v₀ = R·g ÷ sen(2θ)', 'v₀ = √(R ÷ g) · sen(2θ)', 'v₀ = R ÷ (g·sen(2θ))'],
    correct: 0,
    why: 'Multiplica por g y divide entre sen(2θ): v₀² = R·g ÷ sen(2θ). Como está al cuadrado, al final se saca raíz cuadrada.',
  },
  {
    q: 'Despeja g:  h = v₀²·sen²(θ) ÷ (2g)',
    options: ['g = v₀²·sen²(θ) ÷ (2h)', 'g = 2h ÷ (v₀²·sen²(θ))', 'g = v₀² ÷ (2h)', 'g = h ÷ 2'],
    correct: 0,
    why: 'Multiplica por 2g y divide entre 2h: g = v₀²·sen²(θ) ÷ (2h). La g baja de dividida y sube multiplicando.',
  },
  {
    units: 'speed',
    topic: 'despejar g',
    gen: () => { const g = QU.pick([2, 4, 5, 8, 16, 20, 25]); const v = QU.int(8, 30); return { g, v, R: (v * v) / g }; },
    make: ({ g, v, R }) => ({
      q: `En un planeta desconocido, un tiro a ${QU.sp(v)} y 45° llega a R = ${fmtNum(R)} m. ¿Cuánto vale g allí? (g = v₀²·sen(2θ) ÷ R, con sen 90° = 1)`,
      answer: QU.n(g, 'm/s²'),
      wrong: [[QU.n(g * 2, 'm/s²'), 'te dio el doble: revisa la división.'], [QU.n(g / 2, 'm/s²'), 'te dio la mitad: ¿usaste 2θ en vez de sen(90°) = 1?'], [QU.n(R / v, 'm/s²'), 'dividiste R ÷ v; es v₀² ÷ R.'], [QU.n(v / R, 'm/s²'), 'olvidaste elevar la velocidad al cuadrado.'], [QU.n(g + 10, 'm/s²'), 'le sumaste 10, como si fuera la Tierra.']],
      why: `g = ${v}² × 1 ÷ ${fmtNum(R)} = ${v * v} ÷ ${fmtNum(R)} = ${fmtNum(g)} m/s² (con v₀ = ${QU.spSI(v)}). ¡Despejando también se descubren planetas!`,
    }),
  },
  {
    units: 'speed',
    topic: 'velocidad vertical',
    gen: () => ({ t: QU.int(2, 8) }),
    make: ({ t }) => ({
      q: `Un proyectil estuvo ${t} s en el aire (g = 10 m/s², despegó y cayó a la misma altura). ¿Con qué velocidad vertical salió? (v_y = g·t ÷ 2)`,
      answer: QU.sp(5 * t),
      wrong: [[QU.sp(10 * t), 'olvidaste dividir entre 2: el tiempo total es subida + bajada.'], [QU.sp(2.5 * t), 'dividiste entre 4; es g·t ÷ 2.'], [QU.sp(t / 2), 'olvidaste multiplicar por g.'], [QU.sp(t), 'ese es el tiempo, no la velocidad.'], [QU.sp(20 * t), 'multiplicaste por 2 en vez de dividir.']],
      why: `De t = 2v_y ÷ g se despeja v_y = g·t ÷ 2 = 10·${t} ÷ 2 = ${QU.spSI(5 * t)}.`,
    }),
  },
  {
    topic: 'caída libre: tiempo',
    gen: () => { const t = QU.int(1, 6); return { t, h: 5 * t * t }; },
    make: ({ t, h }) => ({
      q: `Sueltas una piedra desde ${h} m de altura. ¿Cuánto tarda en caer? (t = √(2h ÷ g), g = 10 m/s²)`,
      answer: QU.n(t, 's'),
      wrong: [[QU.n(h / 10, 's'), 'olvidaste el 2 y la raíz: t = √(2h ÷ g).'], [QU.n(Math.sqrt(h / 10), 's'), 'olvidaste el 2 de 2h dentro de la raíz.'], [QU.n((2 * h) / 10, 's'), 'olvidaste sacar la raíz cuadrada.'], [QU.n(t * 2, 's'), 'te dio el doble: revisa la raíz.'], [QU.n(h / 5, 's'), 'olvidaste la raíz cuadrada.']],
      why: `t = √(2·${h} ÷ 10) = √${t * t} = ${t} s. La masa no aparece: caer es igual de lento para todos.`,
    }),
  },
  {
    units: 'speed',
    topic: 'alcance a 45°',
    gen: () => ({ v: 5 * QU.int(2, 8) }),
    make: ({ v }) => ({
      q: `A 45° el alcance es R = v₀² ÷ g. Si v₀ = ${QU.sp(v)} y g = 10 m/s², ¿cuánto alcanza?`,
      answer: QU.n((v * v) / 10, 'm'),
      wrong: [[QU.n((v * v) / 20, 'm'), 'dividiste entre 2g; el alcance a 45° es v₀² ÷ g.'], [QU.n(v / 10, 'm'), 'olvidaste elevar la velocidad al cuadrado.'], [QU.n(v * 10, 'm'), 'multiplicaste por g; hay que dividir.'], [QU.n(v * v, 'm'), 'olvidaste dividir entre g.'], [QU.n(v, 'm'), 'esa es la velocidad, no el alcance.']],
      why: `R = ${v}² ÷ 10 = ${v * v} ÷ 10 = ${fmtNum((v * v) / 10)} m (con v₀ = ${QU.spSI(v)}). Recuerda: la velocidad va AL CUADRADO.`,
    }),
  },
  {
    q: 'Despeja sen(2θ):  R = v₀²·sen(2θ) ÷ g',
    options: ['sen(2θ) = R·g ÷ v₀²', 'sen(2θ) = v₀² ÷ (R·g)', 'sen(2θ) = R ÷ g', 'sen(2θ) = R ÷ v₀²'],
    correct: 0,
    why: 'Multiplica por g: R·g = v₀²·sen(2θ). Divide entre v₀²: sen(2θ) = R·g ÷ v₀². Si da mayor que 1, ¡el tiro es imposible!',
  },
  {
    units: 'speed',
    topic: 'altura máxima',
    gen: () => ({ vy: 5 * QU.int(1, 6) }),
    make: ({ vy }) => ({
      q: `Un proyectil sale con v_y = ${QU.sp(vy)} hacia arriba (g = 10 m/s²). ¿Qué altura máxima alcanza? (h = v_y² ÷ (2g))`,
      answer: QU.n((vy * vy) / 20, 'm'),
      wrong: [[QU.n((vy * vy) / 10, 'm'), 'dividiste entre g; es entre 2g.'], [QU.n(vy / 20, 'm'), 'olvidaste elevar v_y al cuadrado.'], [QU.n((vy * vy) / 2, 'm'), 'dividiste entre 2 y olvidaste la g: es ÷ (2g).'], [QU.n(vy / 2, 'm'), 'olvidaste el cuadrado y la g.'], [QU.n(vy * 2, 'm'), 'multiplicaste; la altura es v_y² ÷ (2g).']],
      why: `h = ${vy}² ÷ 20 = ${vy * vy} ÷ 20 = ${fmtNum((vy * vy) / 20)} m (con v_y = ${QU.spSI(vy)}).`,
    }),
  },
];

// Preguntas numéricas de Newton que se usan en dos bancos (mini quiz 2ª ley y gimnasio).
const NQ = {
  fma: {
    units: 'mass',
    topic: 'F = m·a',
    gen: () => { const m = QU.int(2, 12); const a = QU.int(1, 6); return { m, a, F: m * a }; },
    make: ({ m, a, F }) => ({
      q: `Un cuerpo de ${QU.ms(m)} recibe una fuerza de ${F} N sin fricción. ¿Cuál es su aceleración?`,
      answer: QU.n(a, 'm/s²'),
      wrong: [[QU.n(F * m, 'm/s²'), 'multiplicaste F × m; la aceleración es F ÷ m.'], [QU.n(m / F, 'm/s²'), 'dividiste al revés (m ÷ F); es F ÷ m.'], [QU.n(F - m, 'm/s²'), 'restaste; la aceleración es una división, F ÷ m.'], [QU.n(F + m, 'm/s²'), 'sumaste; la aceleración es F ÷ m.'], [QU.n(a * 2, 'm/s²'), 'te dio el doble: revisa la división.']],
      why: `a = F ÷ m = ${F} ÷ ${m} = ${a} m/s² (con m = ${QU.msSI(m)}).`,
    }),
  },
  neta: {
    units: 'mass',
    topic: 'fuerza neta con fricción',
    gen: () => { const m = QU.int(2, 8); const a = QU.int(1, 5); const f = QU.int(2, 12); return { m, a, f, F: m * a + f }; },
    make: ({ m, a, f, F }) => ({
      q: `Empujas con ${F} N, la fricción hace ${f} N y el cuerpo tiene una masa de ${QU.ms(m)}. ¿Aceleración?`,
      answer: QU.n(a, 'm/s²'),
      wrong: [[QU.n(F / m, 'm/s²'), 'olvidaste restar la fricción: primero F neta = F − f.'], [QU.n((F + f) / m, 'm/s²'), 'SUMASTE la fricción; la fricción se opone, se resta.'], [QU.n(f / m, 'm/s²'), 'usaste solo la fricción; la neta es F − f.'], [QU.n(F - f, 'm/s²'), 'esa es la fuerza neta en N; falta dividir entre la masa.'], [QU.n(a + 1, 'm/s²'), 'te pasaste por 1: revisa la resta y la división.']],
      why: `Primero la neta: ${F} − ${f} = ${F - f} N. Después a = ${F - f} ÷ ${m} = ${a} m/s² (con m = ${QU.msSI(m)}). Primero se restan las fuerzas, después se divide entre la masa.`,
    }),
  },
  friccion: {
    units: 'mass',
    topic: 'fricción',
    gen: () => ({ m: QU.int(2, 30), mu: QU.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5]) }),
    make: ({ m, mu }) => {
      const F = mu * m * 10;
      return {
        q: `Un bloque de ${QU.ms(m)} sobre el piso con μ = ${fmtNum(mu)}. ¿Qué fuerza necesitas, como mínimo, para moverlo? (f máx = μ·m·g, g = 10 m/s²)`,
        answer: QU.n(F, 'N'),
        wrong: [[QU.n(mu * m, 'N'), 'olvidaste multiplicar por g: N = m·g.'], [QU.n(m * 10, 'N'), 'ese es el peso (la normal); falta multiplicar por μ.'], [QU.n(mu * 10, 'N'), 'olvidaste la masa.'], [QU.n(F * 10, 'N'), 'multiplicaste por g dos veces.'], [QU.n(m / mu, 'N'), 'dividiste entre μ; es μ·m·g.']],
        why: `f máx = μ·m·g = ${fmtNum(mu)} × ${m} × 10 = ${fmtNum(F)} N (con m = ${QU.msSI(m)}). Con menos de eso, la fricción gana y a = 0.`,
      };
    },
  },
  peso: {
    units: 'mass',
    topic: 'peso',
    gen: () => ({ m: QU.int(2, 90) }),
    make: ({ m }) => ({
      q: `¿Cuánto pesa un cuerpo de ${QU.ms(m)} en la Tierra? (g = 10 m/s²)`,
      answer: QU.n(m * 10, 'N'),
      wrong: [[QU.n(m, 'N'), 'ese número es la masa; el peso es m·g.'], [QU.n(m / 10, 'N'), 'dividiste entre g; el peso es m·g.'], [QU.n(m * 100, 'N'), 'multiplicaste por 100; g ≈ 10 m/s².'], [QU.n(m + 10, 'N'), 'sumaste; el peso es m·g (multiplicación).'], [QU.n(m * 1000 * 10, 'N'), 'usaste la masa en gramos; en la fórmula va en kg.']],
      why: `P = m·g = ${m} × 10 = ${m * 10} N (con m = ${QU.msSI(m)}). El peso es una FUERZA (newtons), no kilos.`,
    }),
  },
};

const NEWTON_FORMULA_QUESTIONS = [
  {
    q: 'Despeja a:  F = m·a',
    options: ['a = F ÷ m', 'a = F · m', 'a = m ÷ F', 'a = F + m'],
    correct: 0,
    why: 'F = m·a divide entre m: a = F ÷ m. La aceleración es la fuerza "por cada kilo".',
  },
  {
    q: 'Despeja m:  P = m·g',
    options: ['m = P ÷ g', 'm = P · g', 'm = g ÷ P', 'm = P − g'],
    correct: 0,
    why: 'P = m·g divide entre g: m = P ÷ g. Con el peso en la mano, puedes calcular la masa.',
  },
  NQ.fma,
  NQ.peso,
  NQ.friccion,
  NQ.neta,
  {
    q: 'Despeja μ:  f = μ·N',
    options: ['μ = f ÷ N', 'μ = f · N', 'μ = N ÷ f', 'μ = f − N'],
    correct: 0,
    why: 'μ = f ÷ N. La μ no tiene unidad: es solo qué tan "pegajosa" es la pareja de superficies.',
  },
  {
    q: 'Plano SIN fricción a 30° (sen 30° = 0,5, g = 10). ¿Aceleración? (a = g·sen θ)',
    options: ['5 m/s²', '10 m/s²', '8,7 m/s²', '2 m/s²'],
    correct: 0,
    why: 'a = 10 × 0,5 = 5 m/s². En el plano solo una parte del peso empuja cuesta abajo: mg·sen θ.',
  },
];

const NEWTON_Q1 = [
  {
    q: 'Vas en un bus y frena de golpe: te vas hacia adelante. ¿Por qué?',
    options: ['Por tu inercia: tu cuerpo quiere seguir moviéndose', 'Porque el frenado te jala', 'Por la gravedad', 'Por la fuerza normal del asiento'],
    correct: 0,
    why: 'Primera ley (inercia): tu cuerpo sigue con la velocidad que traía hasta que algo (el cinturón, tu mano) lo frena.',
  },
  {
    q: 'Si TODAS las fuerzas sobre un cuerpo se anulan (F neta = 0), un cuerpo que ya se mueve…',
    options: ['sigue en línea recta a velocidad constante', 'se frena poco a poco', 'acelera despacio', 'cae hacia abajo'],
    correct: 0,
    why: 'Sin fuerza neta no hay aceleración: lo que se mueve, sigue moviéndose igual de rápido y en línea recta.',
  },
  {
    q: 'El truco de jalar el mantel sin que se caigan los platos funciona porque…',
    options: ['los platos tienen inercia: tienden a quedarse quietos', 'el mantel es resbaloso por magia', 'los platos no tienen peso', 'el mantel empuja los platos hacia abajo'],
    correct: 0,
    why: 'Si jalas muy rápido, casi no hay tiempo de que la fricción arrastre a los platos: su inercia los deja donde estaban.',
  },
  {
    q: 'Una pelota viaja por el espacio, lejos de planetas y sin rozamiento. ¿Qué hará?',
    options: ['seguirá para siempre en línea recta a la misma velocidad', 'se detendrá poco a poco', 'irá más rápido con el tiempo', 'hará una espiral'],
    correct: 0,
    why: 'Sin fuerzas que actúen, no hay forma de cambiar la velocidad: MRU eterno. En el espacio no necesitas "empujar" para seguir.',
  },
  {
    q: 'El cinturón de seguridad salva vidas porque…',
    options: ['aplica una fuerza que frena tu cuerpo con el carro', 'aumenta tu masa', 'quita la gravedad', 'reduce la inercia del carro'],
    correct: 0,
    why: 'En un choque el carro se detiene de golpe; tu cuerpo quiere seguir. El cinturón es la fuerza externa que te frena a tiempo.',
  },
];

const NEWTON_Q2 = [
  NQ.fma,
  {
    q: 'Con la misma fuerza, si duplicas la masa del cuerpo, su aceleración…',
    options: ['se reduce a la mitad', 'se duplica', 'no cambia', 'se vuelve cero'],
    correct: 0,
    why: 'a = F ÷ m: más masa = más inercia = menos aceleración.',
  },
  NQ.neta,
  {
    q: '¿Qué es 1 newton (N)?',
    options: ['La fuerza que da 1 m/s² a 1 kg', 'La masa que cae a 9,8 m/s²', 'La energía de 1 joule', '1 metro por segundo'],
    correct: 0,
    why: '1 N = 1 kg·m/s². La unidad de fuerza sale de la propia F = m·a.',
  },
  NQ.friccion,
];

const NEWTON_Q3 = [
  {
    q: 'Al patear una pelota, la pelota al pie…',
    options: ['lo empuja con la misma fuerza pero al contrario', 'lo empuja con menos fuerza', 'no lo empuja', 'lo empuja más fuerte'],
    correct: 0,
    why: 'Tercera ley: la acción y la reacción son iguales de grandes y opuestas. Lo que duele es la reacción.',
  },
  {
    q: 'Un cohete vuela porque…',
    options: ['expulsa gases hacia abajo y los gases lo empujan hacia arriba', 'el suelo lo empuja', 'el aire lo empuja por delante', 'su peso es negativo'],
    correct: 0,
    why: 'Acción-reacción: el cohete empuja gases abajo; los gases empujan el cohete arriba. Funciona igual en el vacío.',
  },
  {
    q: 'Si acción y reacción son iguales y opuestas, ¿por qué no se anulan?',
    options: ['porque actúan sobre cuerpos distintos', 'porque la reacción siempre es más débil', 'porque la fricción las suma', 'se anulan, pero despacio'],
    correct: 0,
    why: 'La acción la recibe un cuerpo y la reacción el otro. Solo se anulan las fuerzas que actúan sobre UN MISMO cuerpo.',
  },
  {
    q: 'Un patinador grande y uno pequeño, de pie en el hielo, se empujan con fuerza. ¿Qué pasa?',
    options: ['los dos sienten la misma fuerza, pero el pequeño acelera más', 'el grande empuja más fuerte', 'solo se mueve el pequeño', 'ninguno se mueve'],
    correct: 0,
    why: 'Misma fuerza para los dos (3ª ley), pero a = F ÷ m: el de menos masa sale con más aceleración.',
  },
  {
    q: 'Caminamos porque…',
    options: ['empujamos el suelo hacia atrás y el suelo nos empuja hacia adelante', 'el aire nos empuja por la espalda', 'la gravedad nos jala hacia adelante', 'el suelo se mueve bajo nosotros'],
    correct: 0,
    why: 'Tu pie empuja el suelo hacia atrás (acción); el suelo te empuja hacia adelante (reacción). Sin fricción (hielo puro) no podrías caminar.',
  },
];
