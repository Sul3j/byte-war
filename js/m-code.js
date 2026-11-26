/* Sektor: Algorytmy i Kod */
(function () {
  const { h, shuffle, rnd, pick, esc } = Arena.util;
  const M = Arena.M;
  const mc = (q, right, wrongs, explain, extra) => Object.assign({ q, options: [right, ...wrongs], answer: 0, explain }, extra || {});

  /* =================== BINARNY REAKTOR =================== */
  function reactor(api, { time = 75, modes = ['dec'], bitsAt = s => s < 3 ? 4 : s < 6 ? 6 : 8, maxScore = 150 } = {}) {
    const W = [128, 64, 32, 16, 8, 4, 2, 1];
    let bits = [0, 0, 0, 0, 0, 0, 0, 0], target = 0, mode = 'dec', solved = 0, nbits = 4, lock = false;
    const solvedEl = api.hudItem('solved');
    const lbl = h('div', { class: 'lbl' }), num = h('div', { class: 'num' });
    const bitEls = W.map((w, k) => h('button', { class: 'bit', onclick: () => tog(k) }, h('div', { class: 'w' }, w), h('div', { class: 'lamp' }, '0'), h('div', { class: 'key' }, `[${k + 1}]`)));
    const ro = { bin: h('b'), oct: h('b'), dec: h('b'), hex: h('b') };
    const core = h('div', { class: 'reactor-core' });
    api.root.append(h('div', { class: 'card reactor' }, core, h('div', { class: 'bin-target' }, lbl, num), h('div', { class: 'bits' }, bitEls),
      h('div', { class: 'readout' }, h('div', {}, h('small', {}, 'BIN (2)'), ro.bin), h('div', {}, h('small', {}, 'OCT (8)'), ro.oct), h('div', {}, h('small', {}, 'DEC (10)'), ro.dec), h('div', {}, h('small', {}, 'HEX (16)'), ro.hex)),
      h('div', { class: 'center', style: { marginTop: '14px' } }, h('button', { class: 'btn ghost', onclick: skip }, 'Pomiń (−5) ⏭ [Spacja]'))));
    const val = () => bits.reduce((a, b, k) => a + b * W[k], 0);
    function draw() {
      bitEls.forEach((el, k) => { el.classList.toggle('on', !!bits[k]); el.querySelector('.lamp').textContent = bits[k]; el.classList.toggle('off-range', k < 8 - nbits); });
      const v = val(); ro.bin.textContent = bits.slice(8 - nbits).join(''); ro.oct.textContent = v.toString(8); ro.dec.textContent = v; ro.hex.textContent = v.toString(16).toUpperCase();
      solvedEl.textContent = `⚛️ ${solved}`; core.style.setProperty('--heat', Math.min(1, solved / 12));
    }
    function newTarget() {
      nbits = bitsAt(solved); const maxV = 2 ** nbits - 1;
      mode = pick(modes); let t; do { t = rnd(1, maxV); } while (t === target); target = t; bits = bits.map(() => 0);
      lbl.textContent = { dec: 'Ustaw liczbę DZIESIĘTNĄ', hex: 'Ustaw liczbę SZESNASTKOWĄ', oct: 'Ustaw liczbę ÓSEMKOWĄ' }[mode];
      num.textContent = mode === 'dec' ? target : mode === 'hex' ? '0x' + target.toString(16).toUpperCase() : target.toString(8) + '₈';
      lock = false; draw();
    }
    function tog(k) {
      if (lock || k < 8 - nbits) return; bits[k] ^= 1; api.sfx.click(); draw();
      if (val() === target) { lock = true; solved++; api.add(mode === 'dec' ? 10 : 15, num); api.sfx.good(); timer.add(3); num.classList.add('solved'); api.later(420, () => { num.classList.remove('solved'); newTarget(); }); }
    }
    function skip() {
      if (lock) return; api.add(-5, num); api.sfx.bad();
      const bin = target.toString(2).padStart(nbits, '0');
      api.note(`${num.textContent} = ${bin}₂ (${[...bin].map((b, k) => b === '1' ? 2 ** (nbits - 1 - k) : null).filter(Boolean).join(' + ')} = ${target})`);
      api.toast(`To było: <b>${bin}</b>`, 'bad'); newTarget();
    }
    api.on(document, 'keydown', e => { const n = +e.key; if (n >= 1 && n <= 8) tog(n - 1); if (e.key === ' ') { e.preventDefault(); skip(); } });
    const timer = api.timer(time, () => { lock = true; api.end(maxScore, `Rozbrojonych liczb: <b>${solved}</b>`); });
    newTarget();
  }
  function binQs() {
    const qs = [];
    for (let i = 0; i < 5; i++) { const n = rnd(3, i < 2 ? 15 : 255); const b = n.toString(2); qs.push({ q: `Zamień na dziesiętny: <code>${b}</code>₂`, input: true, answer: n, explain: [...b].map((d, k) => d === '1' ? 2 ** (b.length - 1 - k) : null).filter(Boolean).join(' + ') + ' = ' + n }); }
    for (let i = 0; i < 4; i++) { const n = rnd(3, i < 2 ? 15 : 63); qs.push({ q: `Zapisz w systemie dwójkowym: <b>${n}</b>`, input: true, answer: [n.toString(2), n.toString(2).padStart(8, '0')], explain: `${n} = ${n.toString(2)}₂` }); }
    qs.push(mc('Ile różnych liczb zapiszesz na 8 bitach?', '256', ['255', '128', '8'], '2⁸ = 256 (od 0 do 255).'));
    qs.push(mc('Jaką wagę ma 5. bit od prawej?', '16', ['5', '32', '10'], '1, 2, 4, 8, 16…'));
    return shuffle(qs);
  }
  function remainders(api) {
    const nums = [rnd(9, 30), rnd(31, 63), rnd(64, 127), rnd(128, 255)]; let r = 0, max = 0; const prog = api.hudItem('prog'); const box = h('div'); api.root.append(box);
    let keyH = null; api.on(document, 'keydown', e => keyH && keyH(e));
    function round() {
      if (r >= nums.length) return api.end(max);
      const N = nums[r]; prog.textContent = `Liczba ${r + 1}/${nums.length}`;
      const steps = []; let x = N; while (x > 0) { steps.push([x, Math.floor(x / 2), x % 2]); x = Math.floor(x / 2); }
      max += steps.length * 5 + 10; let k = 0, errors = 0;
      const tbl = h('table', { class: 'rem-table' }, h('tr', {}, h('th', {}, 'liczba'), h('th', {}, 'div 2'), h('th', {}, 'mod 2 (reszta)')));
      const rows = steps.map(([a, q]) => { const cell = h('td', { class: 'rem-cell' }, '?'); const tr = h('tr', {}, h('td', {}, a), h('td', {}, q), cell); tbl.append(tr); return { tr, cell }; });
      const res = h('div', { class: 'ls-big' });
      const b0 = h('button', { class: 'btn big', onclick: () => ans(0) }, '0'), b1 = h('button', { class: 'btn big', onclick: () => ans(1) }, '1');
      box.innerHTML = '';
      box.append(h('div', { class: 'mission' }, h('div', { class: 'mi' }, '➗'), h('div', { class: 'mt', html: `Zamień <b>${N}</b> na system dwójkowy. Dla każdego wiersza podaj <b>resztę z dzielenia przez 2</b> (klawisze <kbd>0</kbd> / <kbd>1</kbd>).` })),
        h('div', { class: 'rem-wrap' }, tbl, h('div', {}, h('div', { class: 'row center' }, b0, b1), res)));
      const mark = () => rows.forEach((rw, q) => rw.tr.classList.toggle('cur', q === k));
      mark();
      function ans(v) {
        if (k >= steps.length) return;
        const ok = v === steps[k][2];
        rows[k].cell.textContent = steps[k][2]; rows[k].cell.classList.add(ok ? 'ok' : 'no');
        if (ok) { api.add(5, rows[k].cell); api.sfx.good(); } else { errors++; api.sfx.bad(); api.note(`${steps[k][0]} mod 2 = ${steps[k][2]} (parzysta → 0, nieparzysta → 1)`); }
        k++; mark();
        if (k >= steps.length) {
          keyH = null; const bin = N.toString(2);
          res.innerHTML = `Czytaj reszty <b>od dołu</b> ↑<br>${N}₁₀ = <b>${bin}</b>₂`;
          if (!errors) { api.add(10, res); api.callout('BEZBŁĘDNIE!', '#a78bfa'); }
          api.later(2000, () => { r++; round(); });
        }
      }
      keyH = e => { if (e.key === '0') ans(0); if (e.key === '1') ans(1); };
    }
    round();
  }
  function basePairs() {
    const out = []; const used = new Set();
    while (out.length < 15) {
      const n = rnd(2, 255); if (used.has(n)) continue; used.add(n);
      const t = out.length % 3;
      out.push(t === 0 ? [`${n.toString(2)}₂`, String(n)] : t === 1 ? [`0x${n.toString(16).toUpperCase()}`, String(n)] : [`${n.toString(8)}₈`, String(n)]);
    }
    return out;
  }
  const binPool = () => [...binQs().filter(q => !q.input),
    ...Array.from({ length: 8 }, () => { const n = rnd(5, 255); const w = new Set([n]); while (w.size < 4) w.add(Math.max(1, n + rnd(-20, 20))); return mc(`<code>${n.toString(2)}₂</code> to dziesiętnie:`, String(n), [...w].filter(x => x !== n).map(String), `${n.toString(2)}₂ = ${n}`); }),
    ...Array.from({ length: 6 }, () => { const n = rnd(16, 255); const w = new Set([n]); while (w.size < 4) w.add(Math.max(1, n + rnd(-30, 30))); return mc(`<code>0x${n.toString(16).toUpperCase()}</code> to dziesiętnie:`, String(n), [...w].filter(x => x !== n).map(String), `${Math.floor(n / 16)}·16 + ${n % 16} = ${n}`); }),
    mc('Reszta z dzielenia 13 przez 2 to:', '1', ['0', '6', '2'], '13 = 6·2 + 1'), mc('W C++ resztę z dzielenia liczymy operatorem:', '%', ['/', '//', 'mod()'], '13 % 2 == 1'),
    mc('Ile bitów to 1 bajt?', '8', ['4', '10', '16'], '1 B = 8 b.'), mc('Ile bitów reprezentuje jedna cyfra szesnastkowa?', '4', ['2', '8', '16'], '16 = 2⁴.')];
  Arena.mission({
    id: 'binarny', sector: 'code', icon: '💡', title: 'Binarny Reaktor',
    tagline: 'Systemy pozycyjne: dwójkowy, ósemkowy, dziesiętny i szesnastkowy.',
    nodes: [
      { type: 'lesson', title: 'Systemy pozycyjne i bity', slides: [0, 1] },
      { type: 'stage', title: 'Rozruch reaktora', icon: '⚛️', desc: 'Zapalaj bity, by uzyskać liczbę dziesiętną.', how: ['Klikaj lampki lub klawisze <kbd>1</kbd>–<kbd>8</kbd>.', 'Każde trafienie = +3 sekundy!', 'Z czasem dochodzą kolejne bity.'], start: api => reactor(api, { time: 75 }) },
      { type: 'stage', title: 'Tłumacz bitów', icon: '🔁', desc: 'Zamiana BIN ↔ DEC w pamięci.', how: ['Wpisz wynik i zatwierdź Enterem.'], start: api => M.quiz(api, binQs(), { time: 45, label: 'Liczba' }) },
      { type: 'lesson', title: 'Algorytm dzielenia przez 2', slides: [2] },
      { type: 'stage', title: 'Maszyna dzieląca', icon: '➗', desc: 'Zamień liczby metodą kolejnych dzieleń przez 2.', how: ['Podawaj reszty klawiszami <kbd>0</kbd>/<kbd>1</kbd>.', 'Wynik czytamy od dołu!'], start: remainders },
      { type: 'lesson', title: 'Ósemkowy i szesnastkowy', slides: [3] },
      { type: 'stage', title: 'Reaktor HEX', icon: '☢️', desc: 'Cele w systemie szesnastkowym i ósemkowym!', how: ['Zapalaj bity — cel jest podany jako 0x.. lub ..₈.', 'Grupuj bity po 4 (HEX) lub po 3 (OCT).'], start: api => reactor(api, { time: 90, modes: ['hex', 'hex', 'oct'], bitsAt: s => s < 2 ? 4 : s < 5 ? 6 : 8, maxScore: 165 }) },
      { type: 'stage', title: 'Wielojęzyczne liczby', icon: '🔗', desc: 'Połącz zapisy w różnych systemach z wartością dziesiętną.', how: ['Lewa: BIN / HEX / OCT, prawa: DEC.'], start: api => M.match(api, { pairs: basePairs(), per: 5, rounds: 3, time: 60, left: 'Zapis', right: 'Dziesiętnie' }) },
      { type: 'boss', title: 'Boss', boss: { name: 'Reaktor Omega', icon: '☢️', hp: 14, taunt: 'Moja temperatura to 0xFF stopni. Ochłodź mnie, jeśli umiesz liczyć!', rage: 'PRZEGRZANIE RDZENIA!', defeat: 'Rdzeń… stabilny… 00000000…' }, pool: binPool },
    ],
  });

  /* =================== ŁOWCA PIERWSZYCH =================== */
  const isPrime = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const smallestDiv = n => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return d; return n; };
  function primeGrid(api) {
    const nums = new Set(); shuffle([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]).slice(0, 12).forEach(p => nums.add(p));
    nums.add(1); [9, 21, 27, 49, 51, 57, 91, 87, 39, 33].forEach(n => Math.random() < .6 && nums.add(n));
    while (nums.size < 36) { const n = rnd(4, 99); if (!isPrime(n)) nums.add(n); }
    const grid = shuffle([...nums]); const total = grid.filter(isPrime).length; let found = 0; const prog = api.hudItem('prog');
    const g = h('div', { class: 'pgrid' }); grid.forEach(n => g.append(h('button', { class: 'pcell', onclick: e => hit(e.currentTarget, n) }, n)));
    api.root.append(h('div', { class: 'mission' }, h('div', { class: 'mi' }, '🎯'), h('div', { class: 'mt' }, 'Kliknij wszystkie liczby pierwsze!')), g);
    prog.textContent = `0/${total}`;
    const timer = api.timer(50, () => fin());
    function hit(el, n) {
      if (isPrime(n)) { el.classList.add('ok'); el.innerHTML = `${n}<small>pierwsza</small>`; found++; api.add(10, el); api.sfx.good(); prog.textContent = `${found}/${total}`; if (found === total) { api.callout('KOMPLET!', '#a78bfa'); api.add(Math.round(timer.left), el); fin(); } }
      else { el.classList.add('no'); api.add(-5, el); api.sfx.bad(); const d = smallestDiv(n); el.innerHTML = n === 1 ? '1<small>ani-ani</small>' : `${n}<small>= ${d}·${n / d}</small>`; api.note(n === 1 ? '1 nie jest ani pierwsza, ani złożona.' : `${n} = ${d} · ${n / d} — złożona.`); }
    }
    let ended = false;
    function fin() { if (ended) return; ended = true; timer.stop(); g.querySelectorAll('.pcell:not(.ok):not(.no)').forEach(el => { if (isPrime(+el.textContent)) { el.classList.add('miss'); api.note(`${el.textContent} jest liczbą pierwszą.`); } }); api.later(1200, () => api.end(total * 10)); }
  }
  function divQs() {
    const qs = [];
    const rules = { 2: 'ostatnia cyfra parzysta', 3: 'suma cyfr dzieli się przez 3', 5: 'ostatnia cyfra 0 lub 5', 9: 'suma cyfr dzieli się przez 9', 10: 'ostatnia cyfra 0' };
    for (let i = 0; i < 12; i++) {
      const d = pick([2, 3, 5, 9, 10, 3, 9]); let n = rnd(100, 9999); if (Math.random() < .5) n -= n % d;
      const yes = n % d === 0; const ds = String(n).split('').reduce((a, c) => a + +c, 0);
      qs.push({ q: `Czy <b>${n}</b> dzieli się przez <b>${d}</b>?`, options: ['✔ TAK', '✖ NIE'], keep: true, answer: yes ? 0 : 1, time: 12, explain: `Cecha podzielności przez ${d}: ${rules[d]}${d === 3 || d === 9 ? ` (suma cyfr = ${ds})` : ''}.` });
    }
    return qs;
  }
  function sieve(api) {
    const cells = {}; const g = h('div', { class: 'sieve' }); const prog = api.hudItem('prog');
    for (let n = 2; n <= 100; n++) { const c = h('button', { class: 'sv', onclick: () => click(n) }, n); cells[n] = c; g.append(c); }
    const crossed = new Set(); const P = [2, 3, 5, 7]; let pi = 0, timer, left = 0;
    const info = h('div', { class: 'mt' });
    api.root.append(h('div', { class: 'mission' }, h('div', { class: 'mi' }, '🧹'), info), g);
    let max = 0;
    function round() {
      if (pi >= P.length) return finale();
      const p = P[pi]; cells[p].classList.add('prime'); const todo = []; for (let m = p * p; m <= 100; m += p) if (!crossed.has(m)) todo.push(m);
      left = todo.length; max += left * 3; prog.textContent = `Liczba ${p}`;
      info.innerHTML = `<b>${p}</b> jest pierwsza! Wykreśl wszystkie jej <b>wielokrotności</b> (jeszcze nieskreślone): zostało <b class="sv-left">${left}</b>`;
      timer && timer.stop(); timer = api.timer(p === 2 ? 45 : 30, () => endRound(true));
    }
    function click(n) {
      if (pi >= P.length || crossed.has(n)) return; const p = P[pi];
      if (n !== p && n % p === 0) { crossed.add(n); cells[n].classList.add('x'); api.add(3, cells[n]); api.sfx.good(); left--; info.querySelector('.sv-left').textContent = left; if (left === 0) endRound(false); }
      else { api.sfx.bad(); cells[n].classList.add('nope'); setTimeout(() => cells[n].classList.remove('nope'), 400); api.note(`${n} nie jest wielokrotnością ${p} (${n} % ${p} = ${n % p}).`); }
    }
    function endRound(timeout) {
      timer.stop(); const p = P[pi];
      for (let m = p * p; m <= 100; m += p) if (!crossed.has(m)) { crossed.add(m); cells[m].classList.add('x', 'auto'); }
      if (!timeout) api.callout(`SITO ×${p}!`, '#a78bfa');
      pi++; api.later(800, round);
    }
    function finale() {
      info.innerHTML = 'Zostały same <b>liczby pierwsze</b> do 100! Wystarczyło przesiać przez 2, 3, 5, 7, bo √100 = 10.';
      for (let n = 2; n <= 100; n++) if (!crossed.has(n)) cells[n].classList.add('prime');
      api.confetti(120); api.sfx.win();
      api.later(2600, () => api.end(max));
    }
    round();
  }
  function factor(api, count = 5) {
    const pool = shuffle([60, 84, 90, 126, 150, 210, 98, 132, 180, 231, 165, 72, 220, 286, 195, 156, 1001, 462, 390, 255]).slice(0, count);
    let r = 0, max = 0; const prog = api.hudItem('prog');
    const fnum = h('div', { class: 'factor-num' }), chain = h('div', { class: 'factor-chain' }), tree = h('div', { class: 'factor-tree' });
    const PR = [2, 3, 5, 7, 11, 13, 17];
    const btns = PR.map(p => h('button', { class: 'btn', onclick: () => div(p) }, p));
    let n, orig, fac, busy;
    api.root.append(h('div', { class: 'card' }, fnum, chain, tree, h('div', { class: 'prime-btns' }, btns), h('p', { class: 'muted', style: { textAlign: 'center', marginTop: '16px' } }, 'Dziel przez najmniejszą liczbę pierwszą, przez którą się da. Klawisze: 2, 3, 5, 7.')));
    function load() {
      if (r >= pool.length) return api.end(max);
      orig = n = pool[r]; fac = []; busy = false; tree.innerHTML = '';
      let x = n, c = 0; while (x > 1) { x /= smallestDiv(x); c++; } max += c * 5 + 10;
      prog.textContent = `Liczba ${r + 1}/${pool.length}`; fnum.textContent = n; chain.textContent = `${orig} = …`;
    }
    function div(p) {
      if (busy) return;
      if (n % p === 0) {
        tree.append(h('div', { class: 'ft-row' }, h('span', {}, n), h('b', {}, '÷ ' + p)));
        n /= p; fac.push(p); api.add(5, fnum); api.sfx.good(); fnum.textContent = n; chain.textContent = `${orig} = ${fac.join(' · ')}${n > 1 ? ' · …' : ''}`;
        if (n === 1) { busy = true; api.add(10, fnum); api.callout('ROZŁOŻONA!', '#a78bfa'); chain.innerHTML = `${orig} = <b>${fac.join(' · ')}</b> ✔`; r++; api.later(1400, load); }
      } else { api.add(-3, fnum); api.sfx.bad(); api.toast(`${n} nie dzieli się przez ${p} (reszta ${n % p})`, 'bad'); api.note('Sprawdzaj podzielność od najmniejszej liczby pierwszej.'); }
    }
    api.on(document, 'keydown', e => { const k = { '2': 2, '3': 3, '5': 5, '7': 7 }[e.key]; if (k) div(k); });
    load();
  }
  const primePool = () => [...divQs().slice(0, 6),
    ...Array.from({ length: 10 }, () => { const p = pick([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]); const c = pick([9, 15, 21, 27, 33, 39, 49, 51, 57, 63, 77, 81, 87, 91, 93]); return Math.random() < .5 ? mc(`Która liczba jest <b>pierwsza</b>?`, String(p), shuffle([9, 15, 21, 27, 33, 39, 49, 51, 57, 63, 77, 81, 87, 91, 93]).slice(0, 3).map(String), `${p} ma tylko dzielniki 1 i ${p}.`) : mc(`Która liczba jest <b>złożona</b>?`, String(c), shuffle([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]).slice(0, 3).map(String), `${c} = ${smallestDiv(c)} · ${c / smallestDiv(c)}`); }),
    mc('Rozkład 84 na czynniki pierwsze:', '2 · 2 · 3 · 7', ['4 · 21', '2 · 42', '2 · 3 · 14'], 'Same liczby pierwsze!'),
    mc('Liczba 1 jest…', 'ani pierwsza, ani złożona', ['pierwsza', 'złożona', 'parzysta'], 'Ma tylko jeden dzielnik.'),
    mc('Do jakiej liczby wystarczy sprawdzać dzielniki n?', '√n', ['n/2', 'n', '10'], 'Jeśli n = a·b, jeden czynnik ≤ √n.'),
    mc('Liczby pierwsze w informatyce przydają się do…', 'szyfrowania (np. RSA)', ['rysowania wektorów', 'kompresji JPG', 'zmiany tapety'], 'Trudno rozłożyć iloczyn wielkich liczb pierwszych.'),
    mc('Jedyna parzysta liczba pierwsza to…', '2', ['4', '0', 'nie ma takiej'], '2 = 1·2.')];
  Arena.mission({
    id: 'pierwsze', sector: 'code', icon: '🔢', title: 'Łowca Pierwszych',
    tagline: 'Liczby pierwsze, cechy podzielności, sito Eratostenesa i rozkład na czynniki.',
    nodes: [
      { type: 'lesson', title: 'Pierwsze i złożone', slides: [0] },
      { type: 'stage', title: 'Polowanie', icon: '🎯', desc: 'Upoluj wszystkie liczby pierwsze na planszy.', how: ['Klikaj liczby pierwsze (+10). Złożona: −5.', 'Komplet przed czasem = bonus.'], start: primeGrid },
      { type: 'stage', title: 'Cechy podzielności', icon: '⚡', desc: 'Błyskawiczne decyzje: dzieli się czy nie?', how: ['TAK = <kbd>1</kbd>, NIE = <kbd>2</kbd>.', 'Używaj cech podzielności — nie dziel w pamięci!'], start: api => M.quiz(api, divQs(), { time: 12, label: 'Liczba' }) },
      { type: 'lesson', title: 'Sprawdzanie i sito', slides: [1, 2] },
      { type: 'stage', title: 'Sito Eratostenesa', icon: '🧹', desc: 'Przesiej liczby 2–100 jak starożytny matematyk!', how: ['Wykreślaj wielokrotności 2, potem 3, 5 i 7.', 'Każde trafienie = punkty i combo!'], start: sieve },
      { type: 'stage', title: 'Druga runda polowania', icon: '🏹', desc: 'Teraz szybciej — wykorzystaj wiedzę z sita.', how: ['Pamiętaj o pułapkach: 51, 57, 87, 91!'], start: primeGrid },
      { type: 'lesson', title: 'Rozkład na czynniki', slides: [3] },
      { type: 'stage', title: 'Rozbijacz liczb', icon: '🔨', desc: 'Rozłóż liczby na czynniki pierwsze.', how: ['Klikaj dzielniki pierwsze, aż zostanie 1.', 'Zły dzielnik: −3.'], start: api => factor(api, 6) },
      { type: 'boss', title: 'Boss', boss: { name: 'Złożony Tytan', icon: '🗿', hp: 14, taunt: 'Jestem zbudowany z samych czynników. Nie rozbijesz mnie!', rage: 'Mnożę się przez siebie!', defeat: '2 · 3 · 7… rozpadam się…' }, pool: primePool },
    ],
  });

  /* =================== SORTOWNIA =================== */
  const uniq = (n, a, b) => { const s = new Set(); while (s.size < n) s.add(rnd(a, b)); return [...s]; };
  const barH = (v, mx) => `${20 + (v / mx) * 80}%`;
  function bubble(api, { desc = false, n = 6 } = {}) {
    const stats = api.hudItem('stats');
    const arr = uniq(n, 5, 60); const mx = Math.max(...arr); let i = 0, j = 0, cmp = 0, sw = 0, swappedPass = false, busy = false;
    const bars = h('div', { class: 'bars' }); const info = h('div', { class: 'muted', style: { textAlign: 'center', minHeight: '1.5em' } });
    api.root.append(h('div', { class: 'card' }, h('div', { class: 'phase-title' }, `Sortowanie bąbelkowe — ${desc ? 'NIEROSNĄCO (od największej)' : 'niemalejąco (od najmniejszej)'}`), bars, info,
      h('div', { class: 'row center' }, h('button', { class: 'btn primary', onclick: () => act(true) }, '⇄ Zamień [Z]'), h('button', { class: 'btn', onclick: () => act(false) }, '✓ Zostaw [X]'))));
    function draw() {
      bars.innerHTML = '';
      arr.forEach((v, k) => bars.append(h('div', { class: 'bar' + (k === j || k === j + 1 ? ' cmp' : '') + (k >= n - i ? ' done' : ''), style: { height: barH(v, mx) } }, v)));
      stats.textContent = `porównania: ${cmp} · zamiany: ${sw}`;
      info.innerHTML = `Przebieg ${i + 1}: czy <b>${arr[j]}</b> ${desc ? '&lt;' : '&gt;'} <b>${arr[j + 1]}</b>? Jeśli tak — zamień.`;
    }
    function act(swap) {
      if (busy) return;
      const should = desc ? arr[j] < arr[j + 1] : arr[j] > arr[j + 1]; cmp++;
      if (swap === should) { api.add(3, bars.children[j]); api.sfx.good(); }
      else { api.sfx.bad(); api.note(`Bąbelkowe ${desc ? 'nierosnąco: zamieniamy, gdy lewy jest MNIEJSZY' : 'niemalejąco: zamieniamy, gdy lewy jest WIĘKSZY'}.`); api.toast(should ? 'Trzeba było zamienić!' : 'Kolejność była dobra!', 'bad'); }
      if (should) { [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]]; sw++; swappedPass = true; }
      j++;
      if (j >= n - 1 - i) {
        i++; j = 0;
        if (!swappedPass || i >= n - 1) {
          busy = true; bars.innerHTML = ''; arr.forEach(v => bars.append(h('div', { class: 'bar done', style: { height: barH(v, mx) } }, v)));
          info.innerHTML = `${!swappedPass && i < n - 1 ? 'Brak zamian w przebiegu → posortowane! ' : 'Posortowane! '}Porównań: <b>${cmp}</b> (max n(n−1)/2 = ${n * (n - 1) / 2}), zamian: <b>${sw}</b>.`;
          api.callout('POSORTOWANE!', '#3dffa0'); api.later(2200, () => api.end(cmp * 3)); return;
        }
        swappedPass = false;
      }
      draw();
    }
    api.on(document, 'keydown', e => { if (e.key === 'z' || e.key === 'Z') act(true); if (e.key === 'x' || e.key === 'X') act(false); });
    draw();
  }
  function insertion(api) {
    const stats = api.hudItem('stats');
    const arr = uniq(7, 5, 60); const mx = Math.max(...arr); let k = 1, busy = false;
    const area = h('div', { class: 'gaps' }); const info = h('div', { class: 'muted', style: { textAlign: 'center', minHeight: '1.5em' } });
    api.root.append(h('div', { class: 'card' }, h('div', { class: 'phase-title' }, 'Sortowanie przez wstawianie — niemalejąco'), area, info));
    function draw() {
      area.innerHTML = ''; stats.textContent = `wstawiono: ${k - 1}/${arr.length - 1}`;
      const key = arr[k];
      for (let p = 0; p <= k; p++) { area.append(h('button', { class: 'gap-btn', title: 'Wstaw tutaj', onclick: () => put(p) })); if (p < k) area.append(h('div', { class: 'bar done', style: { height: barH(arr[p], mx) } }, arr[p])); }
      area.append(h('div', { class: 'bar key', style: { height: barH(key, mx), marginLeft: '18px' } }, key));
      for (let p = k + 1; p < arr.length; p++) area.append(h('div', { class: 'bar', style: { height: barH(arr[p], mx), opacity: .5 } }, arr[p]));
      info.innerHTML = `Kliknij szczelinę w zielonej części, gdzie wstawić <b style="color:var(--pink)">${key}</b>.`;
    }
    function put(p) {
      if (busy) return; const key = arr[k]; let c = 0; while (c < k && arr[c] < key) c++;
      if (p === c) { api.add(5, area); api.sfx.good(); } else { api.sfx.bad(); api.toast(`${key} powinno trafić ${c === 0 ? 'na początek' : 'za ' + arr[c - 1]}`, 'bad'); api.note('Wstawianie: element przesuwamy w lewo, dopóki poprzednik jest większy.'); }
      arr.splice(k, 1); arr.splice(c, 0, key); k++;
      if (k >= arr.length) { busy = true; area.innerHTML = ''; arr.forEach(v => area.append(h('div', { class: 'bar done', style: { height: barH(v, mx), margin: '0 5px' } }, v))); info.innerHTML = 'Gotowe!'; api.callout('POSORTOWANE!', '#3dffa0'); api.later(1600, () => api.end((arr.length - 1) * 5)); return; }
      draw();
    }
    draw();
  }
  function bsearch(api, { rounds = 3, n = 15 } = {}) {
    let round = 0, max = 0; const prog = api.hudItem('prog'), stats = api.hudItem('stats'); const box = h('div'); api.root.append(box);
    const limit = Math.ceil(Math.log2(n + 1));
    function go() {
      if (round >= rounds) return api.end(max);
      prog.textContent = `Runda ${round + 1}/${rounds}`; max += 30;
      const arr = uniq(n, 1, 199).sort((a, b) => a - b); const target = arr[rnd(0, n - 1)];
      let lo = 0, hi = n - 1, opens = 0, done = false;
      const boxes = h('div', { class: 'boxes', style: { gridTemplateColumns: `repeat(${Math.min(n, 16)}, 1fr)` } });
      const info = h('div', { class: 'muted', style: { textAlign: 'center', minHeight: '3em' } }, `Tablica jest posortowana. Optymalnie wystarczy ${limit} kroków. Zacznij od środka!`);
      const els = arr.map((v, k) => h('button', { class: 'box', onclick: () => open(k) }, '?', h('small', {}, `[${k}]`)));
      boxes.append(...els);
      box.innerHTML = '';
      box.append(h('div', { class: 'phase-title', html: `Znajdź liczbę <b style="color:var(--violet);font-size:1.4em">${target}</b>` }), h('div', { class: 'card' }, boxes, info));
      function open(k) {
        if (done || k < lo || k > hi) return;
        opens++; stats.textContent = `odkryto: ${opens}`; api.sfx.click();
        const v = arr[k]; const el = els[k]; el.classList.add('open'); el.innerHTML = `${v}<small>[${k}]</small>`;
        if (v === target) {
          done = true; el.classList.add('hit'); const pts = opens <= limit ? 30 : opens <= limit + 2 ? 15 : 5; api.add(pts, el); opens <= limit ? api.sfx.good() : api.sfx.bad();
          if (opens <= limit) api.callout('BINARNY MISTRZ!', '#a78bfa'); else api.note('Wyszukiwanie binarne: zawsze sprawdzaj ŚRODEK pozostałego przedziału.');
          info.innerHTML = `Znalezione w <b>${opens}</b> krokach (optymalnie ≤ ${limit}).`; round++; api.later(2000, go); return;
        }
        if (v < target) lo = k + 1; else hi = k - 1;
        els.forEach((e, q) => { if ((q < lo || q > hi) && !e.classList.contains('open')) e.classList.add('gone'); });
        info.innerHTML = `${v} ${v < target ? '&lt;' : '&gt;'} ${target} → odrzucamy ${v < target ? 'lewą' : 'prawą'} część. Zostało ${hi - lo + 1}. Środek: <b>[${Math.floor((lo + hi) / 2)}]</b>`;
      }
    }
    go();
  }
  function passQs() {
    const qs = [];
    for (let i = 0; i < 6; i++) {
      const a = uniq(5, 1, 30); const b = a.slice(); for (let j = 0; j < b.length - 1; j++) if (b[j] > b[j + 1]) [b[j], b[j + 1]] = [b[j + 1], b[j]];
      const wrongs = new Set(); wrongs.add([...a].sort((x, y) => x - y).join(' ')); wrongs.add([...a].reverse().join(' ')); wrongs.add(a.join(' '));
      const c = a.slice(); [c[0], c[1]] = [c[1], c[0]]; wrongs.add(c.join(' '));
      const w = [...wrongs].filter(x => x !== b.join(' ')).slice(0, 3);
      qs.push({ q: `Tablica: <code>${a.join(' ')}</code>. Jak wygląda po <b>jednym przebiegu</b> sortowania bąbelkowego (rosnąco)?`, options: [b.join(' '), ...w], answer: 0, explain: `Po jednym przebiegu największy element (${Math.max(...a)}) jest na końcu: ${b.join(' ')}` });
    }
    qs.push(mc('Ile porównań wykona sortowanie bąbelkowe dla 10 elementów (bez optymalizacji)?', '45', ['10', '100', '20'], 'n(n−1)/2 = 10·9/2 = 45.'));
    qs.push(mc('Ile maksymalnie kroków potrzebuje wyszukiwanie binarne dla 1000 elementów?', '10', ['1000', '500', '100'], '2¹⁰ = 1024.'));
    return shuffle(qs);
  }
  const ALGO = [['Sortowanie bąbelkowe', 'porównuje i zamienia sąsiadów'], ['Sortowanie przez wstawianie', 'wstawia element w posortowaną część'], ['Sortowanie szybkie', 'dzieli wg elementu osiowego (n·log n)'], ['Sortowanie przez scalanie', 'dzieli na połowy i scala posortowane'], ['Wyszukiwanie sekwencyjne', 'sprawdza element po elemencie'], ['Wyszukiwanie binarne', 'dzieli przedział na pół (dane posortowane!)'], ['Wartownik', 'sztuczny element upraszczający warunek pętli'], ['Tablica', 'struktura przechowująca wiele wartości pod indeksami'], ['Porządek nierosnący', '9 7 7 3 1'], ['Porządek niemalejący', '1 3 7 7 9'], ['Pętla zagnieżdżona', 'pętla wewnątrz innej pętli'], ['swap(a, b)', 'zamiana wartości miejscami']];
  const sortPool = () => [...passQs(), ...ALGO.map(a => mc(`<b>${a[0]}</b> — co to?`, a[1], shuffle(ALGO.filter(x => x !== a)).slice(0, 3).map(x => x[1]), `${a[0]}: ${a[1]}`)),
    mc('Wyszukiwanie binarne działa tylko, gdy…', 'dane są posortowane', ['dane są losowe', 'tablica ma 10 elementów', 'są tylko liczby parzyste'], 'Inaczej nie wiadomo, którą połowę odrzucić.'),
    mc('Indeks pierwszego elementu tablicy w C++ to…', '0', ['1', '-1', 'a'], 't[0].')];
  Arena.mission({
    id: 'sortownia', sector: 'code', icon: '📶', title: 'Sortownia',
    tagline: 'Zostań algorytmem: bąbelki, wstawianie i wyszukiwanie binarne.',
    nodes: [
      { type: 'lesson', title: 'Po co sortować', slides: [0, 1] },
      { type: 'stage', min: 3, title: 'Bąbelki w górę', icon: '🫧', desc: 'Wykonaj sortowanie bąbelkowe krok po kroku.', how: ['Porównujesz sąsiadów: <kbd>Z</kbd> zamień, <kbd>X</kbd> zostaw.', 'Każda dobra decyzja = combo.'], start: api => bubble(api, { n: 6 }) },
      { type: 'stage', min: 3, title: 'Bąbelki w dół', icon: '🔻', desc: 'To samo, ale nierosnąco — i więcej elementów!', how: ['Zamieniaj, gdy lewy jest MNIEJSZY.'], start: api => bubble(api, { desc: true, n: 7 }) },
      { type: 'stage', title: 'Przewidywacz', icon: '🔮', desc: 'Jak będzie wyglądać tablica po przebiegu?', how: ['Prześledź algorytm w głowie.'], start: api => M.quiz(api, passQs(), { time: 45, label: 'Tablica' }) },
      { type: 'lesson', title: 'Wstawianie', slides: [2] },
      { type: 'stage', min: 3, title: 'Układacz kart', icon: '🃏', desc: 'Sortowanie przez wstawianie.', how: ['Kliknij szczelinę, w którą wstawić różowy element.'], start: insertion },
      { type: 'lesson', title: 'Wyszukiwanie binarne', slides: [3] },
      { type: 'stage', title: 'Połówkowy detektyw', icon: '🔍', desc: 'Znajdź liczbę w jak najmniejszej liczbie kroków.', how: ['Odkrywaj środkowe pudełka.', 'W limicie kroków = 30 pkt.'], start: api => bsearch(api, { rounds: 3, n: 15 }) },
      { type: 'stage', min: 3, title: 'Wielki magazyn', icon: '🏭', desc: '31 pudełek, 5 kroków. Dasz radę?', how: ['To samo, ale tablica jest dwa razy większa.'], start: api => bsearch(api, { rounds: 2, n: 31 }) },
      { type: 'lesson', title: 'Szybsze algorytmy', slides: [4] },
      { type: 'stage', title: 'Encyklopedia algorytmów', icon: '📚', desc: 'Połącz algorytmy i pojęcia z opisami.', how: ['Nazwa → opis.'], start: api => M.match(api, { pairs: ALGO, per: 6, rounds: 2, time: 60 }) },
      { type: 'boss', title: 'Boss', boss: { name: 'Chaos Tablic', icon: '🌪️', hp: 14, taunt: 'Wymieszam każdą tablicę na świecie!', rage: 'shuffle(wszystko)!', defeat: 'Posortowany… niemalejąco…' }, pool: sortPool },
    ],
  });

  /* =================== DEBUGGER C++ =================== */
  const INC = ['#include <iostream>', 'using namespace std;', ''];
  const BUGS = [
    { d: 'Ma wypisać sumę, ale <b>nie kompiluje się</b>.', code: [...INC, 'int main() {', '    int a = 5', '    int b = 7;', '    cout << a + b << endl;', '    return 0;', '}'], bug: 4, ex: 'Brak średnika <code>;</code>.' },
    { d: 'Ma wczytać liczbę, ale <b>nie kompiluje się</b>.', code: [...INC, 'int main() {', '    int x;', '    cout << "Podaj liczbe: ";', '    cin << x;', '    cout << x * x;', '    return 0;', '}'], bug: 6, ex: 'Wczytywanie: <code>cin &gt;&gt; x;</code>' },
    { d: 'Ma wypisać 1–10, ale <b>nigdy się nie kończy</b>.', code: [...INC, 'int main() {', '    for (int i = 1; i <= 10; i--) {', '        cout << i << " ";', '    }', '    return 0;', '}'], bug: 4, ex: '<code>i--</code> zamiast <code>i++</code> — pętla nieskończona.' },
    { d: 'Ma pochwalić tylko 18-latków, ale <b>chwali każdego</b>.', code: [...INC, 'int main() {', '    int wiek;', '    cin >> wiek;', '    if (wiek = 18) {', '        cout << "Masz 18 lat!";', '    }', '}'], bug: 6, ex: '<code>=</code> to przypisanie, porównanie to <code>==</code>.' },
    { d: 'Suma 1..5 daje <b>dziwne wyniki</b>.', code: [...INC, 'int main() {', '    int suma;', '    for (int i = 1; i <= 5; i++) {', '        suma = suma + i;', '    }', '    cout << suma;', '}'], bug: 4, ex: 'Brak inicjalizacji: <code>int suma = 0;</code>' },
    { d: 'Ma się przywitać, ale <b>nie kompiluje się</b>.', code: [...INC, 'int main() {', '    cout << Witaj swiecie << endl;', '    return 0;', '}'], bug: 4, ex: 'Tekst w cudzysłowie: <code>"Witaj swiecie"</code>.' },
    { d: 'Kompilator <b>nie zna</b> cout.', code: ['#include <iostrem>', 'using namespace std;', '', 'int main() {', '    cout << "Start!";', '    return 0;', '}'], bug: 0, ex: 'Literówka: <code>&lt;iostream&gt;</code>.' },
    { d: 'Średnia 4 i 5 to <b>4</b> zamiast 4.5.', code: [...INC, 'int main() {', '    int a = 4, b = 5;', '    double sr = (a + b) / 2;', '    cout << sr;', '}'], bug: 5, ex: 'Dzielenie całkowite. Użyj <code>/ 2.0</code>.' },
    { d: 'Ma wypisać elementy tablicy, ale <b>czyta śmieci</b> za tablicą.', code: [...INC, 'int main() {', '    int t[3] = {4, 8, 1};', '    for (int i = 0; i <= 3; i++)', '        cout << t[i] << " ";', '}'], bug: 5, ex: 'Indeksy 0..2 — warunek ma być <code>i &lt; 3</code>.' },
    { d: 'Ma sprawdzić, czy liczba jest parzysta, ale <b>zawsze pisze „nieparzysta”</b>.', code: [...INC, 'int main() {', '    int n = 8;', '    if (n % 2 == 1)', '        cout << "parzysta";', '    else', '        cout << "nieparzysta";', '}'], bug: 5, ex: 'Parzysta, gdy <code>n % 2 == 0</code>.' },
    { d: 'Funkcja ma zwrócić kwadrat liczby, ale <b>wypisuje zły wynik</b>.', code: [...INC, 'int kwadrat(int a) {', '    return a + a;', '}', 'int main() {', '    cout << kwadrat(5);', '}'], bug: 4, ex: 'Kwadrat to <code>a * a</code>.' },
    { d: 'Program <b>nie kompiluje się</b> — brakuje czegoś na końcu.', code: [...INC, 'int main() {', '    int x = 3;', '    if (x > 2) {', '        cout << "duze";', '    ', '    return 0;', '}'], bug: 7, ex: 'Niezamknięty blok <code>{</code> instrukcji if — brakuje <code>}</code>.' },
  ];
  const OUTS = [
    { code: ['for (int i = 1; i <= 7; i += 2)', '    cout << i << " ";'], options: ['1 3 5 7', '1 2 3 4 5 6 7', '1 3 5', '2 4 6'], ex: 'Start 1, krok 2, do 7.' },
    { code: ['int a = 17, b = 5;', 'cout << a / b << " " << a % b;'], options: ['3 2', '3.4 2', '3 3', '2 3'], ex: 'Dzielenie całkowite i reszta.' },
    { code: ['int x = 12;', 'if (x % 2 == 0) {', '    if (x > 10) cout << "A";', '    else cout << "B";', '} else cout << "C";'], options: ['A', 'B', 'C', 'AB'], ex: 'Parzysta i > 10 → A.' },
    { code: ['int s = 0;', 'for (int i = 1; i <= 4; i++)', '    s += i;', 'cout << s;'], options: ['10', '4', '6', '15'], ex: '1+2+3+4 = 10.' },
    { code: ['int n = 6;', 'while (n > 0) {', '    cout << n % 2;', '    n = n / 2;', '}'], options: ['011', '110', '6', '0110'], ex: 'Reszty: 0,1,1 (od końca: 110₂ = 6).' },
    { code: ['int t[5] = {4, 8, 1, 9, 3};', 'int m = t[0];', 'for (int i = 1; i < 5; i++)', '    if (t[i] > m) m = t[i];', 'cout << m;'], options: ['9', '4', '3', '1'], ex: 'Szukanie maksimum.' },
    { code: ['int f(int a) {', '    return a * a + 1;', '}', '// ...', 'cout << f(3);'], options: ['10', '9', '7', '16'], ex: '3·3+1 = 10.' },
    { code: ['int n = 29, d = 2;', 'bool p = true;', 'while (d * d <= n) {', '    if (n % d == 0) p = false;', '    d++;', '}', 'cout << p;'], options: ['1', '0', '29', '5'], ex: '29 jest pierwsza → true → 1.' },
    { code: ['int x = 5;', 'x = x * 2;', 'x = x - 3;', 'cout << x;'], options: ['7', '10', '2', '5'], ex: '5·2 = 10, 10−3 = 7.' },
    { code: ['int k = 0;', 'for (int i = 0; i < 3; i++)', '    for (int j = 0; j < 4; j++)', '        k++;', 'cout << k;'], options: ['12', '7', '3', '4'], ex: 'Pętla zagnieżdżona: 3·4 = 12.' },
    { code: ['int a = 3, b = 8;', 'if (a > b) cout << a;', 'else cout << b;'], options: ['8', '3', '38', '11'], ex: 'Większa z dwóch.' },
    { code: ['string s = "kot";', 'cout << s.length() * 2;'], options: ['6', '3', 'kotkot', '32'], ex: 'Długość „kot” = 3, razy 2.' },
  ];
  const FILL = [
    { q: 'Uzupełnij, by program wypisał liczby <b>1 2 3 4 5</b>:', code: ['for (int i = 1; ____; i++)', '    cout << i << " ";'], options: ['<code>i <= 5</code>', '<code>i < 5</code>', '<code>i = 5</code>', '<code>i >= 5</code>'], ex: 'i od 1 do 5 włącznie.' },
    { q: 'Uzupełnij warunek „liczba parzysta”:', code: ['if (____)', '    cout << "parzysta";'], options: ['<code>n % 2 == 0</code>', '<code>n / 2 == 0</code>', '<code>n % 2 = 0</code>', '<code>n == 2</code>'], ex: 'Reszta 0 przy dzieleniu przez 2.' },
    { q: 'Uzupełnij wczytanie liczby od użytkownika:', code: ['int x;', '____;'], options: ['<code>cin >> x</code>', '<code>cout << x</code>', '<code>cin << x</code>', '<code>input(x)</code>'], ex: 'cin >> zmienna.' },
    { q: 'Uzupełnij, by policzyć sumę liczb od 1 do n:', code: ['int s = 0;', 'for (int i = 1; i <= n; i++)', '    ____;'], options: ['<code>s = s + i</code>', '<code>s = i</code>', '<code>i = s + i</code>', '<code>s++</code>'], ex: 'Dodajemy kolejne i do sumy.' },
    { q: 'Uzupełnij deklarację zmiennej na liczbę rzeczywistą:', code: ['____ cena = 4.99;'], options: ['<code>double</code>', '<code>int</code>', '<code>bool</code>', '<code>char</code>'], ex: 'double — liczby z ułamkiem.' },
    { q: 'Uzupełnij funkcję zwracającą większą z dwóch liczb:', code: ['int maks(int a, int b) {', '    if (a > b) ____;', '    return b;', '}'], options: ['<code>return a</code>', '<code>cout << a</code>', '<code>a = b</code>', '<code>break</code>'], ex: 'return zwraca wynik funkcji.' },
    { q: 'Uzupełnij pętlę wypisującą 10, 9, …, 1:', code: ['for (int i = 10; i >= 1; ____)', '    cout << i << " ";'], options: ['<code>i--</code>', '<code>i++</code>', '<code>i = 1</code>', '<code>i * 2</code>'], ex: 'Odliczanie w dół.' },
    { q: 'Uzupełnij zamianę na system dwójkowy (reszta z dzielenia):', code: ['while (n > 0) {', '    cout << ____;', '    n = n / 2;', '}'], options: ['<code>n % 2</code>', '<code>n / 2</code>', '<code>n * 2</code>', '<code>2 % n</code>'], ex: 'Reszta z dzielenia przez 2.' },
  ];
  const CONC = [
    mc('Program tłumaczący <b>cały</b> kod przed uruchomieniem to…', 'kompilator', ['interpreter', 'edytor', 'system operacyjny'], 'C++ jest kompilowany.'),
    mc('Interpreter…', 'tłumaczy i wykonuje kod linijka po linijce', ['tworzy plik .exe przed uruchomieniem', 'rysuje grafikę', 'szyfruje kod'], 'Np. Python.'),
    mc('Która cecha <b>NIE</b> pasuje do poprawnego algorytmu?', 'może działać w nieskończoność', ['jest skończony', 'kroki są jednoznaczne', 'daje poprawny wynik'], 'Skończoność!'),
    mc('Specyfikacja problemu to…', 'opis danych wejściowych i wyników', ['lista błędów', 'kod wynikowy', 'nazwa pliku'], 'Co dostajemy i co mamy uzyskać.'),
    mc('Co robi <code>x = x + 1;</code>?', 'zwiększa x o 1', ['porównuje x z x+1', 'zawsze błąd', 'wypisuje x'], 'Operator przypisania.'),
    mc('Kod źródłowy to…', 'tekst programu napisany przez programistę', ['program w języku maszynowym', 'hasło do komputera', 'schemat blokowy'], 'Potem kompilacja → kod wynikowy.'),
    mc('Błąd, którego kompilator NIE wykryje, to błąd…', 'logiczny', ['składniowy', 'brak średnika', 'literówka w słowie kluczowym'], 'Program działa, ale źle liczy.'),
    mc('<code>17 % 5</code> w C++ daje…', '2', ['3', '3.4', '5'], 'Reszta z dzielenia.'),
    mc('<code>17 / 5</code> dla liczb int daje…', '3', ['3.4', '2', '4'], 'Dzielenie całkowite.'),
    mc('Blok instrukcji w C++ tworzymy za pomocą…', 'nawiasów klamrowych { }', ['nawiasów ( )', 'cudzysłowów', 'średników'], '{ … }'),
  ];
  const STEPS = [{ title: 'Ułóż etapy: od problemu do programu', items: ['Specyfikacja problemu (dane i wynik)', 'Algorytm (lista kroków)', 'Kod źródłowy w C++', 'Kompilacja', 'Kod wynikowy (.exe)', 'Uruchomienie i testy'], ex: 'Najpierw myślimy, potem piszemy kod.' },
    { title: 'Ułóż algorytm „czy liczba n jest parzysta?”', items: ['Wczytaj n', 'Oblicz r = n % 2', 'Jeśli r == 0 → wypisz „parzysta”', 'W przeciwnym razie → wypisz „nieparzysta”', 'Zakończ'], ex: 'Wejście → przetwarzanie → wyjście.' },
    { title: 'Ułóż algorytm sumy liczb od 1 do n', items: ['Wczytaj n', 's = 0, i = 1', 'Dopóki i ≤ n: s = s + i', 'i = i + 1 i wróć do warunku', 'Wypisz s'], ex: 'Inicjalizacja przed pętlą!' }];
  function bugHunt(api, list) {
    let i = 0; const prog = api.hudItem('prog');
    function next() {
      if (i >= list.length) return api.end(list.length * 15);
      const t = list[i]; prog.textContent = `Bug ${i + 1}/${list.length}`; api.root.innerHTML = '';
      let tries = 0, done = false; const fb = h('div');
      const nb = () => h('button', { class: 'btn primary', style: { marginTop: '10px' }, onclick: () => { i++; next(); } }, 'Dalej ▶');
      const code = Arena.codeBlock(t.code, 'cpp', (n, ln) => {
        if (done) return;
        if (n === t.bug) { done = true; ln.classList.add('fix'); api.add(tries ? 7 : 15, ln); api.sfx.good(); if (!tries) api.callout(pick(['BUG ZŁAPANY!', 'DEBUGGER PRO!', 'ZGNIECIONY!']), '#a78bfa'); fb.append(h('div', { class: 'feedback ok' }, h('div', { class: 'fh' }, '✔ Bug złapany!'), h('div', { class: 'muted', html: t.ex }), nb())); }
        else { tries++; ln.classList.add('bug'); api.sfx.bad(); setTimeout(() => ln.classList.remove('bug'), 500); if (tries >= 2) { done = true; api.note(t.ex); code.children[t.bug].classList.add('bug'); fb.append(h('div', { class: 'feedback no' }, h('div', { class: 'fh' }, `✖ Błąd był w linii ${t.bug + 1}`), h('div', { class: 'muted', html: t.ex }), nb())); } else api.toast('Ta linia jest OK. Szukaj dalej!', 'bad'); }
      });
      api.root.append(h('div', { class: 'mission' }, h('div', { class: 'mi' }, '🐞'), h('div', { class: 'mt', html: t.d + '<div class="muted" style="font-size:.85rem;font-weight:400">Kliknij linię z błędem.</div>' })), code, fb);
    }
    next();
  }
  const outQs = list => list.map(o => ({ q: 'Co wypisze ten fragment?', code: o.code, options: o.options, answer: 0, explain: o.ex }));
  const fillQs = () => FILL.map(f => ({ q: f.q, code: f.code, options: f.options, answer: 0, explain: f.ex }));
  Arena.mission({
    id: 'debugger', sector: 'code', icon: '🐞', title: 'Debugger C++',
    tagline: 'Od problemu do programu: składnia, warunki, pętle, funkcje i błędy.',
    nodes: [
      { type: 'lesson', title: 'Od problemu do programu', slides: [0] },
      { type: 'stage', title: 'Plan programisty', icon: '🧩', desc: 'Ułóż etapy i algorytmy w poprawnej kolejności.', how: ['Kliknij dwa elementy, by je zamienić.'], start: api => M.order(api, { sets: STEPS }) },
      { type: 'stage', title: 'Teoria w pigułce', icon: '📘', desc: 'Pojęcia: kompilator, algorytm, operatory.', how: ['Klawisze 1–4.'], start: api => M.quiz(api, shuffle(CONC), { time: 20 }) },
      { type: 'lesson', title: 'Szkielet, zmienne, operatory', slides: [1, 2] },
      { type: 'stage', title: 'Uzupełnij kod', icon: '🧷', desc: 'Wybierz brakujący fragment programu.', how: ['Zobacz lukę ____ i wybierz właściwy kod.'], start: api => M.quiz(api, shuffle(fillQs()), { time: 35, label: 'Luka' }) },
      { type: 'lesson', title: 'Warunki, pętle, funkcje', slides: [3, 4] },
      { type: 'stage', title: 'Symulator CPU', icon: '🖥️', desc: 'Wykonaj kod w głowie — co pojawi się na ekranie?', how: ['Śledź wartości zmiennych krok po kroku.'], start: api => M.quiz(api, shuffle(outQs(OUTS)).slice(0, 9), { time: 50, label: 'Program' }) },
      { type: 'lesson', title: 'Błędy w programach', slides: [5] },
      { type: 'stage', title: 'Polowanie na bugi', icon: '🐞', desc: 'Znajdź linie z błędami składniowymi i logicznymi.', how: ['1. próba = 15 pkt, 2. = 7 pkt.'], start: api => bugHunt(api, shuffle(BUGS).slice(0, 8)) },
      { type: 'boss', title: 'Boss', boss: { name: 'Królowa Bugów', icon: '🐛', hp: 15, taunt: 'Złożę jajeczka w każdej linijce Twojego kodu!', rage: 'Segmentation fault! Hahaha!', defeat: 'Process returned 0…' }, pool: () => [...CONC, ...outQs(OUTS), ...fillQs()] },
    ],
  });
})();
