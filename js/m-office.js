/* Sektor: Biuro Przyszłości */
(function () {
  const { h, shuffle, rnd, pick, esc } = Arena.util;
  const M = Arena.M;
  const mc = (q, right, wrongs, explain, extra) => Object.assign({ q, options: [right, ...wrongs], answer: 0, explain }, extra || {});

  /* =================== ARCHITEKT DOKUMENTU =================== */
  const HEADS = [
    ['1. Budowa komputera', 0], ['2. Sieci komputerowe', 0], ['Rozdział 3. Bezpieczeństwo', 0], ['4. Podsumowanie', 0], ['Rozdział 1. Wstęp', 0],
    ['1.1. Procesor', 1], ['2.3. Router', 1], ['3.2. Hasła', 1], ['1.2. Pamięć RAM', 1], ['4.1. Wnioski', 1],
    ['1.2.1. Pamięć cache', 2], ['2.3.1. Tablica routingu', 2], ['3.2.2. Menedżery haseł', 2], ['1.1.4. Rdzenie procesora', 2],
    ['Procesor wykonuje miliardy operacji na sekundę.', 3], ['Hasło powinno mieć co najmniej 12 znaków.', 3], ['Router kieruje pakiety do właściwej sieci.', 3], ['W tym rozdziale opisano wyniki ankiety.', 3], ['Dane zebrano w listopadzie.', 3],
  ];
  const DOCS = [
    { name: 'Raport: Komputer od środka', lines: [['1. Budowa komputera', 'h1'], ['1.1. Procesor', 'h2'], ['Procesor wykonuje obliczenia.', 't'], ['1.2. Pamięć RAM', 'h2'], ['RAM przechowuje dane uruchomionych programów.', 't'], ['2. Oprogramowanie', 'h1'], ['2.1. Systemy operacyjne', 'h2'], ['2.1.1. Windows', 'h3'], ['2.1.2. Linux', 'h3'], ['System zarządza sprzętem.', 't']] },
    { name: 'Poradnik: Bezpieczne hasła', lines: [['Wstęp', 'h1'], ['Codziennie logujesz się do wielu serwisów.', 't'], ['Zasady tworzenia haseł', 'h1'], ['Długość', 'h2'], ['Hasło powinno mieć min. 12 znaków.', 't'], ['Różnorodność znaków', 'h2'], ['Łącz litery, cyfry i symbole.', 't'], ['Menedżery haseł', 'h1'], ['Program zapamięta hasła za Ciebie.', 't']] },
    { name: 'Projekt: Szkolna gazetka', lines: [['Rozdział 1. Pomysł', 'h1'], ['Chcemy stworzyć gazetkę online.', 't'], ['Rozdział 2. Zespół', 'h1'], ['2.1 Redakcja', 'h2'], ['2.1.1 Redaktor naczelny', 'h3'], ['2.1.2 Korekta', 'h3'], ['2.2 Grafika', 'h2'], ['Graficy przygotują logo.', 't'], ['Rozdział 3. Harmonogram', 'h1']] },
    { name: 'Referat: Druk 3D', lines: [['Czym jest druk 3D', 'h1'], ['Technologie druku', 'h2'], ['FDM — topienie filamentu', 'h3'], ['Głowica topi tworzywo i nakłada warstwy.', 't'], ['SLA — utwardzanie żywicy', 'h3'], ['Zastosowania', 'h1'], ['Medycyna', 'h2'], ['Powstają protezy i modele organów.', 't'], ['Przemysł', 'h2']] },
    { name: 'Instrukcja: Sieć domowa', lines: [['1 Sprzęt', 'h1'], ['1.1 Router', 'h2'], ['Podłącz router do gniazda dostawcy.', 't'], ['1.2 Okablowanie', 'h2'], ['2 Konfiguracja', 'h1'], ['2.1 Wi-Fi', 'h2'], ['2.1.1 Nazwa sieci', 'h3'], ['2.1.2 Hasło sieci', 'h3'], ['Użyj silnego hasła WPA2/WPA3.', 't'], ['3 Testy', 'h1']] },
  ];
  function docs(api, list) {
    let d = 0, max = 0; const prog = api.hudItem('prog');
    const STY = [['h1', 'N1'], ['h2', 'N2'], ['h3', 'N3'], ['t', 'T']];
    function doc() {
      if (d >= list.length) return api.end(max);
      const D = list[d]; prog.textContent = `Dokument ${d + 1}/${list.length}`;
      const sel = D.lines.map(() => null); max += D.lines.length * 10;
      const paper = h('div', { class: 'paper' }, h('div', { style: { color: '#999', fontSize: '.8rem', marginBottom: '8px' } }, '📄 ' + D.name + '.docx'));
      const toc = h('div', { class: 'toc' }); let checked = false;
      const rows = D.lines.map((ln, k) => {
        const txt = h('div', { class: 'dtxt s-none' }, ln[0]);
        const chips = h('div', { class: 'chips' }, STY.map(([s, lab]) => h('button', { class: 'chip', onclick: () => { if (checked) return; sel[k] = s; api.sfx.click(); upd(); } }, lab)));
        const row = h('div', { class: 'dline' }, chips, txt); paper.append(row); return { row, txt, chips };
      });
      const check = h('button', { class: 'btn primary', onclick: doCheck, disabled: true }, '✔ Sprawdź dokument');
      function upd() {
        rows.forEach((r, k) => { r.txt.className = 'dtxt ' + (sel[k] ? 's-' + sel[k] : 's-none'); [...r.chips.children].forEach((c, j) => c.classList.toggle('sel', STY[j][0] === sel[k])); });
        toc.innerHTML = '<h4>📑 Spis treści (automatyczny)</h4>'; let page = 1, any = false;
        D.lines.forEach((ln, k) => { if (sel[k] && sel[k] !== 't') { any = true; toc.append(h('div', { class: 'te l' + sel[k][1] }, h('span', {}, ln[0]), h('span', { class: 'dots' }), h('span', {}, String(page)))); } if (k % 3 === 2) page++; });
        if (!any) toc.append(h('div', { class: 'muted' }, 'Pusto… Nadaj liniom style nagłówków.'));
        check.disabled = sel.some(s => !s);
      }
      function doCheck() {
        checked = true; let good = 0;
        rows.forEach((r, k) => { const ok = sel[k] === D.lines[k][1]; r.row.classList.add(ok ? 'ok' : 'no'); if (ok) { good++; api.sfx.good(); } });
        api.add(good * 10, paper);
        const all = good === D.lines.length;
        if (all) api.callout('PERFEKCYJNA STRUKTURA!', '#ffd23f'); else { api.sfx.bad(); api.note('Numeracja zdradza poziom: 1. → N1, 1.1. → N2, 1.1.1. → N3. Zdania z treścią → Tekst.'); }
        check.replaceWith(h('div', { class: 'row' }, h('span', {}, all ? '🎉 Bezbłędnie!' : `Poprawnie: ${good}/${D.lines.length}.`), h('button', { class: 'btn primary', onclick: () => { d++; doc(); } }, 'Dalej ▶')));
      }
      api.root.innerHTML = '';
      api.root.append(h('div', { class: 'doc-grid' }, paper, h('div', {}, toc, h('div', { style: { marginTop: '12px' } }, check))));
      upd();
    }
    doc();
  }
  const RIBBON = {
    'Narzędzia główne': ['Pogrubienie', 'Kursywa', 'Podkreślenie', 'Wypunktowanie', 'Numerowanie', 'Lista wielopoziomowa', 'Wyśrodkuj', 'Style', 'Kolor czcionki', 'Malarz formatów'],
    'Wstawianie': ['Strona tytułowa', 'Pusta strona', 'Podział strony', 'Tabela', 'Obrazy', 'Kształty', 'Wykres', 'Nagłówek', 'Stopka', 'Numer strony', 'Pole tekstowe'],
    'Projektowanie': ['Motywy', 'Kolory', 'Czcionki', 'Znak wodny', 'Kolor strony', 'Obramowanie stron'],
    'Układ': ['Marginesy', 'Orientacja', 'Rozmiar', 'Kolumny', 'Znaki podziału', 'Wcięcia', 'Odstępy'],
    'Odwołania': ['Spis treści', 'Aktualizuj spis', 'Wstaw przypis', 'Wstaw podpis', 'Wstaw spis ilustracji', 'Bibliografia'],
    'Recenzja': ['Pisownia i gramatyka', 'Nowy komentarz', 'Śledź zmiany', 'Akceptuj', 'Odrzuć', 'Porównaj'],
    'Widok': ['Tryb odczytu', 'Układ wydruku', 'Linijka', 'Powiększenie', 'Okienko nawigacji'],
  };
  const RTASK = [
    ['Wstaw automatyczny spis treści.', [['Odwołania', 'Spis treści']]], ['Odśwież spis treści po zmianach.', [['Odwołania', 'Aktualizuj spis']]],
    ['Dodaj podpis „Rysunek 1” pod obrazkiem.', [['Odwołania', 'Wstaw podpis']]], ['Wstaw spis ilustracji.', [['Odwołania', 'Wstaw spis ilustracji']]],
    ['Dodaj przypis dolny z wyjaśnieniem.', [['Odwołania', 'Wstaw przypis']]], ['Włącz zapisywanie, kto i co zmienił.', [['Recenzja', 'Śledź zmiany']]],
    ['Dodaj uwagę na marginesie dla kolegi.', [['Recenzja', 'Nowy komentarz']]], ['Przyjmij poprawkę zaproponowaną przez kolegę.', [['Recenzja', 'Akceptuj']]],
    ['Sprawdź pisownię w dokumencie.', [['Recenzja', 'Pisownia i gramatyka']]], ['Dodaj numer strony na każdej stronie.', [['Wstawianie', 'Numer strony'], ['Wstawianie', 'Stopka']]],
    ['Wstaw gotową stronę tytułową.', [['Wstawianie', 'Strona tytułowa']]], ['Zacznij nowy rozdział od nowej strony.', [['Wstawianie', 'Podział strony'], ['Układ', 'Znaki podziału']]],
    ['Nadaj akapitowi styl „Nagłówek 1”.', [['Narzędzia główne', 'Style']]], ['Zrób numerację 1. / 1.1. / 1.1.1.', [['Narzędzia główne', 'Lista wielopoziomowa']]],
    ['Skopiuj formatowanie z jednego akapitu na drugi.', [['Narzędzia główne', 'Malarz formatów']]], ['Obróć stronę na poziomą.', [['Układ', 'Orientacja']]],
    ['Ustaw szersze marginesy.', [['Układ', 'Marginesy']]], ['Dodaj w tle napis „PROJEKT”.', [['Projektowanie', 'Znak wodny']]],
    ['Pokaż panel z listą nagłówków, by szybko skakać po dokumencie.', [['Widok', 'Okienko nawigacji']]], ['Dodaj stopkę z imieniem i nazwiskiem.', [['Wstawianie', 'Stopka']]],
  ];
  function ribbon(api) {
    const tasks = shuffle(RTASK).slice(0, 14); let i = 0; const prog = api.hudItem('prog');
    let tab = 'Narzędzia główne', done = false, tries = 0, tm;
    const tabsEl = h('div', { class: 'rb-tabs' }), btnsEl = h('div', { class: 'rb-btns' }); const task = h('div', { class: 'mt' });
    api.root.append(h('div', { class: 'mission' }, h('div', { class: 'mi' }, '🖱️'), task),
      h('div', { class: 'ribbon' }, h('div', { class: 'rb-title' }, h('span', {}, '💾 ↶ ↷'), ' Referat.docx — Edytor tekstu'), tabsEl, btnsEl),
      h('div', { class: 'paper', style: { minHeight: '120px', marginTop: '0', borderRadius: '0 0 12px 12px' } }, h('div', { style: { color: '#999' } }, 'Druk 3D to technologia przyrostowa… ▌')));
    function drawTabs() {
      tabsEl.innerHTML = ''; Object.keys(RIBBON).forEach(t => tabsEl.append(h('button', { class: 'rb-tab' + (t === tab ? ' on' : ''), onclick: () => { tab = t; api.sfx.click(); drawTabs(); } }, t)));
      btnsEl.innerHTML = ''; RIBBON[tab].forEach(b => btnsEl.append(h('button', { class: 'rb-btn', onclick: e => press(b, e.currentTarget) }, b)));
    }
    function load() {
      if (i >= tasks.length) return api.end(tasks.length * 10);
      done = false; tries = 0; prog.textContent = `Polecenie ${i + 1}/${tasks.length}`;
      task.innerHTML = `<div class="muted" style="font-size:.8rem">ZADANIE</div>${tasks[i][0]}`;
      tm && tm.stop(); tm = api.timer(20, () => { if (!done) fail(); });
      drawTabs();
    }
    function press(b, el) {
      if (done) return;
      if (tasks[i][1].some(([t, x]) => t === tab && x === b)) { done = true; tm.stop(); el.classList.add('ok'); api.add(tries ? 5 : 10, el); api.sfx.good(); i++; api.later(500, load); }
      else { tries++; el.classList.add('no'); api.sfx.bad(); setTimeout(() => el.classList.remove('no'), 400); if (tries >= 3) fail(); }
    }
    function fail() { done = true; const [t, b] = tasks[i][1][0]; api.note(`${tasks[i][0]} → karta <b>${t}</b> → <b>${b}</b>`); api.toast(`Poprawnie: <b>${t} → ${b}</b>`, 'bad'); tab = t; drawTabs(); [...btnsEl.children].find(x => x.textContent === b)?.classList.add('ok'); i++; api.later(1700, load); }
    load();
  }
  const TC = [
    { title: 'Referat o komputerze', segs: ['Procesor ', { c: 0 }, ' obliczenia, a pamięć RAM przechowuje dane ', { c: 1 }, '. Dysk SSD ', { c: 2 }, 'przechowuje pliki', { c: 3 }, ' nawet po wyłączeniu zasilania. ', { c: 4 }, 'Sterowniki działają w trybie ', { c: 5 }, '.'],
      ch: [{ del: 'wykonóje', ins: 'wykonuje', ok: 1, why: 'Poprawka ortograficzna.' }, { del: 'na zawsze', ins: 'uruchomionych programów', ok: 1, why: 'RAM traci dane po wyłączeniu — poprawka faktu.' },
        { ins: 'należy codziennie defragmentować i ', ok: 0, why: 'SSD się nie defragmentuje — to wprowadza błąd.' }, { ins: ',', ok: 1, why: 'Poprawna interpunkcja.' },
        { ins: 'Jedynym dobrym systemem jest Windows. ', ok: 0, why: 'Opinia, nie fakt — nie pasuje do referatu.' }, { del: 'użytkownika', ins: 'jądra', ok: 1, why: 'Sterowniki działają w trybie jądra.' }] },
    { title: 'Poradnik o hasłach', segs: ['Mocne hasło powinno mieć ', { c: 0 }, ' znaków. ', { c: 1 }, 'Warto włączyć uwierzytelnianie ', { c: 2 }, '. Haseł ', { c: 3 }, ' zapisywać na karteczce przy monitorze. Menedżer haseł ', { c: 4 }, 'przechowuje hasła', { c: 5 }],
      ch: [{ del: '6', ins: 'co najmniej 12', ok: 1, why: 'Zalecana długość to min. 12 znaków.' }, { ins: 'Najlepiej użyć daty urodzenia, bo łatwo ją zapamiętać. ', ok: 0, why: 'Daty łatwo odgadnąć — zła rada.' },
        { del: 'dwu składnikowe', ins: 'dwuskładnikowe', ok: 1, why: 'Pisownia łączna.' }, { del: 'można', ins: 'nie należy', ok: 1, why: 'Hasło na karteczce każdy zobaczy.' },
        { ins: 'w zaszyfrowanej formie ', ok: 1, why: 'Prawdziwa, przydatna informacja.' }, { del: ',', ins: '.', ok: 1, why: 'Zdanie kończy się kropką.' }] },
    { title: 'Notatka o sieciach', segs: ['Router łączy ', { c: 0 }, ' sieci. ', { c: 1 }, 'DNS zamienia ', { c: 2 }, ' na adresy IP. Sieć w jednym budynku to ', { c: 3 }, '.'],
      ch: [{ del: 'te same', ins: 'różne', ok: 1, why: 'Router łączy różne sieci.' }, { ins: 'Każdy router działa bez prądu. ', ok: 0, why: 'Nieprawda.' }, { del: 'nazwy domen', ins: 'kolory stron', ok: 0, why: 'DNS tłumaczy nazwy domen — zmiana psuje sens.' }, { del: 'WAN', ins: 'LAN', ok: 1, why: 'Budynek = LAN.' }] },
  ];
  function trackChanges(api) {
    let d = 0, max = 0; const prog = api.hudItem('prog');
    function doc() {
      if (d >= TC.length) return api.end(max);
      const D = TC[d]; prog.textContent = `Dokument ${d + 1}/${TC.length}`; max += D.ch.length * 10;
      const dec = D.ch.map(() => null);
      const text = h('div', { class: 'paper tc-paper' }); const list = h('div', { class: 'tc-list' });
      const render = () => {
        text.innerHTML = `<div style="color:#999;font-size:.8rem;margin-bottom:8px">📄 ${D.title}.docx · Śledzenie zmian: WŁĄCZONE</div>` + D.segs.map(s => {
          if (typeof s === 'string') return esc(s);
          const c = D.ch[s.c], st = dec[s.c];
          if (st === 'acc') return `<span class="tc done">${esc(c.ins || '')}</span>`;
          if (st === 'rej') return `<span class="tc done">${esc(c.del || '')}</span>`;
          return `<span class="tc"><sup>${s.c + 1}</sup>${c.del ? `<del>${esc(c.del)}</del>` : ''}${c.ins ? `<ins>${esc(c.ins)}</ins>` : ''}</span>`;
        }).join('');
      };
      D.ch.forEach((c, k) => {
        const row = h('div', { class: 'tc-row' }, h('span', { class: 'tc-n' }, k + 1),
          h('span', { class: 'tc-desc', html: c.del && c.ins ? `<del>${esc(c.del)}</del> → <ins>${esc(c.ins)}</ins>` : c.ins ? `wstawiono: <ins>${esc(c.ins)}</ins>` : `usunięto: <del>${esc(c.del)}</del>` }),
          h('button', { class: 'btn green', onclick: e => decide(k, true, row) }, '✔ Akceptuj'), h('button', { class: 'btn red', onclick: e => decide(k, false, row) }, '✖ Odrzuć'));
        list.append(row);
      });
      function decide(k, acc, row) {
        if (dec[k]) return; dec[k] = acc ? 'acc' : 'rej'; const c = D.ch[k]; const ok = acc === !!c.ok;
        row.classList.add(ok ? 'ok' : 'no'); row.querySelectorAll('.btn').forEach(b => b.remove());
        row.append(h('span', { class: 'tc-why' }, (ok ? '✔ ' : '✖ ') + c.why));
        if (ok) { api.add(10, row); api.sfx.good(); } else { api.sfx.bad(); api.note(`Zmiana „${c.ins || c.del}”: ${c.ok ? 'należało zaakceptować' : 'należało odrzucić'}. ${c.why}`); }
        render();
        if (dec.every(Boolean)) list.append(h('button', { class: 'btn primary', style: { marginTop: '10px' }, onclick: () => { d++; doc(); } }, 'Następny dokument ▶'));
      }
      api.root.innerHTML = '';
      api.root.append(h('div', { class: 'mission' }, h('div', { class: 'mi' }, '✍️'), h('div', { class: 'mt', html: 'Jesteś autorem. Kolega poprawiał Twój tekst w trybie <b>śledzenia zmian</b>. <b>Akceptuj</b> poprawki błędów, <b>odrzucaj</b> zmiany, które wprowadzają błędy lub opinie.' })), text, list);
      render();
    }
    doc();
  }
  const DOC_Q = [
    mc('Na podstawie czego powstaje <b>automatyczny spis treści</b>?', 'Stylów nagłówkowych', ['Pogrubionego tekstu', 'Większej czcionki', 'Numeracji stron'], 'Spis zbiera akapity ze stylami Nagłówek 1–3.'),
    mc('Numer strony na dole <b>każdej</b> strony umieścisz w…', 'stopce', ['spisie treści', 'stronie tytułowej', 'przypisie'], 'Stopka powtarza się na każdej stronie.'),
    mc('Spis ilustracji powstaje z…', 'podpisów (Wstaw podpis)', ['nazw plików', 'pogrubionych opisów', 'tabel'], 'Odwołania → Wstaw podpis.'),
    mc('Nowy rozdział od nowej strony — używasz…', 'podziału strony', ['wielu Enterów', 'mniejszych marginesów', 'pustej tabeli'], 'Ctrl+Enter.'),
    mc('Funkcja pokazująca, kto i co zmienił:', 'Śledzenie zmian', ['Sprawdzanie pisowni', 'Spis treści', 'Znajdź i zamień'], 'Karta Recenzja.'),
    mc('Po co są <b>style</b>?', 'Szybkie, spójne formatowanie wielu elementów', ['Zmiana języka', 'Hasło do pliku', 'Wstawianie zdjęć'], 'Zmiana stylu zmienia wszystkie akapity.'),
    mc('Samo pogrubienie i powiększenie tytułu sprawia, że trafi do spisu treści?', 'Nie — potrzebny styl nagłówka', ['Tak, zawsze', 'Tak, jeśli jest na środku', 'Tak, jeśli jest czerwony'], 'Edytor rozpoznaje tylko style.'),
    mc('Skrót klawiszowy wstawiający podział strony to…', 'Ctrl + Enter', ['Ctrl + S', 'Alt + F4', 'Ctrl + Z'], 'Ctrl+Enter.'),
  ];
  Arena.mission({
    id: 'dokument', sector: 'office', icon: '📄', title: 'Architekt Dokumentu',
    tagline: 'Style, hierarchia, spisy, nagłówki i wspólna praca nad tekstem.',
    nodes: [
      { type: 'lesson', title: 'Style', slides: [0] },
      { type: 'stage', title: 'Deszcz nagłówków', icon: '🌧️', desc: 'Linie tekstu spadają — nadaj im właściwy poziom.', how: ['<kbd>1</kbd> Nagłówek 1, <kbd>2</kbd> Nagłówek 2, <kbd>3</kbd> Nagłówek 3, <kbd>4</kbd> Tekst.', 'Liczba cyfr w numeracji zdradza poziom!'],
        start: api => M.sorter(api, { bins: [{ label: 'Nagłówek 1', color: '#7fa2ff' }, { label: 'Nagłówek 2', color: '#22e4ff' }, { label: 'Nagłówek 3', color: '#a78bfa' }, { label: 'Tekst', color: '#9fb0d8' }], items: HEADS, n: 18, speed0: 30 }) },
      { type: 'lesson', title: 'Hierarchia dokumentu', slides: [1] },
      { type: 'stage', title: 'Architekt', icon: '🏗️', desc: 'Nadaj style całym dokumentom i patrz, jak rośnie spis treści.', how: ['Każdej linii nadaj N1/N2/N3/T.', 'Spis treści buduje się na żywo.'], start: api => docs(api, shuffle(DOCS).slice(0, 4)) },
      { type: 'lesson', title: 'Spisy, nagłówki, stopki', slides: [2, 3] },
      { type: 'stage', title: 'Mistrz wstążki', icon: '🎀', desc: 'Znajdź właściwe przyciski w menu edytora — na czas!', how: ['Wybierz kartę wstążki, potem przycisk.', '20 sekund na polecenie, 3 pomyłki = podpowiedź.'], start: ribbon },
      { type: 'stage', title: 'Test redaktora', icon: '📝', desc: 'Szybkie pytania o pracę z edytorem.', how: ['Klawisze 1–4.'], start: api => M.quiz(api, shuffle(DOC_Q), { time: 20 }) },
      { type: 'lesson', title: 'Wspólna praca', slides: [4] },
      { type: 'stage', title: 'Recenzja', icon: '✍️', desc: 'Kolega poprawiał Twój tekst — zdecyduj, co przyjąć.', how: ['Akceptuj dobre poprawki, odrzucaj złe.', 'Zmiany wstawione są podkreślone, usunięte — przekreślone.'], start: trackChanges },
      { type: 'boss', title: 'Boss', boss: { name: 'Chaos Formatowania', icon: '🌀', hp: 12, taunt: 'Wcisnę 40 Enterów i pomieszam wszystkie czcionki!', rage: 'Comic Sans wszędzie!', defeat: 'Spis… treści… zaktualizowany…' },
        pool: () => [...DOC_Q, ...RTASK.slice(0, 12).map(t => mc(`Gdzie znajdziesz: ${t[0]}`, `${t[1][0][0]} → ${t[1][0][1]}`, shuffle(RTASK.filter(x => x[1][0][1] !== t[1][0][1])).slice(0, 3).map(x => `${x[1][0][0]} → ${x[1][0][1]}`), `${t[1][0][0]} → ${t[1][0][1]}`))] },
    ],
  });

  /* =================== SLAJD GROZY =================== */
  const SLIDES = [
    { bg: '#ffffff', els: [
      { x: 6, y: 5, w: 88, h: 16, html: '<div style="font:900 9cqw Impact,sans-serif;color:#fff36b;text-align:center">DRUKARKI 3D!!!</div>', err: 'Słaby kontrast: jasnożółty na białym.' },
      { x: 6, y: 24, w: 52, h: 46, html: '<div style="font:1.25cqw Arial;color:#333;line-height:1.3">Drukarki 3D to urządzenia, które pozwalają tworzyć trójwymiarowe obiekty na podstawie cyfrowego modelu, nakładając kolejne warstwy materiału, najczęściej tworzywa sztucznego takiego jak PLA lub ABS, które jest podgrzewane w głowicy i wyciskane przez dyszę, a następnie zastyga, tworząc kolejne warstwy, co sprawia, że proces trwa od kilku minut do wielu godzin, w zależności od wielkości modelu i wielu innych parametrów…</div>', err: 'Ściana tekstu — slajd to nie dokument.' },
      { x: 62, y: 24, w: 32, h: 30, html: '<div style="font-size:9cqw;transform:scaleX(2.4) scaleY(.7);text-align:center;line-height:1">🖨️</div>', err: 'Rozciągnięta, zniekształcona grafika.' },
      { x: 62, y: 58, w: 32, h: 22, html: '<div style="font-size:2.2cqw;line-height:1.5;color:#333"><div style="font-family:Comic Sans MS,cursive">• medycyna</div><div style="font-family:Times New Roman,serif;font-style:italic">• motoryzacja</div><div style="font-family:Impact;letter-spacing:2px">• MODA</div></div>', err: 'Za dużo krojów pisma (max 1–2).' },
      { x: 6, y: 86, w: 50, h: 8, html: '<div style="font-size:1.6cqw;color:#777">Grafika: zasoby domeny publicznej (CC0)</div>' },
      { x: 88, y: 86, w: 8, h: 8, html: '<div style="font-size:2cqw;color:#777;text-align:right">2</div>' },
    ] },
    { bg: 'linear-gradient(135deg,#2a1b5e,#13254d)', els: [
      { x: 10, y: 4, w: 80, h: 16, html: '<div class="spin" style="font:800 6cqw Segoe UI;color:#fff;text-align:center">🤖 Sztuczna inteligencja</div>', err: 'Przesadne animacje rozpraszają.' },
      { x: 6, y: 24, w: 46, h: 66, html: '<div style="font-size:1.6cqw;color:#dde;line-height:1.35">• rozpoznawanie mowy<br>• tłumaczenie<br>• rekomendacje<br>• autonomiczne auta<br>• diagnostyka<br>• czat-boty<br>• generowanie obrazów<br>• rozpoznawanie twarzy<br>• gry<br>• prognozy pogody<br>• wykrywanie spamu<br>• analiza giełdy<br>• roboty magazynowe<br>• asystenci głosowi</div>', err: 'Za dużo punktów — max ok. 6 na slajd.' },
      { x: 56, y: 26, w: 38, h: 20, html: '<div style="background:#18c03a;color:#ff1a1a;font:900 4cqw Arial;text-align:center;padding:1.2cqw;border-radius:1cqw" class="bounce">WAŻNE!!!</div>', err: 'Czerwony na zielonym — zły kontrast i problem dla daltonistów.' },
      { x: 56, y: 52, w: 38, h: 16, html: '<div style="font:2.2cqw Segoe UI;color:#fff">AI uczy się na podstawie <b>danyh</b> i <b>przykładuw</b>.</div>', err: 'Literówki obniżają wiarygodność.' },
      { x: 56, y: 72, w: 38, h: 18, html: '<div style="font:1.8cqw Segoe UI;color:#9fb0ff">🧠 Model szuka wzorców w przykładach.</div>' },
    ] },
    { bg: '#f3f5fa', els: [
      { x: 6, y: 4, w: 88, h: 13, html: '<div style="font:700 4.6cqw Segoe UI;color:#1f3b8f">Wyniki ankiety w klasie</div>' },
      { x: 6, y: 20, w: 44, h: 56, html: '<div style="display:flex;align-items:flex-end;gap:1.5cqw;height:24cqw;border-bottom:2px solid #333"><div style="flex:1;height:80%;background:#4a6fd8"></div><div style="flex:1;height:45%;background:#4a6fd8"></div><div style="flex:1;height:65%;background:#4a6fd8"></div><div style="flex:1;height:25%;background:#4a6fd8"></div></div>', err: 'Wykres bez opisów osi i kategorii.' },
      { x: 54, y: 20, w: 40, h: 36, html: '<div style="position:relative;height:100%"><div style="font-size:12cqw;text-align:center;line-height:1">📱</div><div style="position:absolute;top:30%;left:-6%;font:700 2.6cqw Segoe UI;color:#222">Telefon ma 27 z 28 osób</div></div>', err: 'Tekst nachodzi na grafikę.' },
      { x: 54, y: 60, w: 40, h: 22, html: '<div style="font:2cqw Segoe UI;color:#333;text-transform:uppercase">NAJWIĘCEJ OSÓB KORZYSTA Z TELEFONU WIECZOREM, A NAJMNIEJ RANO PRZED SZKOŁĄ</div>', err: 'Długie zdania WIELKIMI LITERAMI.' },
      { x: 6, y: 84, w: 44, h: 9, html: '<div style="font:1.7cqw Segoe UI;color:#777">Źródło: Internet</div>', err: '„Źródło: Internet” to nie źródło.' },
      { x: 54, y: 86, w: 40, h: 8, html: '<div style="font:1.6cqw Segoe UI;color:#777;text-align:right">Ankieta: n = 28, listopad</div>' },
    ] },
    { bg: '#0f1b3d', els: [
      { x: 6, y: 5, w: 88, h: 14, html: '<div style="font:800 5cqw Segoe UI;color:#fff">Wnioski z projektu</div>' },
      { x: 6, y: 24, w: 40, h: 50, html: '<div style="height:100%;border-radius:1cqw;background:repeating-conic-gradient(#556 0 25%,#889 0 50%) 0 0/3cqw 3cqw;filter:blur(.25cqw);display:grid;place-items:center;font:3cqw Segoe UI;color:#fff">📷</div>', err: 'Obraz niskiej jakości — rozmazany i spikselowany.' },
      { x: 50, y: 24, w: 44, h: 30, html: '<div style="font:2.2cqw Segoe UI;line-height:1.5"><span style="color:#ff4d6d">Projekt </span><span style="color:#ffd23f">był </span><span style="color:#3dffa0">bardzo </span><span style="color:#22e4ff">udany </span><span style="color:#ff3df2">i </span><span style="color:#ff8a3d">ciekawy</span></div>', err: 'Tęcza kolorów — trzymaj się 2–4 kolorów.' },
      { x: 50, y: 58, w: 44, h: 14, html: '<div style="font:.9cqw Segoe UI;color:#aab">Szczegółowe wyniki, tabele i obliczenia znajdują się w załączniku, w którym opisano także metodę badania.</div>', err: 'Za mała czcionka — nieczytelna z dalszych rzędów.' },
      { x: 6, y: 84, w: 50, h: 9, html: '<div style="font:1.6cqw Segoe UI;color:#8a96c8">Autor: Zespół 3 · Źródła: slajd 12</div>' },
      { x: 86, y: 86, w: 10, h: 8, html: '<div style="font:1.8cqw Segoe UI;color:#8a96c8;text-align:right">11</div>' },
    ] },
    { bg: '#ffffff', els: [
      { x: 6, y: 5, w: 88, h: 13, html: '<div style="font:700 4.4cqw Segoe UI;color:#1f3b8f">Nasza szkoła w liczbach</div>' },
      { x: 6, y: 22, w: 40, h: 26, html: '<div style="border:2px dashed #bbb;height:100%;display:grid;place-items:center;font:2.2cqw Segoe UI;color:#aaa">Kliknij, aby dodać tekst</div>', err: 'Pozostawiony pusty symbol zastępczy.' },
      { x: 52, y: 22, w: 42, h: 46, html: '<div style="position:relative;height:100%;background:linear-gradient(135deg,#9bd,#7ab);border-radius:1cqw;display:grid;place-items:center;font-size:10cqw">🏫<div style="position:absolute;inset:0;display:grid;place-items:center;font:900 4cqw Arial;color:#fff8;transform:rotate(-20deg)">SAMPLE · STOCK</div></div>', err: 'Grafika ze znakiem wodnym — pobrana nielegalnie.' },
      { x: 9, y: 54, w: 34, h: 9, html: '<div style="font:2.2cqw Segoe UI;color:#333">👩‍🎓 650 uczniów</div>' },
      { x: 3, y: 64, w: 34, h: 9, html: '<div style="font:2.2cqw Segoe UI;color:#333;text-align:right">👨‍🏫 48 nauczycieli</div>', err: 'Elementy niewyrównane — chaos w układzie.' },
      { x: 6, y: 86, w: 50, h: 8, html: '<div style="font:1.6cqw Segoe UI;color:#777">Dane: sekretariat szkoły, 2026</div>' },
    ] },
  ];
  function hotspot(api, list) {
    let s = 0, max = 0, timer; const prog = api.hudItem('prog'), left = api.hudItem('left');
    function slide() {
      if (s >= list.length) return api.end(max);
      const S = list[s]; prog.textContent = `Slajd ${s + 1}/${list.length}`;
      const errs = S.els.filter(e => e.err).length; let found = 0, done = false; max += errs * 15;
      const fbList = h('ul', { class: 'slide-fb' });
      const sl = h('div', { class: 'slide', style: { background: S.bg } });
      const upd = () => left.textContent = `🐞 ${errs - found}`;
      const els = S.els.map(e => {
        const el = h('div', { class: 'se', html: e.html, style: { left: e.x + '%', top: e.y + '%', width: e.w + '%', height: e.h + '%' } });
        let f = false, okc = false;
        el.onclick = () => {
          if (done) return;
          if (e.err && !f) { f = true; found++; el.classList.add('found'); api.add(15, el); api.sfx.good(); fbList.append(h('li', { html: '🟥 ' + e.err })); upd(); if (found === errs) end(); }
          else if (!e.err && !okc) { okc = true; el.classList.add('okclick'); api.add(-5, el); api.sfx.bad(); fbList.append(h('li', { class: 'muted', html: '⚪ Ten element jest w porządku.' })); }
        };
        sl.append(el); return { e, el, get f() { return f; } };
      });
      const nextBtn = h('button', { class: 'btn', onclick: end }, 'Nie widzę więcej → koniec slajdu');
      api.root.innerHTML = '';
      api.root.append(sl, h('div', { class: 'row', style: { marginTop: '12px', justifyContent: 'flex-end' } }, nextBtn), fbList);
      upd(); timer && timer.stop(); timer = api.timer(50, end);
      function end() {
        if (done) return; done = true; timer.stop();
        els.filter(x => x.e.err && !x.f).forEach(x => { x.el.classList.add('reveal'); fbList.append(h('li', { html: '🟨 <b>Przeoczony:</b> ' + x.e.err })); api.note(x.e.err); });
        if (found === errs) { api.callout('WSZYSTKIE BŁĘDY!', '#ffd23f'); api.add(Math.round(timer.left / 2), sl); }
        nextBtn.replaceWith(h('button', { class: 'btn primary', onclick: () => { s++; slide(); } }, s + 1 < list.length ? 'Następny slajd ▶' : 'Zakończ ▶'));
      }
    }
    slide();
  }
  const PLANS = [
    { title: 'Ułóż plan prezentacji „Bezpieczeństwo w sieci”', items: ['Tytuł i przedstawienie się', 'Dlaczego to ważne? (pytanie do sali)', 'Zagrożenie 1: phishing', 'Zagrożenie 2: słabe hasła', 'Jak się chronić — 3 zasady', 'Podsumowanie', 'Pytania od słuchaczy'], ex: 'Wstęp → rozwinięcie → zakończenie.' },
    { title: 'Ułóż etapy przygotowania prezentacji', items: ['Określ cel i odbiorców', 'Zbierz materiały i źródła', 'Ułóż plan (wstęp, rozwinięcie, zakończenie)', 'Przygotuj slajdy', 'Sprawdź pisownię i licencje', 'Przećwicz na głos z czasem', 'Wystąp i odpowiedz na pytania'], ex: 'Najpierw plan, potem slajdy, na końcu próba.' },
    { title: 'Ułóż wystąpienie o druku 3D', items: ['Pokaz: wydrukowany przedmiot', 'Czym jest druk 3D', 'Jak działa: warstwa po warstwie', 'Zastosowania: medycyna, przemysł', 'Zalety i wady', 'Wnioski', 'Źródła'], ex: 'Ciekawe otwarcie przyciąga uwagę, źródła na końcu.' },
  ];
  const SLIDE_PRACT = [
    ['3–5 krótkich punktów na slajdzie', 0, 'Słowa kluczowe, resztę mówisz.'], ['Czcionka 12 pt dla całej treści', 1, 'Za mała — min. 24 pt.'], ['Ciemny tekst na jasnym tle', 0, 'Dobry kontrast.'], ['Każdy slajd z innym efektem przejścia', 1, 'Rozprasza.'],
    ['1–2 kroje pisma w całej prezentacji', 0, 'Spójność.'], ['Czytanie slajdów słowo w słowo', 1, 'Opowiadaj własnymi słowami.'], ['Proporcjonalne skalowanie zdjęć (Shift)', 0, 'Bez zniekształceń.'], ['Zdjęcie ze znakiem wodnym „stock”', 1, 'Nielegalne i nieestetyczne.'],
    ['Slajd „Źródła” na końcu', 0, 'Uczciwość i prawo autorskie.'], ['Czerwony tekst na zielonym tle', 1, 'Zły kontrast, daltonizm.'], ['Wykres z opisem osi i jednostkami', 0, 'Czytelny przekaz.'], ['Cały akapit WIELKIMI LITERAMI', 1, 'Trudno czytać.'],
    ['Animacja, gdy pokazuje etapy procesu', 0, 'Animacja z celem.'], ['Wirujący tytuł z dźwiękiem wybuchu', 1, 'Przesada.'], ['Notatki prelegenta z kluczowymi myślami', 0, 'Pomagają mówcy.'], ['Spis 15 punktów na jednym slajdzie', 1, 'Podziel na kilka slajdów.'],
    ['Próba z mierzeniem czasu', 0, 'Przygotowanie to podstawa.'], ['Pusty symbol „Kliknij, aby dodać tekst”', 1, 'Usuń przed wystąpieniem.'],
  ];
  const SLIDE_Q = [
    mc('Jak powiększyć zdjęcie bez zniekształcenia?', 'Przeciągnąć róg z wciśniętym Shift', ['Przeciągnąć bok', 'Zmienić tylko szerokość', 'Rozciągnąć na cały slajd'], 'Zachowujesz proporcje.'),
    mc('Co musi mieć wykres na slajdzie?', 'Tytuł, opis osi, kategorie i jednostki', ['Tylko kolory', 'Animację', '3D i cień'], 'Inaczej nie wiadomo, co pokazuje.'),
    mc('Kiedy animacja ma sens?', 'Gdy pokazuje etapy procesu, o którym mówisz', ['Zawsze', 'Na każdym słowie', 'Gdy slajd jest nudny'], 'Animacja z celem.'),
    mc('Narracja (komentarz głosowy) przyda się, gdy…', 'prezentacja ma działać bez prelegenta', ['nie ma slajdów', 'brakuje czcionek', 'chcesz dodać więcej animacji'], 'Np. lekcja zdalna.'),
    mc('Poprawne źródło grafiki to…', 'Autor, tytuł, strona i licencja', ['„Internet”', '„Google”', 'Brak — to tylko obrazek'], 'Konkretne źródło.'),
    mc('Ile kolorów w prezentacji to rozsądny wybór?', '2–4 spójne kolory', ['10', 'Każdy slajd inny', 'Tylko neon'], 'Spójna identyfikacja.'),
  ];
  const SPEAK = [
    ['Wystąpienie', 'Utrzymujesz kontakt wzrokowy ze słuchaczami.', 1, 'Budujesz uwagę i zaufanie.'], ['Wystąpienie', 'Stoisz tyłem do sali i czytasz z ekranu.', 0, 'Tracisz kontakt.'],
    ['Wystąpienie', 'Mówisz wyraźnie i robisz pauzy.', 1, 'Słuchacze nadążają.'], ['Wystąpienie', 'Mówisz jak najszybciej, żeby zmieścić się w czasie.', 0, 'Lepiej skrócić treść.'],
    ['Wystąpienie', 'Przed wystąpieniem ćwiczysz na głos z zegarkiem.', 1, 'Próba to podstawa.'], ['Wystąpienie', 'Używasz pilota do zmiany slajdów.', 1, 'Swoboda ruchu.'],
    ['Wystąpienie', 'Kończysz zdaniem „no to tyle”.', 0, 'Zakończ podsumowaniem i zaproś do pytań.'], ['Wystąpienie', 'Na pytanie, którego nie znasz, odpowiadasz zmyślając.', 0, 'Lepiej: „sprawdzę i odpowiem”.'],
    ['Wystąpienie', 'Masz notatki prelegenta z kluczowymi hasłami.', 1, 'Widzisz je tylko Ty.'], ['Wystąpienie', 'Przez cały czas trzymasz ręce w kieszeniach i patrzysz w podłogę.', 0, 'Mowa ciała też mówi.'],
    ['Wystąpienie', 'Sprawdzasz sprzęt i plik przed rozpoczęciem.', 1, 'Unikasz wpadek.'], ['Wystąpienie', 'Zaczynasz od ciekawego pytania lub pokazu.', 1, 'Przyciągasz uwagę.'],
  ];
  Arena.mission({
    id: 'slajd', sector: 'office', icon: '🎬', title: 'Slajd Grozy',
    tagline: 'Plan, czytelne slajdy, grafiki, animacje i wystąpienie publiczne.',
    nodes: [
      { type: 'lesson', title: 'Plan prezentacji', slides: [0] },
      { type: 'stage', title: 'Scenariusz', icon: '🧩', desc: 'Ułóż prezentacje w logicznej kolejności.', how: ['Kliknij dwa elementy, by je zamienić.', '3 próby na zadanie — szybciej = więcej punktów.'], start: api => M.order(api, { sets: PLANS }) },
      { type: 'lesson', title: 'Tekst i kolory', slides: [1, 2] },
      { type: 'stage', title: 'Koszmarne slajdy', icon: '🎬', desc: 'Wyłap wszystkie błędy projektowe!', how: ['Klikaj źle zaprojektowane elementy (+15).', 'Kliknięcie poprawnego elementu: −5.', 'Znalezienie wszystkich szybko = bonus za czas.'], start: api => hotspot(api, SLIDES.slice(0, 3)) },
      { type: 'stage', title: 'Dobrze czy źle?', icon: '⚖️', desc: 'Szybka ocena praktyk prezentacyjnych.', how: ['<b>←</b> Dobra praktyka, <b>→</b> Błąd.'],
        start: api => M.sorter(api, { bins: [{ label: '✔ Dobrze', color: '#3dffa0' }, { label: '✖ Błąd', color: '#ff4d6d' }], items: SLIDE_PRACT, n: 18 }) },
      { type: 'lesson', title: 'Obrazy, wykresy, animacje', slides: [3, 4] },
      { type: 'stage', title: 'Slajdy z piekła', icon: '👻', desc: 'Jeszcze trudniejsze slajdy do naprawy.', how: ['Szukaj błędów jakości, kolorów, układu i legalności.'], start: api => hotspot(api, SLIDES.slice(3)) },
      { type: 'stage', title: 'Quiz projektanta', icon: '🎨', desc: 'Grafiki, wykresy, animacje, źródła.', how: ['Klawisze 1–4.'], start: api => M.quiz(api, shuffle(SLIDE_Q), { time: 20 }) },
      { type: 'lesson', title: 'Wystąpienie', slides: [5] },
      { type: 'stage', title: 'Na scenie', icon: '🎤', desc: 'Zachowania podczas wystąpienia.', how: ['<b>→</b> Dobrze, <b>←</b> Źle. 10 sekund na kartę.'], start: api => M.swipe(api, { cards: SPEAK, n: 12, labels: ['ŹLE', 'DOBRZE'], time: 10 }) },
      { type: 'boss', title: 'Boss', boss: { name: 'Kiepski Prezenter', icon: '😴', hp: 12, taunt: 'Przeczytam wam 40 slajdów drobnym drukiem. Słowo w słowo.', rage: 'Włączam animację przejścia „Wir”!', defeat: 'Dziękuję… za… uwagę…' },
        pool: () => [...SLIDE_Q, ...SLIDE_PRACT.map(p => mc(`Dobra praktyka czy błąd? <b>${p[0]}</b>`, p[1] ? '✖ Błąd' : '✔ Dobra praktyka', [p[1] ? '✔ Dobra praktyka' : '✖ Błąd'], p[2])), ...SPEAK.map(p => mc(`Na scenie: ${p[1]}`, p[2] ? '✔ Dobrze' : '✖ Źle', [p[2] ? '✖ Źle' : '✔ Dobrze'], p[3]))] },
    ],
  });

  /* =================== FORMUŁA EXPRESS =================== */
  const COLS = ['A', 'B', 'C', 'D'];
  function makeData() {
    const names = shuffle(['Ola', 'Kuba', 'Zosia', 'Bartek', 'Maja', 'Igor', 'Natalia', 'Szymon', 'Lena', 'Antoni', 'Hania', 'Wiktor']).slice(0, 5);
    return [['Imię', 'Punkty', 'Wiek', 'Klasa'], ...names.map(n => [n, rnd(18, 98), rnd(15, 19), pick(['2A', '2B', '2C'])])];
  }
  function sheetEl(data, hl = [], hl2 = [], extraCol) {
    const t = h('table', { class: 'sheet' });
    t.append(h('tr', {}, h('th'), COLS.map(c => h('th', {}, c)), extraCol ? h('th', {}, 'E') : null));
    data.forEach((row, r) => t.append(h('tr', { class: r === 0 ? 'hdr' : '' }, h('th', {}, r + 1), row.map((v, c) => {
      const a = COLS[c] + (r + 1); return h('td', { class: hl.includes(a) ? 'hl' : hl2.includes(a) ? 'hl2' : '', style: { textAlign: typeof v === 'number' ? 'right' : 'left' } }, v);
    }), extraCol ? h('td', { class: 'ecol', 'data-r': r + 1 }, r === 0 ? 'Wynik' : '') : null)));
    return t;
  }
  const range = (col, a, b) => { const o = []; for (let r = a; r <= b; r++) o.push(col + r); return o; };
  const fxBar = f => h('div', { class: 'fx-bar' }, h('span', {}, 'fx'), h('b', {}, f));
  const sum = a => a.reduce((x, y) => x + y, 0);
  // ---- mini-silnik formuł ----
  function evalFormula(src, data) {
    if (!/^=/.test(src.trim())) throw new Error('Formuła musi zaczynać się od =');
    const s = src.trim().slice(1); let p = 0;
    const peek = () => s[p], ws = () => { while (s[p] === ' ') p++; };
    const cell = ref => { const c = COLS.indexOf(ref[0].toUpperCase()), r = +ref.slice(1) - 1; if (c < 0 || !data[r]) throw new Error('Zły adres ' + ref); return data[r][c]; };
    const FN = {
      'SUMA': a => sum(a.flat().filter(x => typeof x === 'number')),
      'ŚREDNIA': a => { const n = a.flat().filter(x => typeof x === 'number'); return sum(n) / n.length; },
      'MAX': a => Math.max(...a.flat().filter(x => typeof x === 'number')),
      'MIN': a => Math.min(...a.flat().filter(x => typeof x === 'number')),
      'DŁ': a => String(a[0]).length,
      'JEŻELI': a => a[0] ? a[1] : a[2],
      'ILE.LICZB': a => a.flat().filter(x => typeof x === 'number').length,
      'ZAOKR': a => Math.round(a[0] * 10 ** a[1]) / 10 ** a[1],
    };
    const ALIAS = { SREDNIA: 'ŚREDNIA', DL: 'DŁ', JEZELI: 'JEŻELI', IF: 'JEŻELI', SUM: 'SUMA', AVERAGE: 'ŚREDNIA', LEN: 'DŁ' };
    function comparison() {
      let a = additive(); ws();
      const m = s.slice(p).match(/^(>=|<=|<>|=|>|<)/);
      if (m) { p += m[1].length; const b = additive(); return { '>=': a >= b, '<=': a <= b, '<>': a != b, '=': a == b, '>': a > b, '<': a < b }[m[1]]; }
      return a;
    }
    function additive() { let a = term(); for (; ;) { ws(); if (peek() === '+') { p++; a = a + term(); } else if (peek() === '-') { p++; a = a - term(); } else if (peek() === '&') { p++; a = String(a) + String(term()); } else return a; } }
    function term() { let a = factor(); for (; ;) { ws(); if (peek() === '*') { p++; a = a * factor(); } else if (peek() === '/') { p++; const b = factor(); if (b === 0) throw new Error('#DZIEL/0!'); a = a / b; } else return a; } }
    function factor() {
      ws();
      if (peek() === '-') { p++; return -factor(); }
      if (peek() === '(') { p++; const v = comparison(); ws(); if (s[p++] !== ')') throw new Error('Brak nawiasu )'); return v; }
      if (peek() === '"') { const e = s.indexOf('"', p + 1); if (e < 0) throw new Error('Brak cudzysłowu'); const v = s.slice(p + 1, e); p = e + 1; return v; }
      let m = s.slice(p).match(/^\d+([.,]\d+)?/); if (m) { p += m[0].length; return parseFloat(m[0].replace(',', '.')); }
      m = s.slice(p).match(/^([A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż.]+)\s*\(/);
      if (m && !/^[A-Da-d]\d/.test(s.slice(p))) {
        let name = m[1].toUpperCase(); name = ALIAS[name] || name; if (!FN[name]) throw new Error('#NAZWA? (' + m[1] + ')');
        p += m[0].length; const args = [];
        ws(); if (peek() !== ')') for (; ;) { args.push(arg()); ws(); if (peek() === ';') { p++; continue; } if (peek() === ')') break; throw new Error('Argumenty rozdzielaj średnikiem ;'); }
        p++; return FN[name](args);
      }
      m = s.slice(p).match(/^\$?([A-Da-d])\$?(\d+)/); if (m) { p += m[0].length; return cell(m[1] + m[2]); }
      throw new Error('Nie rozumiem: „' + s.slice(p, p + 6) + '”');
    }
    function arg() {
      ws(); const m = s.slice(p).match(/^\$?([A-Da-d])\$?(\d+):\$?([A-Da-d])\$?(\d+)/);
      if (m) { p += m[0].length; const c1 = COLS.indexOf(m[1].toUpperCase()), c2 = COLS.indexOf(m[3].toUpperCase()); const out = []; for (let r = Math.min(+m[2], +m[4]); r <= Math.max(+m[2], +m[4]); r++) for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) out.push(data[r - 1] ? data[r - 1][c] : null); return out; }
      return comparison();
    }
    const v = comparison(); ws(); if (p < s.length) throw new Error('Nadmiarowe znaki: „' + s.slice(p) + '”');
    return v;
  }
  Arena.evalFormula = evalFormula;
  function liveSheet(api, kind = 'basic') {
    const data = makeData(); const B = data.slice(1).map(r => r[1]), C_ = data.slice(1).map(r => r[2]);
    const k = rnd(2, 6), nm = data[k - 1][0];
    const ALL = {
      basic: [
        { t: 'W <b>E2</b> policz <b>sumę punktów</b> wszystkich uczniów (B2:B6).', r: 2, v: sum(B), hint: '=SUMA(B2:B6)' },
        { t: 'W <b>E3</b> policz <b>średni wiek</b> (C2:C6).', r: 3, v: sum(C_) / 5, hint: '=ŚREDNIA(C2:C6)' },
        { t: 'W <b>E4</b> znajdź <b>najwyższy wynik</b> punktowy.', r: 4, v: Math.max(...B), hint: '=MAX(B2:B6)' },
        { t: 'W <b>E5</b> znajdź <b>najniższy wynik</b> punktowy.', r: 5, v: Math.min(...B), hint: '=MIN(B2:B6)' },
        { t: `W <b>E6</b> policz, <b>ile liter</b> ma imię z komórki A${k} (${nm}).`, r: 6, v: nm.length, hint: `=DŁ(A${k})` },
        { t: 'W <b>E2</b> policz <b>różnicę</b> między najlepszym a najsłabszym wynikiem.', r: 2, v: Math.max(...B) - Math.min(...B), hint: '=MAX(B2:B6)-MIN(B2:B6)' },
        { t: `W <b>E3</b> policz punkty ucznia z wiersza ${k} powiększone o <b>10%</b> (B${k} razy 1,1).`, r: 3, v: B[k - 2] * 1.1, hint: `=B${k}*1,1` },
      ],
      jezeli: [
        { t: `W <b>E${k}</b> wpisz formułę: jeśli punkty w B${k} są <b>≥ 50</b>, pokaż <b>"zaliczone"</b>, w przeciwnym razie <b>"poprawka"</b>.`, r: k, v: B[k - 2] >= 50 ? 'zaliczone' : 'poprawka', hint: `=JEŻELI(B${k}>=50;"zaliczone";"poprawka")`, need: /JE[ŻZ]ELI|IF/i },
        { t: `W <b>E2</b>: jeśli wiek w C2 jest <b>większy niż 17</b>, pokaż <b>"dorosły"</b>, inaczej <b>"niepełnoletni"</b>.`, r: 2, v: data[1][2] > 17 ? 'dorosły' : 'niepełnoletni', hint: '=JEŻELI(C2>17;"dorosły";"niepełnoletni")', need: /JE[ŻZ]ELI|IF/i },
        { t: 'W <b>E4</b>: jeśli <b>suma punktów</b> B2:B6 przekracza 250, pokaż <b>"super klasa"</b>, inaczej <b>"walczymy"</b>.', r: 4, v: sum(B) > 250 ? 'super klasa' : 'walczymy', hint: '=JEŻELI(SUMA(B2:B6)>250;"super klasa";"walczymy")', need: /JE[ŻZ]ELI|IF/i },
      ],
    };
    const tasks = kind === 'basic' ? shuffle(ALL.basic).slice(0, 6) : ALL.jezeli;
    let i = 0, hinted = false, tries = 0; const prog = api.hudItem('prog');
    const shWrap = h('div'); const input = h('input', { class: 'input fx-input', placeholder: '=SUMA(B2:B6)', autocomplete: 'off', spellcheck: 'false', id: 'fxin' });
    const task = h('div', { class: 'mt' }); const msg = h('div', { class: 'fx-msg muted' });
    const hintBtn = h('button', { class: 'btn', onclick: () => { if (hinted) return; hinted = true; api.sfx.click(); msg.innerHTML = `💡 Podpowiedź: <code>${esc(tasks[i].hint)}</code>`; } }, '💡 Podpowiedź');
    const results = {};
    api.root.append(h('div', { class: 'mission' }, h('div', { class: 'mi' }, '🧮'), task, hintBtn), shWrap,
      h('div', { class: 'fx-row' }, h('span', { class: 'fx-lbl' }, 'fx'), input, h('button', { class: 'btn primary', onclick: run }, '⏎ Enter')), msg,
      h('p', { class: 'muted', style: { fontSize: '.85rem' } }, 'Formuła zaczyna się od =. Argumenty rozdzielaj średnikiem ; a zakres zapisuj dwukropkiem : (np. B2:B6). Tekst w cudzysłowie.'));
    const draw = () => { shWrap.innerHTML = ''; const t = sheetEl(data, [], [], true); shWrap.append(t); t.querySelectorAll('.ecol').forEach(td => { const r = +td.dataset.r; if (results[r] != null) td.textContent = results[r]; if (i < tasks.length && r === tasks[i].r) td.classList.add('active'); }); };
    function load() {
      if (i >= tasks.length) return api.end(tasks.length * 15);
      hinted = false; tries = 0; prog.textContent = `Formuła ${i + 1}/${tasks.length}`; task.innerHTML = tasks[i].t; msg.textContent = ''; input.value = ''; delete results[tasks[i].r]; draw(); input.focus();
    }
    function run() {
      const T = tasks[i]; const src = input.value;
      let v; try { v = evalFormula(src, data); } catch (e) { api.sfx.bad(); msg.innerHTML = `<span class="noc">⚠ ${esc(e.message)}</span>`; tries++; return; }
      const shown = typeof v === 'number' ? Math.round(v * 100) / 100 : v;
      results[T.r] = typeof shown === 'number' ? String(shown).replace('.', ',') : shown; draw();
      const okVal = typeof T.v === 'number' ? typeof v === 'number' && Math.abs(v - T.v) < 0.01 : String(v) === T.v;
      const usesRef = /[A-Da-d]\$?\d/.test(src); const needOk = !T.need || T.need.test(src);
      if (okVal && usesRef && needOk) { api.add(hinted ? 8 : tries ? 12 : 15, shWrap.querySelector('.ecol.active') || input); api.sfx.good(); msg.innerHTML = `<span class="okc">✔ Wynik: ${esc(results[T.r])} — formuła działa!</span>`; i++; api.later(900, load); }
      else { tries++; api.sfx.bad(); msg.innerHTML = `<span class="noc">✖ Wynik „${esc(String(results[T.r]))}” — ${!usesRef ? 'użyj adresów komórek, a nie wpisanej liczby!' : !needOk ? 'użyj funkcji JEŻELI.' : 'to nie ten wynik. Sprawdź zakres i funkcję.'}</span>`; if (tries >= 3 && !hinted) hintBtn.click(); if (tries === 1) api.note(`Przykład: <code>${esc(T.hint)}</code>`); }
    }
    input.addEventListener('keydown', e => { if (e.key === 'Enter') run(); });
    load();
  }
  function funcQs() {
    const data = makeData(); const B = data.slice(1).map(r => r[1]), Cc = data.slice(1).map(r => r[2]);
    const before = (f, hl, hl2) => w => w.append(fxBar(f), sheetEl(data, hl, hl2));
    const r1 = rnd(2, 3), r2 = rnd(5, 6), sub = B.slice(r1 - 2, r2 - 1), k = rnd(2, 6);
    return shuffle([
      { q: `Wynik <code>=SUMA(B${r1}:B${r2})</code>?`, input: true, answer: sum(sub), before: before(`=SUMA(B${r1}:B${r2})`, range('B', r1, r2)), explain: `${sub.join(' + ')} = ${sum(sub)}` },
      { q: 'Wynik <code>=MAX(B2:B6)</code>?', input: true, answer: Math.max(...B), before: before('=MAX(B2:B6)', range('B', 2, 6)), explain: `Największa: ${Math.max(...B)}` },
      { q: 'Wynik <code>=MIN(B2:B6)</code>?', input: true, answer: Math.min(...B), before: before('=MIN(B2:B6)', range('B', 2, 6)), explain: `Najmniejsza: ${Math.min(...B)}` },
      { q: 'Wynik <code>=ŚREDNIA(C2:C6)</code> (z dokładnością do 0,1)?', input: true, answer: Math.round(sum(Cc) / 5 * 10) / 10, before: before('=ŚREDNIA(C2:C6)', range('C', 2, 6)), explain: `${sum(Cc)} / 5 = ${(sum(Cc) / 5).toFixed(1).replace('.', ',')}` },
      { q: `Wynik <code>=DŁ(A${k})</code>?`, input: true, answer: data[k - 1][0].length, before: before(`=DŁ(A${k})`, ['A' + k]), explain: `„${data[k - 1][0]}” ma ${data[k - 1][0].length} znaków.` },
      { q: 'Wynik <code>=ILE.LICZB(A1:B6)</code>?', input: true, answer: 5, before: before('=ILE.LICZB(A1:B6)', [...range('A', 1, 6), ...range('B', 1, 6)]), explain: 'Liczby są tylko w B2:B6 — 5 komórek. Tekst się nie liczy.' },
      { q: 'Wynik <code>=MAX(B2:B6)-MIN(B2:B6)</code>?', input: true, answer: Math.max(...B) - Math.min(...B), before: before('=MAX(B2:B6)-MIN(B2:B6)', range('B', 2, 6)), explain: `${Math.max(...B)} − ${Math.min(...B)}` },
      mc('Która formuła poprawnie zsumuje B2 do B6?', '=SUMA(B2:B6)', ['=SUMA(B2;B6)', 'SUMA B2-B6', '=B2:B6'], 'Średnik dodałby tylko dwie komórki.'),
    ]);
  }
  function addrQs() {
    const qs = [];
    for (let i = 0; i < 3; i++) { const c = rnd(1, 3), r = rnd(2, 6); qs.push({ q: `Ile komórek obejmuje zakres <code>A1:${COLS[c]}${r}</code>?`, input: true, answer: (c + 1) * r, explain: `${c + 1} kolumn × ${r} wierszy = ${(c + 1) * r}` }); }
    const data = makeData();
    for (let i = 0; i < 3; i++) { const c = rnd(0, 3), r = rnd(1, 6); const a = COLS[c] + r; qs.push({ q: 'Jaki jest <b>adres</b> podświetlonej komórki?', input: true, answer: [a, a.toLowerCase()], before: w => w.append(sheetEl(data, [a])), explain: `Kolumna ${COLS[c]}, wiersz ${r} → ${a}` }); }
    qs.push(mc('Plik arkusza (np. .xlsx) z wieloma kartami to…', 'skoroszyt', ['arkusz', 'komórka', 'zakres'], 'Skoroszyt zawiera arkusze.'));
    qs.push(mc('Czym różni się formuła od funkcji?', 'Formuła to całe wyrażenie od =, funkcja to gotowe polecenie w niej', ['Niczym', 'Funkcja zaczyna się od #', 'Formuła działa tylko na tekście'], '=SUMA(B2:B6)*2 — formuła; SUMA — funkcja.'));
    return shuffle(qs);
  }
  function ifQs() {
    const data = makeData(); const qs = [];
    for (let i = 0; i < 6; i++) {
      const k = rnd(2, 6); const v = data[k - 1]; const t = rnd(0, 3);
      let f, res, alt, ex;
      if (t === 0) { const lim = pick([40, 50, 60, 70]); res = v[1] >= lim ? 'zaliczone' : 'poprawka'; alt = res === 'zaliczone' ? 'poprawka' : 'zaliczone'; f = `=JEŻELI(B${k}>=${lim};"zaliczone";"poprawka")`; ex = `${v[1]} >= ${lim} → ${v[1] >= lim ? 'PRAWDA' : 'FAŁSZ'}`; }
      else if (t === 1) { res = v[2] > 17 ? 'dorosły' : 'niepełnoletni'; alt = res === 'dorosły' ? 'niepełnoletni' : 'dorosły'; f = `=JEŻELI(C${k}>17;"dorosły";"niepełnoletni")`; ex = `${v[2]} > 17 → ${v[2] > 17 ? 'PRAWDA' : 'FAŁSZ'}`; }
      else if (t === 2) { const cls = pick(['2A', '2B']); res = v[3] !== cls ? 'inna' : 'nasza'; alt = res === 'inna' ? 'nasza' : 'inna'; f = `=JEŻELI(D${k}<>"${cls}";"inna";"nasza")`; ex = `<> znaczy „różne”. ${v[3]} ${v[3] !== cls ? '≠' : '='} ${cls}`; }
      else { res = v[0].length > 4 ? 'długie' : 'krótkie'; alt = res === 'długie' ? 'krótkie' : 'długie'; f = `=JEŻELI(DŁ(A${k})>4;"długie";"krótkie")`; ex = `DŁ("${v[0]}") = ${v[0].length}`; }
      qs.push({ q: `Co pokaże formuła?`, options: [res, alt, 'PRAWDA', '#ARG!'], answer: 0, before: w => w.append(fxBar(f), sheetEl(data, [COLS[t === 3 ? 0 : t + 1] + k])), explain: ex });
    }
    qs.push(mc('Co oznacza operator <code>&lt;&gt;</code>?', 'różne', ['równe', 'mniejsze lub równe', 'zakres'], '<> = „nie równa się”.'));
    qs.push(mc('Jak zapisać tekst w formule?', 'W cudzysłowie: "tak"', ['W nawiasach: (tak)', 'Bez niczego: tak', 'Z dolarem: $tak'], 'Tekst zawsze w cudzysłowie.'));
    return shuffle(qs);
  }
  function shiftRef(ref, dc, dr) {
    const m = ref.match(/^(\$?)([A-Z])(\$?)(\d+)$/);
    const col = m[1] ? m[2] : String.fromCharCode(m[2].charCodeAt(0) + dc);
    const row = m[3] ? +m[4] : +m[4] + dr;
    return `${m[1]}${col}${m[3]}${row}`;
  }
  function dollarQs() {
    const qs = [];
    const pats = [['B2+C2', 'względne'], ['B2*$G$1', 'bezwzględny $G$1'], ['$B2*2', 'mieszany $B2'], ['B$2+C2', 'mieszany B$2'], ['$B$2-C2', 'bezwzględny'], ['A2*$F2', 'mieszany']];
    for (let i = 0; i < 8; i++) {
      const [pat] = pick(pats); const dc = pick([0, 0, 1, 2]), dr = pick([1, 2, 3, 4]);
      const target = String.fromCharCode('E'.charCodeAt(0) + dc) + (2 + dr);
      const conv = f => f.replace(/\$?[A-Z]\$?\d+/g, r => shiftRef(r, dc, dr));
      const right = '=' + conv(pat);
      const wrongs = new Set();
      wrongs.add('=' + pat);
      wrongs.add('=' + pat.replace(/\$?[A-Z]\$?\d+/g, r => shiftRef(r.replace(/\$/g, ''), dc, dr)));
      wrongs.add('=' + pat.replace(/\$?[A-Z]\$?\d+/g, r => shiftRef(r, dc + 1, dr)));
      wrongs.add('=' + pat.replace(/\$?[A-Z]\$?\d+/g, r => shiftRef(r, 0, dr + 1)));
      const w = [...wrongs].filter(x => x !== right).slice(0, 3);
      qs.push({ q: `W <b>E2</b> jest <code>=${pat}</code>. Kopiujesz do <b>${target}</b> (${dc ? dc + ' kol. w prawo, ' : ''}${dr} w dół). Co będzie w ${target}?`, options: [right, ...w], answer: 0, explain: `Adresy z $ są przypięte, reszta przesuwa się o ${dc} kolumn i ${dr} wierszy → ${right}` });
    }
    return qs;
  }
  const CHARTS = [
    ['Wyniki 5 klas w zawodach', 0], ['Liczba uczniów w każdej klasie', 0], ['Sprzedaż 4 sklepów w grudniu', 0], ['Porównanie cen 6 telefonów', 0],
    ['Temperatura w każdym miesiącu roku', 1], ['Liczba odwiedzin strony dzień po dniu', 1], ['Kurs waluty przez tydzień', 1], ['Wzrost dziecka w kolejnych latach', 1],
    ['Udział procentowy ulubionych przedmiotów', 2], ['Struktura wydatków rodziny (100%)', 2], ['Podział głosów w wyborach samorządu', 2], ['Jaki procent klasy ma psa, kota, nic', 2],
    ['Zależność wzrostu od wagi uczniów', 3], ['Czas nauki a wynik sprawdzianu', 3], ['Temperatura a sprzedaż lodów', 3], ['Wiek samochodu a jego cena', 3],
  ].map(([t, k]) => [t, k, ['Kolumnowy — porównanie kategorii.', 'Liniowy — zmiana w czasie.', 'Kołowy — części całości.', 'Punktowy — zależność dwóch wielkości.'][k]]);
  const PIVOT_Q = [
    mc('Czym różni się filtrowanie od sortowania?', 'Filtr ukrywa niepasujące wiersze, sortowanie zmienia kolejność', ['Niczym', 'Sortowanie usuwa dane', 'Filtr działa tylko na tekście'], 'Filtr niczego nie usuwa.'),
    mc('Tabela przestawna służy do…', 'szybkiego podsumowania i grupowania dużych danych', ['obracania arkusza', 'rysowania tabel w edytorze', 'zmiany czcionek'], 'Np. suma sprzedaży wg miesięcy.'),
    mc('Fragmentator to…', 'przyciski do filtrowania tabeli przestawnej', ['narzędzie do dzielenia komórek', 'typ wykresu', 'funkcja tekstowa'], 'Filtrowanie jednym kliknięciem.'),
    mc('Zmieniłeś dane źródłowe. Co zrobić z tabelą przestawną?', 'Odświeżyć ją', ['Usunąć i zapomnieć', 'Nic, sama się zmieni zawsze', 'Wydrukować'], 'Przycisk Odśwież.'),
    mc('Co zwraca <code>=LOS.ZAKR(1;6)</code>?', 'Losową liczbę całkowitą 1–6', ['Zawsze 6', 'Losowy ułamek', 'Sumę 1..6'], 'Rzut kostką!'),
    mc('Pliki CSV to…', 'tekst z danymi rozdzielonymi przecinkami/średnikami', ['obrazy', 'programy', 'prezentacje'], 'Łatwy import do arkusza.'),
  ];
  Arena.mission({
    id: 'formula', sector: 'office', icon: '🧮', title: 'Formuła Express',
    tagline: 'Adresy, funkcje, JEŻELI, znak $, wykresy i tabele przestawne.',
    nodes: [
      { type: 'lesson', title: 'Pojęcia arkusza', slides: [0] },
      { type: 'stage', title: 'Adresy i zakresy', icon: '📍', desc: 'Rozpoznawaj adresy komórek i liczyj zakresy.', how: ['Wpisz adres (np. B3) lub liczbę komórek.'], start: api => M.quiz(api, addrQs(), { time: 30, label: 'Zadanie' }) },
      { type: 'lesson', title: 'Funkcje', slides: [1] },
      { type: 'stage', title: 'Kalkulator funkcji', icon: '➕', desc: 'Policz w pamięci, co zwrócą funkcje.', how: ['Komórki z formuły świecą na żółto.', 'Wpisz wynik i zatwierdź Enterem.'], start: api => M.quiz(api, funcQs(), { time: 45, label: 'Funkcja' }) },
      { type: 'stage', title: 'Żywy arkusz', icon: '⚡', desc: 'Pisz prawdziwe formuły — arkusz je przeliczy!', how: ['Wpisz formułę w pasek fx i wciśnij Enter.', 'Musisz użyć adresów komórek (nie wpisuj gotowej liczby).', 'Podpowiedź obniża nagrodę.'], start: api => liveSheet(api, 'basic') },
      { type: 'lesson', title: 'Funkcja JEŻELI', slides: [2] },
      { type: 'stage', title: 'Rozdroże JEŻELI', icon: '🔀', desc: 'Przewiduj wyniki warunków.', how: ['Sprawdź wartość komórki i warunek.'], start: api => M.quiz(api, ifQs(), { time: 30, label: 'Warunek' }) },
      { type: 'stage', title: 'Programista arkusza', icon: '🧠', desc: 'Napisz własne formuły z JEŻELI.', how: ['Składnia: =JEŻELI(warunek;"tak";"nie")'], start: api => liveSheet(api, 'jezeli') },
      { type: 'lesson', title: 'Kopiowanie i znak $', slides: [3] },
      { type: 'stage', title: 'Dolarowy labirynt', icon: '💲', desc: 'Co stanie się z formułą po skopiowaniu?', how: ['$ przypina kolumnę lub wiersz.'], start: api => M.quiz(api, dollarQs(), { time: 35, label: 'Kopia' }) },
      { type: 'lesson', title: 'Dane i wykresy', slides: [4, 5] },
      { type: 'stage', title: 'Dobierz wykres', icon: '📊', desc: 'Jaki wykres pasuje do danych?', how: ['<kbd>1</kbd> Kolumnowy, <kbd>2</kbd> Liniowy, <kbd>3</kbd> Kołowy, <kbd>4</kbd> Punktowy.'],
        start: api => M.sorter(api, { bins: [{ label: '📊 Kolumnowy', color: '#ffd23f' }, { label: '📈 Liniowy', color: '#22e4ff' }, { label: '🥧 Kołowy', color: '#ff3df2' }, { label: '⚬ Punktowy', color: '#9dff4a' }], items: CHARTS, n: 16, speed0: 28, onDone: () => { api.root.innerHTML = ''; M.quiz(api, PIVOT_Q, { time: 25, onDone: () => api.end(160 + PIVOT_Q.length * 10) }); } }) },
      { type: 'boss', title: 'Boss', boss: { name: 'Błąd #DZIEL/0!', icon: '💥', hp: 14, taunt: 'Podzielę wszystkie twoje formuły przez zero!', rage: '#ARG! #NAZWA? #ADR!', defeat: '=JEŻELI(pokonany;"aaa…";"")' },
        pool: () => [...funcQs().filter(q => !q.input), ...ifQs(), ...dollarQs().slice(0, 4), ...PIVOT_Q, ...CHARTS.slice(0, 8).map(c => mc(`Jaki wykres dla: <b>${c[0]}</b>?`, ['Kolumnowy', 'Liniowy', 'Kołowy', 'Punktowy'][c[1]], ['Kolumnowy', 'Liniowy', 'Kołowy', 'Punktowy'].filter((_, k) => k !== c[1]), c[2]))] },
    ],
  });
})();
