/* Sektor: Pracownia Grafiki */
(function () {
  const { h, shuffle, rnd, pick, esc } = Arena.util;
  const M = Arena.M;
  const mc = (q, right, wrongs, explain, extra) => Object.assign({ q, options: [right, ...wrongs], answer: 0, explain }, extra || {});
  const hex2 = n => n.toString(16).toUpperCase().padStart(2, '0');
  const hx = c => '#' + c.map(hex2).join('');
  const css = c => `rgb(${c[0]},${c[1]},${c[2]})`;
  const sw = (c, big) => `<span class="sw${big ? ' big' : ''}" style="background:${typeof c === 'string' ? c : css(c)}"></span>`;

  /* ---------- PIXEL ART ---------- */
  const PAL = { '.': null, R: '#ff4d6d', Y: '#ffd23f', K: '#1a1a2e', W: '#f4f1ea', B: '#3a86ff', G: '#3dbb5c', N: '#8b5a2b', O: '#ff8a3d', P: '#c77dff' };
  const ARTS = [
    { name: 'Serce', px: ['........', '.RR..RR.', 'RRRRRRRR', 'RRRRRRRR', '.RRRRRR.', '..RRRR..', '...RR...', '........'] },
    { name: 'Uśmiech', px: ['..YYYY..', '.YYYYYY.', 'YYKYYKYY', 'YYYYYYYY', 'YKYYYYKY', 'YYKKKKYY', '.YYYYYY.', '..YYYY..'] },
    { name: 'Domek', px: ['...RR...', '..RRRR..', '.RRRRRR.', 'RRRRRRRR', '.WWWWWW.', '.WBWWBW.', '.WWNNWW.', '.WWNNWW.'] },
    { name: 'Choinka', px: ['...YY...', '...GG...', '..GGGG..', '.GGRGGG.', '..GGGG..', '.GGGGBG.', 'GGGGGGGG', '...NN...'] },
    { name: 'Rakieta', px: ['...WW...', '..WWWW..', '..WBBW..', '..WWWW..', '.RWWWWR.', 'RRWWWWRR', '..OYYO..', '...OO...'] },
    { name: 'Kwiat', px: ['..PPPP..', '.PPYYPP.', '.PYYYYP.', '.PPYYPP.', '..PPPP..', '...GG...', '.GGGG...', '...GG...'] },
  ];
  function pixelArt(api) {
    const arts = shuffle(ARTS).slice(0, 4); let r = 0, max = 0; const prog = api.hudItem('prog');
    const box = h('div'); api.root.append(box);
    let timer;
    function round() {
      if (r >= arts.length) return api.end(max);
      const A = arts[r]; prog.textContent = `Obraz ${r + 1}/${arts.length}`;
      const target = A.px.join('').split('');
      const cols = [...new Set(target.filter(c => c !== '.'))];
      max += target.filter(c => c !== '.').length + 10;
      const cur = target.map(() => '.');
      let brush = cols[0], down = false, done = false;
      const cells = [];
      const grid = h('div', { class: 'px-grid' });
      target.forEach((_, k) => { const c = h('div', { class: 'px-cell' }); cells.push(c); grid.append(c); });
      const paint = k => {
        if (done || cur[k] === brush) return;
        cur[k] = brush; cells[k].style.background = PAL[brush] || ''; api.sfx.click();
        cells[k].classList.toggle('wrongpx', cur[k] !== target[k] && brush !== '.');
        const filled = cur.filter((c, q) => c === target[q] && c !== '.').length; const need = target.filter(c => c !== '.').length;
        meter.style.width = (filled / need * 100) + '%';
        if (cur.every((c, q) => c === target[q])) finish(true);
      };
      grid.addEventListener('pointerdown', e => { const k = cells.indexOf(e.target); if (k < 0) return; down = true; paint(k); e.preventDefault(); });
      grid.addEventListener('pointerover', e => { if (!down) return; const k = cells.indexOf(e.target); if (k >= 0) paint(k); });
      api.on(document, 'pointerup', () => down = false);
      const ref = h('div', { class: 'px-ref' }, target.map(c => h('i', { style: { background: PAL[c] || 'transparent' } })));
      const palette = h('div', { class: 'px-pal' }, [...cols, '.'].map(c => h('button', { class: 'px-col' + (c === brush ? ' sel' : ''), style: { background: PAL[c] || 'repeating-conic-gradient(#444 0 25%,#222 0 50%) 0 0/12px 12px' }, title: c === '.' ? 'Gumka' : 'Kolor', onclick: e => { brush = c; palette.querySelectorAll('.px-col').forEach(b => b.classList.remove('sel')); e.currentTarget.classList.add('sel'); api.sfx.click(); } }, c === '.' ? '🧽' : '')));
      const meter = h('i');
      box.innerHTML = '';
      box.append(h('div', { class: 'px-wrap' },
        h('div', { class: 'px-side' }, h('div', { class: 'muted' }, 'WZÓR: ' + A.name), ref, h('div', { class: 'muted', style: { marginTop: '8px', fontSize: '.85rem' } }, 'Rozdzielczość: 8 × 8 = 64 piksele'), palette,
          h('button', { class: 'btn', style: { marginTop: '12px' }, onclick: () => finish(false) }, 'Gotowe ✔')),
        h('div', {}, grid, h('div', { class: 'px-meter' }, meter))));
      timer && timer.stop(); timer = api.timer(75, () => finish(false));
      function finish(perfect) {
        if (done) return; done = true; timer.stop();
        const good = cur.filter((c, q) => c === target[q] && c !== '.').length;
        const wrong = cur.filter((c, q) => c !== target[q] && c !== '.').length;
        const pts = Math.max(0, good - wrong) + (perfect ? 10 : 0);
        perfect ? api.sfx.good() : (pts < max / 4 ? api.sfx.bad() : api.sfx.good());
        api.add(pts + (perfect ? Math.round(timer.left / 3) : 0), grid);
        if (perfect) api.callout('PIKSEL-PERFEKT!', '#ff3df2');
        // efekt pikselozy
        const zoom = h('div', { class: 'px-zoom' }, target.map(c => h('i', { style: { background: PAL[c] || 'transparent' } })));
        box.append(h('div', { class: 'feedback ok' }, h('div', { class: 'fh' }, `${A.name}: ${good} dobrych pikseli${wrong ? `, ${wrong} błędnych` : ''}`),
          h('div', { class: 'row', style: { alignItems: 'center', gap: '18px' } }, zoom, h('div', { class: 'muted', html: 'Tak wygląda Twój obraz <b>powiększony 4×</b> — widać każdy kwadracik. To <b>pikseloza</b>: grafika rastrowa traci jakość przy powiększaniu, bo ma stałą liczbę pikseli.' })),
          h('button', { class: 'btn primary', style: { marginTop: '10px' }, onclick: () => { r++; round(); } }, 'Następny obraz ▶')));
      }
    }
    round();
  }

  /* ---------- WĘZŁY WEKTOROWE ---------- */
  const SHAPES = [
    { name: 'Trójkąt', pts: [[5, 1], [9, 9], [1, 9]] },
    { name: 'Domek', pts: [[5, 1], [9, 5], [9, 9], [1, 9], [1, 5]] },
    { name: 'Strzałka', pts: [[1, 4], [6, 4], [6, 1], [10, 5], [6, 9], [6, 6], [1, 6]] },
    { name: 'Romb', pts: [[5, 0], [9, 5], [5, 10], [1, 5]] },
    { name: 'Piorun', pts: [[6, 0], [2, 6], [5, 6], [3, 10], [8, 4], [5, 4]] },
    { name: 'Flaga', pts: [[2, 1], [9, 1], [7, 3], [9, 5], [3, 5], [3, 10], [2, 10]] },
  ];
  function vectorNodes(api) {
    const shapes = shuffle(SHAPES).slice(0, 4); let r = 0, max = 0; const prog = api.hudItem('prog');
    const box = h('div'); api.root.append(box);
    const NS = 'http://www.w3.org/2000/svg'; const S = 36, P = 18;
    let timer;
    function round() {
      if (r >= shapes.length) return api.end(max);
      const sh = shapes[r]; prog.textContent = `Kształt ${r + 1}/${shapes.length}`; max += sh.pts.length * 10 + 10;
      const placed = []; let done = false;
      const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${S * 10 + P * 2} ${S * 10 + P * 2}`); svg.setAttribute('class', 'vec-svg');
      const X = v => P + v * S;
      const tpoly = `<polygon points="${sh.pts.map(p => X(p[0]) + ',' + X(p[1])).join(' ')}" class="vec-target"/>`;
      let dots = ''; for (let y = 0; y <= 10; y++) for (let x = 0; x <= 10; x++) dots += `<circle cx="${X(x)}" cy="${X(y)}" r="3" class="vec-dot" data-x="${x}" data-y="${y}"/>`;
      svg.innerHTML = tpoly + '<polyline class="vec-line" points=""/>' + dots + '<g class="vec-nodes"></g>';
      const line = svg.querySelector('.vec-line'), nodesG = svg.querySelector('.vec-nodes');
      const draw = () => {
        line.setAttribute('points', placed.map(p => X(p[0]) + ',' + X(p[1])).join(' '));
        nodesG.innerHTML = placed.map((p, k) => `<rect x="${X(p[0]) - 6}" y="${X(p[1]) - 6}" width="12" height="12" class="vec-node${k === 0 ? ' first' : ''}"/>`).join('');
        cnt.textContent = `Węzły: ${placed.length}/${sh.pts.length}`;
      };
      svg.addEventListener('click', e => {
        if (done) return;
        const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const loc = pt.matrixTransform(svg.getScreenCTM().inverse());
        const x = Math.round((loc.x - P) / S), y = Math.round((loc.y - P) / S); if (x < 0 || y < 0 || x > 10 || y > 10) return;
        if (placed.length >= 3 && placed[0][0] === x && placed[0][1] === y) return close();
        if (placed.some(p => p[0] === x && p[1] === y)) return;
        placed.push([x, y]); const hit = sh.pts.some(p => p[0] === x && p[1] === y);
        hit ? api.sfx.good() : api.sfx.bad(); draw();
        if (hit) api.burst(nodesG.lastChild, '#ff3df2', 10);
      });
      const cnt = h('div', { class: 'hud-like' });
      box.innerHTML = '';
      box.append(h('div', { class: 'mission' }, h('div', { class: 'mi' }, '✒️'), h('div', { class: 'mt', html: `Narysuj wektorowo: <b>${sh.name}</b>. Klikaj kolejne <b>wierzchołki</b> (węzły) po obrysie, a na końcu kliknij <b>pierwszy węzeł</b>, aby zamknąć ścieżkę.` })),
        h('div', { class: 'vec-wrap' }, svg, h('div', { class: 'vec-side' }, cnt,
          h('button', { class: 'btn', onclick: () => { if (!done && placed.length) { placed.pop(); draw(); api.sfx.click(); } } }, '↶ Cofnij węzeł'),
          h('button', { class: 'btn primary', onclick: close }, '✔ Zamknij ścieżkę'),
          h('div', { class: 'muted', style: { fontSize: '.85rem' }, html: 'Kształt wektorowy to <b>lista punktów</b> połączonych ścieżką — komputer zapamiętuje współrzędne, a nie piksele.' }))));
      draw();
      timer && timer.stop(); timer = api.timer(60, close);
      function close() {
        if (done) return; done = true; timer.stop();
        const good = placed.filter(p => sh.pts.some(q => q[0] === p[0] && q[1] === p[1])).length;
        const extra = placed.length - good;
        const perfect = good === sh.pts.length && extra === 0;
        const pts = Math.max(0, good * 10 - extra * 5) + (perfect ? 10 : 0);
        api.add(pts, svg); perfect ? (api.sfx.good(), api.callout('IDEALNA ŚCIEŻKA!', '#ff3df2')) : api.sfx.bad();
        if (!perfect) api.note(`Kształt „${sh.name}” ma ${sh.pts.length} węzłów — każdy narożnik to jeden węzeł.`);
        line.setAttribute('points', [...placed, placed[0] || [0, 0]].map(p => X(p[0]) + ',' + X(p[1])).join(' '));
        const big = h('div', { class: 'vec-zoom', html: `<svg viewBox="${X(-0.5)} ${X(-0.5)} ${S * 11} ${S * 11}"><polygon points="${sh.pts.map(p => X(p[0]) + ',' + X(p[1])).join(' ')}" fill="#ff3df2" stroke="#fff" stroke-width="3"/></svg>` });
        box.append(h('div', { class: 'feedback ' + (perfect ? 'ok' : 'no') }, h('div', { class: 'fh' }, `${good}/${sh.pts.length} węzłów trafionych${extra ? `, ${extra} zbędnych` : ''}`),
          h('div', { class: 'row', style: { alignItems: 'center', gap: '18px' } }, big, h('div', { class: 'muted', html: 'Ten sam kształt <b>powiększony</b> — krawędzie wciąż idealnie ostre! Grafika wektorowa skaluje się <b>bez utraty jakości</b>, bo komputer rysuje ją od nowa ze wzorów.' })),
          h('button', { class: 'btn primary', style: { marginTop: '10px' }, onclick: () => { r++; round(); } }, 'Następny kształt ▶')));
      }
    }
    round();
  }

  const PV = [
    ['JPG', 0, 'Rastrowy, kompresja stratna — zdjęcia.'], ['PNG', 0, 'Rastrowy, bezstratny, przezroczystość.'], ['GIF', 0, 'Rastrowy, animacje, 256 kolorów.'], ['BMP', 0, 'Rastrowa bitmapa bez kompresji.'],
    ['TIFF', 0, 'Rastrowy, druk i skanowanie.'], ['WEBP', 0, 'Nowoczesny rastrowy format WWW.'], ['SVG', 1, 'Wektorowy format sieciowy.'], ['AI', 1, 'Wektorowy format Illustratora.'], ['EPS', 1, 'Wektorowy format do druku.'], ['CDR', 1, 'Wektorowy format CorelDRAW.'],
    ['Zdjęcie z aparatu', 0, 'Miliony pikseli.'], ['Skan dokumentu', 0, 'Skaner zapisuje piksele.'], ['Składa się z pikseli', 0, 'Podstawa rastra.'], ['Po powiększeniu widać „schodki”', 0, 'Pikseloza.'], ['Rozdzielczość 1920×1080', 0, 'Rozdzielczość w pikselach.'],
    ['Retusz zdjęcia w GIMP', 0, 'GIMP to program rastrowy.'], ['Logo na billboard i długopis', 1, 'Skaluje się bez strat.'], ['Opisana wzorami matematycznymi', 1, 'Wektor = matematyka.'], ['Krzywe Béziera', 1, 'Narzędzie grafiki wektorowej.'], ['Węzły i ścieżki', 1, 'Budowa kształtów wektorowych.'],
    ['Skaluje się bez utraty jakości', 1, 'Zawsze ostro.'], ['Rysunek w Inkscape', 1, 'Inkscape — program wektorowy.'], ['Ikony na stronę WWW', 1, 'Najczęściej SVG.'], ['Realistyczny obraz z cieniowaniem', 0, 'Domena rastra.'],
    ['Filtr „rozmycie” na zdjęciu', 0, 'Operacja na pikselach.'], ['Czcionki (fonty) w komputerze', 1, 'Kontury liter są wektorowe.'], ['Zrzut ekranu', 0, 'Kopia pikseli z ekranu.'], ['Plan mieszkania w programie CAD', 1, 'Linie i wymiary — wektor.'],
  ];
  const FORMAT_Q = [
    mc('Wakacyjne zdjęcie do wysłania mailem — mały plik, dobra jakość:', 'JPG', ['SVG', 'BMP', 'CDR'], 'JPG: kompresja stratna, małe pliki.'),
    mc('Logo szkoły, które będzie na stronie, koszulkach i banerze:', 'SVG', ['JPG', 'GIF', 'BMP'], 'Wektor skaluje się bez strat.'),
    mc('Zrzut ekranu z tekstem do instrukcji (ostre litery, bez artefaktów):', 'PNG', ['JPG', 'EPS', 'GIF'], 'PNG jest bezstratny.'),
    mc('Krótka zapętlona animacja-reakcja do czatu:', 'GIF', ['TIFF', 'SVG', 'BMP'], 'GIF obsługuje animację.'),
    mc('Grafika z przezroczystym tłem do nałożenia na zdjęcie:', 'PNG', ['JPG', 'BMP', 'TIFF bez kanału alfa'], 'PNG ma kanał przezroczystości; JPG nie.'),
    mc('Skan starego dokumentu do archiwum w najwyższej jakości do druku:', 'TIFF', ['GIF', 'WEBP', 'SVG'], 'TIFF — druk i skanowanie.'),
    mc('Ikona przycisku na stronę, która ma być ostra na każdym ekranie:', 'SVG', ['JPG', 'BMP', 'GIF'], 'SVG — ostre na każdej rozdzielczości.'),
    mc('Projekt plakatu w CorelDRAW zapiszesz domyślnie jako:', 'CDR', ['PNG', 'JPG', 'GIF'], 'CDR — format CorelDRAW.'),
    mc('Zdjęcia na szybką stronę WWW w nowoczesnym, lekkim formacie:', 'WEBP', ['BMP', 'TIFF', 'CDR'], 'WEBP — lekki format do sieci.'),
    mc('Który format ma <b>kompresję stratną</b>?', 'JPG', ['PNG', 'BMP', 'SVG'], 'JPG traci część informacji, by zmniejszyć plik.'),
    mc('Dlaczego zdjęcie JPG robi się „brzydkie” po wielokrotnym zapisie?', 'Każdy zapis to kolejna stratna kompresja', ['Bo JPG jest wektorowy', 'Bo komputer się przegrzewa', 'Bo zmienia się rozdzielczość ekranu'], 'Straty kumulują się.'),
    mc('Co się stanie, gdy powiększysz małe zdjęcie 100×100 do 2000×2000?', 'Będzie rozmyte lub „schodkowe”', ['Stanie się ostrzejsze', 'Zmieni się w wektor', 'Nic się nie zmieni'], 'Raster ma stałą liczbę pikseli.'),
  ];
  const OPS = [
    ['Kadrowanie', 'wycięcie fragmentu obrazu'], ['Skalowanie proporcjonalne', 'zmiana rozmiaru bez zniekształceń'], ['Jasność i kontrast', 'poprawa niedoświetlonego zdjęcia'],
    ['Warstwy', 'osobne „folie” obrazu do łączenia i edycji'], ['Zaznaczenie', 'edycja tylko wybranego obszaru'], ['Stempel / łatka', 'usuwanie plam i zbędnych elementów'],
    ['Rozmycie', 'filtr zmiękczający szczegóły'], ['Fotomontaż', 'łączenie kilku zdjęć w jedną kompozycję'], ['Eksport do JPG', 'zapis kopii do publikacji'],
    ['Plik XCF / PSD', 'wersja robocza z warstwami'], ['Rozdzielczość', 'liczba pikseli obrazu'], ['Głębia koloru', 'liczba bitów na piksel (ile kolorów)'],
  ];
  const gfxPool = () => [...FORMAT_Q,
    mc('Z czego składa się grafika rastrowa?', 'Z pikseli', ['Z węzłów i krzywych', 'Z wektorów', 'Z warstw TCP'], 'Siatka pikseli.'),
    mc('Co jest zaletą grafiki wektorowej?', 'Skalowanie bez utraty jakości', ['Fotorealizm', 'Pikseloza', 'Wielkie pliki'], 'Rysowana ze wzorów.'),
    mc('Program do grafiki wektorowej to:', 'Inkscape', ['GIMP', 'Paint', 'Notatnik'], 'Inkscape — darmowy edytor wektorowy.'),
    mc('Program do edycji zdjęć (raster) to:', 'GIMP', ['Inkscape', 'CorelDRAW', 'Excel'], 'GIMP — darmowy edytor rastrowy.'),
    mc('Format wektorowy to:', 'EPS', ['PNG', 'JPG', 'BMP'], 'EPS — wektor do druku.'),
    mc('Ile pikseli ma obraz 8×8?', '64', ['16', '8', '88'], '8 · 8 = 64.'),
    mc('Krzywe Béziera to narzędzie grafiki…', 'wektorowej', ['rastrowej', 'tekstowej', 'dźwiękowej'], 'Opisują łuki matematycznie.'),
  ];
  Arena.mission({
    id: 'piksel', sector: 'gfx', icon: '🧊', title: 'Piksel czy Wektor?',
    tagline: 'Raster kontra wektor: rysuj piksele, stawiaj węzły i dobieraj formaty.',
    nodes: [
      { type: 'lesson', title: 'Grafika rastrowa', slides: [0] },
      { type: 'stage', title: 'Pixel Art', icon: '🎨', desc: 'Odtwórz obrazki piksel po pikselu.', how: ['Wybierz kolor z palety i maluj (możesz przeciągać).', 'Zgodność z wzorem = punkty. Błędne piksele odejmują.', 'Obraz idealny = bonus za czas!'], start: pixelArt },
      { type: 'lesson', title: 'Grafika wektorowa', slides: [1] },
      { type: 'stage', title: 'Węzły i ścieżki', icon: '✒️', desc: 'Rysuj jak program wektorowy — wierzchołek po wierzchołku.', how: ['Klikaj punkty siatki w narożnikach kształtu.', 'Zamknij ścieżkę klikając pierwszy węzeł.', 'Zbędne węzły odejmują punkty.'], start: vectorNodes },
      { type: 'lesson', title: 'Formaty plików', slides: [2] },
      { type: 'stage', title: 'Raster czy wektor?', icon: '🧊', desc: 'Spadające karty z formatami i cechami grafik.', how: ['<b>←</b> Raster, <b>→</b> Wektor.', 'Karty przyspieszają, masz 3 życia.'],
        start: api => M.sorter(api, { bins: [{ label: '▦ RASTER', color: '#ff3df2' }, { label: '✒ WEKTOR', color: '#22e4ff' }], items: PV, n: 24 }) },
      { type: 'stage', title: 'Dobierz format', icon: '💾', desc: 'Sytuacje z życia — który format pliku wybrać?', how: ['Wybierz najlepszy format do sytuacji.', 'Szybka odpowiedź = więcej punktów.'], start: api => M.quiz(api, shuffle(FORMAT_Q).slice(0, 10), { time: 25, label: 'Plik' }) },
      { type: 'lesson', title: 'Operacje na zdjęciach', slides: [3] },
      { type: 'stage', title: 'Warsztat grafika', icon: '🛠️', desc: 'Połącz narzędzia i pojęcia z ich zastosowaniem.', how: ['Pojęcie po lewej → zastosowanie po prawej.'], start: api => M.match(api, { pairs: OPS, per: 4, rounds: 3, time: 45 }) },
      { type: 'boss', title: 'Boss', boss: { name: 'Pikselowy Golem', icon: '🗿', hp: 12, taunt: 'Rozciągnę każde Twoje zdjęcie do rozmiaru billboardu!', rage: 'PIKSELOZA ATAKUJE!', defeat: 'Za… dużo… wektorów…' }, pool: gfxPool },
    ],
  });

  /* =================== MIKSER RGB =================== */
  function rgbMatch(api, { rounds = 4, hexMode = false } = {}) {
    const LV = [0, 0x33, 0x66, 0x99, 0xCC, 0xFF];
    let r = 0, target, cur = [128, 128, 128], timer;
    const prog = api.hudItem('prog');
    const tSw = h('div', { class: 'swatch' }), ySw = h('div', { class: 'swatch' });
    const sliders = ['R', 'G', 'B'].map((c, k) => {
      const val = h('div', { class: 'val' });
      const inp = h('input', { type: 'range', min: 0, max: 255, value: 128, id: 'sl' + c });
      inp.addEventListener('input', () => { cur[k] = +inp.value; draw(); });
      return { k, inp, val, el: h('div', { class: 'sl' }, h('span', { style: { color: ['#ff5d5d', '#5dff8a', '#5da8ff'][k] } }, c), inp, val) };
    });
    const info = h('div', { class: 'hex-legend' });
    const btn = h('button', { class: 'btn primary big', onclick: submit }, '✔ Zatwierdź kolor');
    api.root.append(h('div', { class: 'card' }, h('div', { class: 'rgb-wrap' }, tSw, ySw, h('div', { class: 'sliders' }, sliders.map(s => s.el)), info), h('div', { class: 'center', style: { marginTop: '16px' } }, btn)));
    function draw() {
      ySw.style.background = css(cur); ySw.innerHTML = `<small>TWÓJ KOLOR</small>${hx(cur)}`;
      sliders.forEach(s => { const a = cur.slice(), b = cur.slice(); a[s.k] = 0; b[s.k] = 255; s.inp.style.background = `linear-gradient(90deg, ${css(a)}, ${css(b)})`; s.inp.value = cur[s.k]; s.val.textContent = `${cur[s.k]} = ${hex2(cur[s.k])}`; });
    }
    function round() {
      if (r >= rounds) return api.end(rounds * 100);
      target = hexMode ? [pick(LV), pick(LV), pick(LV)] : [rnd(0, 255), rnd(0, 255), rnd(0, 255)];
      cur = [128, 128, 128]; prog.textContent = `Runda ${r + 1}/${rounds}`;
      if (hexMode) { tSw.style.background = 'repeating-linear-gradient(45deg,#1a2257 0 14px,#121a3d 14px 28px)'; tSw.innerHTML = `<small>CEL (tylko kod!)</small>${hx(target)}`; }
      else { tSw.style.background = css(target); tSw.innerHTML = `<small>CEL</small>?`; }
      info.innerHTML = hexMode ? 'Ściąga: 00=0 · 33=51 · 66=102 · 99=153 · CC=204 · FF=255' : 'RGB to mieszanie <b>światła</b>: R+G = żółty, R+B = magenta, G+B = cyjan, wszystkie = biały.';
      btn.disabled = false; draw();
      timer && timer.stop(); timer = api.timer(35, submit);
    }
    function submit() {
      if (btn.disabled) return; btn.disabled = true; timer.stop();
      const d = Math.hypot(cur[0] - target[0], cur[1] - target[1], cur[2] - target[2]);
      const pts = Math.round(100 * Math.max(0, 1 - d / 200));
      pts >= 70 ? api.sfx.good() : api.sfx.bad(); api.add(pts, ySw);
      if (pts >= 92) api.callout('SNAJPER KOLORU!', '#ff3df2');
      tSw.style.background = css(target); tSw.innerHTML = `<small>CEL</small>${hx(target)}<br><span style="font-size:.9rem">rgb(${target.join(', ')})</span>`;
      if (pts < 60) api.note(`${hx(target)} = rgb(${target.join(', ')}). Każda para cyfr HEX to jeden kanał 0–255.`);
      r++; api.later(1900, round);
    }
    round();
  }
  const NAMED = [[[255, 0, 0], 'czerwony'], [[0, 255, 0], 'zielony'], [[0, 0, 255], 'niebieski'], [[255, 255, 0], 'żółty'], [[255, 0, 255], 'magenta'], [[0, 255, 255], 'cyjan'], [[255, 255, 255], 'biały'], [[0, 0, 0], 'czarny'], [[128, 128, 128], 'szary']];
  function mixQs() {
    const qs = [];
    const pairs = [['R + G', [255, 255, 0]], ['R + B', [255, 0, 255]], ['G + B', [0, 255, 255]], ['R + G + B (wszystkie na 255)', [255, 255, 255]]];
    pairs.forEach(([q, c]) => { const right = NAMED.find(n => n[0].join() === c.join()); const wr = shuffle(NAMED.filter(n => n !== right)).slice(0, 3); qs.push(mc(`Ekran świeci: <b>${q}</b>. Jaki kolor widzisz?`, sw(right[0]) + right[1], wr.map(w => sw(w[0]) + w[1]), 'Model addytywny: światła się sumują.')); });
    for (let i = 0; i < 3; i++) { const n = pick(NAMED); const wr = shuffle(NAMED.filter(x => x !== n)).slice(0, 3); qs.push(mc(`Jaki kolor zapisano jako <code>rgb(${n[0].join(', ')})</code>?`, sw(n[0]) + n[1], wr.map(w => sw(w[0]) + w[1]), `rgb(${n[0].join(', ')}) = ${n[1]}.`)); }
    qs.push(mc('Ile różnych wartości może mieć jeden kanał RGB?', '256 (0–255)', ['100', '255', '16'], '8 bitów = 256 wartości.'));
    qs.push(mc('Ile kolorów da się zapisać w RGB (8 bitów na kanał)?', 'ok. 16,7 mln', ['256', '65 536', '1 mln'], '256³ = 16 777 216.'));
    qs.push(mc('Masz rgb(255, 0, 0). Co zmienić, by uzyskać żółty?', 'G na 255', ['B na 255', 'R na 0', 'Wszystko na 0'], 'Czerwony + zielony = żółty.'));
    qs.push(mc('Który kolor jest <b>jaśniejszy</b>?', sw([200, 200, 200]) + 'rgb(200,200,200)', [sw([60, 60, 60]) + 'rgb(60,60,60)', sw([0, 0, 0]) + 'rgb(0,0,0)', sw([100, 100, 100]) + 'rgb(100,100,100)'], 'Większe liczby = więcej światła.'));
    qs.push(mc('Model barw używany przez drukarki to…', 'CMYK', ['RGB', 'HEX', 'HTML'], 'Druk: farby pochłaniają światło (subtraktywny).'));
    return shuffle(qs);
  }
  function hexQs() {
    const qs = [];
    for (let i = 0; i < 4; i++) { const v = pick([0x33, 0x66, 0x80, 0x99, 0xCC, 0xFF, 0x0A, 0x1F, 0xA0, 0x2B, 0xF0, 0x7D]); qs.push({ q: `Zamień na dziesiętny: <code>${hex2(v)}</code><sub>16</sub>`, input: true, answer: v, explain: `${hex2(v)[0]}·16 + ${hex2(v)[1]} = ${Math.floor(v / 16)}·16 + ${v % 16} = ${v}` }); }
    for (let i = 0; i < 3; i++) { const v = pick([16, 32, 64, 128, 170, 200, 255, 15, 100]); qs.push({ q: `Zapisz w HEX (2 cyfry): <b>${v}</b>`, input: true, answer: [hex2(v), hex2(v).toLowerCase()], explain: `${v} = ${Math.floor(v / 16)}·16 + ${v % 16} → ${hex2(v)}` }); }
    const c = [pick([0, 255]), pick([0, 128, 255]), pick([0, 255])];
    qs.push(mc(`Który kod to kolor ${sw(c)}?`, hx(c), shuffle([[255 - c[0], c[1], c[2]], [c[0], c[1], 255 - c[2]], [c[2], c[0], c[1]]]).filter(x => x.join() !== c.join()).slice(0, 3).map(hx), 'Pary: RR GG BB.'));
    qs.push(mc('Ile cyfr ma system szesnastkowy?', '16 (0–9 i A–F)', ['10', '8', '6'], 'A=10 … F=15.'));
    qs.push(mc('Jaki kolor to <code>#FFFFFF</code>?', sw('#fff') + 'biały', [sw('#000') + 'czarny', sw('#f00') + 'czerwony', sw('#888') + 'szary'], 'Wszystkie kanały na maksimum.'));
    return shuffle(qs);
  }
  function sniper(api) {
    const N = 14; let r = 0; const prog = api.hudItem('prog'); const box = h('div'); api.root.append(box);
    function round() {
      if (r >= N) return api.end(N * 10);
      prog.textContent = `Cel ${r + 1}/${N}`;
      const mode = r % 3 === 2 ? 'rev' : 'hex';
      const LV = [0, 0x33, 0x66, 0x99, 0xCC, 0xFF];
      const t = [pick(LV), pick(LV), pick(LV)];
      const spread = r < 5 ? 2 : 1;
      const set = [t]; let guard = 0;
      while (set.length < (mode === 'rev' ? 4 : 6) && guard++ < 200) {
        const c = t.map(v => Math.max(0, Math.min(255, v + (Math.random() < .5 ? -1 : 1) * 0x33 * rnd(0, spread))));
        if (!set.some(s => s.join() === c.join())) set.push(c);
      }
      const opts = shuffle(set); let done = false; const t0 = performance.now(); const T = Math.max(5000, 10000 - r * 300);
      const bar = h('div', { class: 'q-timer' }, h('i'));
      box.innerHTML = '';
      box.append(h('div', { class: 'sniper-target' }, mode === 'hex' ? h('div', {}, h('small', {}, 'ZNAJDŹ KOLOR'), h('b', {}, hx(t))) : h('div', {}, h('small', {}, 'JAKI TO KOD?'), h('div', { class: 'sniper-sw', style: { background: css(t) } }))), bar);
      const grid = h('div', { class: 'sniper-grid' + (mode === 'rev' ? ' rev' : '') });
      opts.forEach(c => grid.append(h('button', { class: 'sniper-opt', style: mode === 'hex' ? { background: css(c) } : {}, onclick: e => pickIt(c, e.currentTarget) }, mode === 'rev' ? hx(c) : '')));
      box.append(grid);
      const tid = api.every(50, () => { const el = performance.now() - t0; bar.firstChild.style.width = Math.max(0, 100 - el / T * 100) + '%'; if (el >= T) pickIt(null, grid); });
      function pickIt(c, el) {
        if (done) return; done = true; clearInterval(tid);
        const ok = c && c.join() === t.join();
        grid.querySelectorAll('.sniper-opt').forEach((b, k) => b.classList.add(opts[k].join() === t.join() ? 'ok' : 'dim'));
        if (ok) { api.add(10, el); api.sfx.good(); } else { api.sfx.bad(); api.note(`${hx(t)} = rgb(${t.join(', ')})`); }
        r++; api.later(ok ? 500 : 1300, round);
      }
    }
    round();
  }
  function isotype(api) {
    const ICONS = [['🧍', 'osób'], ['🌳', 'drzew'], ['🚗', 'samochodów'], ['📱', 'smartfonów'], ['🍎', 'jabłek']];
    const N = 8; let r = 0, max = 0; const prog = api.hudItem('prog'); const box = h('div'); api.root.append(box);
    function round() {
      if (r >= N) return api.end(max);
      prog.textContent = `Infografika ${r + 1}/${N}`; max += 15;
      const [ic, word] = pick(ICONS); const unit = pick([10, 50, 100, 500, 1000]); const cnt = rnd(2, 9);
      let done = false;
      if (r % 2 === 0) {
        const q = { q: `<div class="iso-row">${ic.repeat(cnt)}</div><div class="iso-key">${ic} = ${unit.toLocaleString('pl')} ${word}</div>Ile ${word} przedstawia ten wiersz?`, input: true, answer: cnt * unit, explain: `${cnt} ikon × ${unit} = ${cnt * unit}` };
        box.innerHTML = '';
        M.quiz(api, [q], { container: box, points: 15, time: 30, label: 'Isotype', onDone: () => { r++; round(); } });
      } else {
        const value = cnt * unit; let n = 0;
        const row = h('div', { class: 'iso-row big' });
        const draw = () => { row.innerHTML = ic.repeat(n) || '<span class="muted">pusto</span>'; };
        const ok = h('button', { class: 'btn primary', onclick: () => {
          if (done) return; done = true;
          if (n === cnt) { api.add(15, row); api.sfx.good(); } else { api.sfx.bad(); api.note(`Isotype: ${value} ÷ ${unit} = ${cnt} ikon.`); }
          box.append(h('div', { class: 'feedback ' + (n === cnt ? 'ok' : 'no') }, h('div', { class: 'fh' }, n === cnt ? '✔ Idealny wykres!' : `✖ Potrzeba ${cnt} ikon`), h('div', { class: 'muted' }, `${value} ÷ ${unit} = ${cnt}. W Isotype każda ikona znaczy tyle samo.`)));
          api.later(1500, () => { r++; round(); });
        } }, '✔ Gotowe');
        box.innerHTML = '';
        box.append(h('div', { class: 'mission' }, h('div', { class: 'mi' }, '📊'), h('div', { class: 'mt', html: `Zbuduj wiersz infografiki: <b>${value.toLocaleString('pl')} ${word}</b>, gdzie ${ic} = ${unit.toLocaleString('pl')}` })),
          row, h('div', { class: 'row center', style: { margin: '14px 0' } },
            h('button', { class: 'btn big', onclick: () => { if (n > 0 && !done) { n--; draw(); api.sfx.click(); } } }, '−'),
            h('button', { class: 'btn big', onclick: () => { if (n < 12 && !done) { n++; draw(); api.sfx.click(); } } }, '+ ' + ic), ok));
        draw();
      }
    }
    round();
  }
  const INFO_Q = [
    mc('Infografika przedstawiająca „jak powstaje chleb” krok po kroku to grafika…', 'narracyjna', ['wektorowa 3D', 'rastrowa', 'tabelaryczna'], 'Opowiada historię/proces.'),
    mc('Ile kolorów to rozsądna paleta infografiki?', '2–4 spójne kolory', ['Jak najwięcej', 'Tylko czarny', '12 różnych'], 'Spójność i czytelność.'),
    mc('Co MUSI mieć infografika z danymi?', 'Źródło danych', ['Animację', 'Muzykę', 'Ramkę ze złota'], 'Bez źródła nie wiadomo, czy dane są prawdziwe.'),
    mc('Isotype to metoda, w której…', 'każda ikona oznacza tę samą ilość', ['ikony mają różne rozmiary', 'używa się tylko tekstu', 'rysuje się wykresy kołowe'], '1 ikona = stała liczba.'),
  ];
  const rgbPool = () => [...mixQs(), ...hexQs().filter(q => !q.input), ...INFO_Q];
  Arena.mission({
    id: 'rgb', sector: 'gfx', icon: '🌈', title: 'Mikser RGB',
    tagline: 'Światło, kody HEX i infografiki, które trafiają w punkt.',
    nodes: [
      { type: 'lesson', title: 'Model RGB', slides: [0, 1] },
      { type: 'stage', title: 'Mieszalnia świateł', icon: '💡', desc: 'Co powstanie z mieszania światła?', how: ['Wybierz kolor powstały z mieszania.', 'Klawisze 1–4 przyspieszają odpowiedzi.'], start: api => M.quiz(api, mixQs(), { time: 20, label: 'Barwa' }) },
      { type: 'stage', title: 'Trafiaj w kolor', icon: '🎚️', desc: 'Ustaw suwakami R, G, B kolor identyczny z celem.', how: ['Przesuwaj suwaki R, G, B.', 'Im bliżej, tym więcej punktów (max 100).'], start: api => rgbMatch(api, { rounds: 4 }) },
      { type: 'lesson', title: 'Kody HEX', slides: [2] },
      { type: 'stage', title: 'Łamacz HEX', icon: '🔢', desc: 'Przeliczaj pary szesnastkowe na liczby i odwrotnie.', how: ['Wpisz wynik i zatwierdź <kbd>Enter</kbd>.', 'Para HEX = pierwsza cyfra × 16 + druga.'], start: api => M.quiz(api, hexQs(), { time: 40, label: 'Kod' }) },
      { type: 'stage', title: 'Kolor-snajper', icon: '🎯', desc: 'Błyskawicznie znajdź kolor o podanym kodzie!', how: ['Kliknij próbkę pasującą do kodu HEX (albo kod pasujący do próbki).', 'Czas na strzał maleje z każdą rundą!'], start: sniper },
      { type: 'stage', title: 'Tylko kod', icon: '🕶️', desc: 'Dostajesz wyłącznie kod HEX. Odtwórz kolor suwakami.', how: ['Rozszyfruj #RRGGBB i ustaw kanały.', 'Ściąga z wartościami jest pod suwakami.'], start: api => rgbMatch(api, { rounds: 4, hexMode: true }) },
      { type: 'lesson', title: 'Grafika informacyjna', slides: [3] },
      { type: 'stage', title: 'Isotype', icon: '🧍', desc: 'Czytaj i buduj infografiki z piktogramów.', how: ['Policz wartość z ikon albo zbuduj wiersz ikon dla podanej liczby.'], start: isotype },
      { type: 'boss', title: 'Boss', boss: { name: 'Szary Cień', icon: '🌫️', hp: 12, taunt: 'Zamienię wszystkie kolory świata w rgb(128,128,128)!', rage: 'Wysysam nasycenie!', defeat: 'Tyle… kolorów… oślepia…' }, pool: rgbPool },
    ],
  });
})();
