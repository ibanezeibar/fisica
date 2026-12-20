// Álbum de stickers: logros divertidos que se coleccionan (se guardan en el navegador).
const STICKERS = [
  { id: 'frenada', emoji: '🛑', name: 'Frenada perfecta', how: 'Para a 1 m o menos de la línea en "Frena a tiempo".' },
  { id: 'reflejos', emoji: '🐱', name: 'Reflejos de gato', how: 'Atrapa la regla en menos de 180 ms.' },
  { id: 'cruce', emoji: '🔀', name: 'Cruce al límite', how: 'Cruza sin chocar con menos de 0,5 s de margen.' },
  { id: 'luna', emoji: '🌙', name: 'Paseo lunar', how: 'Dispara el cañón con la gravedad de la Luna.' },
  { id: 'jupiter', emoji: '🪐', name: 'Visita a Júpiter', how: 'Dispara el cañón con la gravedad de Júpiter.' },
  { id: 'parking', emoji: '🅿️', name: 'Estacionamiento perfecto', how: 'Estaciona en la bandera al primer intento.' },
  { id: 'blanco', emoji: '🎯', name: 'Puntería', how: 'Dale al blanco en el reto del cañón.' },
  { id: 'inercia', emoji: '➡️', name: 'Inercia pura', how: 'En el tira y afloja: F neta = 0 con velocidad inicial.' },
  { id: 'precision', emoji: '⚖️', name: 'Precisión newtoniana', how: 'Logra la aceleración exacta en el empuje de precisión.' },
  { id: 'problemas', emoji: '🧩', name: 'Detective de problemas', how: 'Resuelve 5 problemas de la vida real.' },
  { id: 'jefe-mru', emoji: '🚑', name: 'Misión ambulancia', how: 'Vence al jefe final de MRU.' },
  { id: 'jefe-proy', emoji: '🚁', name: 'Rescate en el Ávila', how: 'Vence al jefe final de proyectiles.' },
  { id: 'jefe-newton', emoji: '📦', name: 'La gran mudanza', how: 'Vence al jefe final de Newton.' },
  { id: 'conversor', emoji: '🔄', name: 'Conversor veloz', how: 'Haz 10 conversiones en un minuto.' },
  { id: 'racha', emoji: '🔥', name: 'Constancia', how: 'Resuelve el reto del día 3 días seguidos.' },
  { id: 'perfecto', emoji: '👑', name: 'Cerebrito', how: 'Termina un quiz sin ningún error.' },
  { id: 'compartir', emoji: '🔗', name: 'Experimento compartido', how: 'Comparte un experimento del laboratorio libre.' },
  { id: 'casa', emoji: '🏠', name: 'Ciencia en casa', how: 'Usa 3 calculadoras de experimentos en casa.' },
];

const Stickers = {
  has(id) { return !!(Progress.get().stickers || {})[id]; },

  count() { return Object.keys(Progress.get().stickers || {}).length; },

  // Da el sticker (una sola vez) con celebración.
  award(id) {
    const st = Progress.get();
    st.stickers = st.stickers || {};
    if (st.stickers[id]) return false;
    const s = STICKERS.find((x) => x.id === id);
    if (!s) return false;
    st.stickers[id] = new Date().toISOString().slice(0, 10);
    Progress.save(st);
    if (typeof Fx !== 'undefined') Fx.celebrate();
    setTimeout(() => Progress.toast(`${s.emoji} ¡Nuevo sticker: ${s.name}! Míralo en "Mi progreso"`), 600);
    return true;
  },

  // Cuenta cosas DISTINTAS (key) hasta llegar a la meta, p. ej. 3 calculadoras diferentes.
  bump(counter, key, goal, id) {
    const st = Progress.get();
    st.counters = st.counters || {};
    const set = new Set(st.counters[counter] || []);
    set.add(key);
    st.counters[counter] = [...set];
    Progress.save(st);
    if (set.size >= goal) this.award(id);
    return set.size;
  },
};
