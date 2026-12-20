// Experimentos en casa con materiales comunes: regla, cinta métrica, libros, cronómetro
// y el teléfono (cronómetro, cámara lenta, apps de sensores como phyphox, gratis).
// En el mundo real usamos g = 9,8 m/s².
const G_REAL = 9.8;
const f2 = (v) => (Math.round(v * 100) / 100).toString().replace('.', ',').replace('-', '−');
// Velocidad en m/s y, si se eligió otra unidad (📏), también en esa.
const spEx = (v) => `${f2(v)} m/s` + (Units.speedUnit() === 'm/s' ? '' : ` (${Units.speed(v)})`);

const MRU_EXPERIMENTS = [
  {
    emoji: '📏',
    title: 'Tu tiempo de reacción con una regla',
    meta: '⏱ 10 min · 👥 con otra persona',
    intro: 'El mismo experimento del laboratorio "Atrapa la regla", pero con tus manos.',
    materials: ['Una regla de 30 cm', 'Otra persona'],
    steps: [
      'La otra persona sostiene la regla vertical, con el 0 abajo, justo entre tu pulgar y tu índice abiertos (sin tocarla).',
      'Sin avisar, la suelta. Tú la atrapas lo más rápido posible.',
      'Lee los centímetros que quedaron justo encima de tus dedos.',
      'Repite 5 veces y saca el promedio. Luego prueba mientras te hablan o miras el teléfono.',
    ],
    calc: {
      inputs: [{ label: 'Distancia que cayó', unit: 'cm', placeholder: '18' }],
      compute: (cm) => {
        const t = Math.sqrt((2 * cm) / 100 / G_REAL);
        const d60 = (60 / 3.6) * t;
        return `t = √(2·d ÷ g) = <b>${Math.round(t * 1000)} ms</b>. A ${Units.speed(60 / 3.6)}, un carro recorrería <b>${fmtTick(d60)} m</b> antes de que empieces a frenar.`;
      },
    },
    expect: 'Entre 13 y 20 cm (unos 0,16–0,20 s). Si te distraes con el teléfono suele subir mucho, ¡a veces la regla se cae!',
  },
  {
    emoji: '🚶',
    title: '¿A qué velocidad caminas?',
    meta: '⏱ 10 min · 📱 cronómetro del teléfono',
    intro: 'Un MRU de verdad: tú. Mide una distancia, cronometra y calcula v = d ÷ t.',
    materials: ['Cinta métrica (o baldosas de tamaño conocido)', 'Cronómetro del teléfono', 'Un pasillo, patio o acera segura'],
    steps: [
      'Marca 10 m en el piso (si las baldosas miden 50 cm, son 20 baldosas).',
      'Empieza a caminar unos pasos ANTES de la marca, para llegar ya a velocidad constante.',
      'Cronometra desde que cruzas la primera marca hasta la segunda.',
      'Repite caminando rápido y trotando. ¿Cuántos km/h son?',
    ],
    calc: {
      inputs: [{ label: 'Distancia', unit: 'm', placeholder: '10' }, { label: 'Tiempo', unit: 's', placeholder: '7,5' }],
      compute: (d, t) => {
        const v = d / t;
        const other = Units.speedUnit() === 'm/s' ? `${fmtTick(v * 3.6)} km/h` : Units.speed(v);
        return `v = d ÷ t = <b>${f2(v)} m/s</b> = <b>${other}</b>. En una hora caminarías unos ${fmtTick(v * 3.6)} km.`;
      },
    },
    expect: 'Caminando normal: 1,2–1,5 m/s (4–5 km/h). Trotando: 2,5–3,5 m/s.',
  },
  {
    emoji: '📚',
    title: 'Rampa de libros (MRUA)',
    meta: '⏱ 20 min · 📱 cámara lenta o cronómetro',
    intro: 'Una canica que baja una rampa acelera de forma constante. Compruébalo: a 4 veces la distancia, solo tarda el doble.',
    materials: ['Una tabla, carpeta dura o tapa de caja (≈1 m)', '2 o 3 libros', 'Una canica o pila redonda', 'Cinta métrica y cinta adhesiva (teipe)', 'Teléfono con cronómetro o cámara lenta'],
    steps: [
      'Apoya un extremo de la tabla sobre los libros para formar la rampa.',
      'Marca con teipe 25 cm y 100 cm desde arriba.',
      'Suelta la canica desde arriba SIN empujarla y mide el tiempo hasta cada marca (mejor graba en cámara lenta y mira los segundos en el video).',
      'Calcula la aceleración con cada medición: deberían salir parecidas.',
    ],
    calc: {
      inputs: [{ label: 'Distancia recorrida', unit: 'cm', placeholder: '100' }, { label: 'Tiempo', unit: 's', placeholder: '1,4' }],
      compute: (cm, t) => {
        const d = cm / 100;
        const a = (2 * d) / (t * t);
        return `Desde el reposo: d = ½·a·t² → a = 2d ÷ t² = <b>${f2(a)} m/s²</b>. Llegó con v = a·t = <b>${spEx(a * t)}</b>.`;
      },
    },
    expect: 'La a calculada con 25 cm y con 100 cm debería ser casi igual. Si duplicas los libros, la a aumenta.',
  },
  {
    emoji: '⏱',
    title: 'Mide g con un péndulo y un cronómetro',
    meta: '⏱ 15 min · 📱 cronómetro del teléfono',
    intro: 'Cronometrar una caída a mano casi no sirve: dura medio segundo y tu dedo tarda unos 0,2 s en reaccionar. El truco es un péndulo: cronometras 10 oscilaciones (unos 20 s) y el error de tu dedo casi no importa.',
    materials: ['Un hilo o pabilo de 1 m, más o menos', 'Algo pequeño y pesado: una tuerca, unas llaves, un llavero', 'Cinta métrica', 'Cronómetro del teléfono', 'Teipe y el borde de una mesa o de una puerta'],
    steps: [
      'Amarra el peso al hilo y pega el otro extremo al borde de la mesa con teipe, para que cuelgue libre.',
      'Mide el largo L desde donde está pegado el hilo hasta el centro del peso.',
      'Aparta el peso un poquito (unos 10–15°) y suéltalo sin empujarlo.',
      'Cronometra 10 oscilaciones completas (ida y vuelta cuenta como 1). Repite 3 veces y usa el promedio.',
      'Extra: si quieres medir una caída, la app gratis phyphox tiene un "cronómetro acústico" que arranca y para con sonidos (un golpe al soltar y el golpe al llegar al piso).',
    ],
    calc: {
      inputs: [{ label: 'Largo del hilo L', unit: 'm', placeholder: '1' }, { label: 'Tiempo de 10 oscilaciones', unit: 's', placeholder: '20,1' }],
      compute: (L, t10) => {
        const T = t10 / 10;
        const g = (4 * Math.PI * Math.PI * L) / (T * T);
        return `Una oscilación dura T = ${f2(T)} s. Del péndulo: T = 2π·√(L ÷ g) → g = 4π²·L ÷ T² = <b>${f2(g)} m/s²</b> (el valor real es 9,8).`;
      },
    },
    expect: 'Entre 9,5 y 10 m/s². Y un dato curioso: con un hilo 4 veces más largo, cada oscilación dura el doble (¡la masa no importa!).',
  },
];

const PROY_EXPERIMENTS = [
  {
    emoji: '🎱',
    title: 'La canica que sale de la mesa',
    meta: '⏱ 20 min · 📏 cinta métrica',
    intro: 'Con solo dos distancias (altura de la mesa y dónde cae) puedes calcular la velocidad con que salió.',
    materials: ['Una canica', 'Una mesa', 'Un libro y una regla para hacer una rampita', 'Cinta métrica', 'Una hoja y teipe (para marcar dónde cae)'],
    steps: [
      'Arma una rampita con el libro y la regla sobre la mesa, terminando en el borde, para que la canica salga siempre igual.',
      'Suéltala siempre desde el mismo punto de la rampa y mira dónde cae en el piso. Pega la hoja ahí.',
      'Repite 3 veces marcando cada caída y usa el punto del medio.',
      'Mide la altura de la mesa (h) y la distancia horizontal desde el borde hasta la marca (x).',
    ],
    calc: {
      inputs: [{ label: 'Altura de la mesa h', unit: 'm', placeholder: '0,75' }, { label: 'Distancia horizontal x', unit: 'm', placeholder: '0,6' }],
      compute: (h, x) => {
        const t = Math.sqrt((2 * h) / G_REAL);
        return `Cae en t = √(2h ÷ g) = ${f2(t)} s. Como en lo horizontal es MRU: v = x ÷ t = <b>${spEx(x / t)}</b>.`;
      },
    },
    expect: 'Si sueltas la canica más arriba en la rampa, sale más rápido y cae más lejos… pero tarda lo MISMO en caer.',
  },
  {
    emoji: '🪙',
    title: 'Dos monedas, un solo "clin"',
    meta: '⏱ 5 min · 👂 escucha con atención',
    intro: 'El laboratorio "Caen juntas", con monedas: una sale disparada y la otra cae recta. ¿Cuál suena primero?',
    materials: ['Dos monedas', 'Una regla', 'Una mesa (mejor sobre piso duro, sin alfombra)'],
    steps: [
      'Pon una moneda en el borde de la mesa y la otra sobre la punta de la regla que sobresale del borde.',
      'Golpea la regla de lado con un movimiento rápido: una moneda sale disparada horizontal y la otra cae casi recta.',
      'Escucha los golpes en el piso. Repite varias veces.',
    ],
    expect: 'Se oye UN solo "clin" (o dos casi a la vez): las dos tardan lo mismo en caer, aunque una vaya mucho más lejos.',
  },
  {
    emoji: '🏐',
    title: 'Lanza hacia arriba y cronometra',
    meta: '⏱ 10 min · 📱 cronómetro (o phyphox: cronómetro acústico)',
    intro: 'Con el tiempo total en el aire calculas la velocidad con que lanzaste y la altura que alcanzó.',
    materials: ['Una pelota', 'Cronómetro del teléfono (o la app gratis phyphox, que cronometra con aplausos o golpes)', 'Un patio o espacio abierto'],
    steps: [
      'Lanza la pelota recta hacia arriba y atrápala a la misma altura de donde salió.',
      'Otra persona cronometra el tiempo total en el aire.',
      'Repite 3 veces y usa el promedio.',
    ],
    safety: 'Al aire libre, lejos de ventanas, lámparas y personas.',
    calc: {
      inputs: [{ label: 'Tiempo total en el aire', unit: 's', placeholder: '1,6' }],
      compute: (t) => {
        const v0 = (G_REAL * t) / 2;
        const h = (G_REAL * t * t) / 8;
        return `Sube la mitad del tiempo: v₀ = g·t ÷ 2 = <b>${spEx(v0)}</b> y altura máxima h = g·t² ÷ 8 = <b>${f2(h)} m</b>.`;
      },
    },
    expect: 'Con 2 s en el aire, la pelota subió unos 5 m. ¿Qué tan alto subió la tuya? ¿Coincide con lo que viste?',
  },
  {
    emoji: '📐',
    title: '¿Qué ángulo llega más lejos?',
    meta: '⏱ 20 min · 📱 app de nivel/inclinómetro',
    intro: 'Lanza bolitas de papel con una liga a distintos ángulos y comprueba que 45° es el campeón.',
    materials: ['Bolitas de papel arrugado', 'Una liga (banda elástica)', 'Cinta métrica', 'Teléfono con app de nivel o inclinómetro (muchos lo traen en "Medidas")'],
    steps: [
      'Engancha la liga en dos dedos o en un lápiz y estírala siempre hasta la misma marca (así la velocidad es parecida).',
      'Mide el ángulo de lanzamiento con la app de nivel apoyando el teléfono junto a la liga.',
      'Lanza 3 veces a 30°, 45° y 60° y anota dónde cae cada una (promedio).',
    ],
    safety: 'Nunca apuntes a personas, animales ni a la cara. Solo bolitas de papel.',
    calc: {
      inputs: [
        { label: 'Alcance a 30°', unit: 'm', placeholder: '2,4' },
        { label: 'Alcance a 45°', unit: 'm', placeholder: '2,8' },
        { label: 'Alcance a 60°', unit: 'm', placeholder: '2,3' },
      ],
      compute: (r30, r45, r60) => {
        const best = r45 >= r30 && r45 >= r60 ? '45°' : r30 >= r60 ? '30°' : '60°';
        return `Tu ganador: <b>${best}</b>. La teoría (sin aire) dice que 30° y 60° llegan al ${fmtTick(Math.sin(Math.PI / 3) * 100)} % de lo que llega 45°. ` +
          `Tus resultados: 30° = ${fmtTick((r30 / r45) * 100)} % y 60° = ${fmtTick((r60 / r45) * 100)} %.`;
      },
    },
    expect: '45° debería ganar. Con papel, el aire frena bastante, así que los números no serán exactos (y a veces gana un ángulo un poco menor).',
  },
];

const NEWTON_EXPERIMENTS = [
  {
    emoji: '🛗',
    title: 'Báscula (o teléfono) en el ascensor',
    meta: '⏱ 10 min · 📱 phyphox o báscula de baño',
    intro: 'El laboratorio del ascensor en la vida real: mide la aceleración con el sensor del teléfono.',
    materials: ['Un ascensor', 'App gratis phyphox → "Aceleración (sin g)" (o una báscula de baño)', 'Un adulto que te acompañe'],
    steps: [
      'Pon el teléfono acostado en el piso del ascensor (pantalla arriba) y empieza a grabar en phyphox.',
      'Sube varios pisos sin tocar el teléfono. Para y detén la medición.',
      'Mira la gráfica del eje z: un pico al arrancar y otro hacia el lado contrario al frenar. Anota el valor del pico al arrancar.',
      'Con báscula: párate encima y mira cuánto marca quieto, al arrancar y al frenar.',
    ],
    safety: 'Siempre con un adulto; no bloquees las puertas ni saltes dentro del ascensor.',
    calc: {
      inputs: [{ label: 'Tu masa', unit: 'kg', kind: 'mass', placeholder: '50' }, { label: 'Aceleración al arrancar (subiendo)', unit: 'm/s²', placeholder: '0,8' }],
      compute: (m, a) => {
        const N = m * (G_REAL + a);
        const Nf = m * (G_REAL - a);
        return `Al arrancar hacia arriba (a positiva): N = m·(g + a) = <b>${fmtTick(N)} N</b> (la báscula marcaría ${Units.mass(N / G_REAL)}). Al frenar, a es negativa: N = m·(g − a) = ${fmtTick(Nf)} N (${Units.mass(Nf / G_REAL)}).`;
      },
    },
    expect: 'Los ascensores suelen acelerar entre 0,5 y 1,5 m/s². Una persona de 50 kg "pesa" 2–8 kg de más al arrancar hacia arriba.',
  },
  {
    emoji: '🃏',
    title: 'La moneda, la carta y el vaso',
    meta: '⏱ 5 min · 🪙 inercia pura',
    intro: 'Primera ley en tu mesa: la moneda "quiere" quedarse quieta.',
    materials: ['Un vaso', 'Un naipe o un cuadrado de cartulina', 'Una moneda'],
    steps: [
      'Pon la carta sobre el vaso y la moneda encima de la carta, centrada sobre la boca del vaso.',
      'Dale un golpe rápido a la carta con el dedo, en horizontal.',
      'Ahora jala la carta despacio. ¿Qué cambia?',
    ],
    expect: 'Golpe rápido: la carta sale volando y la moneda cae DENTRO del vaso. Despacio: la fricción tiene tiempo de arrastrar la moneda con la carta.',
  },
  {
    emoji: '📐',
    title: 'Mide la fricción con un libro inclinado',
    meta: '⏱ 15 min · 📏 regla',
    intro: 'El ángulo justo en que un objeto empieza a deslizar te da el coeficiente de fricción: μ = h ÷ b (altura entre base).',
    materials: ['Un libro grande de tapa dura', 'Objetos pequeños: borrador, caja de fósforos, moneda, tapa plástica', 'Una regla (o la app de nivel del teléfono)'],
    steps: [
      'Pon el objeto sobre el libro acostado.',
      'Levanta un extremo del libro MUY despacio hasta que el objeto empiece a deslizar. Sostén el libro en ese ángulo.',
      'Mide la altura del extremo levantado (h) y la distancia horizontal entre los extremos del libro (base b).',
      'Repite con otros objetos y compara: ¿cuál es más "pegajoso"?',
    ],
    calc: {
      inputs: [{ label: 'Altura h', unit: 'cm', placeholder: '12' }, { label: 'Base b', unit: 'cm', placeholder: '25' }],
      compute: (h, b) => {
        const th = (Math.atan2(h, b) * 180) / Math.PI;
        return `Ángulo θ = ${fmtTick(th)}° y μ = tan θ = h ÷ b = <b>${f2(h / b)}</b>. (Justo al deslizar, mg·senθ = μ·mg·cosθ → μ = tan θ.)`;
      },
    },
    expect: 'Borrador sobre papel: μ ≈ 0,5–0,8. Moneda: μ ≈ 0,2–0,3. Lo que más se pega necesita más ángulo.',
  },
  {
    emoji: '🎈',
    title: 'Cohete de globo',
    meta: '⏱ 20 min · 🚀 tercera ley',
    intro: 'El globo empuja el aire hacia atrás y el aire empuja el globo hacia adelante.',
    materials: ['Un globo', 'Un pitillo', 'Hilo o pabilo de 3–4 m', 'Teipe', 'Dos sillas', 'Cronómetro del teléfono y cinta métrica'],
    steps: [
      'Pasa el hilo por dentro del pitillo y amarra cada punta a una silla, bien tenso.',
      'Infla el globo, aprieta la boca con los dedos (sin amarrarla) y pégalo al pitillo con teipe.',
      'Suelta la boca y cronometra cuánto tarda en recorrer el hilo. Mide la distancia que avanzó.',
    ],
    calc: {
      inputs: [{ label: 'Distancia recorrida', unit: 'm', placeholder: '3' }, { label: 'Tiempo', unit: 's', placeholder: '1,8' }],
      compute: (d, t) => `Velocidad media v = d ÷ t = <b>${spEx(d / t)}</b>.`,
    },
    expect: 'El globo sale en sentido CONTRARIO al chorro de aire. Más aire = empujón más largo = llega más lejos.',
  },
];
