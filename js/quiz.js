const MRU_QUESTIONS = [
  {
    q: 'Un carrito recorre 100 m en 5 s con velocidad constante. ¿Cuál es su velocidad?',
    options: ['20 m/s', '0,5 m/s', '500 m/s', '5 m/s'],
    correct: 0,
    why: 'v = d ÷ t = 100 m ÷ 5 s = 20 m/s. En el MRU la velocidad nunca cambia.',
  },
  {
    q: 'En un gráfico v–t, ¿cómo se ve un MRU?',
    options: ['Una línea horizontal', 'Una línea inclinada', 'Una parábola', 'Una escalera'],
    correct: 0,
    why: 'Si la velocidad no cambia, su gráfica es una línea recta paralela al eje del tiempo.',
  },
  {
    q: '¿Cuánto es 72 km/h expresado en m/s?',
    options: ['72 m/s', '20 m/s', '200 m/s', '36 m/s'],
    correct: 1,
    why: '72 ÷ 3,6 = 20 m/s. Truco: para pasar km/h a m/s se divide entre 3,6.',
  },
  {
    q: 'El área bajo la curva de un gráfico v–t representa…',
    options: ['la aceleración', 'la distancia recorrida', 'la posición inicial', 'el tiempo'],
    correct: 1,
    why: 'El área (velocidad × tiempo) es el desplazamiento. Por eso el área de un rectángulo v·t da la distancia.',
  },
  {
    q: 'Un auto parte del reposo con a = 2 m/s². ¿Qué velocidad tendrá a los 3 s?',
    options: ['3 m/s', '5 m/s', '6 m/s', '9 m/s'],
    correct: 2,
    why: 'v = v₀ + a·t = 0 + 2 × 3 = 6 m/s.',
  },
  {
    q: 'La pendiente (inclinación) de un gráfico x–t nos dice…',
    options: ['la velocidad', 'la aceleración', 'la posición', 'el tiempo'],
    correct: 0,
    why: 'La pendiente del gráfico de posición es la velocidad: si es más inclinada, el objeto se mueve más rápido.',
  },
  {
    q: 'Un auto que va a 10 m/s frena con a = −2 m/s². ¿Cuánto tarda en detenerse?',
    options: ['2 s', '5 s', '10 s', '20 s'],
    correct: 1,
    why: 'Queremos v = 0: 0 = 10 − 2·t → t = 5 s. La aceleración negativa resta velocidad cada segundo.',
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
    q: 'Un carrito va a 20 m/s y otro a 15 m/s en la misma dirección. El primero está 30 m detrás. ¿En cuánto lo alcanza?',
    options: ['2 s', '3 s', '6 s', '12 s'],
    correct: 2,
    why: 'Lo alcanza 5 m/s más rápido (20 − 15). Cada segundo acorta 5 m: 30 ÷ 5 = 6 s.',
  },
  {
    q: 'En un MRUA, la gráfica x–t es…',
    options: ['una recta', 'una parábola', 'una onda', 'un punto fijo'],
    correct: 1,
    why: 'Como x = x₀ + v₀·t + ½·a·t², la posición depende del tiempo al cuadrado: la curva es una parábola.',
  },
  {
    q: 'Una piedra cae en caída libre con g = 10 m/s² desde el reposo. ¿Qué velocidad tendrá a los 4 s?',
    options: ['4 m/s', '10 m/s', '40 m/s', '80 m/s'],
    correct: 2,
    why: 'v = g·t = 10 × 4 = 40 m/s. Cada segundo de caída suma 10 m/s de velocidad.',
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
    why: 'El alcance = v²·sen(2θ) ÷ g es máximo cuando sen(2θ) = 1, es decir 2θ = 90°, o sea θ = 45°.',
  },
  {
    q: 'Se lanza a 20 m/s y 30° (g = 10). ¿Cuánto tarda en volver al suelo? (t = 2·v·senθ ÷ g)',
    options: ['1 s', '2 s', '4 s', '20 s'],
    correct: 1,
    why: 't = 2·v·senθ ÷ g = 2 × 20 × 0,5 ÷ 10 = 2 s.',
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
    this.idx = 0;
    this.answered = false;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.xpEarned = 0;
  }

  render() {
    if (this.idx >= this.order.length) return this.renderSummary();
    const q = this.questions[this.order[this.idx]];
    const paid = Progress.hasFlag(this.xpFlag());
    // Las opciones se barajan en cada pregunta; data-i guarda el índice original.
    const optOrder = Quiz.shuffle(q.options.map((_, i) => i));
    this.el.innerHTML = `
      <div class="quiz-progress">
        <span>Pregunta ${this.idx + 1} de ${this.order.length}</span>
        <span class="streak">${this.streak > 1 ? `🔥 Racha de ${this.streak}` : paid ? '✔ XP de esta pregunta ya ganado' : 'Acierta para +10 XP'}</span>
      </div>
      <p class="quiz-question">${q.q}</p>
      <div class="quiz-options">
        ${optOrder.map((i) => `<button class="option-btn" data-i="${i}">${q.options[i]}</button>`).join('')}
      </div>
      <div class="quiz-explain" aria-live="polite"><strong class="verdict"></strong>${q.why}</div>
      <div class="quiz-nav">
        <button class="btn btn-primary btn-block" data-action="next">
          ${this.idx === this.order.length - 1 ? 'Ver resultado →' : 'Siguiente →'}
        </button>
      </div>
    `;
    this.answered = false;
    this.el.querySelectorAll('.quiz-options .option-btn').forEach((b) => {
      b.addEventListener('click', () => this.answer(parseInt(b.dataset.i, 10), b));
    });
  }

  answer(i, btn) {
    if (this.answered) return;
    this.answered = true;
    const q = this.questions[this.order[this.idx]];
    const ci = q.correct;
    const buttons = this.el.querySelectorAll('.quiz-options .option-btn');
    buttons.forEach((b) => { b.disabled = true; });
    this.el.querySelector(`.quiz-options .option-btn[data-i="${ci}"]`).classList.add('correct');

    if (i === ci) {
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
      btn.classList.add('wrong');
      this.streak = 0;
    }
    this.el.querySelector('.verdict').textContent = i === ci ? '✅ ¡Correcto! ' : '❌ No era esa. ';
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
    if (this.onDone) this.onDone(this.score, total);
    this.el.innerHTML = `
      <div class="quiz-summary">
        <div class="big">${emoji}</div>
        <h3>${this.score} / ${total} correctas</h3>
        <p>${msg}</p>
        <p>${this.xpEarned ? `<strong>${this.xpEarned} XP</strong> ganados` : 'Ya habías ganado el XP de estas preguntas'}${record ? ' · 🏆 ¡Nuevo mejor puntaje!' : ''}</p>
        <p>Mejor racha: ${this.bestStreak} 🔥</p>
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
    why: 'Resta v₀²: v² − v₀² = 2a·d. Divide entre 2a: d = (v² − v₀²) ÷ (2a). Ojo: v² − v₀² NO es (v − v₀)².',
  },
  {
    q: 'Un carrito frena con a = −2 m/s² y se detiene tras recorrer 25 m. ¿Con qué velocidad venía? (v₀ = √(v² − 2a·d), con v = 0)',
    options: ['10 m/s', '5 m/s', '50 m/s', '25 m/s'],
    correct: 0,
    why: 'v₀ = √(0 − 2·(−2)·25) = √100 = 10 m/s. Con a negativa, −2a·d se vuelve positivo dentro de la raíz.',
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
    why: 'Resta x₀ y v₀·t (queda el término con a), luego divide entre ½t², que es lo mismo que multiplicar por 2 ÷ t²: a = 2(x − x₀ − v₀·t) ÷ t².',
  },
  {
    q: 'Un carrito con v₀ = 8 m/s recorre 40 m en MRU desde x₀ = 0. ¿En cuánto tiempo? (t = (x − x₀) ÷ v)',
    options: ['5 s', '6 s', '8 s', '320 s'],
    correct: 0,
    why: 't = 40 ÷ 8 = 5 s. Despejar es solo elegir la fórmula y mover letras: los números después caen solos.',
  },
  {
    q: 'De reposo (v₀ = 0) acelera con a = 3 m/s² hasta llegar a v = 12 m/s. ¿Cuánto tiempo? (t = (v − v₀) ÷ a)',
    options: ['4 s', '9 s', '15 s', '36 s'],
    correct: 0,
    why: 't = (12 − 0) ÷ 3 = 4 s.',
  },
  {
    q: 'Un carrito va a 6 m/s y acelera con a = 2 m/s² durante 7 s. ¿Cuánto recorre? (x = v₀·t + ½·a·t²)',
    options: ['91 m', '42 m', '49 m', '84 m'],
    correct: 0,
    why: 'x = 6·7 + ½·2·7² = 42 + 49 = 91 m. Los dos términos se suman: uno es lo que "ya traía" y el otro lo que "ganó".',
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
    q: 'En un planeta desconocido, un tiro a v₀ = 16 m/s y 45° llega a R = 64 m. ¿Cuánto vale g allí? (g = v₀²·sen(2θ) ÷ R, con sen(90°) = 1)',
    options: ['4 m/s²', '1,6 m/s²', '16 m/s²', '2,5 m/s²'],
    correct: 0,
    why: 'g = 16² × 1 ÷ 64 = 256 ÷ 64 = 4 m/s². ¡Despejando también se descubren planetas!',
  },
  {
    q: 'Un proyectil estuvo 4 s en el aire (g = 10, despegó y cayó a la misma altura). ¿Con qué velocidad vertical salió? (v_y = g·t ÷ 2)',
    options: ['20 m/s', '40 m/s', '10 m/s', '2 m/s'],
    correct: 0,
    why: 'De t = 2v_y ÷ g se despeja v_y = g·t ÷ 2 = 10·4 ÷ 2 = 20 m/s.',
  },
  {
    q: 'Sueltas una piedra desde 45 m de altura. ¿Cuánto tarda en caer? (t = √(2h ÷ g), g = 10)',
    options: ['3 s', '4,5 s', '9 s', '1,5 s'],
    correct: 0,
    why: 't = √(2·45 ÷ 10) = √9 = 3 s. La masa no aparece: caer es igual de lento para todos.',
  },
  {
    q: 'A 45° el alcance es R = v₀² ÷ g. Si v₀ = 30 m/s y g = 10, ¿cuánto alcanza?',
    options: ['90 m', '45 m', '30 m', '900 m'],
    correct: 0,
    why: 'R = 30² ÷ 10 = 900 ÷ 10 = 90 m. Recuerda: la velocidad va AL CUADRADO.',
  },
  {
    q: 'Despeja sen(2θ):  R = v₀²·sen(2θ) ÷ g',
    options: ['sen(2θ) = R·g ÷ v₀²', 'sen(2θ) = v₀² ÷ (R·g)', 'sen(2θ) = R ÷ g', 'sen(2θ) = R ÷ v₀²'],
    correct: 0,
    why: 'Multiplica por g: R·g = v₀²·sen(2θ). Divide entre v₀²: sen(2θ) = R·g ÷ v₀². Si da mayor que 1, ¡el tiro es imposible!',
  },
  {
    q: 'Un proyectil sale con v_y = 15 m/s hacia arriba (g = 10). ¿Qué altura máxima alcanza? (h = v_y² ÷ (2g))',
    options: ['11,25 m', '22,5 m', '45 m', '7,5 m'],
    correct: 0,
    why: 'h = 15² ÷ 20 = 225 ÷ 20 = 11,25 m.',
  },
];

const NEWTON_QUESTIONS = [
  {
    q: 'Un libro está sobre la mesa y aplicas dos fuerzas iguales y opuestas. El libro…',
    options: ['se queda quieto o sigue a velocidad constante', 'acelera', 'se mueve hacia un lado', 'sube de masa'],
    correct: 0,
    why: 'Fuerzas iguales y opuestas se anulan: la fuerza neta es 0, así que la aceleración es 0. Es la primera ley (inercia).',
  },
  {
    q: 'Si la fuerza NETA sobre un cuerpo es cero, su aceleración es…',
    options: ['cero', 'igual a su masa', 'igual a su velocidad', '9,8 m/s²'],
    correct: 0,
    why: 'a = F neta ÷ m. Si F neta = 0, entonces a = 0, sin importar la masa.',
  },
  {
    q: '¿Cuál es la unidad de la fuerza en el Sistema Internacional?',
    options: ['el newton (N)', 'el kilogramo (kg)', 'el metro (m)', 'el joule (J)'],
    correct: 0,
    why: '1 N = 1 kg·m/s²: la fuerza que da 1 m/s² de aceleración a 1 kg.',
  },
  {
    q: '¿Por qué te vas hacia adelante cuando un bus frena de golpe?',
    options: ['por la inercia: tu cuerpo quiere seguir moviéndose', 'porque el frenado te jala', 'por la gravedad', 'por la normal de la mesa'],
    correct: 0,
    why: 'Tu cuerpo tiende a conservar su velocidad (inercia). El bus se detiene; tú no, hasta que algo te frena.',
  },
  {
    q: 'Al patear una pelota, la pelota al pie…',
    options: ['lo empuja con la misma fuerza pero en sentido contrario', 'lo empuja con menos fuerza', 'no lo empuja', 'lo empuja más fuerte'],
    correct: 0,
    why: 'Tercera ley: a toda acción corresponde una reacción igual de grande y en sentido contrario, aplicada en otro cuerpo.',
  },
  {
    q: 'Un libro de 2 kg está sobre una mesa. ¿Qué fuerza normal (N) hace la mesa? (g = 10)',
    options: ['20 N', '2 N', '10 N', '5 N'],
    correct: 0,
    why: 'En una superficie horizontal, N = P = m·g = 2 × 10 = 20 N.',
  },
  {
    q: 'Con la misma fuerza, si duplicas la masa del cuerpo, su aceleración…',
    options: ['se reduce a la mitad', 'se duplica', 'no cambia', 'se vuelve cero'],
    correct: 0,
    why: 'a = F ÷ m. Más masa = más inercia = menos aceleración con la misma fuerza.',
  },
  {
    q: 'La fuerza de fricción entre un cuerpo y el suelo…',
    options: ['se opone al movimiento', 'favorece el movimiento', 'no depende del peso', 'apunta hacia arriba'],
    correct: 0,
    why: 'La fricción siempre se opone al deslizamiento: por eso frena las cosas y calienta las manos al frotarlas.',
  },
  {
    q: 'En el vacío, una pluma y un martillo caen igual de rápido porque…',
    options: ['sin aire, la gravedad acelera igual a todos los cuerpos', 'pesan lo mismo', 'la gravedad desaparece', 'la pluma es mágica'],
    correct: 0,
    why: 'Sin aire no hay fricción; la gravedad da la misma aceleración (g) a toda masa. Lo demostró el astronauta David Scott en la Luna.',
  },
  {
    q: 'Un cohete sube porque…',
    options: ['expulsa gases hacia abajo y los gases lo empujan hacia arriba', 'el suelo lo empuja', 'el aire lo empuja', 'su peso es negativo'],
    correct: 0,
    why: 'Acción-reacción: el cohete empuja los gases hacia abajo y los gases empujan el cohete hacia arriba. Por eso funciona incluso en el vacío.',
  },
];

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
  {
    q: 'Un cuerpo de 5 kg recibe una fuerza de 20 N sin fricción. ¿Cuál es su aceleración?',
    options: ['4 m/s²', '0,25 m/s²', '100 m/s²', '25 m/s²'],
    correct: 0,
    why: 'a = F ÷ m = 20 ÷ 5 = 4 m/s².',
  },
  {
    q: '¿Cuánto pesa un cuerpo de 8 kg en la Tierra? (g = 10 m/s²)',
    options: ['80 N', '8 N', '0,8 N', '800 N'],
    correct: 0,
    why: 'P = m·g = 8 × 10 = 80 N. El peso es una FUERZA (newtons), no kilos.',
  },
  {
    q: 'Un bloque de 10 kg sobre hielo con μ = 0,1. ¿Cuál es la fuerza mínima para moverlo? (f máx = μ·m·g)',
    options: ['10 N', '1 N', '100 N', '0,1 N'],
    correct: 0,
    why: 'f máx = 0,1 × 10 × 10 = 10 N. Si empujas con 10 N o menos, el bloque no se mueve.',
  },
  {
    q: 'Empujas con 24 N, la fricción hace 8 N, el cuerpo es de 4 kg. ¿Aceleración?',
    options: ['4 m/s²', '6 m/s²', '2 m/s²', '3 m/s²'],
    correct: 0,
    why: 'F neta = 24 − 8 = 16 N. a = 16 ÷ 4 = 4 m/s². Primero se restan las fuerzas, después se divide entre la masa.',
  },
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
  {
    q: 'Un cuerpo de 5 kg recibe 20 N sin fricción. ¿Aceleración?',
    options: ['4 m/s²', '0,25 m/s²', '100 m/s²', '25 m/s²'],
    correct: 0,
    why: 'a = F ÷ m = 20 ÷ 5 = 4 m/s².',
  },
  {
    q: 'Con la misma fuerza, si duplicas la masa del cuerpo, su aceleración…',
    options: ['se reduce a la mitad', 'se duplica', 'no cambia', 'se vuelve cero'],
    correct: 0,
    why: 'a = F ÷ m: más masa = más inercia = menos aceleración.',
  },
  {
    q: 'Empujas con 24 N, la fricción hace 8 N y el cuerpo tiene una masa de 4 kg. ¿Aceleración?',
    options: ['4 m/s²', '6 m/s²', '2 m/s²', '3 m/s²'],
    correct: 0,
    why: 'Primero la neta: 24 − 8 = 16 N. Después a = 16 ÷ 4 = 4 m/s².',
  },
  {
    q: '¿Qué es 1 newton (N)?',
    options: ['La fuerza que da 1 m/s² a 1 kg', 'La masa que cae a 9,8 m/s²', 'La energía de 1 joule', '1 metro por segundo'],
    correct: 0,
    why: '1 N = 1 kg·m/s². La unidad de fuerza sale de la propia F = m·a.',
  },
  {
    q: 'Un bloque de 10 kg sobre hielo con μ = 0,1. ¿Qué fuerza necesitas mínimo para moverlo?',
    options: ['10 N', '1 N', '100 N', '0,1 N'],
    correct: 0,
    why: 'f máx = μ·m·g = 0,1 × 10 × 10 = 10 N. Con menos de eso, la fricción gana y a = 0.',
  },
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
