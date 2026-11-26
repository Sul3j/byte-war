/* Sektor: Cyber i Społeczeństwo */
(function () {
  const { h, shuffle, rnd, pick, esc } = Arena.util;
  const M = Arena.M;
  const mc = (q, right, wrongs, explain, extra) => Object.assign({ q, options: [right, ...wrongs], answer: 0, explain }, extra || {});

  /* =================== ŁOWCA PHISHINGU =================== */
  const MAILS = [
    { phish: true, from: ['Bankowo24 Bezpieczeństwo', 'alert@bankowo24-weryfikacja.xyz', 'Adres nadawcy spoza domeny banku — końcówka <b>.xyz</b>.'], subject: ['PILNE!!! Twoje konto zostanie ZABLOKOWANE w ciągu 24h', 'Straszenie i presja czasu.'],
      body: [['Szanowny Kliencie,', 'Brak imienia — masowa wysyłka.'], ['wykryliśmy nietypowe logowanie na Twoje konto.', null], ['Aby uniknąć blokady, potwierdź dane pod adresem:', null], ['https://bankowo24.pl.weryfikacja-konta.ru/login', 'Prawdziwa domena: <b>weryfikacja-konta.ru</b>.', 'link'], ['Podaj login, hasło oraz kod z SMS.', 'Bank NIGDY nie prosi o hasło i kod SMS w mailu.'], ['Zespół Bankowo24', null]] },
    { phish: true, from: ['Kurier PaczkaGo', 'info@paczkago-dostawa.top', 'Dziwna domena <b>.top</b>.'], subject: ['Twoja paczka czeka – wymagana dopłata 1,99 zł', 'Drobna „dopłata” to popularny trik.'],
      body: [['Dzień dobry,', null], ['Twoja przesyłka nr PL0042 została wstrzymana z powodu niepełnego adresu.', null], ['Opłać dopłatę tutaj: paczkago.dop1ata-pl.top', 'Cyfra 1 zamiast l i obca domena.', 'link'], ['Szczegóły znajdziesz w załączniku.', null]], attach: ['Faktura_paczka.pdf.exe', 'Podwójne rozszerzenie — to program <b>.exe</b>!'] },
    { phish: false, from: ['Sekretariat Szkoły', 'sekretariat@zs-technikum.edu.pl', null], subject: ['Zebranie z rodzicami – czwartek 17:00', null],
      body: [['Dzień dobry,', null], ['przypominamy, że w czwartek o 17:00 odbędzie się zebranie z rodzicami.', null], ['Harmonogram jest dostępny w dzienniku elektronicznym.', null], ['Pozdrawiamy, sekretariat', null]], why: 'Szkolna domena, brak linków i próśb o dane.' },
    { phish: true, from: ['Super Loteria', 'wygrana2026@mail-promo.biz', 'Nieznany nadawca z promocyjnej domeny.'], subject: ['Gratulacje!!! WYGRAŁEŚ nowy smartfon!!!', 'Zbyt piękne, by było prawdziwe.'],
      body: [['Drogi zwyciesco!', 'Błędy językowe.'], ['Zostałeś wylosowany spośród 1 000 000 użytkowników.', null], ['Aby odebrać nagrode, podaj numer karty i kod CVV na wysyłkę.', 'Prośba o dane karty = kradzież.'], ['Oferta ważna tylko 15 minut!', 'Sztuczna presja czasu.']] },
    { phish: true, from: ['Strimflix', 'strimflix.pomoc@gmail.com', 'Firma nie pisze z darmowej skrzynki <b>@gmail.com</b>.'], subject: ['Problem z płatnością – zaktualizuj dane', null],
      body: [['Cześć Ola,', null], ['nie udało się pobrać opłaty za subskrypcję.', null], ['Zaktualizuj dane karty: https://strimfIix.com/konto', 'Wielkie <b>I</b> zamiast <b>l</b> — typosquatting.', 'link'], ['Jeśli tego nie zrobisz, konto zostanie usunięte jeszcze dziś.', 'Groźba i presja czasu.']] },
    { phish: false, from: ['Biblioteka Miejska', 'powiadomienia@biblioteka.miasto.pl', null], subject: ['Termin zwrotu książki mija za 3 dni', null],
      body: [['Dzień dobry,', null], ['termin zwrotu książki „Algorytmy dla każdego” mija 29 listopada.', null], ['Wypożyczenie przedłużysz, logując się samodzielnie na znanej Ci stronie biblioteki.', null], ['Nigdy nie prosimy o hasła ani dane karty.', null]], why: 'Oficjalna domena, brak linku, zachęta do samodzielnego wejścia na stronę.' },
    { phish: true, from: ['Administrator Poczty', 'admin@skrzynka-serwis.info', 'Nieznany „administrator” spoza Twojej organizacji.'], subject: ['Twoja skrzynka jest pełna (99%)', null],
      body: [['Użytkowniku,', 'Brak imienia.'], ['Twoja skrzynka przestanie odbierać wiadomości.', null], ['Zwiększ limit: bit.ly/limit-poczty', 'Skrócony link ukrywa prawdziwy adres.', 'link'], ['Zaloguj się swoim hasłem, aby potwierdzić.', 'Prośba o hasło przez link.']] },
    { phish: true, sms: true, from: ['SMS', '+48 512 000 777', 'Zwykły numer komórkowy zamiast nazwy nadawcy (firmy wysyłają SMS-y z nazwą).'], subject: ['Wiadomość SMS', null],
      body: [['PGE: Twoj prad zostanie odlaczony dzis o 21:00 z powodu niedoplaty 2,37 zl.', 'Groźba odłączenia i mała kwota — klasyczny przekręt SMS.'], ['Oplac: pge-oplata24.online', 'Obca domena .online.', 'link']] },
    { phish: true, sms: true, from: ['Komunikator', 'Kasia (nowy numer)', 'Ktoś podaje się za znajomą z „nowego numeru”.'], subject: ['Wiadomość', null],
      body: [['Hej, to ja Kasia, mam nowy numer!', null], ['Pilnie potrzebuję kod BLIK na 300 zł, oddam jutro, nie mogę teraz rozmawiać.', 'Prośba o BLIK + „nie mogę rozmawiać” — zadzwoń do Kasi na stary numer!'], ['Szybko proszę 🙏', 'Presja czasu.']] },
    { phish: false, sms: true, from: ['SMS', 'MojBank', null], subject: ['Wiadomość SMS', null],
      body: [['Kod do logowania: 482913.', null], ['Jeśli to nie Ty się logujesz, nie podawaj nikomu kodu i zadzwoń na infolinię z karty.', null]], why: 'Kod przyszedł, bo sam się logujesz; wiadomość ostrzega, by go nikomu nie podawać i nie zawiera linku.' },
    { phish: true, from: ['Szkolna Platforma', 'noreply@e-dziennik-logowanie.co', 'Fałszywa domena udająca dziennik.'], subject: ['Twoje oceny zostały usunięte!', 'Wywołanie strachu.'],
      body: [['Uczniu,', 'Brak imienia.'], ['z powodu awarii Twoje oceny zostały usunięte.', null], ['Aby je odzyskać, zaloguj się tutaj w ciągu godziny:', 'Presja czasu.'], ['e-dziennik-logowanie.co/odzyskaj', 'Obca domena .co.', 'link']] },
    { phish: false, from: ['Sklep Księgarnia', 'zamowienia@ksiegarnia-przyklad.pl', null], subject: ['Potwierdzenie zamówienia nr 10234', null],
      body: [['Dzień dobry, Tomasz,', null], ['dziękujemy za zamówienie „Python dla młodzieży”.', null], ['Status sprawdzisz po zalogowaniu na swoje konto w sklepie.', null], ['Zespół Księgarni', null]], why: 'Imię, konkretne zamówienie, które złożyłeś, bez linków i próśb o dane.' },
  ];
  function mails(api, list) {
    let i = 0, max = 0; const prog = api.hudItem('prog');
    const box = h('div'); api.root.append(box);
    function show() {
      if (i >= list.length) return api.end(max);
      const m = list[i]; prog.textContent = `Wiadomość ${i + 1}/${list.length}`;
      const items = []; let decided = false;
      const sus = (text, flag, cls = '') => { const el = h('span', { class: 'sus ' + cls }, text); items.push({ el, flag }); el.onclick = () => { if (decided) return; el.classList.toggle('marked'); api.sfx.click(); }; return el; };
      const flags = [m.from[2], m.subject[1], ...m.body.map(b => b[1]), m.attach && m.attach[1]].filter(Boolean).length;
      max += 20 + flags * 10;
      const mail = m.sms ? h('div', { class: 'sms' },
        h('div', { class: 'sms-top' }, '💬 ', sus(m.from[1], m.from[2])),
        h('div', { class: 'sms-bubble' }, m.body.map(b => h('div', {}, sus(b[0], b[1], b[2] === 'link' ? 'link' : ''))))) :
        h('div', { class: 'mail' },
          h('div', { class: 'mail-top' },
            h('div', {}, h('span', { class: 'lbl' }, 'Od:'), sus(`${m.from[0]} <${m.from[1]}>`, m.from[2])),
            h('div', {}, h('span', { class: 'lbl' }, 'Do:'), 'ty@poczta.pl'),
            h('div', {}, h('span', { class: 'lbl' }, 'Temat:'), h('b', {}, sus(m.subject[0], m.subject[1])))),
          h('div', { class: 'mail-body' }, m.body.map(b => h('div', {}, sus(b[0], b[1], b[2] === 'link' ? 'link' : ''))),
            m.attach ? h('div', { class: 'attach' }, '📎 ', sus(m.attach[0], m.attach[1])) : null));
      const verdict = h('div', { class: 'verdict' },
        h('button', { class: 'btn green', onclick: () => decide(false) }, '✔ Bezpieczna'),
        h('button', { class: 'btn red', onclick: () => decide(true) }, '🚨 Zgłoś oszustwo'));
      const out = h('div');
      box.innerHTML = ''; box.append(h('p', { class: 'muted' }, '🔍 Klikaj podejrzane elementy, potem wydaj werdykt.'), mail, verdict, out);
      function decide(isPhish) {
        if (decided) return; decided = true; verdict.remove();
        let pts = 0; const ok = isPhish === m.phish;
        if (ok) { pts += 20; api.sfx.good(); } else { api.sfx.bad(); api.note(m.phish ? 'Sprawdzaj nadawcę, domenę w linku i prośby o dane — nawet gdy wiadomość wygląda zwyczajnie.' : 'Nie każda wiadomość to atak: znany nadawca, brak próśb o hasła i podejrzanych linków to dobre znaki.'); }
        const found = [], missed = [];
        items.forEach(it => {
          const marked = it.el.classList.contains('marked'); it.el.classList.remove('marked');
          if (it.flag && marked) { pts += 10; it.el.classList.add('rev-flag'); found.push(it); }
          else if (it.flag) { it.el.classList.add('rev-miss'); missed.push(it); }
          else if (marked) { pts -= 5; it.el.classList.add('rev-wrong'); }
        });
        missed.forEach(it => api.note(it.flag));
        api.add(pts, mail);
        if (ok && !missed.length && flags) api.callout('DETEKTYW!', '#9dff4a');
        out.append(h('div', { class: 'feedback ' + (ok ? 'ok' : 'no') },
          h('div', { class: 'fh' }, ok ? `✔ Trafnie — to ${m.phish ? 'OSZUSTWO' : 'bezpieczna wiadomość'}!` : `✖ Pomyłka — to ${m.phish ? 'OSZUSTWO' : 'bezpieczna wiadomość'}.`),
          m.why ? h('div', { class: 'muted' }, m.why) : null,
          (found.length || missed.length) ? h('ul', { class: 'flag-list' }, found.map(f => h('li', { html: '🟥 <b>Wykryte:</b> ' + f.flag })), missed.map(f => h('li', { html: '🟨 <b>Przeoczone:</b> ' + f.flag }))) : null,
          h('button', { class: 'btn primary', style: { marginTop: '10px' }, onclick: () => { i++; show(); scrollTo({ top: 0, behavior: 'smooth' }); } }, i + 1 < list.length ? 'Następna ▶' : 'Zakończ ▶')));
      }
    }
    show();
  }
  const BRANDS = [['bankowo24', 'pl'], ['paczkago', 'pl'], ['strimflix', 'com'], ['e-dziennik', 'edu.pl'], ['sklepik', 'pl'], ['gamezone', 'com'], ['mojapoczta', 'pl']];
  function urlItems(n = 22) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const [b, tld] = pick(BRANDS); const path = pick(['/logowanie', '/konto', '/', '/pomoc', '/zamowienia']);
      const fake = i % 2 === 1;
      let url, why;
      if (!fake) { url = pick([`https://${b}.${tld}${path}`, `https://www.${b}.${tld}${path}`, `https://pomoc.${b}.${tld}${path}`]); why = `Domena to <b>${b}.${tld}</b> — prawdziwa.`; }
      else {
        const v = rnd(0, 5);
        if (v === 0) { url = `https://${b}.${tld}.weryfikacja-${rnd(1, 99)}.ru${path}`; why = 'Prawdziwa domena jest na końcu (.ru) — „' + b + '.' + tld + '” to tylko przedrostek.'; }
        else if (v === 1) { url = `https://${b.replace('l', 'I').replace('o', '0')}.${tld}${path}`; why = 'Podmienione litery (I zamiast l, 0 zamiast o) — typosquatting.'; }
        else if (v === 2) { url = `https://${b}-logowanie.com${path}`; why = 'Myślnik i dopisek tworzą zupełnie inną domenę.'; }
        else if (v === 3) { url = `https://${b}.${tld}-secure.top${path}`; why = 'Domena to „' + tld + '-secure.top”, nie „' + b + '.' + tld + '”.'; }
        else if (v === 4) { url = `http://bit.ly/${b}${rnd(10, 99)}`; why = 'Skrócony link ukrywa prawdziwy adres.'; }
        else { url = `https://${b}${tld.replace('.', '')}.xyz${path}`; why = 'Nazwa zlepiona z końcówką i obca domena .xyz.'; }
      }
      out.push([`<code class="url">${url}</code>`, fake ? 1 : 0, why]);
    }
    return out;
  }
  function passForge(api) {
    const prog = api.hudItem('prog'); let max = 0; const box = h('div'); api.root.append(box);
    // część 1 — który silniejszy
    const PAIRS = [['Kasia2008', 'Fioletowy!Kot_jezdzi7'], ['qwerty123', 'Mg7#rT2!pLx9'], ['haslo', 'Zielona-Herbata-o-6:15!'], ['Ola123!', 'ola123!ola123!Kino#Lato'], ['12345678', 'Tr0mb@-Na-Ksiezycu'], ['Marcin1', 'M@rcin_lubi_rower_2!'], ['iloveyou', 'Nie$pie-Szybko#42'], ['admin', 'Kot!Pies?Mysz:7'], ['Polska2024', 'Polska!Gory-Morze_2024#'], ['aaaaaaaa', 'Xq!9vL2@']];
    const qs = shuffle(PAIRS).slice(0, 7).map(([w, s]) => mc('Które hasło jest <b>silniejsze</b>?', `<code>${esc(s)}</code>`, [`<code>${esc(w)}</code>`], `Długość + różne typy znaków + brak oczywistych słów. „${esc(w)}” złamie się szybko.`));
    max += qs.length * 10;
    box.append(h('div', { class: 'phase-title' }, h('span', { class: 'tag' }, 'Część 1'), 'Pojedynek haseł'));
    M.quiz(api, qs, { container: box, time: 12, label: 'Pojedynek', onDone: forge });
    function strength(p) {
      let s = 0; const L = p.length;
      s += Math.min(50, Math.round(L * 2.5)); if (/[a-z]/.test(p)) s += 10; if (/[A-Z]/.test(p)) s += 12; if (/\d/.test(p)) s += 12; if (/[^A-Za-z0-9]/.test(p)) s += 16;
      if (/(123|qwerty|haslo|password|admin|1111|abc)/i.test(p)) s -= 35; if (/^(.)\1+$/.test(p)) s -= 40; if (/(19|20)\d\d/.test(p) && L < 12) s -= 10;
      return Math.max(0, Math.min(100, s));
    }
    function forge() {
      const CH = [
        { t: 'Hasło min. <b>12 znaków</b>, z wielką literą i cyfrą.', ok: p => p.length >= 12 && /[A-Z]/.test(p) && /\d/.test(p) },
        { t: 'Hasło-zdanie: min. <b>3 słowa</b> połączone symbolami (np. - _ !), min. 16 znaków.', ok: p => p.length >= 16 && p.split(/[^A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż]+/).filter(w => w.length >= 3).length >= 3 && /[^A-Za-z0-9ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/.test(p) },
        { t: 'Hasło o sile <b>100%</b> na mierniku — bez słów typu „haslo”, „123”, „qwerty”.', ok: p => strength(p) >= 100 },
      ];
      let c = 0;
      function step() {
        if (c >= CH.length) return api.end(max);
        prog.textContent = `Kuźnia ${c + 1}/${CH.length}`; max += 20;
        const inp = h('input', { class: 'input', type: 'text', autocomplete: 'off', placeholder: 'Wymyśl hasło (nie używaj swojego prawdziwego!)', id: 'pw' });
        const meter = h('div', { class: 'pw-meter' }, h('i')); const lbl = h('div', { class: 'muted' });
        const chk = h('div', { class: 'pw-checks' });
        const upd = () => {
          const p = inp.value, s = strength(p);
          meter.firstChild.style.width = s + '%'; meter.firstChild.style.background = s < 40 ? 'var(--red)' : s < 75 ? 'var(--yellow)' : 'var(--green)';
          lbl.textContent = `Siła: ${s}% · ${s < 40 ? 'słabe' : s < 75 ? 'średnie' : s < 100 ? 'mocne' : 'FORTECA 🏰'}`;
          chk.innerHTML = [['długość ≥ 12', p.length >= 12], ['małe litery', /[a-z]/.test(p)], ['WIELKIE litery', /[A-Z]/.test(p)], ['cyfry', /\d/.test(p)], ['symbole !@#', /[^A-Za-z0-9]/.test(p)]].map(([t, ok]) => `<span class="${ok ? 'ok' : ''}">${ok ? '✔' : '○'} ${t}</span>`).join('');
        };
        inp.addEventListener('input', upd);
        let forged = false;
        const go = h('button', { class: 'btn primary', onclick: () => {
          if (forged || !CH[c]) return;
          if (CH[c].ok(inp.value) && (forged = true)) { api.add(20, inp); api.sfx.good(); api.callout('HASŁO WYKUTE!', '#9dff4a'); c++; api.later(700, step); }
          else { api.sfx.bad(); api.toast('Hasło nie spełnia warunku — popraw je!', 'bad'); }
        } }, '🔨 Wykuj');
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') go.click(); });
        box.innerHTML = '';
        box.append(h('div', { class: 'phase-title' }, h('span', { class: 'tag' }, 'Część 2'), 'Kuźnia haseł'),
          h('div', { class: 'mission' }, h('div', { class: 'mi' }, '🔨'), h('div', { class: 'mt', html: CH[c].t })),
          h('div', { class: 'card' }, h('div', { class: 'q-input' }, inp, go), meter, lbl, chk,
            h('p', { class: 'muted', style: { fontSize: '.85rem', marginTop: '10px' } }, '⚠ To tylko ćwiczenie — nie wpisuj tu swoich prawdziwych haseł. Hasło nie jest nigdzie zapisywane.')));
        upd(); inp.focus();
      }
      step();
    }
  }
  const SAFE = [
    ['Bezpieczeństwo', 'Logujesz się do banku przez otwarte Wi-Fi w galerii handlowej.', 0, 'W otwartej sieci ruch może być podsłuchany.'],
    ['Bezpieczeństwo', 'Włączasz uwierzytelnianie dwuskładnikowe (2FA) na koncie w grze.', 1, 'Drugi składnik chroni nawet po wycieku hasła.'],
    ['Bezpieczeństwo', 'Używasz tego samego hasła do poczty, gry i sklepu.', 0, 'Wyciek z jednego serwisu otworzy wszystkie.'],
    ['Bezpieczeństwo', 'Kolega prosi o kod BLIK przez komunikator — dzwonisz do niego, by potwierdzić.', 1, 'Weryfikacja innym kanałem demaskuje oszusta.'],
    ['Bezpieczeństwo', 'Instalujesz aplikację z nieznanej strony, bo jest „za darmo”.', 0, 'Pobieraj tylko z oficjalnych sklepów.'],
    ['Bezpieczeństwo', 'Zaklejasz kamerkę laptopa, gdy jej nie używasz.', 1, 'Prosty sposób na ochronę prywatności.'],
    ['Bezpieczeństwo', 'Publikujesz zdjęcie biletu z kodem kreskowym.', 0, 'Ktoś może użyć Twojego biletu.'],
    ['Bezpieczeństwo', 'Aktualizujesz system i aplikacje w telefonie.', 1, 'Łatki zamykają luki.'],
    ['Bezpieczeństwo', 'Podajesz w ankiecie „Wygraj iPada” PESEL i adres.', 0, 'Wyłudzanie danych osobowych.'],
    ['Bezpieczeństwo', 'Używasz menedżera haseł z jednym silnym hasłem głównym.', 1, 'Każdy serwis ma inne, losowe hasło.'],
    ['Bezpieczeństwo', 'Logujesz się do banku, wpisując adres samodzielnie lub w aplikacji.', 1, 'Omijasz fałszywe linki.'],
    ['Bezpieczeństwo', 'Odpowiadasz na SMS „dopłać 1,99 zł” klikając link.', 0, 'Klasyczny phishing SMS.'],
    ['Bezpieczeństwo', 'Robisz regularne kopie zapasowe zdjęć na dysk zewnętrzny.', 1, 'Ochrona przed ransomware i awarią.'],
    ['Bezpieczeństwo', 'Udostępniasz w sieci swoją lokalizację na żywo nieznajomym.', 0, 'Zagrożenie dla bezpieczeństwa fizycznego.'],
    ['Bezpieczeństwo', 'Przy płatnościach w sieci sprawdzasz adres strony przed wpisaniem karty.', 1, 'Fałszywe bramki płatności wyglądają jak prawdziwe.'],
    ['Bezpieczeństwo', 'Zostawiasz telefon bez blokady ekranu.', 0, 'Każdy znalazca ma dostęp do wszystkiego.'],
  ];
  const MALWARE = [
    ['Wirus', 'dołącza się do plików i infekuje kolejne'], ['Robak', 'sam rozsyła się przez sieć'], ['Trojan', 'udaje przydatny program, a daje dostęp przestępcy'],
    ['Ransomware', 'szyfruje pliki i żąda okupu'], ['Spyware', 'szpieguje użytkownika'], ['Keylogger', 'zapisuje wciskane klawisze (hasła!)'],
    ['Adware', 'zasypuje reklamami'], ['Phishing', 'podszywanie się, by wyłudzić dane'], ['Smishing', 'phishing przez SMS'],
    ['2FA', 'drugi składnik logowania'], ['Infrastruktura krytyczna', 'energetyka, wodociągi, szpitale, łączność'], ['Kopia zapasowa', 'najlepsza obrona przed ransomware'],
  ];
  const SYMPTOMS = [
    mc('Komputer nagle zwalnia, wentylator wyje, a w procesach jest nieznany program zużywający 90% CPU. Co to może być?', 'Złośliwe oprogramowanie (np. koparka kryptowalut)', ['Normalna praca', 'Za mało tapet', 'Zbyt jasny ekran'], 'Nieznany proces obciążający CPU to typowy objaw.'),
    mc('Na ekranie komunikat: „Twoje pliki są zaszyfrowane. Zapłać 0,1 BTC”. To…', 'ransomware', ['adware', 'robak sieciowy', 'aktualizacja systemu'], 'Szyfruje i żąda okupu.'),
    mc('Przeglądarka ma nowy pasek narzędzi i co chwilę wyskakują reklamy. To najpewniej…', 'adware', ['ransomware', 'keylogger', 'DNS'], 'Adware zasypuje reklamami.'),
    mc('Znajomi dostają z Twojego konta dziwne linki, których nie wysyłałeś. Co robisz najpierw?', 'Zmieniasz hasło i włączasz 2FA', ['Ignorujesz', 'Wysyłasz więcej linków', 'Usuwasz konto znajomych'], 'Ktoś przejął konto.'),
    mc('Najlepsza ochrona przed utratą danych po ataku ransomware to…', 'aktualna kopia zapasowa na innym nośniku', ['zapłacenie okupu', 'wyłączenie monitora', 'kopia na tym samym dysku'], 'Kopia pozwala odtworzyć pliki.'),
    mc('Darmowa „gra” z nieoficjalnej strony po instalacji daje komuś dostęp do komputera. To…', 'trojan', ['robak', 'adware', 'firewall'], 'Koń trojański udaje coś przydatnego.'),
  ];
  const phishPool = () => [...SYMPTOMS,
    mc('Prawdziwa domena w <code>https://bankowo24.pl.weryfikacja.ru/login</code> to…', 'weryfikacja.ru', ['bankowo24.pl', 'login', 'https'], 'Czytaj od prawej, przed pierwszym „/”.'),
    mc('Bank prosi mailem o hasło i kod SMS. Co robisz?', 'Nie podaję — to oszustwo', ['Podaję szybko', 'Podaję tylko hasło', 'Odpisuję z pytaniem'], 'Bank nigdy o to nie prosi.'),
    mc('Załącznik <code>faktura.pdf.exe</code> to…', 'program wykonywalny udający PDF', ['bezpieczny dokument', 'zdjęcie', 'plik tekstowy'], 'Podwójne rozszerzenie.'),
    mc('Kłódka 🔒 przy adresie oznacza, że…', 'połączenie jest szyfrowane (strona może być fałszywa)', ['strona na pewno jest bezpieczna', 'bank sprawdził stronę', 'nie ma wirusów'], 'Oszuści też mają HTTPS.'),
    mc('Najmocniejsze hasło:', '<code>Fioletowy!Kot_jezdzi7</code>', ['<code>Kasia2008</code>', '<code>qwerty123</code>', '<code>haslo1</code>'], 'Długie, różne znaki, bez oczywistych słów.'),
    mc('Podejrzany SMS w Polsce możesz bezpłatnie przekazać na numer…', '8080', ['112', '997', '0800'], 'CERT Polska analizuje SMS-y wysłane na 8080.'),
    mc('„strimfIix.com” to przykład…', 'typosquattingu', ['szyfrowania', 'NAT', 'kopii zapasowej'], 'Podmiana liter.'),
    mc('2FA to…', 'dodatkowy składnik logowania', ['drugie hasło na kartce', 'dwa monitory', 'dwa antywirusy'], 'Np. kod z aplikacji.'),
  ];
  Arena.mission({
    id: 'phishing', sector: 'cyber', icon: '🎣', title: 'Łowca Phishingu',
    tagline: 'Fałszywe maile, SMS-y i strony, hasła i złośliwe programy.',
    nodes: [
      { type: 'lesson', title: 'Czym jest phishing', slides: [0, 1] },
      { type: 'stage', title: 'Skrzynka odbiorcza', icon: '📧', desc: 'Przejrzyj pocztę i wyłap oszustów.', how: ['Klikaj podejrzane elementy, potem werdykt.', 'Werdykt +20, każda pułapka +10, fałszywy alarm −5.'], start: api => mails(api, shuffle(MAILS.filter(m => !m.sms)).slice(0, 5)) },
      { type: 'lesson', title: 'Jak czytać adres strony', slides: [2] },
      { type: 'stage', title: 'Prawdziwy czy podróbka?', icon: '🔗', desc: 'Adresy stron spadają — zdemaskuj fałszywe!', how: ['<b>←</b> Prawdziwy, <b>→</b> Podróbka.', 'Czytaj domenę od prawej, przed pierwszym „/”.'],
        start: api => M.sorter(api, { bins: [{ label: '✔ Prawdziwy', color: '#3dffa0' }, { label: '🎣 Podróbka', color: '#ff4d6d' }], items: urlItems(24), n: 20, speed0: 26, inc: 3.2 }) },
      { type: 'stage', title: 'SMS-y i komunikatory', icon: '💬', desc: 'Oszuści piszą też SMS-y i na czatach.', how: ['Zaznacz podejrzane fragmenty i wydaj werdykt.'], start: api => mails(api, shuffle([...MAILS.filter(m => m.sms), ...shuffle(MAILS.filter(m => !m.sms)).slice(0, 2)])) },
      { type: 'lesson', title: 'Reakcja, hasła i 2FA', slides: [3, 4] },
      { type: 'stage', title: 'Kuźnia haseł', icon: '🔨', desc: 'Pojedynki haseł i wykuwanie własnych fortec.', how: ['Część 1: wskaż silniejsze hasło.', 'Część 2: stwórz hasła spełniające wyzwania — miernik siły pokaże postęp.'], start: passForge },
      { type: 'stage', title: 'Bezpieczny czy ryzykowny?', icon: '🛡️', desc: 'Oceń zachowania w sieci.', how: ['Przeciągnij kartę: <b>→</b> bezpieczne, <b>←</b> ryzykowne.', 'Na każdą kartę masz 12 sekund!'],
        start: api => M.swipe(api, { cards: SAFE, n: 14, labels: ['RYZYKO', 'BEZPIECZNE'], time: 12 }) },
      { type: 'lesson', title: 'Złośliwe oprogramowanie', slides: [5] },
      { type: 'stage', title: 'Laboratorium wirusów', icon: '🦠', desc: 'Rozpoznaj typy zagrożeń i objawy infekcji.', how: ['Runda 1–2: łącz pojęcia w pary.', 'Potem: diagnozy objawów.'],
        start: api => M.match(api, { pairs: MALWARE, per: 6, rounds: 2, time: 55, onDone: () => { api.root.innerHTML = ''; M.quiz(api, SYMPTOMS, { time: 25, label: 'Diagnoza', onDone: () => api.end(MALWARE.length * 10 + SYMPTOMS.length * 10) }); } }) },
      { type: 'boss', title: 'Boss', boss: { name: 'Kraken Phishingu', icon: '🐙', hp: 14, taunt: 'Mam osiem macek i w każdej fałszywy link!', rage: 'Wysyłam milion SMS-ów naraz!', defeat: 'Zdemaskowany… blub…' }, pool: phishPool },
    ],
  });

  /* =================== FAKT CZY MIT =================== */
  const F = (c, t, v, e) => [c, t, v, e];
  const TECH = [
    F('AI', 'Sztuczna inteligencja zawsze podaje prawdziwe informacje.', 0, 'AI może „halucynować”. Weryfikuj w źródłach.'),
    F('AI', 'Modele AI uczą się na ogromnych zbiorach danych.', 1, 'Im lepsze dane, tym lepszy model.'),
    F('AI', 'Rozpoznawanie twarzy w telefonie to przykład AI.', 1, 'Uczenie maszynowe na obrazach.'),
    F('Chmura', 'Chmura obliczeniowa to dane i programy na zdalnych serwerach dostępnych przez Internet.', 1, 'Np. dysk w chmurze, edytor online.'),
    F('Chmura', 'Pliki w chmurze działają bez żadnego dostępu do Internetu.', 0, 'Potrzebujesz połączenia (chyba że masz kopię offline).'),
    F('Druk 3D', 'Drukarka 3D buduje przedmiot warstwa po warstwie.', 1, 'Wytwarzanie przyrostowe.'),
    F('Druk 3D', 'Druk 3D wykorzystuje się w medycynie, np. do protez.', 1, 'Protezy, modele organów, implanty.'),
    F('Robotyka', 'Robot sprzątający to przykład automatyki w domu.', 1, 'Sam reaguje na otoczenie.'),
    F('AR/VR', 'Rozszerzona rzeczywistość (AR) nakłada wirtualne obiekty na obraz rzeczywisty.', 1, 'Filtry, przymierzanie mebli.'),
    F('AR/VR', 'AR i VR to dokładnie to samo.', 0, 'VR przenosi do wirtualnego świata, AR dodaje obiekty do prawdziwego.'),
    F('Deepfake', 'Deepfake to fałszywe nagranie wygenerowane przez AI.', 1, 'Sprawdzaj źródło nagrań.'),
    F('Skutki', 'Rozwój technologii ma wyłącznie pozytywne skutki.', 0, 'Są też negatywne: uzależnienia, dezinformacja, utrata prywatności.'),
    F('Skutki', 'Nadmierne korzystanie z ekranów może szkodzić zdrowiu i snu.', 1, 'Rób przerwy, ogranicz ekrany przed snem.'),
  ];
  const ESERV = [
    F('E-usługi', 'Profil zaufany pozwala potwierdzić tożsamość w urzędzie online.', 1, 'Np. na platformie ePUAP.'),
    F('E-usługi', 'Dziennik elektroniczny to przykład e-usługi.', 1, 'Usługa załatwiana przez Internet.'),
    F('E-usługi', 'E-learning to tylko oglądanie filmów na YouTube.', 0, 'To całe kursy, platformy, webinary, zadania online.'),
    F('Wyszukiwanie', 'Pierwszy wynik w wyszukiwarce jest zawsze najbardziej wiarygodny.', 0, 'Kolejność zależy od SEO i reklam.'),
    F('Wyszukiwanie', 'SEO to działania, by strona była wyżej w wynikach wyszukiwania.', 1, 'Pozycjonowanie.'),
    F('Wyszukiwanie', 'Warto porównać informację w kilku niezależnych źródłach.', 1, 'Tak weryfikujesz fakty.'),
    F('Wyszukiwanie', 'Cudzysłów w wyszukiwarce szuka dokładnie tej frazy.', 1, 'Np. "zasada 5W".'),
    F('E-usługi', 'Bankowość internetowa to e-usługa.', 1, 'Usługa finansowa przez Internet.'),
    F('E-usługi', 'E-zasoby to np. e-booki, bazy wiedzy, filmy edukacyjne.', 1, 'Materiały dostępne w sieci.'),
    F('E-usługi', 'Załatwiając sprawy online nie trzeba dbać o bezpieczeństwo, bo urząd wszystko sprawdzi.', 0, 'Chroń hasła i sprawdzaj adresy stron.'),
  ];
  const ETERMS = [['E-usługa', 'usługa załatwiana przez Internet'], ['E-zasoby', 'materiały dostępne w sieci'], ['E-learning', 'nauka z wykorzystaniem technologii'], ['ePUAP', 'platforma spraw urzędowych'], ['Profil zaufany', 'potwierdzenie tożsamości online'], ['SEO', 'pozycjonowanie strony w wyszukiwarce'], ['Netykieta', 'zasady kultury w sieci'], ['Ślad cyfrowy', 'informacje, które zostawiasz w sieci'], ['Profilowanie', 'automatyczna analiza danych o Tobie'], ['Hejt', 'nienawistne, obraźliwe treści']];
  const CC_Q = [
    mc('Zdjęcie ma licencję <b>CC BY</b>. Chcesz je wstawić do prezentacji. Co musisz zrobić?', 'Podać autora (i licencję)', ['Nic', 'Zapłacić autorowi', 'Nie wolno go użyć'], 'BY = uznanie autorstwa.'),
    mc('Grafika <b>CC BY-ND</b>. Chcesz ją przyciąć i dodać napis. Wolno?', 'Nie — ND zabrania zmian', ['Tak, zawsze', 'Tak, jeśli podasz autora', 'Tylko w weekend'], 'ND = bez utworów zależnych.'),
    mc('Muzyka <b>CC BY-NC</b>. Chcesz jej użyć w płatnej reklamie sklepu. Wolno?', 'Nie — NC to tylko użytek niekomercyjny', ['Tak', 'Tak, jeśli zmienisz tempo', 'Tak, bo to muzyka'], 'NC = non-commercial.'),
    mc('Przerobiłeś rysunek na licencji <b>CC BY-SA</b>. Jak musisz udostępnić swoją wersję?', 'Na tej samej licencji (CC BY-SA)', ['Dowolnie', 'Tylko płatnie', 'Nie wolno udostępniać'], 'SA = na tych samych warunkach.'),
    mc('Zdjęcie oznaczone <b>CC0</b> (domena publiczna). Co możesz?', 'Używać dowolnie, nawet bez podpisu', ['Nic', 'Tylko oglądać', 'Tylko drukować'], 'Autor zrzekł się praw.'),
    mc('Znalazłeś zdjęcie w wyszukiwarce grafik bez informacji o licencji. Co robisz?', 'Szukam źródła i licencji albo wybieram inne', ['Biorę, skoro jest w sieci', 'Wycinam znak wodny', 'Zmieniam nazwę pliku'], 'Brak licencji ≠ zgoda.'),
    mc('Cytujesz 2 zdania z artykułu w referacie. Co musisz zrobić?', 'Oznaczyć cudzysłowem i podać autora oraz źródło', ['Nic', 'Przepisać jako swoje', 'Zmienić kilka słów'], 'Prawo cytatu.'),
    mc('Kiedy utwór jest chroniony prawem autorskim?', 'Od chwili powstania', ['Po rejestracji w urzędzie', 'Gdy ma znak ©', 'Po 70 latach'], 'Ochrona jest automatyczna.'),
    mc('Pokazujesz film rodzinie w domu w ramach…', 'dozwolonego użytku osobistego', ['licencji komercyjnej', 'kradzieży', 'domeny publicznej'], 'Krąg rodziny i przyjaciół.'),
    mc('Kiedy dzieło trafia do domeny publicznej (zwykle)?', '70 lat po śmierci autora', ['Po roku', 'Gdy pojawi się w Internecie', 'Nigdy'], 'Wygasają prawa majątkowe.'),
  ];
  const NETY = [
    ['Piszę WIELKIMI LITERAMI, żeby było mnie widać', 1, 'To krzyk.'], ['Pytam o zgodę przed wrzuceniem zdjęcia kolegi', 0, 'Szanujesz cudzy wizerunek.'], ['Wysyłam ten sam link 20 razy na czacie klasy', 1, 'Spam.'],
    ['Sprawdzam informację, zanim ją udostępnię', 0, 'Walczysz z fake newsami.'], ['Komentuję wygląd kogoś złośliwie, „bo to tylko żart”', 1, 'Hejt rani.'], ['Odpisuję na maila z powitaniem i podpisem', 0, 'Kultura korespondencji.'],
    ['Robię zrzut ekranu z prywatnej rozmowy i pokazuję wszystkim', 1, 'Naruszasz zaufanie i prywatność.'], ['Zgłaszam obraźliwy komentarz moderatorowi', 0, 'Reagujesz właściwie.'], ['Podszywam się pod nauczyciela w grupie, „dla beki”', 1, 'Podszywanie się może być przestępstwem.'],
    ['Piszę na temat, krótko i zrozumiale', 0, 'Szanujesz czas innych.'], ['Wrzucam cudzy rysunek jako swój', 1, 'Łamiesz prawo autorskie.'], ['Bronię osoby, którą ktoś hejtuje', 0, 'Wspierasz i reagujesz.'],
    ['Zakładam fałszywe konto, by komentować anonimowo innych', 1, 'Anonimowość nie zwalnia z odpowiedzialności.'], ['Używam emotikon, by pokazać ton wypowiedzi', 0, 'W tekście nie słychać tonu głosu.'],
  ].map(([t, k, e]) => [t, k, e]);
  const DATA = [
    F('Tożsamość', 'Cyfrowa tożsamość to tylko login i hasło.', 0, 'To wszystko, co o Tobie wiadomo w sieci.'),
    F('Tożsamość', 'Usunięte zdjęcie znika z Internetu na zawsze.', 0, 'Ktoś mógł je skopiować.'),
    F('Tożsamość', 'Przyszły pracodawca może zobaczyć Twoje stare posty.', 1, 'Ślad cyfrowy zostaje latami.'),
    F('Hejt', 'Hejt to „tylko słowa”, więc nie szkodzi.', 0, 'Rani prawdziwych ludzi i bywa przestępstwem.'),
    F('Cyberprzemoc', 'Przy cyberprzemocy warto robić zrzuty ekranu jako dowody.', 1, 'Dowody pomagają w reakcji.'),
    F('Cyberprzemoc', 'Telefon zaufania dla dzieci i młodzieży to 116 111.', 1, 'Bezpłatny i anonimowy.'),
    F('RODO', 'Masz prawo zażądać usunięcia swoich danych z serwisu.', 1, 'Prawo do bycia zapomnianym.'),
    F('RODO', 'Firma może dowolnie sprzedawać Twoje dane bez zgody.', 0, 'Przetwarzanie danych wymaga podstawy prawnej.'),
    F('Profilowanie', 'Reklamy „dziwnie” dopasowane do Ciebie to efekt profilowania.', 1, 'Analiza Twoich kliknięć i zainteresowań.'),
    F('System', 'Sterowniki zwykle działają w trybie jądra.', 1, 'Potrzebują dostępu do sprzętu.'),
    F('System', 'Dysk SSD trzeba regularnie defragmentować.', 0, 'Defragmentacja dotyczy HDD.'),
    F('System', 'Kopia zapasowa na tym samym dysku chroni przed jego awarią.', 0, 'Kopię trzymaj na innym nośniku.'),
    F('Publikowanie', 'Zasada 5W: Kto? Co? Gdzie? Kiedy? Dlaczego?', 1, 'Kompletna informacja.'),
    F('Publikowanie', 'CMS pozwala prowadzić stronę bez pisania kodu.', 1, 'System zarządzania treścią.'),
  ];
  const fmPool = () => [...TECH, ...ESERV, ...DATA].map(c => mc(`<span class="tag">${c[0]}</span><br>${c[1]}`, c[2] ? '✔ FAKT' : '✖ MIT', [c[2] ? '✖ MIT' : '✔ FAKT'], c[3], { keep: false })).concat(CC_Q);
  Arena.mission({
    id: 'faktmit', sector: 'cyber', icon: '🃏', title: 'Fakt czy Mit?',
    tagline: 'Nowe technologie, e-usługi, prawo autorskie, netykieta i Twoje dane.',
    nodes: [
      { type: 'lesson', title: 'Nowe technologie', slides: [0] },
      { type: 'stage', title: 'Talia technologii', icon: '🤖', desc: 'AI, chmura, druk 3D, AR i deepfake.', how: ['Przeciągnij kartę: <b>→</b> FAKT, <b>←</b> MIT.', 'Combo za serię trafień!'], start: api => M.swipe(api, { cards: TECH, n: 12 }) },
      { type: 'lesson', title: 'E-usługi i wyszukiwanie', slides: [1] },
      { type: 'stage', title: 'Talia e-usług', icon: '🏛️', desc: 'E-usługi, wyszukiwanie i wiarygodność.', how: ['Na każdą kartę masz 10 sekund!'], start: api => M.swipe(api, { cards: ESERV, n: 10, time: 10 }) },
      { type: 'stage', title: 'E-słownik', icon: '🔗', desc: 'Połącz pojęcia ze świata e-usług i sieci.', how: ['Pojęcie → znaczenie.'], start: api => M.match(api, { pairs: ETERMS, per: 5, rounds: 2, time: 45 }) },
      { type: 'lesson', title: 'Prawo autorskie', slides: [2] },
      { type: 'stage', title: 'Licencjomat', icon: '©️', desc: 'Czy wolno użyć tego utworu? Rozstrzygnij sytuacje.', how: ['Przeczytaj sytuację i wybierz poprawną odpowiedź.'], start: api => M.quiz(api, shuffle(CC_Q), { time: 30, label: 'Sprawa' }) },
      { type: 'lesson', title: 'Netykieta i tożsamość', slides: [3, 4] },
      { type: 'stage', title: 'Strażnik netykiety', icon: '💬', desc: 'Zachowania w sieci — w porządku czy nie?', how: ['<b>←</b> W porządku, <b>→</b> Nie w porządku.'],
        start: api => M.sorter(api, { bins: [{ label: '🙂 W porządku', color: '#3dffa0' }, { label: '🚫 Nie w porządku', color: '#ff4d6d' }], items: NETY, n: 14, speed0: 32 }) },
      { type: 'lesson', title: 'Powtórka: system', slides: [5] },
      { type: 'stage', title: 'Talia danych', icon: '🗂️', desc: 'Tożsamość, RODO, cyberprzemoc i system.', how: ['Szybkie decyzje — 9 sekund na kartę!'], start: api => M.swipe(api, { cards: DATA, n: 14, time: 9 }) },
      { type: 'boss', title: 'Boss', boss: { name: 'Dezinformator', icon: '🤡', hp: 14, taunt: 'Każdy mój post to prawda! Uwierz mi, udostępnij dalej!', rage: 'Uruchamiam farmę botów!', defeat: 'Zostałem… zweryfikowany…' }, pool: fmPool },
    ],
  });
})();
