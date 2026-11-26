/* Sektor: Web i Bazy Danych */
(function () {
  const { h, shuffle, rnd, pick, esc } = Arena.util;
  const M = Arena.M;
  const mc = (q, right, wrongs, explain, extra) => Object.assign({ q, options: [right, ...wrongs], answer: 0, explain }, extra || {});

  /* =================== KOD STRONY =================== */
  const CAT = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="90"><rect width="120" height="90" rx="10" fill="#ffe3c2"/><text x="60" y="64" font-size="54" text-anchor="middle">🐱</text></svg>');
  function renderPreview(host, html) {
    const root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>:host{all:initial;display:block;font-family:Segoe UI,Arial,sans-serif;color:#222;background:#fff;padding:14px;min-height:80px}table{border-collapse:collapse}td,th{padding:4px 10px}</style><div class="pv">' + html.replace(/<\/?(html|head|body|!doctype)[^>]*>/gi, '').replace(/kot\.(svg|jpg|png)/g, CAT) + '</div>';
    return root;
  }
  const HL = [
    { goal: 'Dodaj <b>główny nagłówek</b> strony.', code: '<{0}>Witaj na mojej stronie!</{0}>', blanks: [['h1', 'p', 'b', 'title']], ex: '<code>&lt;h1&gt;</code> — nagłówek najwyższego poziomu. <code>&lt;title&gt;</code> to tytuł karty, nie strony!' },
    { goal: 'Wyróżnij słowo „ważny” (pogrubienie).', code: '<p>To jest <{0}>ważny</{0}> komunikat.</p>', blanks: [['strong', 'big', 'h2', 'a']], ex: '<code>&lt;strong&gt;</code> pogrubia i akcentuje.' },
    { goal: 'Zrób działający <b>link</b>.', code: '<a {0}="https://example.com">Odwiedź stronę</a>', blanks: [['href', 'src', 'link', 'url']], ex: 'Adres linku: atrybut <code>href</code>.' },
    { goal: 'Wstaw <b>obrazek</b> z opisem alternatywnym.', code: '<img {0}="kot.svg" {1}="Rudy kot śpi">', blanks: [['src', 'href', 'img', 'file'], ['alt', 'name', 'text', 'id']], ex: '<code>src</code> — plik, <code>alt</code> — opis alternatywny.' },
    { goal: 'Zrób <b>listę numerowaną</b>.', code: '<{0}>\n  <{1}>Zaloguj się</{1}>\n  <{1}>Wybierz kurs</{1}>\n  <{1}>Ucz się!</{1}>\n</{0}>', blanks: [['ol', 'ul', 'list', 'dl'], ['li', 'item', 'p', 'td']], ex: '<code>ol</code> — numerowana, <code>ul</code> — punktowana, <code>li</code> — element.' },
    { goal: 'Zbuduj <b>tabelę</b> z nagłówkiem.', code: '<table border="1">\n  <{0}><{1}>Imię</{1}><{1}>Wynik</{1}></{0}>\n  <{0}><td>Ola</td><td>95</td></{0}>\n</table>', blanks: [['tr', 'td', 'row', 'th'], ['th', 'td', 'h1', 'tr']], ex: '<code>tr</code> — wiersz, <code>th</code> — komórka nagłówkowa, <code>td</code> — zwykła.' },
    { goal: 'Ustaw <b>kolor</b> i <b>rozmiar</b> tekstu (CSS).', code: '<p style="{0}: crimson; {1}: 28px;">Uwaga!</p>', blanks: [['color', 'font-color', 'text-color', 'background'], ['font-size', 'size', 'text-size', 'font-weight']], ex: '<code>color</code> i <code>font-size</code>.' },
    { goal: '<b>Wyśrodkuj</b> nagłówek i nadaj mu <b>tło</b>.', code: '<style>\n  h2 { {0}: center; {1}: #22e4ff; padding: 8px; }\n</style>\n<h2>Witaj w sieci</h2>', blanks: [['text-align', 'align', 'position', 'center'], ['background', 'bg', 'fill', 'color']], ex: '<code>text-align</code>, <code>background</code>.' },
    { goal: 'Dopasuj stronę do <b>smartfona</b>.', code: '<meta name="{0}" content="width=device-width, initial-scale=1">\n<p>Strona dopasuje się do telefonu.</p>', blanks: [['viewport', 'screen', 'mobile', 'device']], ex: '<code>&lt;meta name="viewport"&gt;</code> — responsywność.' },
    { goal: 'Zrób <b>nagłówek drugiego stopnia</b> i <b>kursywę</b>.', code: '<{0}>Ciekawostki</{0}>\n<p>To jest <{1}>bardzo</{1}> ciekawe.</p>', blanks: [['h2', 'h1', 'head', 'header'], ['em', 'it', 'kurs', 'u']], ex: '<code>h2</code> — podtytuł, <code>em</code> — kursywa (wyróżnienie).' },
    { goal: 'Zrób <b>przejście do nowej linii</b> w akapicie.', code: '<p>Pierwsza linia<{0}>Druga linia</p>', blanks: [['br', 'nl', 'enter', 'hr']], ex: '<code>&lt;br&gt;</code> — pusty znacznik, nowa linia.' },
  ];
  function fillLevels(api, levels) {
    let L = 0; const prog = api.hudItem('prog'); const max = levels.length * 15;
    function level() {
      if (L >= levels.length) return api.end(max);
      const lv = levels[L]; prog.textContent = `Poziom ${L + 1}/${levels.length}`;
      let tries = 0, done = false; const answers = lv.blanks.map(b => b[0]); const vals = lv.blanks.map(() => '___');
      const sels = []; const mirrors = []; const codeEl = h('div', { class: 'html-code' }); const seen = new Set();
      lv.code.split(/(\{\d\})/).forEach(part => {
        const m = part.match(/^\{(\d)\}$/);
        if (!m) { codeEl.append(document.createTextNode(part)); return; }
        const k = +m[1];
        if (!seen.has(k)) { seen.add(k); const s = h('select', {}, h('option', { value: '___' }, '___'), shuffle(lv.blanks[k]).map(o => h('option', { value: o }, o))); s.onchange = () => { vals[k] = s.value; s.classList.remove('wrong', 'right'); api.sfx.click(); upd(); }; sels[k] = s; codeEl.append(s); }
        else { const sp = h('span', { class: 'mirror' }, '___'); mirrors.push([k, sp]); codeEl.append(sp); }
      });
      const fill = (c, v) => c.replace(/\{(\d)\}/g, (m, k) => v[k]);
      const target = h('div', { class: 'preview-host' }), mine = h('div', { class: 'preview-host' });
      const box = (t, el) => h('div', { class: 'preview-box' }, h('div', { class: 'pb-h' }, h('i'), t), el);
      const btn = h('button', { class: 'btn primary', onclick: check }, '✔ Sprawdź'); const fb = h('div');
      function upd() { mirrors.forEach(([k, sp]) => sp.textContent = vals[k]); renderPreview(mine, vals.includes('___') ? '<p style="color:#999">…uzupełnij luki…</p>' : fill(lv.code, vals)); }
      function check() {
        if (done) return; if (vals.includes('___')) { api.toast('Uzupełnij wszystkie luki!', 'bad'); return; }
        tries++; const ok = vals.every((v, k) => v === answers[k]);
        sels.forEach((s, k) => s.classList.add(vals[k] === answers[k] ? 'right' : 'wrong'));
        const nextB = () => h('button', { class: 'btn primary', style: { marginTop: '10px' }, onclick: () => { L++; level(); } }, 'Dalej ▶');
        if (ok) { done = true; api.add(tries === 1 ? 15 : 8, codeEl); api.sfx.good(); btn.remove(); fb.innerHTML = ''; fb.append(h('div', { class: 'feedback ok' }, h('div', { class: 'fh' }, '✔ Strona działa!'), h('div', { class: 'muted', html: lv.ex }), nextB())); }
        else { api.sfx.bad(); if (tries >= 2) { done = true; api.note(lv.ex); vals.splice(0, vals.length, ...answers); sels.forEach((s, k) => { s.value = answers[k]; s.className = 'right'; }); upd(); btn.remove(); fb.innerHTML = ''; fb.append(h('div', { class: 'feedback no' }, h('div', { class: 'fh' }, '✖ Tak powinno być:'), h('div', { class: 'muted', html: lv.ex }), nextB())); } else fb.innerHTML = '<div class="feedback no"><div class="fh">Prawie! Popraw czerwone luki.</div></div>'; }
      }
      api.root.innerHTML = '';
      api.root.append(h('div', { class: 'mission' }, h('div', { class: 'mi' }, '🎯'), h('div', { class: 'mt', html: lv.goal })),
        h('div', { class: 'html-grid' }, h('div', {}, codeEl, h('div', { class: 'row', style: { marginTop: '12px' } }, btn), fb), h('div', {}, box('Cel', target), box('Twoja strona', mine))));
      renderPreview(target, fill(lv.code, answers)); upd();
    }
    level();
  }
  const LIVE_HTML = [
    { t: 'Dodaj nagłówek <b>h1</b> z tekstem <b>Moja strona</b>.', ok: r => [...r.querySelectorAll('h1')].some(e => /moja strona/i.test(e.textContent)), hint: '<h1>Moja strona</h1>' },
    { t: 'Pod nagłówkiem dodaj <b>akapit</b> z dowolnym zdaniem o sobie.', ok: r => [...r.querySelectorAll('p')].some(e => e.textContent.trim().length > 5), hint: '<p>Lubię programować.</p>' },
    { t: 'Dodaj <b>link</b> do <code>https://example.com</code> z tekstem <b>Odwiedź</b>.', ok: r => [...r.querySelectorAll('a')].some(a => a.getAttribute('href') === 'https://example.com' && /odwiedź/i.test(a.textContent)), hint: '<a href="https://example.com">Odwiedź</a>' },
    { t: 'Wstaw obrazek <code>kot.svg</code> z opisem w atrybucie <b>alt</b>.', ok: r => [...r.querySelectorAll('img')].some(i => /kot\.svg|data:image/.test(i.getAttribute('src') || '') && (i.getAttribute('alt') || '').trim().length > 0), hint: '<img src="kot.svg" alt="Kot">' },
    { t: 'Dodaj <b>listę numerowaną</b> z <b>3</b> ulubionymi grami lub filmami.', ok: r => [...r.querySelectorAll('ol')].some(o => o.querySelectorAll('li').length >= 3), hint: '<ol>\n  <li>…</li>\n  <li>…</li>\n  <li>…</li>\n</ol>' },
    { t: 'Dodaj <b>tabelę</b> z wierszem nagłówkowym (<code>th</code>) i co najmniej jednym wierszem danych (<code>td</code>).', ok: r => [...r.querySelectorAll('table')].some(t => t.querySelectorAll('th').length >= 1 && t.querySelectorAll('td').length >= 1 && t.querySelectorAll('tr').length >= 2), hint: '<table border="1">\n  <tr><th>Gra</th><th>Ocena</th></tr>\n  <tr><td>Szachy</td><td>10</td></tr>\n</table>' },
  ];
  const LIVE_CSS = [
    { t: 'W sekcji <code>&lt;style&gt;</code> nadaj <b>h1</b> kolor <b>czerwony</b> (<code>color</code>).', ok: r => { const e = r.querySelector('h1'); return e && /rgb\(2[0-5]\d, 0, 0\)|rgb\(255, 0, 0\)/.test(getComputedStyle(e).color); }, hint: '<style>\n  h1 { color: red; }\n</style>' },
    { t: '<b>Wyśrodkuj</b> nagłówek h1 (<code>text-align</code>).', ok: r => { const e = r.querySelector('h1'); return e && getComputedStyle(e).textAlign === 'center'; }, hint: 'h1 { text-align: center; }' },
    { t: 'Nadaj akapitom <b>p</b> rozmiar czcionki <b>20px</b> (<code>font-size</code>).', ok: r => { const e = r.querySelector('p'); return e && getComputedStyle(e).fontSize === '20px'; }, hint: 'p { font-size: 20px; }' },
    { t: 'Nadaj akapitom <b>p</b> dowolne <b>tło</b> (<code>background</code>).', ok: r => { const e = r.querySelector('p'); if (!e) return false; const b = getComputedStyle(e).backgroundColor; return b && b !== 'rgba(0, 0, 0, 0)' && b !== 'transparent'; }, hint: 'p { background: yellow; }' },
    { t: 'Dodaj akapitom <b>odstęp wewnętrzny</b> 10px (<code>padding</code>).', ok: r => { const e = r.querySelector('p'); return e && getComputedStyle(e).paddingTop === '10px'; }, hint: 'p { padding: 10px; }' },
  ];
  function liveCode(api, tasks, start) {
    let i = 0, hinted = false; const prog = api.hudItem('prog');
    const ta = h('textarea', { class: 'live-ta', spellcheck: 'false', id: 'livecode' }); ta.value = start;
    const pv = h('div', { class: 'preview-host' }); const task = h('div', { class: 'mt' }); const msg = h('div', { class: 'fx-msg' });
    const list = h('div', { class: 'live-list' });
    const hintBtn = h('button', { class: 'btn', onclick: () => { if (hinted) return; hinted = true; api.sfx.click(); msg.innerHTML = `💡 Przykład:<pre class="hint-pre">${esc(tasks[i].hint)}</pre>`; } }, '💡 Podpowiedź');
    const checkBtn = h('button', { class: 'btn primary', onclick: check }, '✔ Sprawdź zadanie');
    let root;
    const upd = () => { root = renderPreview(pv, ta.value); };
    ta.addEventListener('input', upd);
    ta.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart; ta.value = ta.value.slice(0, s) + '  ' + ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = s + 2; upd(); } if (e.key === 'Enter' && e.ctrlKey) check(); });
    api.root.append(h('div', { class: 'mission' }, h('div', { class: 'mi' }, '👩‍💻'), task, hintBtn),
      h('div', { class: 'html-grid' }, h('div', {}, h('div', { class: 'preview-box' }, h('div', { class: 'pb-h' }, h('i'), 'index.html — edytor'), ta), h('div', { class: 'row', style: { marginTop: '10px' } }, checkBtn, h('span', { class: 'muted', style: { fontSize: '.8rem' } }, 'Ctrl+Enter = sprawdź')), msg),
        h('div', {}, h('div', { class: 'preview-box' }, h('div', { class: 'pb-h' }, h('i'), 'Podgląd na żywo'), pv), list)));
    const drawList = () => { list.innerHTML = tasks.map((t, k) => `<div class="${k < i ? 'd' : k === i ? 'c' : ''}">${k < i ? '✅' : k === i ? '👉' : '⬜'} ${t.t}</div>`).join(''); };
    function load() { if (i >= tasks.length) { drawList(); return api.later(600, () => api.end(tasks.length * 15)); } hinted = false; prog.textContent = `Zadanie ${i + 1}/${tasks.length}`; task.innerHTML = tasks[i].t; msg.innerHTML = ''; drawList(); ta.focus(); }
    function check() {
      if (i >= tasks.length) return; upd();
      let ok = false; try { ok = tasks[i].ok(root); } catch (e) { ok = false; }
      if (ok) { api.add(hinted ? 8 : 15, pv); api.sfx.good(); msg.innerHTML = '<span class="okc">✔ Działa! Kod zostaje — budujesz dalej tę samą stronę.</span>'; i++; api.later(700, load); }
      else { api.sfx.bad(); msg.innerHTML = '<span class="noc">✖ Jeszcze nie. Sprawdź znaczniki, zamknięcia i cudzysłowy.</span>'; api.note('Przykład: <code>' + esc(tasks[i].hint) + '</code>'); }
    }
    upd(); load();
  }
  const ORDER = ['<!DOCTYPE html>', '<html lang="pl">', '<head>', '  <meta charset="utf-8">', '  <title>Moja strona</title>', '</head>', '<body>', '  <h1>Cześć!</h1>', '</body>', '</html>'];
  const ORDER2 = ['<table>', '  <tr>', '    <th>Imię</th>', '  </tr>', '  <tr>', '    <td>Ola</td>', '  </tr>', '</table>'];
  const ORDER3 = ['<ul>', '  <li>Start</li>', '  <li>', '    <a href="kontakt.html">Kontakt</a>', '  </li>', '</ul>'];
  const TAGS = [['&lt;h1&gt;', 'najważniejszy nagłówek'], ['&lt;p&gt;', 'akapit'], ['&lt;a&gt;', 'link (hiperłącze)'], ['&lt;img&gt;', 'obraz'], ['&lt;ul&gt;', 'lista punktowana'], ['&lt;ol&gt;', 'lista numerowana'], ['&lt;li&gt;', 'element listy'], ['&lt;tr&gt;', 'wiersz tabeli'], ['&lt;td&gt;', 'komórka tabeli'], ['&lt;th&gt;', 'komórka nagłówkowa tabeli'], ['&lt;br&gt;', 'nowa linia'], ['&lt;strong&gt;', 'pogrubienie / ważny tekst'], ['&lt;title&gt;', 'tytuł na karcie przeglądarki'], ['&lt;head&gt;', 'informacje o stronie'], ['&lt;body&gt;', 'widoczna treść strony'], ['href', 'adres docelowy linku'], ['src', 'ścieżka do pliku obrazu'], ['alt', 'tekst alternatywny obrazu']];
  const WEB_Q = [
    mc('Znacznik, który sprawia, że strona dopasowuje się do telefonu:', '<code>&lt;meta name="viewport"&gt;</code>', ['<code>&lt;mobile&gt;</code>', '<code>&lt;phone="yes"&gt;</code>', '<code>&lt;screen&gt;</code>'], 'Viewport w head.'),
    mc('CMS to…', 'system zarządzania treścią strony', ['język programowania', 'rodzaj kabla', 'format grafiki'], 'Dodajesz treści w panelu, bez kodu.'),
    mc('Zasada 5W to pytania:', 'Kto? Co? Gdzie? Kiedy? Dlaczego?', ['Why? When? Web? Wi-Fi? Windows?', 'Ile? Za ile? Po co?', 'Tak? Nie?'], 'Pełna informacja.'),
    mc('Skąd legalnie wziąć zdjęcie na stronę?', 'Własne lub na licencji CC / z domeny publicznej', ['Z dowolnej strony', 'Z wyszukiwarki grafik bez sprawdzania', 'Wyciąć znak wodny'], 'Sprawdzaj licencje.'),
    mc('Jak sprawdzić wygląd strony na telefonie w przeglądarce?', 'F12 → tryb urządzenia', ['Ctrl+P', 'Wyłączyć Internet', 'Zmienić tapetę'], 'Narzędzia deweloperskie.'),
    mc('Najlepsze miejsce na style większej strony:', 'osobny plik .css dołączony przez &lt;link&gt;', ['atrybut style w każdym znaczniku', 'znacznik &lt;title&gt;', 'plik .exe'], 'Jedno miejsce dla całej strony.'),
    mc('Reguła CSS ma budowę:', 'selektor { właściwość: wartość; }', ['&lt;właściwość&gt;wartość&lt;/&gt;', 'wartość = selektor', '(selektor) => wartość'], 'Np. p { color: red; }'),
    mc('Co zrobi <code>img { max-width: 100%; }</code>?', 'Obrazki nie wyjdą poza szerokość ekranu', ['Usunie obrazki', 'Powiększy je 100 razy', 'Zrobi je wektorowymi'], 'Responsywne obrazy.'),
    mc('Identyfikacja wizualna strony to…', 'stałe kolory, logo i czcionki', ['adres IP serwera', 'liczba odwiedzin', 'hasło administratora'], 'Spójny wygląd.'),
  ];
  const htmlPool = () => [...WEB_Q, ...TAGS.map(t => mc(`Co oznacza <code>${t[0]}</code>?`, t[1], shuffle(TAGS.filter(x => x !== t)).slice(0, 3).map(x => x[1]), `${t[0]} — ${t[1]}`)),
    mc('Który zapis to poprawny link?', '<code>&lt;a href="x.html"&gt;Tu&lt;/a&gt;</code>', ['<code>&lt;a src="x.html"&gt;Tu&lt;/a&gt;</code>', '<code>&lt;link="x.html"&gt;</code>', '<code>&lt;a&gt;x.html&lt;a&gt;</code>'], 'href + znacznik zamykający.')];
  Arena.mission({
    id: 'html', sector: 'web', icon: '🧱', title: 'Kod Strony',
    tagline: 'HTML i CSS od szkieletu po własną stronę — z podglądem na żywo.',
    nodes: [
      { type: 'lesson', title: 'HTML i szkielet', slides: [0, 1] },
      { type: 'stage', title: 'Szkielety', icon: '🦴', desc: 'Ułóż kod w poprawnej kolejności.', how: ['Kliknij dwie linie, by je zamienić.'], start: api => M.order(api, { mono: true, sets: [{ title: 'Ułóż szkielet dokumentu HTML', items: ORDER, ex: 'head — informacje o stronie, body — treść.' }, { title: 'Ułóż poprawną tabelę', items: ORDER2, ex: 'tr zawiera th/td.' }, { title: 'Ułóż menu z linkiem', items: ORDER3, ex: 'Znaczniki zamykamy w odwrotnej kolejności.' }] }) },
      { type: 'stage', title: 'Słownik znaczników', icon: '🔗', desc: 'Połącz znaczniki i atrybuty z ich rolą.', how: ['Znacznik → znaczenie.'], start: api => M.match(api, { pairs: TAGS, per: 6, rounds: 3, time: 55, left: 'Znacznik', right: 'Rola' }) },
      { type: 'lesson', title: 'Znaczniki, listy, tabele', slides: [2, 3] },
      { type: 'stage', title: 'Łatanie kodu', icon: '🩹', desc: 'Uzupełnij brakujące znaczniki — podgląd zmienia się na żywo.', how: ['Wybieraj z list i porównaj z Celem.', '1. próba = 15 pkt, 2. = 8 pkt.'], start: api => fillLevels(api, shuffle(HL).slice(0, 8)) },
      { type: 'stage', title: 'Piszę stronę!', icon: '👩‍💻', desc: 'Prawdziwy edytor: napisz kod, który spełni zadania.', how: ['Pisz HTML w edytorze — podgląd odświeża się na bieżąco.', 'Kod zostaje między zadaniami: budujesz jedną stronę!', 'Podpowiedź pokaże przykład (mniej punktów).'],
        start: api => liveCode(api, LIVE_HTML, '<!-- Twoja strona -->\n') },
      { type: 'lesson', title: 'CSS', slides: [4] },
      { type: 'stage', title: 'Stylista', icon: '💅', desc: 'Dodaj style CSS do gotowej strony.', how: ['Pisz reguły w sekcji &lt;style&gt;.', 'Gra sprawdza prawdziwy wygląd elementów.'],
        start: api => liveCode(api, LIVE_CSS, '<style>\n  \n</style>\n\n<h1>Mój blog</h1>\n<p>Dziś nauczyłem się CSS.</p>\n<p>Jutro zrobię własną stronę.</p>\n') },
      { type: 'lesson', title: 'Responsywność i publikowanie', slides: [5] },
      { type: 'stage', title: 'Wydawca', icon: '🚀', desc: 'Responsywność, CMS, licencje i treści.', how: ['Klawisze 1–4.'], start: api => M.quiz(api, shuffle(WEB_Q), { time: 25 }) },
      { type: 'boss', title: 'Boss', boss: { name: 'Złamany Tag', icon: '🧟', hp: 14, taunt: '&lt;div&gt;&lt;div&gt;&lt;div&gt; …nikt mnie nie zamknie!', rage: 'Usuwam wszystkie znaczniki zamykające!', defeat: '&lt;/boss&gt;' }, pool: htmlPool },
    ],
  });

  /* =================== ARCHITEKT RELACJI =================== */
  const REL = [
    ['Osoba', 'Numer PESEL', '1:1', 'Jedna osoba — jeden PESEL.'], ['Kraj', 'Stolica', '1:1', 'Jeden kraj — jedna stolica.'], ['Samochód', 'Tablica rejestracyjna', '1:1', 'Jeden pojazd — jeden numer.'], ['Uczeń', 'Legitymacja szkolna', '1:1', 'Każdy uczeń ma jedną legitymację.'],
    ['Klasa', 'Uczeń', '1:N', 'W klasie wielu uczniów, uczeń w jednej klasie.'], ['Klient', 'Zamówienie', '1:N', 'Klient składa wiele zamówień.'], ['Drużyna', 'Zawodnik', '1:N', 'Drużyna ma wielu zawodników.'], ['Szkoła', 'Sala lekcyjna', '1:N', 'Szkoła ma wiele sal.'], ['Autor bloga', 'Wpis', '1:N', 'Autor pisze wiele wpisów.'],
    ['Uczeń', 'Kółko zainteresowań', 'N:M', 'Wiele do wielu.'], ['Autor', 'Książka', 'N:M', 'Książka może mieć kilku autorów.'], ['Film', 'Aktor', 'N:M', 'Wiele do wielu.'], ['Lekarz', 'Pacjent', 'N:M', 'Wiele do wielu.'], ['Produkt', 'Zamówienie', 'N:M', 'Zamówienie ma wiele produktów, produkt jest w wielu zamówieniach.'], ['Nauczyciel', 'Klasa (uczy w niej)', 'N:M', 'Nauczyciel uczy wiele klas, klasa ma wielu nauczycieli.'],
  ];
  function relTypes(api) {
    const pairs = shuffle(REL).slice(0, 10); let i = 0; const prog = api.hudItem('prog');
    let key = null; api.on(document, 'keydown', e => key && key(e));
    function rel() {
      if (i >= pairs.length) return api.end(pairs.length * 10);
      const [a, b, t, ex] = pairs[i]; prog.textContent = `Relacja ${i + 1}/${pairs.length}`;
      const lineLbl = h('b', {}, '?'); let done = false;
      const btns = ['1:1', '1:N', 'N:M'].map(v => h('button', { class: 'btn', onclick: () => answer(v) }, v)); const fb = h('div');
      function answer(v) {
        if (done) return; done = true; const ok = v === t; lineLbl.textContent = t;
        btns.forEach(bt => { bt.disabled = true; if (bt.textContent === t) bt.classList.add('green'); else if (bt.textContent === v) bt.classList.add('red'); });
        if (ok) { api.add(10, lineLbl); api.sfx.good(); } else { api.sfx.bad(); api.note(`${a} – ${b}: <b>${t}</b>. ${ex}`); }
        fb.append(h('div', { class: 'feedback ' + (ok ? 'ok' : 'no') }, h('div', { class: 'fh' }, ok ? '✔ Dobrze!' : `✖ To relacja ${t}`), h('div', { class: 'muted' }, ex)));
        api.later(ok ? 1100 : 2400, () => { i++; rel(); });
      }
      key = e => { const n = +e.key; if (n >= 1 && n <= 3) answer(['1:1', '1:N', 'N:M'][n - 1]); };
      api.root.innerHTML = '';
      api.root.append(h('div', { class: 'card' }, h('div', { class: 'rel-pair' }, h('div', { class: 'ent' }, a, h('small', {}, 'encja')), h('div', { class: 'rel-line' }, lineLbl), h('div', { class: 'ent' }, b, h('small', {}, 'encja'))), h('div', { class: 'rel-btns' }, btns), fb));
    }
    rel();
  }
  function anatomy(api) {
    const U = { name: 'Uczniowie', cols: ['id_ucznia', 'imie', 'nazwisko', 'id_klasy'], rows: [[1, 'Ola', 'Nowak', 2], [2, 'Kuba', 'Wiśniewski', 1], [3, 'Zosia', 'Lis', 2], [4, 'Igor', 'Mazur', 1]] };
    const K = { name: 'Klasy', cols: ['id_klasy', 'nazwa', 'wychowawca'], rows: [[1, '2A', 'p. Kowalska'], [2, '2B', 'p. Zieliński']] };
    const tasks = shuffle([
      { t: 'Kliknij <b>klucz główny</b> tabeli <b>Uczniowie</b> (nagłówek kolumny).', ok: c => c.tb === 'Uczniowie' && c.type === 'col' && c.col === 0, ex: 'Klucz główny identyfikuje rekord.' },
      { t: 'Kliknij <b>klucz obcy</b> w tabeli <b>Uczniowie</b>.', ok: c => c.tb === 'Uczniowie' && c.type === 'col' && c.col === 3, ex: 'id_klasy wskazuje na klucz główny tabeli Klasy.' },
      { t: 'Kliknij <b>klucz główny</b> tabeli <b>Klasy</b>.', ok: c => c.tb === 'Klasy' && c.type === 'col' && c.col === 0, ex: 'id_klasy w tabeli Klasy.' },
      { t: 'Kliknij dowolny <b>rekord</b> (komórkę w wierszu danych) tabeli <b>Klasy</b>.', ok: c => c.tb === 'Klasy' && c.type === 'cell', ex: 'Rekord = wiersz.' },
      { t: 'Kliknij <b>pole</b> z nazwiskiem <b>Lis</b>.', ok: c => c.tb === 'Uczniowie' && c.type === 'cell' && c.row === 2 && c.col === 2, ex: 'Pole = wartość na przecięciu rekordu i atrybutu.' },
      { t: 'Kliknij <b>atrybut</b> opisujący wychowawcę.', ok: c => c.tb === 'Klasy' && c.type === 'col' && c.col === 2, ex: 'Atrybut = kolumna.' },
      { t: 'W której klasie jest <b>Ola</b>? Kliknij <b>nazwę</b> jej klasy.', ok: c => c.tb === 'Klasy' && c.type === 'cell' && c.row === 1 && c.col === 1, ex: 'Ola: id_klasy=2 → 2B.' },
      { t: 'Kto jest wychowawcą <b>Igora</b>? Kliknij to pole.', ok: c => c.tb === 'Klasy' && c.type === 'cell' && c.row === 0 && c.col === 2, ex: 'Igor: id_klasy=1 → 2A → p. Kowalska.' },
      { t: 'Kliknij pole z <b>imieniem</b> ucznia, który ma id_ucznia = <b>2</b>.', ok: c => c.tb === 'Uczniowie' && c.type === 'cell' && c.row === 1 && c.col === 1, ex: 'Rekord o kluczu 2 to Kuba.' },
    ]).slice(0, 7);
    let k = 0, tries = 0, lock = false; const prog = api.hudItem('prog');
    const taskEl = h('div', { class: 'mt' }); const fb = h('div');
    const mk = T => {
      const t = h('table', { class: 'dbt' }, h('caption', {}, '🗃️ ' + T.name));
      t.append(h('tr', {}, T.cols.map((c, ci) => h('th', { onclick: e => click(e.currentTarget, { tb: T.name, type: 'col', col: ci }) }, (ci === 0 ? '🔑 ' : '') + c))));
      T.rows.forEach((r, ri) => t.append(h('tr', {}, r.map((v, ci) => h('td', { onclick: e => click(e.currentTarget, { tb: T.name, type: 'cell', row: ri, col: ci }) }, v)))));
      return t;
    };
    function show() { if (k >= tasks.length) return api.end(tasks.length * 10); prog.textContent = `Zadanie ${k + 1}/${tasks.length}`; tries = 0; taskEl.innerHTML = tasks[k].t; fb.innerHTML = ''; }
    function click(el, c) {
      if (lock || k >= tasks.length) return; const T = tasks[k];
      if (T.ok(c)) { lock = true; el.classList.add('ok'); api.add(tries ? 5 : 10, el); api.sfx.good(); fb.innerHTML = `<div class="feedback ok"><div class="fh">✔ Tak!</div><div class="muted">${T.ex}</div></div>`; api.later(1200, () => { el.classList.remove('ok'); lock = false; k++; show(); }); }
      else { tries++; el.classList.add('no'); api.sfx.bad(); setTimeout(() => el.classList.remove('no'), 600); if (tries >= 2) { api.note(T.ex); lock = true; fb.innerHTML = `<div class="feedback no"><div class="fh">✖ Podpowiedź</div><div class="muted">${T.ex}</div></div>`; api.later(2200, () => { lock = false; k++; show(); }); } }
    }
    api.root.append(h('div', { class: 'mission' }, h('div', { class: 'mi' }, '👆'), taskEl), h('div', { class: 'db-tables' }, mk(U), mk(K)), fb);
    show();
  }
  const DB_PAIRS = [['Tabela', 'zbiór danych o jednym rodzaju obiektów'], ['Rekord', 'jeden wiersz tabeli'], ['Atrybut', 'kolumna — cecha obiektu'], ['Pole', 'pojedyncza wartość w komórce'], ['Klucz główny', 'unikalny identyfikator rekordu'], ['Klucz obcy', 'wskazuje klucz główny innej tabeli'], ['Relacja', 'powiązanie między tabelami'], ['Kwerenda', 'zapytanie wybierające dane'], ['Maska wprowadzania', 'wymusza format danych'], ['Tabela łącząca', 'rozbija relację N:M'], ['Autonumerowanie', 'automatyczne kolejne numery'], ['SQL', 'język zapytań do baz danych']];
  const ATTR = [['imie', 0], ['nazwisko', 0], ['data_urodzenia', 0], ['pesel', 0], ['nazwa_klasy', 1], ['wychowawca', 1], ['sala', 1], ['profil', 1], ['ocena', 2], ['data_wystawienia', 2], ['przedmiot', 2], ['waga_oceny', 2]].map(([t, k]) => [t, k, ['Cecha ucznia.', 'Cecha klasy.', 'Cecha oceny.'][k]]);
  const TYPES = [['imie', 0], ['nazwisko', 0], ['miasto', 0], ['kod_pocztowy', 0], ['telefon', 0], ['wiek', 1], ['cena', 1], ['liczba_punktow', 1], ['waga_kg', 1], ['data_urodzenia', 2], ['godzina_lekcji', 2], ['data_zamowienia', 2], ['czy_oplacone', 3], ['czy_obecny', 3], ['zgoda_rodo', 3]].map(([t, k]) => [t, k, ['Tekst — także numery telefonów i kody, na których nie liczymy.', 'Liczba — wartości do obliczeń.', 'Data/Godzina — można sortować i liczyć różnice.', 'Tak/Nie — dwie możliwości.'][k]]);
  function sqlQs() {
    const names = shuffle(['Ola', 'Kuba', 'Zosia', 'Igor', 'Maja', 'Bartek', 'Lena']).slice(0, 6);
    const surn = shuffle(['Nowak', 'Lis', 'Mazur', 'Kowal', 'Zając', 'Wójcik', 'Bąk']).slice(0, 6);
    const U = names.map((n, i) => [i + 1, n, surn[i], rnd(15, 18), rnd(1, 3)]);
    const K = [[1, '2A', 'p. Kowalska'], [2, '2B', 'p. Zieliński'], [3, '2C', 'p. Wrona']];
    const tbl = (T, cols, rows) => `<table class="dbt mini"><caption>🗃️ ${T}</caption><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</table>`;
    const before = w => w.append(h('div', { class: 'db-tables', html: tbl('Uczniowie', ['id', 'imie', 'nazwisko', 'wiek', 'id_klasy'], U) + tbl('Klasy', ['id_klasy', 'nazwa', 'wychowawca'], K) }));
    const qs = [];
    const kl = rnd(1, 3); const inK = U.filter(u => u[4] === kl).map(u => u[1]);
    const fmt = a => a.length ? a.join(', ') : '(pusto)';
    const fake = () => fmt(shuffle(names).slice(0, rnd(1, 3)));
    const uniqOpts = (right, gens) => { const s = [right]; let g = 0; while (s.length < 4 && g++ < 50) { const v = gens(); if (!s.includes(v)) s.push(v); } return s; };
    let o = uniqOpts(fmt(inK), fake); qs.push({ q: `Co zwróci kwerenda?<br><code>SELECT imie FROM Uczniowie WHERE id_klasy = ${kl};</code>`, options: o, answer: 0, before, explain: `Uczniowie z id_klasy = ${kl}: ${fmt(inK)}` });
    const age = rnd(15, 17); const cnt = U.filter(u => u[3] > age).length;
    o = uniqOpts(String(cnt), () => String(rnd(0, 6))); qs.push({ q: `Co zwróci?<br><code>SELECT COUNT(*) FROM Uczniowie WHERE wiek &gt; ${age};</code>`, options: o, answer: 0, before, explain: `Wiek większy niż ${age}: ${cnt} osób.` });
    const first = [...U].sort((a, b) => a[2].localeCompare(b[2], 'pl'))[0][2];
    o = uniqOpts(first, () => pick(surn)); qs.push({ q: 'Kto będzie <b>pierwszy</b>?<br><code>SELECT nazwisko FROM Uczniowie ORDER BY nazwisko;</code>', options: o, answer: 0, before, explain: 'ORDER BY sortuje alfabetycznie (rosnąco).' });
    const u = pick(U); const kn = K.find(k => k[0] === u[4]);
    qs.push({ q: `W której klasie (nazwa) jest <b>${u[1]}</b>?`, options: uniqOpts(kn[1], () => pick(K)[1]), answer: 0, before, explain: `${u[1]} ma id_klasy = ${u[4]} → ${kn[1]}.` });
    const w = pick(K); const cw = U.filter(x => x[4] === w[0]).length;
    qs.push({ q: `Ilu uczniów ma wychowawca <b>${w[2]}</b>?`, options: uniqOpts(String(cw), () => String(rnd(0, 6))), answer: 0, before, explain: `${w[2]} → id_klasy ${w[0]} → ${cw} uczniów.` });
    const mx = Math.max(...U.map(x => x[3]));
    qs.push({ q: '<code>SELECT MAX(wiek) FROM Uczniowie;</code> zwróci:', options: uniqOpts(String(mx), () => String(rnd(14, 19))), answer: 0, before, explain: `Najwyższy wiek: ${mx}` });
    qs.push(mc('Słowo <code>WHERE</code> w SQL służy do…', 'filtrowania rekordów według warunku', ['sortowania', 'usuwania tabeli', 'tworzenia kolumny'], 'WHERE = warunek.'));
    qs.push(mc('Słowo <code>ORDER BY</code> służy do…', 'sortowania wyników', ['filtrowania', 'łączenia baz', 'liczenia'], 'ORDER BY = kolejność.'));
    return qs;
  }
  const DBQ = [
    mc('Relację N:M zapisujemy w bazie za pomocą…', 'tabeli łączącej z dwoma kluczami obcymi', ['jednego pola z listą po przecinku', 'kopii tabeli', 'nie da się'], 'Dwie relacje 1:N.'),
    mc('Kwerenda służy do…', 'wyszukiwania i wybierania danych', ['zmiany kolorów', 'drukowania', 'szyfrowania'], 'Zapytanie do bazy.'),
    mc('Maska wprowadzania…', 'wymusza format danych (np. __-___)', ['ukrywa tabelę', 'usuwa duplikaty', 'robi kopię'], 'Mniej błędów.'),
    mc('Typ danych dla <b>data_urodzenia</b>:', 'Data/Godzina', ['Krótki tekst', 'Liczba', 'Tak/Nie'], 'Pozwala liczyć wiek.'),
    mc('Cecha klucza głównego:', 'wartość unikalna i niepusta', ['zawsze tekst', 'może się powtarzać', 'zawsze ostatnia kolumna'], 'Identyfikuje rekord.'),
    mc('Telefon zapisujemy jako…', 'tekst', ['liczbę', 'datę', 'Tak/Nie'], 'Nie liczymy na nim, ma np. + i zero na początku.'),
  ];
  Arena.mission({
    id: 'relacje', sector: 'web', icon: '🗄️', title: 'Architekt Relacji',
    tagline: 'Tabele, klucze, relacje, typy danych i zapytania SQL.',
    nodes: [
      { type: 'lesson', title: 'Pojęcia i klucze', slides: [0, 1] },
      { type: 'stage', title: 'Anatomia tabel', icon: '🔬', desc: 'Klikaj klucze, rekordy, pola i podążaj za relacjami.', how: ['Klikaj nagłówki (atrybuty) lub komórki (pola/rekordy).'], start: anatomy },
      { type: 'stage', title: 'Słownik bazodanowy', icon: '🔗', desc: 'Połącz pojęcia z definicjami.', how: ['Pojęcie → definicja.'], start: api => M.match(api, { pairs: DB_PAIRS, per: 6, rounds: 2, time: 55 }) },
      { type: 'lesson', title: 'Rodzaje relacji', slides: [2] },
      { type: 'stage', title: 'Łowca relacji', icon: '🔀', desc: '1:1, 1:N czy N:M?', how: ['Klawisze <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>.', 'Zadaj sobie dwa pytania: ile B ma jedno A, i odwrotnie.'], start: relTypes },
      { type: 'lesson', title: 'Projektowanie bazy', slides: [3] },
      { type: 'stage', title: 'Projektant tabel', icon: '📐', desc: 'Rozmieść atrybuty w tabelach, a potem dobierz typy danych.', how: ['Runda 1: do której tabeli należy atrybut?', 'Runda 2: jaki typ danych?'],
        start: api => M.sorter(api, { bins: [{ label: '👤 Uczniowie', color: '#ff8a3d' }, { label: '🏫 Klasy', color: '#22e4ff' }, { label: '📝 Oceny', color: '#9dff4a' }], items: ATTR, n: 12, speed0: 30, onDone: () => { api.root.innerHTML = ''; M.sorter(api, { bins: [{ label: 'Tekst', color: '#ffd23f' }, { label: 'Liczba', color: '#22e4ff' }, { label: 'Data', color: '#ff3df2' }, { label: 'Tak/Nie', color: '#9dff4a' }], items: TYPES, n: 14, speed0: 32, onDone: () => api.end(260) }); } }) },
      { type: 'lesson', title: 'Kwerendy', slides: [4] },
      { type: 'stage', title: 'Detektyw SQL', icon: '🕵️', desc: 'Odczytaj wyniki zapytań z prawdziwych tabel.', how: ['Przeanalizuj tabele i zapytanie.', 'Pamiętaj o kluczach obcych!'], start: api => M.quiz(api, shuffle(sqlQs()), { time: 50, label: 'Zapytanie' }) },
      { type: 'boss', title: 'Boss', boss: { name: 'Duplikat', icon: '👯', hp: 14, taunt: 'Powielę każdy rekord… każdy rekord… każdy rekord…', rage: 'USUWAM KLUCZE GŁÓWNE!', defeat: 'Rekord… unikalny… pokonany…' },
        pool: () => [...DBQ, ...REL.map(r => mc(`Relacja: <b>${r[0]}</b> – <b>${r[1]}</b>?`, r[2], ['1:1', '1:N', 'N:M'].filter(x => x !== r[2]), r[3])), ...sqlQs().slice(0, 4)] },
    ],
  });
})();
