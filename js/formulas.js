function mountFormulas(containerId, defs) {
  const box = document.getElementById(containerId);
  if (!box) return;
  defs.forEach((d) => {
    const card = document.createElement('div');
    card.className = 'know-card formula-card';

    const main = document.createElement('div');
    main.className = 'fmain';

    const sol = document.createElement('div');
    sol.className = 'fsolve';

    // Si la fórmula tiene una división, todo lo que hay entre "=" y "÷" va arriba (numerador)
    // y lo que sigue al "÷" va abajo (denominador): fracción apilada, como en el cuaderno.
    const eq = d.parts.indexOf('=');
    const div = d.parts.indexOf('÷');
    let frac = null;
    let fn = null;
    let fd = null;
    if (div > eq && eq >= 0) {
      frac = document.createElement('span');
      frac.className = 'frac card-frac';
      fn = document.createElement('span');
      fn.className = 'fn';
      fd = document.createElement('span');
      fd.className = 'fd';
      frac.appendChild(fn);
      frac.appendChild(fd);
    }
    const target = (idx) => (frac && idx > eq && idx < div ? fn : frac && idx > div ? fd : main);

    d.parts.forEach((tok, idx) => {
      if (frac && idx === div) { main.appendChild(frac); return; }
      const host = target(idx);
      if (d.chips.includes(tok)) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'fvar';
        b.textContent = tok;
        // Qué significa la letra (v₀² → se busca v₀): tooltip al pasar el mouse.
        const info = VAR_INFO[tok.replace('²', '')];
        if (info) b.dataset.tip = `${tok.replace('²', '')}: ${info}`;
        b.addEventListener('click', () => {
          main.querySelectorAll('.fvar').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          sol.innerHTML = '<b>' + tok + '</b>&nbsp;=&nbsp;' + varify(fracifyText(d.solves[tok])) +
            (info ? `<span class="fmean">${tok.replace('²', '')}: ${info}</span>` : '');
          sol.classList.add('show');
        });
        host.appendChild(b);
      } else {
        const s = document.createElement('span');
        s.className = 'fop';
        s.innerHTML = varify(tok);
        host.appendChild(s);
      }
    });

    const h = document.createElement('h3');
    h.textContent = d.title;
    const hint = document.createElement('p');
    hint.className = 'fhint';
    hint.textContent = '👆 Toca una letra para despejarla · pasa el mouse sobre cualquier letra para ver qué es';

    card.appendChild(h);
    card.appendChild(main);
    card.appendChild(hint);
    card.appendChild(sol);
    box.appendChild(card);
  });
}
