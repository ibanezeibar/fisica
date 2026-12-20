const MRU_FORMULAS = [
  {
    title: 'Posición en el MRU',
    parts: ['x', '=', 'x₀', '+', 'v', '·', 't'],
    chips: ['x', 'x₀', 'v', 't'],
    solves: {
      x: 'x₀ + v·t',
      'x₀': 'x − v·t',
      v: '(x − x₀) ÷ t',
      t: '(x − x₀) ÷ v',
    },
  },
  {
    title: 'Velocidad que cambia (MRUA)',
    parts: ['v', '=', 'v₀', '+', 'a', '·', 't'],
    chips: ['v', 'v₀', 'a', 't'],
    solves: {
      v: 'v₀ + a·t',
      'v₀': 'v − a·t',
      a: '(v − v₀) ÷ t',
      t: '(v − v₀) ÷ a',
    },
  },
  {
    title: 'Posición con aceleración',
    parts: ['x', '=', 'x₀', '+', 'v₀', '·', 't', '+', '½', '·', 'a', '·', 't²'],
    chips: ['x', 'x₀', 'v₀', 'a'],
    solves: {
      x: 'x₀ + v₀·t + ½·a·t²',
      'x₀': 'x − v₀·t − ½·a·t²',
      'v₀': '(x − x₀ − ½·a·t²) ÷ t',
      a: '2·(x − x₀ − v₀·t) ÷ t²',
    },
  },
  {
    title: 'Sin tiempo (ideal para frenados)',
    parts: ['v²', '=', 'v₀²', '+', '2', '·', 'a', '·', 'd'],
    chips: ['v²', 'v₀²', 'a', 'd'],
    solves: {
      'v²': 'v₀² + 2a·d → v = √(v₀² + 2a·d)',
      'v₀²': 'v² − 2a·d → v₀ = √(v² − 2a·d)',
      a: '(v² − v₀²) ÷ (2d)',
      d: '(v² − v₀²) ÷ (2a)',
    },
  },
  {
    title: 'Caída libre (desde el reposo)',
    parts: ['h', '=', '½', '·', 'g', '·', 't²'],
    chips: ['h', 'g'],
    solves: {
      h: '½·g·t²',
      g: '2h ÷ t² → t = √(2h ÷ g)',
    },
  },
];

const PROY_FORMULAS = [
  {
    title: 'Alcance (cae a la misma altura)',
    parts: ['R', '=', 'v₀²', '·', 'sen(2θ)', '÷', 'g'],
    chips: ['R', 'v₀²', 'g'],
    solves: {
      R: 'v₀²·sen(2θ) ÷ g',
      'v₀²': 'R·g ÷ sen(2θ) → v₀ = √(R·g ÷ sen(2θ))',
      g: 'v₀²·sen(2θ) ÷ R',
    },
  },
  {
    title: 'Altura máxima',
    parts: ['h', '=', 'v₀²', '·', 'sen²(θ)', '÷', '2g'],
    chips: ['h', 'v₀²', 'g'],
    solves: {
      h: '(v₀·sen θ)² ÷ (2g)',
      'v₀²': '2gh ÷ sen²(θ)',
      g: 'v₀²·sen²(θ) ÷ (2h)',
    },
  },
  {
    title: 'Tiempo en el aire',
    parts: ['t', '=', '2', '·', 'v₀', '·', 'sen(θ)', '÷', 'g'],
    chips: ['t', 'v₀', 'g'],
    solves: {
      t: '2·v₀·sen(θ) ÷ g',
      'v₀': 'g·t ÷ (2·sen(θ))',
      g: '2·v₀·sen(θ) ÷ t',
    },
  },
  {
    title: 'Hacia los lados (MRU)',
    parts: ['x', '=', 'v₀', '·', 'cos(θ)', '·', 't'],
    chips: ['x', 'v₀', 't'],
    solves: {
      x: 'v₀·cos(θ)·t',
      'v₀': 'x ÷ (cos(θ)·t)',
      t: 'x ÷ (v₀·cos(θ))',
    },
  },
  {
    title: 'Hacia arriba/abajo (caída libre)',
    parts: ['y', '=', 'v₀', '·', 'sen(θ)', '·', 't', '−', '½', '·', 'g', '·', 't²'],
    chips: ['y', 'v₀', 'g'],
    solves: {
      y: 'v₀·sen(θ)·t − ½·g·t²',
      'v₀': '(y + ½·g·t²) ÷ (sen(θ)·t)',
      g: '2·(v₀·sen(θ)·t − y) ÷ t²',
    },
  },
];

const NEWTON_FORMULAS = [
  {
    title: 'Segunda ley de Newton',
    parts: ['F', '=', 'm', '·', 'a'],
    chips: ['F', 'm', 'a'],
    solves: {
      F: 'm·a',
      m: 'F ÷ a',
      a: 'F ÷ m',
    },
  },
  {
    title: 'Peso (fuerza de la gravedad)',
    parts: ['P', '=', 'm', '·', 'g'],
    chips: ['P', 'm', 'g'],
    solves: {
      P: 'm·g',
      m: 'P ÷ g',
      g: 'P ÷ m',
    },
  },
  {
    title: 'Fuerza de fricción',
    parts: ['f', '=', 'μ', '·', 'N'],
    chips: ['f', 'μ', 'N'],
    solves: {
      f: 'μ·N',
      'μ': 'f ÷ N',
      N: 'f ÷ μ',
    },
  },
  {
    title: 'Fuerza neta con fricción',
    parts: ['F<sub>neta</sub>', '=', 'F', '−', 'f'],
    chips: ['F', 'f'],
    solves: {
      F: 'F<sub>neta</sub> + f',
      f: 'F − F<sub>neta</sub>',
    },
  },
  {
    title: 'Plano inclinado (sin fricción)',
    parts: ['a', '=', 'g', '·', 'sen(θ)'],
    chips: ['a', 'g'],
    solves: {
      a: 'g·sen(θ)',
      g: 'a ÷ sen(θ)',
    },
  },
  {
    title: 'Plano inclinado (con fricción)',
    parts: ['a', '=', 'g', '·', '(sen(θ)', '−', 'μ·', 'cos(θ)', ')'],
    chips: ['a', 'g'],
    solves: {
      a: 'g·(sen(θ) − μ·cos(θ))',
      g: 'a ÷ (sen(θ) − μ·cos(θ))',
    },
  },
];
