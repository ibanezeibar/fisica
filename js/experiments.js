// Tarjetas de "Experimentos en casa": materiales, pasos, una calculadora con las mediciones
// del estudiante y qué debería observar. Datos en js/experiments-data.js.
function mountExperiments(containerId, list) {
  const box = document.getElementById(containerId);
  if (!box) return;
  list.forEach((ex, idx) => {
    const card = document.createElement('article');
    card.className = 'know-card exp-card';
    const id = `${containerId}-${idx}`;
    card.innerHTML = `
      <h3>${ex.emoji} ${ex.title}</h3>
      <p class="exp-meta">${ex.meta}</p>
      <p>${mathify(ex.intro)}</p>
      <details>
        <summary>🧰 Materiales y pasos</summary>
        <p class="exp-label">Materiales</p>
        <ul>${ex.materials.map((m) => `<li>${m}</li>`).join('')}</ul>
        <p class="exp-label">Pasos</p>
        <ol>${ex.steps.map((s) => `<li>${mathify(s)}</li>`).join('')}</ol>
        ${ex.safety ? `<p class="exp-safety">⚠️ ${ex.safety}</p>` : ''}
      </details>
      ${ex.calc ? `
      <div class="exp-calc">
        <p class="exp-label">🧮 Tus mediciones</p>
        <div class="exp-inputs">
          ${ex.calc.inputs.map((inp, i) => `
            <label for="${id}-in${i}">${inp.label}
              <span class="exp-field"><input id="${id}-in${i}" type="text" inputmode="decimal" autocomplete="off" placeholder="ej. ${inp.placeholder || ''}"><span class="exp-unit" data-i="${i}">${inp.unit}</span></span>
            </label>`).join('')}
        </div>
        <p class="exp-result" aria-live="polite">Escribe tus mediciones para ver el resultado.</p>
      </div>` : ''}
      <p class="exp-expect"><b>¿Qué deberías ver?</b> ${mathify(ex.expect)}</p>`;
    box.appendChild(card);

    if (!ex.calc) return;
    const inputs = ex.calc.inputs.map((_, i) => card.querySelector(`#${id}-in${i}`));
    const result = card.querySelector('.exp-result');
    // Entradas de masa (kind: 'mass') se escriben en la unidad elegida (📏) y se pasan a kg.
    const unitEls = [...card.querySelectorAll('.exp-unit')];
    const showUnits = () => ex.calc.inputs.forEach((inp, i) => {
      if (inp.kind === 'mass') unitEls[i].textContent = Units.massUnit();
    });
    const run = () => {
      // Acepta coma decimal ("1,25").
      const vals = inputs.map((el, i) => {
        const v = parseFloat(String(el.value).replace(',', '.'));
        return ex.calc.inputs[i].kind === 'mass' ? v / Units.MASSES[Units.massUnit()] : v;
      });
      if (vals.some((v) => !Number.isFinite(v) || v <= 0)) {
        result.textContent = 'Escribe tus mediciones para ver el resultado.';
        result.classList.remove('ok');
        return;
      }
      result.innerHTML = mathify(ex.calc.compute(...vals));
      result.classList.add('ok');
      if (typeof Stickers !== 'undefined') Stickers.bump('experimentos', ex.title, 3, 'casa');
    };
    inputs.forEach((el) => el.addEventListener('input', run));
    showUnits();
    window.addEventListener('unitschange', () => { showUnits(); run(); });
  });
}
