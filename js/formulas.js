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

    d.parts.forEach((tok) => {
      if (d.chips.includes(tok)) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'fvar';
        b.textContent = tok;
        b.addEventListener('click', () => {
          main.querySelectorAll('.fvar').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          sol.innerHTML = '<b>' + tok + '</b>&nbsp;=&nbsp;' + d.solves[tok];
          sol.classList.add('show');
        });
        main.appendChild(b);
      } else {
        const s = document.createElement('span');
        s.className = 'fop';
        s.innerHTML = tok;
        main.appendChild(s);
      }
    });

    const h = document.createElement('h3');
    h.textContent = d.title;
    const hint = document.createElement('p');
    hint.className = 'fhint';
    hint.textContent = '👆 Toca una letra para despejarla';

    card.appendChild(h);
    card.appendChild(main);
    card.appendChild(hint);
    card.appendChild(sol);
    box.appendChild(card);
  });
}
