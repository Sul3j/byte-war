/* Sektor: Sprzęt i Sieć */
(function () {
  const { h, shuffle, rnd, pick } = Arena.util;
  const M = Arena.M;
  const mc = (q, right, wrongs, explain, extra) => Object.assign({ q, options: [right, ...wrongs], answer: 0, explain }, extra || {});

  /* =================== KONSOLA AGENTA =================== */
  const C = (t, re, a, out, ex, more) => Object.assign({ t, re, a, out, ex }, more || {});
  const FILES = [
    C('Wyświetl zawartość bieżącego katalogu.', /^dir( \/[a-z])?$/, 'dir', ' Katalog: C:\\Users\\agent\n\n2026-11-20  10:12    <DIR>          Dokumenty\n2026-11-21  08:40    <DIR>          Obrazy\n2026-11-24  14:03             2 048 plan.txt', '<b>dir</b> – listuje pliki i katalogi.'),
    C('Wyczyść ekran konsoli.', /^cls$/, 'cls', '', '<b>cls</b> – czyści okno.', { clear: true }),
    C('Przejdź do katalogu <b>Dokumenty</b>.', /^(cd|chdir) dokumenty$/, 'cd Dokumenty', '', '<b>cd</b> – zmienia katalog.', { prompt: p => p.replace(/>$/, '\\Dokumenty>') }),
    C('Utwórz katalog o nazwie <b>projekt</b>.', /^(mkdir|md) projekt$/, 'mkdir projekt', '', '<b>mkdir</b> / <b>md</b> – tworzy katalog.'),
    C('Wejdź do katalogu <b>projekt</b>.', /^(cd|chdir) projekt$/, 'cd projekt', '', '<b>cd nazwa</b> – wchodzi do katalogu.', { prompt: p => p.replace(/>$/, '\\projekt>') }),
    C('Wróć do katalogu nadrzędnego.', /^cd ?\.\.$/, 'cd ..', '', '<b>cd ..</b> – poziom wyżej.', { prompt: p => (p.match(/\\/g) || []).length > 1 ? p.replace(/\\[^\\]+>$/, '>') : p }),
    C('Skopiuj plik <b>a.txt</b> do pliku <b>b.txt</b>.', /^copy a\.txt b\.txt$/, 'copy a.txt b.txt', '        1 plik(ów) skopiowanych.', '<b>copy źródło cel</b> – kopiuje plik.'),
    C('Zmień nazwę pliku <b>stary.txt</b> na <b>nowy.txt</b>.', /^(ren|rename) stary\.txt nowy\.txt$/, 'ren stary.txt nowy.txt', '', '<b>ren</b> – zmienia nazwę.'),
    C('Usuń plik <b>notatki.txt</b>.', /^(del|erase) notatki\.txt$/, 'del notatki.txt', '', '<b>del</b> – usuwa plik (bez kosza!).'),
    C('Wyświetl zawartość pliku <b>info.txt</b>.', /^(type|more) info\.txt$/, 'type info.txt', 'Spotkanie zespołu: piątek, 10:00.', '<b>type</b> – wypisuje plik tekstowy.'),
    C('Wyświetl strukturę katalogów jako drzewo.', /^tree( \/f)?$/, 'tree', 'C:.\n├───Dokumenty\n│   └───projekt\n└───Obrazy', '<b>tree</b> – drzewo katalogów.'),
    C('Wyświetl pomoc do polecenia <b>copy</b>.', /^(help copy|copy \/\?)$/, 'copy /?', 'Kopiuje jeden lub więcej plików w inne miejsce.\nCOPY [/D] [/V] [/N] [/Y | /-Y] źródło [+ źródło] [cel]', '<b>polecenie /?</b> – wbudowana pomoc.'),
  ];
  const SYSNET = [
    C('Wyświetl listę uruchomionych procesów.', /^tasklist$/, 'tasklist', 'Nazwa obrazu        PID   Pamięć\nexplorer.exe       4120   98 304 K\nchrome.exe         6620  212 880 K\nnotepad.exe        7384   14 220 K', '<b>tasklist</b> – lista procesów.'),
    C('Zakończ proces <b>notepad.exe</b>.', /^taskkill (\/f )?\/im notepad\.exe( \/f)?$/, 'taskkill /im notepad.exe', 'SUKCES: Wysłano sygnał zakończenia do "notepad.exe".', '<b>taskkill /im nazwa</b> – kończy proces.'),
    C('Wyświetl nazwę komputera.', /^hostname$/, 'hostname', 'PRACOWNIA-PC07', '<b>hostname</b> – nazwa w sieci.'),
    C('Wyświetl wersję systemu.', /^ver$/, 'ver', 'Microsoft Windows [Wersja 10.0.19045]', '<b>ver</b> – wersja systemu.'),
    C('Wyświetl szczegółowe informacje o systemie (RAM, procesor).', /^systeminfo$/, 'systeminfo', 'Nazwa hosta: PRACOWNIA-PC07\nPamięć fizyczna: 16 384 MB', '<b>systeminfo</b> – podsumowanie systemu.'),
    C('Sprawdź dysk C: pod kątem błędów.', /^chkdsk( c:)?( \/[fr])?$/, 'chkdsk c:', 'Sprawdzanie systemu plików NTFS... Nie znaleziono problemów.', '<b>chkdsk</b> – sprawdza dysk.'),
    C('Sprawdź adres IP, maskę i bramę komputera.', /^ipconfig( \/all)?$/, 'ipconfig', 'Adres IPv4: 192.168.1.24\nMaska podsieci: 255.255.255.0\nBrama domyślna: 192.168.1.1', '<b>ipconfig</b> – konfiguracja sieci.'),
    C('Sprawdź, czy <b>example.com</b> odpowiada.', /^ping (www\.)?example\.com( -[a-z] ?\d+)?$/, 'ping example.com', 'Odpowiedź z 93.184.215.14: czas=18ms TTL=56\nPakiety: Wysłane = 4, Odebrane = 4, Utracone = 0', '<b>ping</b> – test łączności.'),
    C('Prześledź trasę pakietów do <b>example.com</b>.', /^tracert (www\.)?example\.com$/, 'tracert example.com', '  1  <1 ms  192.168.1.1\n  2   8 ms  10.10.0.1\n  3  18 ms  93.184.215.14', '<b>tracert</b> – kolejne routery.'),
    C('Zapytaj DNS o adres IP domeny <b>example.com</b>.', /^nslookup (www\.)?example\.com$/, 'nslookup example.com', 'Nazwa: example.com\nAddress: 93.184.215.14', '<b>nslookup</b> – pytanie do DNS.'),
    C('Wyświetl aktywne połączenia sieciowe.', /^netstat( -[a-z]+)?$/, 'netstat', 'TCP  192.168.1.24:52011  93.184.215.14:443  ESTABLISHED', '<b>netstat</b> – połączenia.'),
  ];
  const RESCUE = [
    C('Komputer kolegi strasznie zwalnia. Sprawdź, jakie <b>procesy</b> działają.', /^tasklist$/, 'tasklist', 'Nazwa obrazu        PID   CPU\nexplorer.exe       4120    2%\n<!> kopacz.exe      6666   97%  <!>\nchrome.exe         6620    1%', 'Znaleziony winowajca: <b>kopacz.exe</b> zużywa 97% procesora!'),
    C('Natychmiast zakończ proces <b>kopacz.exe</b> (wymuś zamknięcie).', /^taskkill (\/f \/im|\/im) kopacz\.exe( \/f)?$/, 'taskkill /f /im kopacz.exe', 'SUKCES: Proces "kopacz.exe" (PID 6666) został zakończony.', 'Proces zakończony. <b>/f</b> wymusza zamknięcie.'),
    C('Sprawdź <b>konfigurację sieci</b> — czy komputer ma poprawny adres?', /^ipconfig( \/all)?$/, 'ipconfig', 'Adres IPv4: 192.168.1.37\nMaska podsieci: 255.255.255.0\nBrama domyślna: 192.168.1.1', 'Adres prywatny 192.168.1.37 — wygląda dobrze.'),
    C('Sprawdź łączność z <b>bramą domyślną 192.168.1.1</b>.', /^ping 192\.168\.1\.1$/, 'ping 192.168.1.1', 'Odpowiedź z 192.168.1.1: czas<1ms TTL=64 (x4)', 'Router odpowiada — sieć lokalna działa.'),
    C('Sprawdź, czy działa <b>DNS</b>: zapytaj o domenę <b>example.com</b>.', /^nslookup (www\.)?example\.com$/, 'nslookup example.com', 'Nazwa: example.com\nAddress: 93.184.215.14', 'DNS tłumaczy nazwy na adresy — działa!'),
    C('Sprawdź <b>dysk C:</b> po ataku.', /^chkdsk( c:)?( \/[fr])?$/, 'chkdsk c:', 'System Windows przeskanował system plików i nie znalazł problemów.', 'Dysk cały.'),
    C('Utwórz katalog <b>kopia</b> na zapasowe pliki.', /^(mkdir|md) kopia$/, 'mkdir kopia', '', 'Katalog gotowy.'),
    C('Skopiuj plik <b>raport.txt</b> do katalogu <b>kopia</b>.', /^copy raport\.txt kopia\\?$/, 'copy raport.txt kopia', '        1 plik(ów) skopiowanych.', 'Kopia zapasowa zrobiona. Tak trzymać!'),
    C('Wyświetl <b>drzewo katalogów</b>, by sprawdzić efekt pracy.', /^tree( \/f)?$/, 'tree', 'C:.\n├───kopia\n└───Dokumenty', 'Misja ratunkowa zakończona! 🎉'),
  ];
  const OS_PRACTICE = [
    ['Codzienna praca na koncie standardowym', 0, 'Ogranicza szkody, gdy złapiesz wirusa.'], ['Instalowanie aktualizacji systemu', 0, 'Łatki zamykają luki bezpieczeństwa.'],
    ['Kopia zapasowa na dysku zewnętrznym', 0, 'Kopia na innym nośniku przetrwa awarię.'], ['Kopia zapasowa na tym samym dysku', 1, 'Awaria dysku zabierze oryginał i kopię.'],
    ['Defragmentacja dysku SSD co tydzień', 1, 'SSD się nie defragmentuje — to tylko zbędne zapisy.'], ['Defragmentacja mocno pofragmentowanego HDD', 0, 'Na HDD to przyspiesza odczyt.'],
    ['Programy z nieznanych stron jako administrator', 1, 'Prosta droga do infekcji.'], ['Przygotowany nośnik awaryjny (pendrive)', 0, 'Pozwala uratować system, który nie startuje.'],
    ['Wyłączony antywirus „bo spowalnia”', 1, 'Brak ochrony przed złośliwym oprogramowaniem.'], ['Wylogowanie się po zajęciach w pracowni', 0, 'Nikt nie skorzysta z Twojego konta.'],
    ['Jedno konto „admin” dla całej klasy', 1, 'Każdy powinien mieć własne konto z ograniczonymi uprawnieniami.'], ['Tryb awaryjny, gdy system nie startuje po instalacji sterownika', 0, 'Minimum sterowników pozwala usunąć problem.'],
    ['Odkładanie aktualizacji w nieskończoność', 1, 'Niezałatane luki to zaproszenie dla atakujących.'], ['Zapisywanie hasła na karteczce przy monitorze', 1, 'Każdy je zobaczy.'],
    ['Sprawdzenie dysku poleceniem chkdsk po awarii prądu', 0, 'Wykrywa błędy systemu plików.'], ['Wyrzucanie pendrive’a bez „bezpiecznego usuwania”', 1, 'Możesz uszkodzić zapisywane dane.'],
    ['Korzystanie z menedżera haseł', 0, 'Bezpieczne, różne hasła bez zapamiętywania.'], ['Wyłączanie komputera przyciskiem w trakcie aktualizacji', 1, 'Może uszkodzić system.'],
  ];
  const OS_PAIRS = [
    ['Sterownik', 'program, przez który system obsługuje urządzenie'], ['Tryb jądra', 'pełny dostęp do sprzętu (np. sterowniki)'], ['Tryb użytkownika', 'zwykłe aplikacje z ograniczonym dostępem'],
    ['NTFS', 'system plików używany przez Windows'], ['Defragmentacja', 'scalanie porozrzucanych fragmentów plików na HDD'], ['Tryb awaryjny', 'start systemu z minimalnym zestawem sterowników'],
    ['Proces', 'uruchomiony program w pamięci'], ['Aktualizacja', 'poprawka łatająca błędy i luki'], ['Nośnik awaryjny', 'pendrive do uruchomienia i naprawy systemu'],
    ['Administrator', 'konto z pełnymi uprawnieniami'], ['Android', 'system operacyjny smartfonów'], ['Linux', 'darmowy system o otwartym kodzie'],
    ['Kopia zapasowa', 'duplikat danych na innym nośniku'], ['System plików', 'sposób zapisu i organizacji danych na dysku'], ['FAT32 / exFAT', 'systemy plików typowe dla pendrive’ów'],
  ];
  const cmdPool = () => {
    const all = [...FILES, ...SYSNET];
    return shuffle(all).slice(0, 16).map(t => {
      const seen = new Set([t.a.split(' ')[0]]);
      const wrong = shuffle(all).filter(x => { const w = x.a.split(' ')[0]; if (seen.has(w)) return false; seen.add(w); return true; }).slice(0, 3)
        .map(x => { const w = x.a.split(' ')[0]; const arg = t.a.split(' ').slice(1).join(' '); return arg ? `${w} ${arg}` : w; });
      return mc(`Którym poleceniem: ${t.t.replace(/<[^>]+>/g, '')}`, `<code>${t.a}</code>`, wrong.map(w => `<code>${w}</code>`), t.ex);
    }).concat([
      mc('W którym trybie działa większość <b>sterowników</b>?', 'trybie jądra', ['trybie użytkownika', 'trybie gościa', 'trybie awaryjnym'], 'Sterowniki potrzebują bezpośredniego dostępu do sprzętu.'),
      mc('Którego dysku <b>nie</b> defragmentujemy?', 'SSD', ['HDD', 'żadnego — wszystkie trzeba', 'dysku sieciowego NTFS'], 'SSD optymalizuje się inaczej (TRIM).'),
      mc('Gdzie przechowywać kopię zapasową?', 'Na innym nośniku lub w chmurze', ['Na tym samym dysku, w innym folderze', 'W koszu', 'W pamięci RAM'], 'Kopia musi przetrwać awarię oryginału.'),
      mc('Co oznacza przełącznik <code>/?</code> przy poleceniu?', 'Wyświetla pomoc', ['Usuwa plik', 'Uruchamia jako administrator', 'Szuka wirusów'], 'polecenie /? – wbudowana pomoc.'),
    ]);
  };
  Arena.mission({
    id: 'konsola', sector: 'sys', icon: '⌨️', title: 'Konsola Agenta',
    tagline: 'System operacyjny od kuchni i polecenia jak u prawdziwego admina.',
    nodes: [
      { type: 'lesson', title: 'System operacyjny', slides: [0, 1] },
      { type: 'stage', title: 'Dobry nawyk czy błąd?', icon: '🧹', desc: 'Karty spadają — oceń, czy to dobra praktyka.', how: ['Karty spadają coraz szybciej.', '<b>←</b> Dobra praktyka, <b>→</b> Zły pomysł (lub kliknij kolumnę).', 'Masz 3 życia. Seria trafień = combo i mnożnik punktów!'],
        start: api => M.sorter(api, { bins: [{ label: '✔ Dobra praktyka', color: '#3dffa0' }, { label: '✖ Zły pomysł', color: '#ff4d6d' }], items: OS_PRACTICE, n: 18 }) },
      { type: 'stage', title: 'Słownik systemu', icon: '🔗', desc: 'Połącz pojęcia z ich znaczeniem.', how: ['Kliknij pojęcie po lewej, a potem jego znaczenie po prawej.', 'Każda runda ma limit czasu — pozostałe sekundy to bonus!'],
        start: api => M.match(api, { pairs: OS_PAIRS, per: 5, rounds: 3, time: 50 }) },
      { type: 'lesson', title: 'Wiersz poleceń i pliki', slides: [2, 3] },
      { type: 'stage', title: 'Pliki i katalogi', icon: '📁', desc: 'Twoje pierwsze polecenia w terminalu.', how: ['Wpisz polecenie i wciśnij <kbd>Enter</kbd>.', '2 próby na zadanie, podpowiedź obniża nagrodę.'],
        start: api => M.terminal(api, { tasks: FILES, time: 300 }) },
      { type: 'lesson', title: 'Procesy i sieć', slides: [4] },
      { type: 'stage', title: 'Diagnosta systemu', icon: '🩺', desc: 'Procesy, informacje o systemie i sieć.', how: ['Wykonuj zadania diagnostyczne w terminalu.', 'Polecenia sieciowe: ipconfig, ping, tracert, nslookup, netstat.'],
        start: api => M.terminal(api, { tasks: shuffle(SYSNET), time: 300 }) },
      { type: 'stage', title: 'Akcja ratunkowa', icon: '🚨', desc: 'Komputer kolegi został zainfekowany koparką kryptowalut. Uratuj go!', how: ['To fabuła: każde polecenie odkrywa kolejny trop.', 'Działaj krok po kroku jak prawdziwy technik.'],
        start: api => M.terminal(api, { tasks: RESCUE, time: 300, story: '🚨 ZGŁOSZENIE: „Komputer w sali 12 strasznie się grzeje i zwalnia. Wentylator wyje!” — Wchodzisz do akcji.' }) },
      { type: 'boss', title: 'Boss', boss: { name: 'Demon Procesów', icon: '👹', hp: 12, taunt: 'Zajmę 100% procesora i nigdy mnie nie zamkniesz!', rage: 'Uruchamiam tysiąc procesów potomnych!', defeat: 'taskkill… mnie… pokonał…' }, pool: cmdPool },
    ],
  });

  /* =================== STRAŻNIK SIECI =================== */
  const RANGE = [
    ['Słuchawki Bluetooth + telefon', 0], ['Smartwatch połączony z telefonem', 0], ['Mysz bezprzewodowa i laptop', 0], ['Opaska sportowa i smartfon', 0],
    ['Komputery w szkolnej pracowni', 1], ['Wi-Fi w Twoim mieszkaniu', 1], ['Drukarka sieciowa w biurze', 1], ['Sieć w jednym budynku firmy', 1], ['Konsole w sieci domowej', 1],
    ['Sieć łącząca szkoły w mieście', 2], ['Miejski system monitoringu', 2], ['Sieć urzędów jednego miasta', 2], ['Kampus uczelni w kilku dzielnicach', 2],
    ['Internet', 3], ['Sieć oddziałów banku w całym kraju', 3], ['Połączenie biur w Polsce i Japonii', 3], ['Sieć firmy na trzech kontynentach', 3],
  ].map(([t, k]) => [t, k, ['PAN — zasięg kilku metrów.', 'LAN — jeden budynek.', 'MAN — obszar miasta.', 'WAN — kraje i kontynenty.'][k]]);
  const NET_PAIRS = [
    ['Host', 'każde urządzenie z adresem IP'], ['Switch', 'łączy urządzenia w jednej sieci lokalnej'], ['Router', 'łączy różne sieci i trasuje pakiety'],
    ['Punkt dostępowy', 'tworzy sieć Wi-Fi'], ['Brama domyślna', 'adres do wysyłania danych poza sieć lokalną'], ['Pakiet', 'porcja danych z adresem nadawcy i odbiorcy'],
    ['Protokół', 'zbiór reguł komunikacji'], ['DNS', 'zamienia nazwę domeny na adres IP'], ['DHCP', 'automatycznie przydziela adresy IP'],
    ['NAT', 'wiele adresów prywatnych za jednym publicznym'], ['Adres publiczny', 'adres widoczny w Internecie'], ['Maska podsieci', 'oddziela część sieci od części hosta'],
    ['Ping', 'opóźnienie — czas odpowiedzi'], ['Mb/s', 'jednostka prędkości łącza'], ['Broadcast', 'adres rozgłoszeniowy — do wszystkich w sieci'],
  ];
  function ipItems(n = 22) {
    const out = [];
    const priv = () => pick([() => `10.${rnd(0, 255)}.${rnd(0, 255)}.${rnd(1, 254)}`, () => `192.168.${rnd(0, 255)}.${rnd(1, 254)}`, () => `172.${rnd(16, 31)}.${rnd(0, 255)}.${rnd(1, 254)}`])();
    const pub = () => { let a; do { a = rnd(1, 223); } while (a === 10 || a === 127 || a === 172 || a === 192); return `${a}.${rnd(0, 255)}.${rnd(0, 255)}.${rnd(1, 254)}`; };
    const bad = () => pick([() => `${rnd(256, 320)}.${rnd(0, 255)}.1.${rnd(1, 99)}`, () => `192.168.${rnd(1, 9)}`, () => `10.0.${rnd(0, 9)}.${rnd(256, 999)}`, () => `${rnd(1, 200)}.${rnd(1, 200)}.${rnd(1, 200)}.${rnd(1, 200)}.${rnd(1, 9)}`, () => `192.168.1.-${rnd(1, 9)}`, () => `172.16.a${rnd(1, 9)}.1`])();
    for (let i = 0; i < n; i++) {
      const k = i % 3; const ip = [bad, priv, pub][k]();
      out.push([ip, k, ['Błędny: oktety muszą być 4 i mieć wartości 0–255.', 'Prywatny: 10.x, 172.16–31.x albo 192.168.x.', 'Publiczny: poprawny i spoza pul prywatnych.'][k]]);
    }
    return out;
  }
  function subnetQs() {
    const qs = [];
    for (let i = 0; i < 4; i++) { const p = rnd(24, 30); qs.push({ q: `Ile <b>hostów</b> zmieści się w sieci <b>/${p}</b>?`, input: true, answer: 2 ** (32 - p) - 2, explain: `2<sup>${32 - p}</sup> − 2 = ${2 ** (32 - p) - 2}` }); }
    for (let i = 0; i < 3; i++) { const p = rnd(25, 30); qs.push({ q: `Jaki jest <b>ostatni oktet</b> maski <b>/${p}</b>? (255.255.255.?)`, input: true, answer: 256 - 2 ** (32 - p), explain: `${'1'.repeat(p - 24)}${'0'.repeat(32 - p)}₂ = ${256 - 2 ** (32 - p)}` }); }
    const need = pick([[50, 26], [100, 25], [20, 27], [12, 28], [5, 29], [200, 24], [30, 27], [60, 26]]);
    qs.push({ q: `Potrzebujesz sieci na <b>${need[0]}</b> komputerów. Jaki <b>najmniejszy</b> prefiks wystarczy? (wpisz liczbę, np. 26)`, input: true, answer: need[1], explain: `/${need[1]} daje ${2 ** (32 - need[1]) - 2} hostów, a /${need[1] + 1} tylko ${2 ** (31 - need[1]) - 2}.` });
    const last = pick([128, 192, 224, 240]); const p = 24 + [128, 192, 224, 240].indexOf(last) + 1;
    qs.push({ q: `Maska <b>255.255.255.${last}</b> to prefiks /?`, input: true, answer: p, explain: `${last} = ${last.toString(2)}₂ → ${p - 24} jedynki + 24 = /${p}` });
    qs.push(mc('Ile bitów ma adres IPv4?', '32', ['8', '16', '64'], '4 oktety × 8 bitów = 32.'));
    return shuffle(qs);
  }
  const LAYERS = [
    ['HTTP', 0], ['HTTPS', 0], ['DNS', 0], ['FTP', 0], ['SMTP (wysyłanie poczty)', 0], ['Przeglądarka pobiera stronę WWW', 0],
    ['TCP', 1], ['UDP', 1], ['Gwarancja dostarczenia danych w kolejności', 1], ['Szybka transmisja bez potwierdzeń (gry, wideo)', 1], ['Porty (np. 443)', 1],
    ['IP', 2], ['ICMP (ping)', 2], ['Trasowanie pakietów przez routery', 2], ['Adres IP odbiorcy', 2],
    ['Ethernet', 3], ['Wi-Fi', 3], ['Kabel sieciowy i sygnały elektryczne', 3], ['Adres MAC karty sieciowej', 3],
  ].map(([t, k]) => [t, k, ['Warstwa aplikacji — usługi dla programów.', 'Warstwa transportowa — TCP/UDP.', 'Warstwa internetowa — adresowanie IP.', 'Warstwa dostępu do sieci — fizyczne przesyłanie.'][k]]);
  const DIAG = [
    mc('Test pokazał: pobieranie 300 Mb/s, ping 180 ms. W grach online laguje. Co jest winne?', 'Wysoki ping (opóźnienie)', ['Za szybkie pobieranie', 'Za mało RAM-u', 'Zła maska'], 'W grach liczy się małe opóźnienie (ping).'),
    mc('Wideorozmowa się zacina, a pobieranie jest szybkie. Który parametr sprawdzisz?', 'Prędkość wysyłania (upload)', ['Rozmiar dysku', 'Pobieranie', 'Wersję systemu'], 'Wysyłasz obraz z kamery — liczy się upload.'),
    mc('Strony nie działają po nazwie, ale <code>ping 93.184.215.14</code> działa. Co nie działa?', 'DNS', ['Kabel sieciowy', 'Router', 'Karta graficzna'], 'Adres IP działa, nazwa nie → problem z DNS.'),
    mc('Komputer dostał adres 169.254.x.x zamiast 192.168.1.x. Która usługa zawiodła?', 'DHCP', ['DNS', 'NAT', 'HTTP'], 'Gdy DHCP nie odpowie, Windows nadaje sobie adres 169.254.x.x.'),
    mc('Łącze 80 Mb/s. Ile mniej więcej MB pobierzesz w sekundę?', '10 MB', ['80 MB', '8 MB', '640 MB'], '80 Mb/s ÷ 8 = 10 MB/s.'),
    mc('Którym poleceniem sprawdzisz, na którym routerze „gubią się” pakiety?', '<code>tracert</code>', ['<code>dir</code>', '<code>ver</code>', '<code>ipconfig</code>'], 'tracert pokazuje kolejne przeskoki.'),
    mc('Ile urządzeń w domu może korzystać z Internetu przez NAT na jednym adresie publicznym?', 'Wiele', ['Tylko jedno', 'Maksymalnie dwa', 'Żadne'], 'NAT tłumaczy wiele prywatnych adresów na jeden publiczny.'),
    mc('Który adres to typowa brama domyślna w domu?', '192.168.1.1', ['255.255.255.0', '8.8.8.8', '127.0.0.1'], 'Zwykle adres routera w sieci lokalnej.'),
    mc('Telefon widzi Wi-Fi, ale laptop podłączony kablem nie ma sieci. Co sprawdzisz najpierw?', 'Kabel i port switcha/routera', ['Kartę dźwiękową', 'Wersję przeglądarki', 'Monitor'], 'Problem dotyczy połączenia przewodowego — warstwy dostępu do sieci.'),
    mc('Który z wyników jest najlepszy do gier online?', 'ping 8 ms', ['ping 250 ms', 'ping 90 ms', 'ping 1200 ms'], 'Im mniejszy ping, tym mniejsze opóźnienia.'),
  ];
  const NET_Q = [
    mc('Urządzenie łączące różne sieci i wybierające trasę pakietów to…', 'Router', ['Switch', 'Karta graficzna', 'Repeater'], 'Router trasuje pakiety między sieciami.'),
    mc('Która usługa zamienia nazwę domeny na adres IP?', 'DNS', ['DHCP', 'NAT', 'FTP'], 'DNS — książka telefoniczna Internetu.'),
    mc('Która usługa automatycznie przydziela adresy IP?', 'DHCP', ['DNS', 'HTTP', 'SMTP'], 'DHCP nadaje IP, maskę, bramę i DNS.'),
    mc('Sieć w jednym budynku to…', 'LAN', ['WAN', 'MAN', 'PAN'], 'LAN — Local Area Network.'),
    mc('Internet to sieć typu…', 'WAN', ['LAN', 'PAN', 'MAN'], 'Największa sieć rozległa.'),
    mc('Który adres jest poprawnym IPv4?', '192.168.1.10', ['256.10.1.1', '192.168.1', '10.0.0.300'], 'Oktety 0–255, cztery liczby.'),
    mc('Który adres jest prywatny?', '192.168.0.15', ['8.8.8.8', '93.184.215.14', '212.77.98.9'], 'Pule prywatne: 10.x, 172.16–31.x, 192.168.x.'),
    mc('TCP i UDP to protokoły warstwy…', 'transportowej', ['aplikacji', 'internetowej', 'dostępu do sieci'], 'Warstwa transportowa.'),
    mc('HTTP działa w warstwie…', 'aplikacji', ['transportowej', 'internetowej', 'dostępu do sieci'], 'Usługi dla programów.'),
    mc('Ile hostów ma sieć /24?', '254', ['256', '255', '128'], '2⁸ − 2 = 254.'),
    mc('Ile hostów ma sieć /30?', '2', ['4', '0', '6'], '2² − 2 = 2.'),
    mc('Maska /26 to…', '255.255.255.192', ['255.255.255.128', '255.255.255.224', '255.255.255.0'], '11000000₂ = 192.'),
    mc('NAT pozwala…', 'wielu urządzeniom używać jednego publicznego IP', ['szyfrować hasła', 'przyspieszyć dysk', 'zamieniać nazwy na IP'], 'Network Address Translation.'),
    mc('Ping mierzy…', 'opóźnienie', ['prędkość pobierania', 'liczbę hostów', 'pojemność dysku'], 'Czas odpowiedzi w ms.'),
    mc('Protokół to…', 'zbiór reguł komunikacji', ['kabel sieciowy', 'antywirus', 'typ dysku'], 'Wspólny „język” urządzeń.'),
  ];
  Arena.mission({
    id: 'siec', sector: 'sys', icon: '📡', title: 'Strażnik Sieci',
    tagline: 'Rodzaje sieci, adresy IP, maski, warstwy TCP/IP i diagnostyka.',
    nodes: [
      { type: 'lesson', title: 'Rodzaje sieci i urządzenia', slides: [0, 1] },
      { type: 'stage', title: 'Zasięg sieci', icon: '📶', desc: 'Przydziel przykłady do PAN, LAN, MAN i WAN.', how: ['Klikaj kolumnę lub klawisze <kbd>1</kbd>–<kbd>4</kbd>.', 'Karty spadają coraz szybciej!'],
        start: api => M.sorter(api, { bins: [{ label: 'PAN', color: '#ff3df2' }, { label: 'LAN', color: '#22e4ff' }, { label: 'MAN', color: '#ffd23f' }, { label: 'WAN', color: '#9dff4a' }], items: RANGE, n: 17, speed0: 34 }) },
      { type: 'stage', title: 'Słownik sieciowca', icon: '🔗', desc: 'Połącz pojęcia z definicjami.', how: ['Pojęcie po lewej → znaczenie po prawej.', 'Pozostały czas rundy to bonus.'], start: api => M.match(api, { pairs: NET_PAIRS, per: 5, rounds: 3, time: 50 }) },
      { type: 'lesson', title: 'Adresy IP i usługi', slides: [2] },
      { type: 'stage', title: 'Skaner adresów', icon: '🔎', desc: 'Adresy IP lecą z sieci — rozpoznaj błędne, prywatne i publiczne.', how: ['<kbd>1</kbd> Błędny, <kbd>2</kbd> Prywatny, <kbd>3</kbd> Publiczny.', 'Pamiętaj o pulach: 10.x, 172.16–31.x, 192.168.x.'],
        start: api => M.sorter(api, { bins: [{ label: '⛔ Błędny', color: '#ff4d6d' }, { label: '🏠 Prywatny', color: '#22e4ff' }, { label: '🌍 Publiczny', color: '#9dff4a' }], items: ipItems(24), n: 21, speed0: 30 }) },
      { type: 'lesson', title: 'Maska podsieci', slides: [3] },
      { type: 'stage', title: 'Kalkulator podsieci', icon: '🧮', desc: 'Liczenie hostów i masek — bez kalkulatora!', how: ['Wpisuj liczby i zatwierdzaj <kbd>Enter</kbd>.', 'Wzór: hosty = 2<sup>32−n</sup> − 2.'], start: api => M.quiz(api, subnetQs(), { time: 45, label: 'Zadanie' }) },
      { type: 'lesson', title: 'Model TCP/IP i testy łącza', slides: [4, 5] },
      { type: 'stage', title: 'Stos protokołów', icon: '🥞', desc: 'Przydziel protokoły i zadania do warstw TCP/IP.', how: ['<kbd>1</kbd> Aplikacji, <kbd>2</kbd> Transportowa, <kbd>3</kbd> Internetowa, <kbd>4</kbd> Dostępu do sieci.'],
        start: api => M.sorter(api, { bins: [{ label: 'Aplikacji', color: '#ff3df2' }, { label: 'Transportowa', color: '#ffd23f' }, { label: 'Internetowa', color: '#22e4ff' }, { label: 'Dostępu', color: '#9dff4a' }], items: LAYERS, n: 18, speed0: 30 }) },
      { type: 'stage', title: 'Serwisant sieci', icon: '🛠️', desc: 'Zgłoszenia użytkowników — znajdź przyczynę problemu.', how: ['Przeczytaj objaw i wybierz diagnozę.'], start: api => M.quiz(api, shuffle(DIAG), { time: 30, label: 'Zgłoszenie' }) },
      { type: 'boss', title: 'Boss', boss: { name: 'Hydra Botnetu', icon: '🐉', hp: 14, taunt: 'Moje głowy siedzą w tysiącu komputerów. Zgubisz się w tej sieci!', rage: 'Odcinasz głowę — wyrastają dwie!', defeat: 'Moje… pakiety… zgubione…' }, pool: () => [...NET_Q, ...subnetQs().filter(q => !q.input), ...DIAG.slice(0, 5)] },
    ],
  });
})();
