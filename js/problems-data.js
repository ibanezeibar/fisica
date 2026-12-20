// Problemas de la vida real (contextos venezolanos) y jefes finales. Ver js/problems.js.
// gen(R) elige valores (R.pick / R.int); los datos se escriben en SI. g = 10 m/s² salvo que se diga.
const f2s = (v) => fmtNum(v);

const MRU_PROBLEMS = [
  {
    id: 'metro', emoji: '🚇', title: 'El Metro frena en la estación', place: 'Metro de Caracas',
    gen: (R) => ({ vk: R.pick([54, 72, 90]), a: R.pick([1, 1.2, 1.5]) }),
    story: (p) => `Un tren del Metro de Caracas va a ${p.vk} km/h cuando empieza a frenar con una desaceleración de ${f2s(p.a)} m/s². ¿Cuántos metros necesita para detenerse por completo?`,
    ask: {
      answer: 'd',
      choices: [['d', 'La distancia que recorre hasta parar'], ['a', 'La aceleración del tren'], ['t', 'El tiempo que tarda en frenar'], ['v', 'La velocidad que lleva']],
      why: () => '"¿Cuántos metros…?" pregunta una DISTANCIA: la distancia de frenado d.',
    },
    data: (p) => [
      { sym: 'v₀', name: 'velocidad inicial', value: p.vk / 3.6, unit: 'm/s', clue: `"va a ${p.vk} km/h": pásalo a m/s dividiendo entre 3,6.` },
      { sym: 'v', name: 'velocidad final', value: 0, unit: 'm/s', hidden: true, clue: '"hasta detenerse": al final la velocidad es 0 (dato escondido).' },
      { sym: 'a', name: 'aceleración', value: -p.a, unit: 'm/s²', clue: `"desaceleración de ${f2s(p.a)} m/s²": frenar es aceleración NEGATIVA, a = −${f2s(p.a)}.` },
    ],
    formulas: [
      { f: 'v² = v₀² + 2a·d', ok: true, why: 'Conecta velocidades, aceleración y distancia, sin necesitar el tiempo (que no tienes).' },
      { f: 'v = v₀ + a·t', why: 'Con esta sacarías el tiempo, no la distancia.' },
      { f: 'x = x₀ + v·t', why: 'Es para velocidad constante (MRU) y aquí la velocidad cambia.' },
    ],
    solve: {
      sym: 'd', unit: 'm', expr: 'd = (v² − v₀²) ÷ (2a)',
      fn: (V) => (V.v ** 2 - V['v₀'] ** 2) / (2 * V.a),
      sub: (V) => `d = (0² − ${f2s(V['v₀'])}²) ÷ (2·(${f2s(V.a)}))`,
    },
    outro: () => 'Por eso el tren empieza a frenar mucho antes de llegar al andén.',
    scene: (V, ans) => ({ type: 'car', emoji: '🚇', v0: V['v₀'], a: V.a, d: ans, dLabel: 'd' }),
    whatif: [{ sym: 'v₀', label: 'velocidad inicial', min: 5, max: 30, step: 1, unit: 'm/s' }, { sym: 'a', label: 'aceleración (frenado)', min: -3, max: -0.5, step: 0.1, unit: 'm/s²' }],
  },
  {
    id: 'teleferico', emoji: '🚡', title: 'Subiendo en el teleférico', place: 'Mukumbarí, Mérida',
    gen: (R) => ({ km: R.pick([2.4, 3, 3.6]), v: R.pick([5, 6]) }),
    story: (p) => `Una cabina del teleférico Mukumbarí sube un tramo de ${f2s(p.km)} km a una velocidad constante de ${p.v} m/s. ¿Cuánto tiempo tarda en recorrer ese tramo?`,
    ask: {
      answer: 't',
      choices: [['t', 'El tiempo del viaje'], ['d', 'La distancia del tramo'], ['v', 'La velocidad de la cabina'], ['a', 'La aceleración']],
      why: () => '"¿Cuánto tiempo tarda…?" pide el tiempo t.',
    },
    data: (p) => [
      { sym: 'd', name: 'distancia', value: p.km * 1000, unit: 'm', clue: `"${f2s(p.km)} km": en metros, multiplica por 1000.` },
      { sym: 'v', name: 'velocidad', value: p.v, unit: 'm/s', clue: `"velocidad constante de ${p.v} m/s": ya está en m/s.` },
    ],
    formulas: [
      { f: 'x = x₀ + v·t', ok: true, why: 'Velocidad constante = MRU. Con x₀ = 0 queda d = v·t.' },
      { f: 'v = v₀ + a·t', why: 'No hay aceleración: la velocidad es constante.' },
      { f: 'v² = v₀² + 2a·d', why: 'Es para MRUA (con aceleración) y no incluye el tiempo.' },
    ],
    solve: { sym: 't', unit: 's', expr: 't = d ÷ v', fn: (V) => V.d / V.v, sub: (V) => `t = ${f2s(V.d)} ÷ ${f2s(V.v)}` },
    outro: (p, t) => `Son unos ${fmtTick(t / 60)} minutos de paisaje andino. 🏔️`,
    scene: (V, ans) => ({ type: 'car', emoji: '🚡', v0: V.v, a: 0, d: V.d, dLabel: 'tramo', tEnd: ans }),
    whatif: [{ sym: 'v', label: 'velocidad', min: 2, max: 12, step: 0.5, unit: 'm/s' }],
  },
  {
    id: 'moto', emoji: '🏍️', title: 'La moto arranca en verde', place: 'Avenida Bolívar',
    gen: (R) => ({ vk: R.pick([36, 54, 72]), t: R.pick([4, 5, 6]) }),
    story: (p) => `Una moto está parada en un semáforo. Cuando cambia a verde acelera, y a los ${p.t} s ya va a ${p.vk} km/h. ¿Cuál fue su aceleración?`,
    ask: {
      answer: 'a',
      choices: [['a', 'La aceleración de la moto'], ['v', 'Su velocidad final'], ['d', 'La distancia que recorre'], ['t', 'El tiempo que tarda']],
      why: () => '"¿Cuál fue su aceleración?": piden a. La velocidad y el tiempo son datos.',
    },
    data: (p) => [
      { sym: 'v₀', name: 'velocidad inicial', value: 0, unit: 'm/s', hidden: true, clue: '"está parada": arranca desde el reposo, v₀ = 0 (dato escondido).' },
      { sym: 'v', name: 'velocidad final', value: p.vk / 3.6, unit: 'm/s', clue: `"${p.vk} km/h": divide entre 3,6 para pasarlo a m/s.` },
      { sym: 't', name: 'tiempo', value: p.t, unit: 's', clue: `"a los ${p.t} s".` },
    ],
    formulas: [
      { f: 'v = v₀ + a·t', ok: true, why: 'Relaciona justo lo que tienes (v₀, v, t) con lo que buscas (a).' },
      { f: 'x = x₀ + v·t', why: 'Es para velocidad constante; aquí la moto acelera.' },
      { f: 'v² = v₀² + 2a·d', why: 'Necesitarías la distancia, y no te la dan.' },
    ],
    solve: { sym: 'a', unit: 'm/s²', expr: 'a = (v − v₀) ÷ t', fn: (V) => (V.v - V['v₀']) / V.t, sub: (V) => `a = (${f2s(V.v)} − 0) ÷ ${f2s(V.t)}` },
    outro: () => 'Cada segundo gana esa cantidad de m/s de velocidad.',
    scene: (V, ans) => ({ type: 'car', emoji: '🏍️', v0: 0, a: ans, tEnd: V.t, d: 0.5 * ans * V.t * V.t, dLabel: 'recorrió' }),
    whatif: [{ sym: 't', label: 'tiempo para llegar a esa velocidad', min: 2, max: 12, step: 0.5, unit: 's' }],
  },
  {
    id: 'salto-angel', emoji: '🏞️', title: 'Una piedra en el Salto Ángel', place: 'Canaima, Bolívar',
    gen: (R) => ({ h: R.pick([807, 979]) }),
    story: (p) => `El Salto Ángel es la cascada más alta del mundo. Si una piedra se soltara desde una altura de ${p.h} m y despreciamos el aire, ¿cuánto tardaría en llegar abajo? (usa g = 10 m/s²)`,
    ask: {
      answer: 't',
      choices: [['t', 'El tiempo de caída'], ['h', 'La altura de la cascada'], ['v', 'La velocidad al llegar'], ['g', 'La gravedad']],
      why: () => '"¿Cuánto tardaría…?" pide el tiempo de caída t.',
    },
    data: (p) => [
      { sym: 'h', name: 'altura', value: p.h, unit: 'm', clue: `"una altura de ${p.h} m".` },
      { sym: 'v₀', name: 'velocidad inicial', value: 0, unit: 'm/s', hidden: true, clue: '"se soltara": no la lanzan, parte del reposo (dato escondido).' },
      { sym: 'g', name: 'gravedad', value: 10, unit: 'm/s²', clue: '"usa g = 10 m/s²".' },
    ],
    formulas: [
      { f: 'h = ½·g·t²', ok: true, why: 'Caída libre desde el reposo: altura y tiempo conectados por la gravedad.' },
      { f: 'x = x₀ + v·t', why: 'La piedra no cae a velocidad constante: cada vez va más rápido.' },
      { f: 'v = v₀ + a·t', why: 'Necesitarías la velocidad final, que no conoces.' },
    ],
    solve: { sym: 't', unit: 's', expr: 't = √(2h ÷ g)', fn: (V) => Math.sqrt((2 * V.h) / V.g), sub: (V) => `t = √(2·${f2s(V.h)} ÷ ${f2s(V.g)})` },
    outro: () => 'En la realidad el aire la frena mucho y tarda bastante más.',
    scene: (V) => ({ type: 'fall', emoji: '🪨', h: V.h, cliff: true }),
    whatif: [{ sym: 'h', label: 'altura', min: 10, max: 1000, step: 10, unit: 'm' }],
  },
];

const PROY_PROBLEMS = [
  {
    id: 'jonron', emoji: '⚾', title: '¿Será jonrón?', place: 'Estadio Universitario, Caracas',
    gen: (R) => ({ v: R.pick([30, 35, 38]) }),
    story: (p) => `Un bateador le pega a la pelota, que sale a ${p.v} m/s con un ángulo de 45°. La cerca del jardín central está a 120 m. ¿Hasta dónde llega la pelota? (sin aire, g = 10 m/s²)`,
    ask: {
      answer: 'R',
      choices: [['R', 'El alcance: hasta dónde llega'], ['h', 'La altura máxima'], ['t', 'El tiempo en el aire'], ['v', 'La velocidad del batazo']],
      why: () => '"¿Hasta dónde llega?" pide la distancia horizontal: el alcance R.',
    },
    data: (p) => [
      { sym: 'v₀', name: 'velocidad de salida', value: p.v, unit: 'm/s', clue: `"sale a ${p.v} m/s".` },
      { sym: 'θ', name: 'ángulo', value: 45, unit: '°', clue: '"con un ángulo de 45°".' },
      { sym: 'g', name: 'gravedad', value: 10, unit: 'm/s²', clue: '"g = 10 m/s²".' },
    ],
    formulas: [
      { f: 'R = v₀²·sen(2θ) ÷ g', ok: true, why: 'Es el alcance de un tiro que cae a la misma altura de la que salió.' },
      { f: 'h = v₀²·sen²(θ) ÷ (2g)', why: 'Esa da la altura máxima, no la distancia.' },
      { f: 't = 2·v₀·sen(θ) ÷ g', why: 'Esa da el tiempo en el aire, no el alcance.' },
    ],
    solve: {
      sym: 'R', unit: 'm', expr: 'R = v₀²·sen(2θ) ÷ g',
      fn: (V) => (V['v₀'] ** 2 * Math.sin((2 * V['θ'] * Math.PI) / 180)) / V.g,
      sub: (V) => `R = ${f2s(V['v₀'])}²·sen(${f2s(2 * V['θ'])}°) ÷ ${f2s(V.g)}`,
    },
    outro: (p, R) => (R >= 120 ? '¡JONRÓN! ⚾🎉' : 'No llega a la cerca… ¡atrapada en el jardín!'),
    scene: (V) => ({ type: 'proj', emoji: '⚾', v: V['v₀'], ang: V['θ'], target: 120, targetLabel: 'cerca', targetEmoji: '🧱' }),
    whatif: [{ sym: 'v₀', label: 'velocidad del batazo', min: 20, max: 45, step: 1, unit: 'm/s' }, { sym: 'θ', label: 'ángulo', min: 10, max: 80, step: 1, unit: '°' }],
  },
  {
    id: 'pitcher', emoji: '🧢', title: 'La recta del pitcher', place: 'Liga Venezolana de Béisbol',
    gen: (R) => ({ vk: R.pick([126, 144, 153]) }),
    story: (p) => `Un pitcher lanza una recta a ${p.vk} km/h. Desde la lomita hasta el home hay 18,4 m. ¿Cuánto tiempo tiene el bateador para reaccionar? (casi en línea recta y sin frenar)`,
    ask: {
      answer: 't',
      choices: [['t', 'El tiempo que tarda la pelota en llegar'], ['v', 'La velocidad del lanzamiento'], ['d', 'La distancia al home'], ['a', 'La aceleración de la pelota']],
      why: () => '"¿Cuánto tiempo tiene…?": el tiempo que tarda la pelota en llegar al home.',
    },
    data: (p) => [
      { sym: 'd', name: 'distancia', value: 18.4, unit: 'm', clue: '"hay 18,4 m".' },
      { sym: 'v', name: 'velocidad', value: p.vk / 3.6, unit: 'm/s', clue: `"${p.vk} km/h": divide entre 3,6.` },
    ],
    formulas: [
      { f: 'x = x₀ + v·t', ok: true, why: 'Casi a velocidad constante y en línea recta: MRU, d = v·t.' },
      { f: 'R = v₀²·sen(2θ) ÷ g', why: 'Es el alcance de un tiro en parábola; aquí el tiro es casi recto.' },
      { f: 'v = v₀ + a·t', why: 'No hay aceleración en este modelo.' },
    ],
    solve: { sym: 't', unit: 's', expr: 't = d ÷ v', fn: (V) => V.d / V.v, sub: (V) => `t = ${f2s(V.d)} ÷ ${f2s(V.v)}` },
    outro: (p, t) => `¡Son ${Math.round(t * 1000)} ms! Compáralo con tu tiempo de reacción de "Atrapa la regla".`,
    scene: (V, ans) => ({ type: 'car', emoji: '⚾', v0: V.v, a: 0, d: V.d, dLabel: 'home', tEnd: ans }),
    whatif: [{ sym: 'v', label: 'velocidad del lanzamiento', min: 20, max: 50, step: 1, unit: 'm/s' }],
  },
  {
    id: 'platabanda', emoji: '⚽', title: 'El balón desde la platabanda', place: 'Una casa en Maracay',
    gen: (R) => ({ h: R.pick([3.2, 5, 7.2]), v: R.pick([4, 5, 6]) }),
    story: (p) => `Desde la platabanda de una casa, a ${f2s(p.h)} m de altura, un niño patea un balón en horizontal a ${p.v} m/s. ¿A qué distancia de la casa cae el balón? (g = 10 m/s²)`,
    ask: {
      answer: 'x',
      choices: [['x', 'La distancia horizontal donde cae'], ['h', 'La altura de la platabanda'], ['t', 'El tiempo de caída'], ['v', 'La velocidad del pase']],
      why: () => '"¿A qué distancia de la casa…?" pide cuánto avanza en horizontal: x.',
    },
    data: (p) => [
      { sym: 'h', name: 'altura', value: p.h, unit: 'm', clue: `"a ${f2s(p.h)} m de altura".` },
      { sym: 'v₀', name: 'velocidad horizontal', value: p.v, unit: 'm/s', clue: `"en horizontal a ${p.v} m/s".` },
      { sym: 'v_y', name: 'velocidad vertical inicial', value: 0, unit: 'm/s', hidden: true, clue: '"en horizontal": al salir no tiene velocidad hacia arriba ni abajo (dato escondido).' },
    ],
    formulas: [
      { f: 'x = v₀·√(2h ÷ g)', ok: true, why: 'Cae como si lo soltaras (t = √(2h ÷ g)) y mientras tanto avanza en MRU: x = v₀·t.' },
      { f: 'R = v₀²·sen(2θ) ÷ g', why: 'Es para tiros que caen a la MISMA altura de la que salen; aquí cae más abajo.' },
      { f: 'h = ½·g·t²', why: 'Esa sola te da el tiempo de caída, pero falta cuánto avanza.' },
    ],
    solve: { sym: 'x', unit: 'm', expr: 'x = v₀·√(2h ÷ g)', fn: (V) => V['v₀'] * Math.sqrt((2 * V.h) / 10), sub: (V) => `x = ${f2s(V['v₀'])}·√(2·${f2s(V.h)} ÷ 10)` },
    outro: () => '¡Cuidado con los vidrios del vecino! 🙈',
    scene: (V) => ({ type: 'proj', emoji: '⚽', v: V['v₀'], ang: 0, h0: V.h }),
    whatif: [{ sym: 'v₀', label: 'velocidad del pase', min: 1, max: 10, step: 0.5, unit: 'm/s' }, { sym: 'h', label: 'altura', min: 1, max: 15, step: 0.5, unit: 'm' }],
  },
  {
    id: 'mango', emoji: '🥭', title: 'Tumbando mangos', place: 'El patio de la abuela',
    gen: (R) => ({ v: R.pick([8, 10, 12]) }),
    story: (p) => `Para tumbar un mango, lanzas una piedrita hacia arriba a ${p.v} m/s. ¿Qué altura máxima alcanza? El mango está a 6 m. (g = 10 m/s²)`,
    ask: {
      answer: 'h',
      choices: [['h', 'La altura máxima de la piedrita'], ['t', 'El tiempo que tarda en subir'], ['v', 'La velocidad del lanzamiento'], ['g', 'La gravedad']],
      why: () => '"¿Qué altura máxima alcanza?" pide la altura h.',
    },
    data: (p) => [
      { sym: 'v₀', name: 'velocidad inicial', value: p.v, unit: 'm/s', clue: `"a ${p.v} m/s".` },
      { sym: 'v', name: 'velocidad arriba del todo', value: 0, unit: 'm/s', hidden: true, clue: '"altura máxima": arriba del todo se detiene un instante, v = 0 (dato escondido).' },
      { sym: 'a', name: 'aceleración', value: -10, unit: 'm/s²', clue: 'Hacia arriba la gravedad la FRENA: a = −g = −10.' },
    ],
    formulas: [
      { f: 'v² = v₀² + 2a·d', ok: true, why: 'Conecta las velocidades con la distancia (aquí, la altura) sin necesitar el tiempo.' },
      { f: 'v = v₀ + a·t', why: 'Con esa sacarías el tiempo de subida, no la altura.' },
      { f: 'x = x₀ + v·t', why: 'La piedra no va a velocidad constante: se va frenando.' },
    ],
    solve: { sym: 'h', unit: 'm', expr: 'h = (v² − v₀²) ÷ (2a)', fn: (V) => (V.v ** 2 - V['v₀'] ** 2) / (2 * V.a), sub: (V) => `h = (0² − ${f2s(V['v₀'])}²) ÷ (2·(${f2s(V.a)}))` },
    outro: (p, h) => (h >= 6 ? '¡Llega al mango! 🥭' : 'Se queda corta… ¡lanza más fuerte!'),
    scene: (V) => ({ type: 'proj', emoji: '🪨', v: V['v₀'], ang: 90 }),
    whatif: [{ sym: 'v₀', label: 'velocidad del lanzamiento', min: 4, max: 16, step: 0.5, unit: 'm/s' }],
  },
];

const NEWTON_PROBLEMS = [
  {
    id: 'carretilla', emoji: '🛒', title: 'La carretilla del mercado', place: 'Mercado de Quinta Crespo',
    gen: (R) => ({ m: R.pick([30, 40, 50]), F: R.pick([120, 150]), f: R.pick([30, 40]) }),
    story: (p) => `En el mercado, un señor empuja una carretilla de ${p.m} kg con una fuerza de ${p.F} N. La fricción con el piso es de ${p.f} N. ¿Con qué aceleración arranca la carretilla?`,
    ask: {
      answer: 'a',
      choices: [['a', 'La aceleración'], ['F', 'La fuerza del señor'], ['f', 'La fricción'], ['m', 'La masa de la carretilla']],
      why: () => '"¿Con qué aceleración…?" pide a.',
    },
    data: (p) => [
      { sym: 'm', name: 'masa', value: p.m, unit: 'kg', clue: `"una carretilla de ${p.m} kg".` },
      { sym: 'F', name: 'fuerza de empuje', value: p.F, unit: 'N', clue: `"una fuerza de ${p.F} N".` },
      { sym: 'f', name: 'fricción', value: p.f, unit: 'N', clue: `"la fricción es de ${p.f} N" (se opone al movimiento).` },
    ],
    formulas: [
      { f: 'F − f = m·a', ok: true, why: '2ª ley con la fuerza NETA: lo que queda del empuje después de restar la fricción.' },
      { f: 'P = m·g', why: 'Esa es el peso; no te dice cuánto acelera.' },
      { f: 'f = μ·N', why: 'Sirve para calcular la fricción, pero ya te la dan.' },
    ],
    solve: { sym: 'a', unit: 'm/s²', expr: 'a = (F − f) ÷ m', fn: (V) => (V.F - V.f) / V.m, sub: (V) => `a = (${f2s(V.F)} − ${f2s(V.f)}) ÷ ${f2s(V.m)}` },
    scene: (V) => ({ type: 'block', m: V.m, F: V.F, f: V.f, emoji: '🧑' }),
    whatif: [{ sym: 'F', label: 'fuerza de empuje', min: 0, max: 300, step: 5, unit: 'N' }, { sym: 'm', label: 'masa', min: 10, max: 100, step: 5, unit: 'kg' }],
  },
  {
    id: 'parque-central', emoji: '🛗', title: 'La báscula en el ascensor', place: 'Torres de Parque Central',
    gen: (R) => ({ m: R.pick([50, 60, 70]), a: R.pick([1, 1.5, 2]) }),
    story: (p) => `En un ascensor de las Torres de Parque Central, una persona de ${p.m} kg está sobre una báscula. El ascensor arranca hacia arriba con una aceleración de ${f2s(p.a)} m/s². ¿Cuántos newtons marca la báscula? (g = 10 m/s²)`,
    ask: {
      answer: 'N',
      choices: [['N', 'La fuerza normal (lo que marca la báscula)'], ['P', 'El peso de la persona'], ['m', 'La masa de la persona'], ['a', 'La aceleración del ascensor']],
      why: () => 'La báscula mide la fuerza con que empuja hacia arriba: la normal N.',
    },
    data: (p) => [
      { sym: 'm', name: 'masa', value: p.m, unit: 'kg', clue: `"una persona de ${p.m} kg".` },
      { sym: 'a', name: 'aceleración (arriba +)', value: p.a, unit: 'm/s²', clue: `"arranca hacia arriba con ${f2s(p.a)} m/s²": hacia arriba es positiva.` },
      { sym: 'g', name: 'gravedad', value: 10, unit: 'm/s²', clue: '"g = 10 m/s²".' },
    ],
    formulas: [
      { f: 'N − m·g = m·a', ok: true, why: '2ª ley: la fuerza neta (normal menos peso) es la que la acelera hacia arriba.' },
      { f: 'P = m·g', why: 'Ese sería lo que marca quieta; acelerando marca distinto.' },
      { f: 'F = m·a', why: 'Te da solo la fuerza neta, no lo que marca la báscula.' },
    ],
    solve: { sym: 'N', unit: 'N', expr: 'N = m·(g + a)', fn: (V) => V.m * (V.g + V.a), sub: (V) => `N = ${f2s(V.m)}·(${f2s(V.g)} + ${f2s(V.a)})` },
    outro: (p, N) => `Es como si pesara ${fmtTick(N / 10)} kg en vez de ${p.m} kg.`,
    scene: (V) => ({ type: 'scale', m: V.m, a: V.a }),
    whatif: [{ sym: 'a', label: 'aceleración (− = frena subiendo)', min: -3, max: 3, step: 0.5, unit: 'm/s²' }],
  },
  {
    id: 'luna', emoji: '🧑‍🚀', title: 'Una venezolana en la Luna', place: 'La Luna 🌙',
    gen: (R) => ({ m: R.pick([45, 50, 60]) }),
    story: (p) => `Una astronauta tiene una masa de ${p.m} kg. ¿Cuánto pesa en la Luna, donde la gravedad es g = 1,6 m/s²?`,
    ask: {
      answer: 'P',
      choices: [['P', 'Su peso en la Luna'], ['m', 'Su masa'], ['g', 'La gravedad de la Luna'], ['a', 'Su aceleración']],
      why: () => '"¿Cuánto pesa…?" pide el peso P (una fuerza, en newtons).',
    },
    data: (p) => [
      { sym: 'm', name: 'masa', value: p.m, unit: 'kg', clue: `"una masa de ${p.m} kg" (la masa no cambia en la Luna).` },
      { sym: 'g', name: 'gravedad lunar', value: 1.6, unit: 'm/s²', clue: '"g = 1,6 m/s²".' },
    ],
    formulas: [
      { f: 'P = m·g', ok: true, why: 'El peso es la masa por la gravedad del lugar.' },
      { f: 'm = P ÷ g', why: 'Esa despeja la masa, y la masa ya la tienes.' },
      { f: 'P = m ÷ g', why: 'Es multiplicación, no división.' },
    ],
    solve: { sym: 'P', unit: 'N', expr: 'P = m·g', fn: (V) => V.m * V.g, sub: (V) => `P = ${f2s(V.m)}·${f2s(V.g)}` },
    outro: (p, P) => `En la Tierra pesaría ${p.m * 10} N: en la Luna pesa unas 6 veces menos. ¡Mira qué lento cae el martillo!`,
    scene: (V) => ({ type: 'fall', emoji: '🔨', h: 1.5, g: V.g }),
    whatif: [{ sym: 'g', label: 'gravedad (Luna 1,6 · Marte 3,7 · Tierra 9,8)', min: 1, max: 25, step: 0.1, unit: 'm/s²' }],
  },
  {
    id: 'escaparate', emoji: '🗄️', title: 'Mover el escaparate', place: 'Tu cuarto',
    gen: (R) => ({ m: R.pick([20, 30, 40]), mu: R.pick([0.3, 0.4, 0.5]) }),
    story: (p) => `Quieres mover el escaparate de tu cuarto, de ${p.m} kg. El coeficiente de fricción con el piso es μ = ${f2s(p.mu)}. ¿Qué fuerza mínima necesitas para que empiece a moverse? (g = 10 m/s²)`,
    ask: {
      answer: 'F',
      choices: [['F', 'La fuerza mínima para moverlo'], ['m', 'La masa del escaparate'], ['μ', 'El coeficiente de fricción'], ['a', 'La aceleración']],
      why: () => '"¿Qué fuerza mínima necesitas…?": para empezar a moverlo hay que igualar la fricción máxima.',
    },
    data: (p) => [
      { sym: 'm', name: 'masa', value: p.m, unit: 'kg', clue: `"de ${p.m} kg".` },
      { sym: 'μ', name: 'coeficiente de fricción', value: p.mu, unit: '', clue: `"μ = ${f2s(p.mu)}" (no tiene unidades).` },
      { sym: 'g', name: 'gravedad', value: 10, unit: 'm/s²', clue: '"g = 10 m/s²".' },
    ],
    formulas: [
      { f: 'f = μ·N', ok: true, why: 'La fricción máxima es μ por la normal, y en piso plano N = m·g.' },
      { f: 'F = m·a', why: 'Todavía no se mueve: buscas la fuerza que apenas vence a la fricción.' },
      { f: 'P = m·g', why: 'Ese es el peso (sirve para N), pero falta multiplicar por μ.' },
    ],
    solve: { sym: 'F', unit: 'N', expr: 'F = μ·m·g', fn: (V) => V['μ'] * V.m * V.g, sub: (V) => `F = ${f2s(V['μ'])}·${f2s(V.m)}·${f2s(V.g)}` },
    outro: () => 'Con un poquito más que eso, el escaparate empieza a deslizar.',
    scene: (V, ans) => ({ type: 'block', m: V.m, F: ans * 1.08, f: ans, emoji: '💪' }),
    whatif: [{ sym: 'μ', label: 'coeficiente de fricción', min: 0.05, max: 0.9, step: 0.05, unit: '' }, { sym: 'm', label: 'masa', min: 5, max: 80, step: 5, unit: 'kg' }],
  },
];

// ---------- Jefes finales (3 etapas, 3 vidas) ----------
const BOSSES = {
  mru: {
    id: 'mru', emoji: '🚑', title: 'Misión: la ambulancia', sticker: 'jefe-mru',
    gen: (R) => {
      const vk = R.pick([72, 90, 108]);
      const v = vk / 3.6;
      const tr = R.pick([0.8, 1]);
      const aT = R.pick([5, 6, 7]);
      const D = Math.round(v * tr + (v * v) / (2 * aT));
      return { vk, v, tr, D };
    },
    intro: (p) => `Una ambulancia va a ${p.vk} km/h por la Cota Mil. El conductor ve un carro parado ${p.D} m adelante; tarda ${f2s(p.tr)} s en reaccionar y luego frena. ¡Ayúdalo a calcular si alcanza a parar!`,
    stages: [
      { q: () => 'Etapa 1: ¿cuántos metros recorre mientras REACCIONA (todavía sin frenar)?', unit: 'm', ans: (p) => p.v * p.tr, hint: (p) => `Es MRU: d = v·t, con v en m/s (${p.vk} km/h ÷ 3,6).` },
      { q: () => 'Etapa 2: ¿cuántos metros le QUEDAN para frenar?', unit: 'm', ans: (p, A) => p.D - A[0], hint: (p) => `Resta: ${p.D} m menos lo que recorrió reaccionando.` },
      { q: () => 'Etapa 3: ¿qué desaceleración necesita como mínimo? (escribe el valor sin el signo)', unit: 'm/s²', ans: (p, A) => (p.v * p.v) / (2 * A[1]), hint: () => 'Con v = 0 al final: |a| = v₀² ÷ (2·d), usando los metros que le quedan.' },
    ],
    outro: (p, A) => `Frenando a ${fmtNum(A[2])} m/s² (a = −${fmtNum(A[2])} m/s²), la ambulancia se detiene justo a tiempo. 🚑`,
    scene: (p, A) => ({ type: 'car', emoji: '🚑', v0: p.v, a: -A[2], d: A[1], dLabel: 'frenado' }),
  },
  proy: {
    id: 'proy', emoji: '🚁', title: 'Misión: rescate en el Ávila', sticker: 'jefe-proy',
    gen: (R) => {
      const H = R.pick([45, 80, 125]);
      const v = R.pick([15, 20, 25]);
      const k = R.pick([4, 6, 8]);
      return { H, v, k };
    },
    intro: (p) => `Un helicóptero de rescate vuela en horizontal a ${p.v} m/s y a ${p.H} m de altura sobre el Waraira Repano. Debe soltar una caja de provisiones para que caiga en el campamento de los excursionistas. (g = 10 m/s², sin aire)`,
    stages: [
      { q: () => 'Etapa 1: ¿cuántos segundos tarda la caja en caer?', unit: 's', ans: (p) => Math.sqrt((2 * p.H) / 10), hint: () => 'Cae como si la soltaras: t = √(2h ÷ g).' },
      { q: () => 'Etapa 2: mientras cae, ¿cuántos metros avanza en horizontal?', unit: 'm', ans: (p, A) => p.v * A[0], hint: (p) => `En horizontal sigue a ${p.v} m/s (MRU): x = v·t.` },
      { q: (p, A) => `Etapa 3: el campamento está a ${fmtNum(A[1] + p.v * p.k)} m del helicóptero. ¿Dentro de cuántos segundos debe soltar la caja?`, unit: 's', ans: (p) => p.k, hint: (p, A) => `Debe soltarla cuando le falten ${fmtNum(A[1])} m. Los metros que debe volar antes, divididos entre ${p.v} m/s.` },
    ],
    outro: (p, A) => `La caja cae justo en el campamento tras ${fmtNum(A[0])} s de vuelo. ⛺`,
    scene: (p, A) => ({ type: 'proj', emoji: '📦', v: p.v, ang: 0, h0: p.H, target: A[1], targetLabel: 'campamento', targetEmoji: '⛺' }),
  },
  newton: {
    id: 'newton', emoji: '📦', title: 'Misión: la gran mudanza', sticker: 'jefe-newton',
    gen: (R) => ({ m: R.pick([40, 50, 60]), mu: R.pick([0.2, 0.3]), a: R.pick([0.5, 1]) }),
    intro: (p) => `¡Día de mudanza! Hay que arrastrar una caja de ${p.m} kg por el piso (μ = ${f2s(p.mu)}) y que arranque con una aceleración de ${f2s(p.a)} m/s². (g = 10 m/s²)`,
    stages: [
      { q: () => 'Etapa 1: ¿cuánto pesa la caja?', unit: 'N', ans: (p) => p.m * 10, hint: () => 'P = m·g.' },
      { q: () => 'Etapa 2: ¿cuál es la fricción máxima con el piso?', unit: 'N', ans: (p, A) => p.mu * A[0], hint: () => 'f = μ·N, y en piso plano N = P.' },
      { q: () => 'Etapa 3: ¿con qué fuerza hay que empujar para lograr esa aceleración?', unit: 'N', ans: (p, A) => A[1] + p.m * p.a, hint: () => 'F − f = m·a → F = f + m·a.' },
    ],
    outro: (p, A) => `Empujando con ${fmtNum(A[2])} N, la caja arranca con ${fmtNum(p.a)} m/s². ¡Mudanza exitosa! 📦`,
    scene: (p, A) => ({ type: 'block', m: p.m, F: A[2], f: A[1], emoji: '💪' }),
  },
};

// Todos los problemas: de aquí sale el reto del día.
const ALL_PROBLEMS = [...MRU_PROBLEMS, ...PROY_PROBLEMS, ...NEWTON_PROBLEMS];
