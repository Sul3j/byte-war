/* Akademia — lekcje przed misjami */
(function () {
  const { esc } = Arena.util;
  const T = (head, rows) => `<div class="ls-table-wrap"><table class="ls-table"><tr>${head.map(x => `<th>${x}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
  const K = t => `<div class="key">${t}</div>`;
  const TIP = t => `<div class="tip">${t}</div>`;
  const W = t => `<div class="warn">${t}</div>`;
  const G = (...cells) => `<div class="ls-grid">${cells.map(c => `<div class="ls-card">${c}</div>`).join('')}</div>`;
  const C = lines => `<div class="code">${lines.map((l, i) => `<div class="ln"><span class="n">${i + 1}</span><span>${Arena.hl(l)}</span></div>`).join('')}</div>`;
  const HT = lines => `<div class="code">${lines.map((l, i) => `<div class="ln"><span class="n">${i + 1}</span><span>${esc(l).replace(/(&lt;\/?[a-zA-Z!][^&]*?&gt;)/g, '<span class="tk-tag">$1</span>').replace(/(&quot;[^&]*&quot;)/g, '<span class="tk-str">$1</span>')}</span></div>`).join('')}</div>`;
  const sw = c => `<span class="sw" style="background:${c}"></span>`;

  Arena.lessons = {

    /* ================= KONSOLA ================= */
    konsola: [
      { t: 'System operacyjny — szef komputera', h: `
        <p><b>System operacyjny</b> (OS) to program, który uruchamia się jako pierwszy i zarządza całym komputerem. Bez niego nie uruchomisz żadnej aplikacji.</p>
        ${G('<b>Co robi system?</b><ul><li>zarządza procesorem i pamięcią RAM</li><li>obsługuje pliki i dyski</li><li>uruchamia i zamyka programy (procesy)</li><li>obsługuje urządzenia przez <b>sterowniki</b></li><li>pilnuje kont użytkowników i uprawnień</li></ul>',
            '<b>Przykłady</b><ul><li>komputery: Windows, Linux (np. Ubuntu), macOS</li><li>telefony: Android, iOS</li><li>serwery: najczęściej Linux</li></ul>')}
        ${K('System pracuje w dwóch trybach: <b>trybie jądra</b> (pełny dostęp do sprzętu — tu działa większość <b>sterowników</b>) i <b>trybie użytkownika</b> (zwykłe aplikacje, z ograniczonym dostępem).')}` },
      { t: 'Konta, bezpieczeństwo i porządek w systemie', h: `
        ${T(['Pojęcie', 'O co chodzi'], [
          ['Konto standardowe vs administrator', 'Na co dzień pracuj na <b>zwykłym koncie</b>. Administrator może instalować programy i zmieniać system — złośliwy program uruchomiony na takim koncie też to może.'],
          ['Aktualizacje', 'Łatają luki bezpieczeństwa. Instaluj je regularnie (system i programy).'],
          ['Kopia zapasowa', 'Trzymaj ją na <b>innym nośniku</b> (dysk zewnętrzny, chmura) — kopia na tym samym dysku zginie razem z nim.'],
          ['Nośnik awaryjny', 'Pendrive, z którego uruchomisz i naprawisz komputer, gdy system nie startuje.'],
          ['Tryb awaryjny', 'Start Windows z minimalnym zestawem sterowników — pomaga usunąć problem (Shift + Uruchom ponownie → Rozwiązywanie problemów).'],
          ['System plików', 'Sposób zapisu danych na dysku, np. <b>NTFS</b> (Windows), FAT32/exFAT (pendrive’y), ext4 (Linux).'],
          ['Defragmentacja', 'Układa porozrzucane fragmenty plików na dysku <b>HDD</b>. Dysków <b>SSD</b> się nie defragmentuje (system optymalizuje je poleceniem TRIM).'],
        ])}
        ${W('W pracowni: nie instaluj programów z nieznanych źródeł, nie zostawiaj zalogowanego konta i zawsze się wylogowuj.')}` },
      { t: 'Wiersz poleceń — jak to działa?', h: `
        <p>Zamiast klikać, możesz wydawać systemowi polecenia tekstowe. Uruchomisz je klawiszami <kbd>Win</kbd> + <kbd>R</kbd> → wpisz <code>cmd</code> → <kbd>Enter</kbd>.</p>
        <div class="ls-big">C:\\Users\\agent&gt; <b>polecenie</b> argument /przełącznik</div>
        <ul>
          <li><code>C:\\Users\\agent&gt;</code> — <b>znak zachęty</b>: pokazuje, w którym katalogu jesteś.</li>
          <li><b>polecenie</b> — co ma się stać, np. <code>dir</code>.</li>
          <li><b>argument</b> — na czym działamy, np. nazwa pliku.</li>
          <li><b>przełącznik</b> (opcja) — zaczyna się od <code>/</code>, np. <code>ipconfig /all</code>.</li>
        </ul>
        ${K('Każde polecenie ma wbudowaną pomoc: <code>polecenie /?</code>, np. <code>dir /?</code>. Wielkość liter nie ma znaczenia: <code>DIR</code> = <code>dir</code>.')}` },
      { t: 'Pliki i katalogi', h: `
        ${T(['Polecenie', 'Co robi', 'Przykład'], [
          ['<code>dir</code>', 'pokazuje zawartość katalogu', '<code>dir</code>'],
          ['<code>cd</code>', 'przechodzi do katalogu', '<code>cd Dokumenty</code>'],
          ['<code>cd ..</code>', 'wraca o poziom wyżej (do katalogu nadrzędnego)', '<code>cd ..</code>'],
          ['<code>mkdir</code> / <code>md</code>', 'tworzy katalog', '<code>mkdir projekt</code>'],
          ['<code>del</code>', 'usuwa plik (bez kosza!)', '<code>del notatki.txt</code>'],
          ['<code>copy</code>', 'kopiuje plik', '<code>copy a.txt b.txt</code>'],
          ['<code>ren</code>', 'zmienia nazwę', '<code>ren stary.txt nowy.txt</code>'],
          ['<code>type</code>', 'wypisuje zawartość pliku tekstowego', '<code>type info.txt</code>'],
          ['<code>tree</code>', 'rysuje drzewo katalogów', '<code>tree</code>'],
          ['<code>cls</code>', 'czyści ekran', '<code>cls</code>'],
        ])}
        ${TIP('Skrót do zapamiętania: <b>m</b>ake <b>dir</b>ectory = mkdir, <b>c</b>hange <b>d</b>irectory = cd, <b>del</b>ete = del, <b>ren</b>ame = ren.')}` },
      { t: 'Procesy, system i sieć', h: `
        <h3>⚙️ Procesy i informacje o systemie</h3>
        ${T(['Polecenie', 'Co robi'], [
          ['<code>tasklist</code>', 'lista uruchomionych procesów (jak Menedżer zadań)'],
          ['<code>taskkill /im notepad.exe</code>', 'kończy proces o podanej nazwie (<code>/f</code> — wymusza)'],
          ['<code>systeminfo</code>', 'szczegóły systemu: wersja, RAM, procesor, aktualizacje'],
          ['<code>hostname</code>', 'nazwa komputera'], ['<code>ver</code>', 'wersja Windows'],
          ['<code>chkdsk c:</code>', 'sprawdza dysk i system plików'],
        ])}
        <h3>🌐 Diagnostyka sieci</h3>
        ${T(['Polecenie', 'Co robi'], [
          ['<code>ipconfig</code>', 'adres IP, maska podsieci, brama domyślna (<code>/all</code> — także MAC i DNS)'],
          ['<code>ping example.com</code>', 'czy host odpowiada i jak szybko'],
          ['<code>tracert example.com</code>', 'przez jakie routery idą pakiety'],
          ['<code>nslookup example.com</code>', 'pyta serwer DNS o adres IP domeny'],
          ['<code>netstat</code>', 'aktywne połączenia sieciowe'],
        ])}` },
    ],

    /* ================= SIEĆ ================= */
    siec: [
      { t: 'Sieć komputerowa i jej rodzaje', h: `
        <p><b>Sieć komputerowa</b> to urządzenia połączone ze sobą, aby wymieniać dane i współdzielić zasoby (Internet, drukarki, pliki). Urządzenia „rozmawiają” według <b>protokołów</b> — wspólnych reguł komunikacji (np. HTTP, TCP, IP).</p>
        ${T(['Skrót', 'Nazwa', 'Zasięg', 'Przykład'], [
          ['<b>PAN</b>', 'Personal Area Network', 'kilka metrów', 'telefon + słuchawki Bluetooth'],
          ['<b>LAN</b>', 'Local Area Network', 'budynek', 'sieć w domu, pracownia szkolna'],
          ['<b>MAN</b>', 'Metropolitan Area Network', 'miasto', 'sieć urzędów i szkół w mieście'],
          ['<b>WAN</b>', 'Wide Area Network', 'kraje, kontynenty', '<b>Internet</b>'],
        ])}
        ${K('Kolejność od najmniejszej: <b>PAN → LAN → MAN → WAN</b>.')}` },
      { t: 'Urządzenia w sieci', h: `
        ${T(['Pojęcie', 'Rola'], [
          ['<b>Host</b>', 'każde urządzenie z adresem IP: komputer, telefon, drukarka, konsola'],
          ['<b>Switch</b> (przełącznik)', 'łączy urządzenia w obrębie <b>jednej</b> sieci lokalnej'],
          ['<b>Router</b>', 'łączy <b>różne</b> sieci i wybiera trasę dla pakietów (np. Twoja sieć ↔ Internet)'],
          ['<b>Punkt dostępowy</b> (AP)', 'tworzy sieć bezprzewodową Wi-Fi'],
          ['<b>Brama domyślna</b>', 'adres, przez który host wysyła dane <b>poza</b> sieć lokalną — zwykle adres routera, np. 192.168.1.1'],
        ])}
        <p>W domu zwykle jedno pudełko („router Wi-Fi”) jest jednocześnie routerem, switchem i punktem dostępowym.</p>
        ${TIP('Dane w sieci podróżują w małych porcjach zwanych <b>pakietami</b>. Każdy pakiet ma adres nadawcy i odbiorcy — jak koperta.')}` },
      { t: 'Adres IP, DNS, DHCP i NAT', h: `
        <p>Adres <b>IPv4</b> to 4 liczby od <b>0 do 255</b> (oktety) oddzielone kropkami: <code>192.168.1.24</code>. Każda liczba to 8 bitów, cały adres — 32 bity.</p>
        ${G('<b>Adresy prywatne</b> (wewnątrz sieci lokalnych):<ul><li>10.x.x.x</li><li>172.16.x.x – 172.31.x.x</li><li>192.168.x.x</li></ul>', '<b>Adres publiczny</b> — widoczny w Internecie, dostaje go Twój router od dostawcy Internetu.')}
        ${T(['Usługa', 'Co robi'], [
          ['<b>DNS</b>', 'zamienia nazwę domeny na adres IP (example.com → 93.184.215.14) — „książka telefoniczna Internetu”'],
          ['<b>DHCP</b>', 'automatycznie przydziela urządzeniom adres IP, maskę, bramę i DNS'],
          ['<b>NAT</b>', 'pozwala wielu urządzeniom z adresami prywatnymi korzystać z <b>jednego publicznego</b> adresu routera'],
        ])}
        ${W('Adres <code>256.10.1.1</code> jest błędny — oktet nie może przekroczyć 255!')}` },
      { t: 'Maska podsieci i liczenie hostów', h: `
        <p><b>Maska</b> mówi, która część adresu IP oznacza <b>sieć</b>, a która <b>hosta</b>. Zapis <b>/24</b> oznacza 24 jedynki na początku maski:</p>
        <div class="ls-big">/24 = 11111111.11111111.11111111.00000000 = <b>255.255.255.0</b></div>
        <p>Na hosty zostaje <b>32 − n</b> bitów. Dwa adresy są zarezerwowane: <b>adres sieci</b> (same zera) i <b>adres rozgłoszeniowy</b> (broadcast, same jedynki).</p>
        <div class="ls-big">liczba hostów = <b>2<sup>32 − n</sup> − 2</b></div>
        ${T(['Prefiks', 'Maska', 'Bity hosta', 'Adresów', 'Hostów'], [
          ['/24', '255.255.255.0', '8', '256', '<b>254</b>'], ['/25', '255.255.255.128', '7', '128', '<b>126</b>'],
          ['/26', '255.255.255.192', '6', '64', '<b>62</b>'], ['/27', '255.255.255.224', '5', '32', '<b>30</b>'],
          ['/28', '255.255.255.240', '4', '16', '<b>14</b>'], ['/29', '255.255.255.248', '3', '8', '<b>6</b>'],
          ['/30', '255.255.255.252', '2', '4', '<b>2</b>'],
        ])}
        ${K('Przykład: /27 → 32 − 27 = 5 bitów → 2⁵ = 32 → 32 − 2 = <b>30 hostów</b>. Ostatni oktet maski = 256 − 32 = <b>224</b>.')}` },
      { t: 'Model warstwowy TCP/IP', h: `
        <p>Komunikację w sieci dzieli się na warstwy. Każda warstwa ma swoje zadanie i swoje protokoły.</p>
        ${T(['Warstwa', 'Zadanie', 'Przykładowe protokoły'], [
          ['4. <b>Aplikacji</b>', 'usługi dla programów', 'HTTP/HTTPS (WWW), DNS, FTP, SMTP (poczta)'],
          ['3. <b>Transportowa</b>', 'dostarczenie danych między programami', '<b>TCP</b> (pewny, z potwierdzeniami), <b>UDP</b> (szybki, bez gwarancji — gry, wideo)'],
          ['2. <b>Internetowa</b>', 'adresowanie i trasowanie pakietów', '<b>IP</b>, ICMP (ping)'],
          ['1. <b>Dostępu do sieci</b>', 'fizyczne przesłanie bitów', 'Ethernet, Wi-Fi'],
        ])}
        ${K('Z góry na dół: <b>A</b>plikacji → <b>T</b>ransportowa → <b>I</b>nternetowa → <b>D</b>ostępu. HTTP i DNS = aplikacji, TCP i UDP = transportowa, IP = internetowa.')}` },
      { t: 'Test prędkości łącza', h: `
        ${T(['Wynik', 'Znaczenie', 'Lepiej, gdy…'], [
          ['<b>Pobieranie</b> (download), np. 300 Mb/s', 'jak szybko dane trafiają do Ciebie (filmy, strony)', 'więcej'],
          ['<b>Wysyłanie</b> (upload), np. 50 Mb/s', 'jak szybko wysyłasz (wideorozmowy, wrzucanie plików)', 'więcej'],
          ['<b>Ping</b> (opóźnienie), np. 12 ms', 'czas „podróży” pakietu tam i z powrotem', '<b>mniej</b> (ważne w grach online)'],
        ])}
        ${W('Prędkość łącza podaje się w <b>megabitach</b> na sekundę (Mb/s), a rozmiar plików zwykle w <b>megabajtach</b> (MB). 1 bajt = 8 bitów, więc łącze 80 Mb/s pobiera ok. 10 MB na sekundę.')}` },
    ],

    /* ================= PIKSEL ================= */
    piksel: [
      { t: 'Grafika rastrowa — świat pikseli', h: `
        <p>Obraz <b>rastrowy</b> (bitmapa) to siatka malutkich kwadratów — <b>pikseli</b>. Każdy piksel ma jeden kolor. Zdjęcie 1920 × 1080 to ponad 2 miliony pikseli.</p>
        ${G('<b>Zalety</b><ul><li>świetny do zdjęć i realistycznych obrazów</li><li>płynne przejścia kolorów, cienie, tekstury</li></ul>', '<b>Wady</b><ul><li>po powiększeniu pojawiają się „schodki” (<b>pikseloza</b>)</li><li>duże pliki przy wysokiej rozdzielczości</li></ul>')}
        <p><b>Programy:</b> GIMP, Photoshop, Paint, Krita, edytory zdjęć w telefonie.</p>
        <p><b>Skąd się bierze:</b> aparat, skaner, zrzut ekranu.</p>
        ${K('<b>Rozdzielczość</b> = liczba pikseli (np. 1920×1080). Raster = piksele = traci jakość przy powiększaniu.')}` },
      { t: 'Grafika wektorowa — świat wzorów', h: `
        <p>Obraz <b>wektorowy</b> to zbiór obiektów opisanych <b>matematycznie</b>: punktów (<b>węzłów</b>), linii, <b>krzywych Béziera</b>, wypełnień i obrysów. Komputer za każdym razem „rysuje” je od nowa.</p>
        ${G('<b>Zalety</b><ul><li>skaluje się <b>bez utraty jakości</b> — od długopisu po billboard</li><li>małe pliki dla prostych kształtów</li><li>łatwa edycja pojedynczych elementów</li></ul>', '<b>Wady</b><ul><li>nie nadaje się do zdjęć</li><li>trudno uzyskać fotorealizm</li></ul>')}
        <p><b>Zastosowania:</b> logo, ikony, piktogramy, czcionki, plany, schematy, infografiki.</p>
        <p><b>Programy:</b> Inkscape (darmowy), CorelDRAW, Adobe Illustrator, Figma.</p>
        ${TIP('Czcionki na Twoim komputerze też są wektorowe — dlatego litery są ostre przy każdym rozmiarze.')}` },
      { t: 'Formaty plików graficznych', h: `
        ${T(['Format', 'Typ', 'Cechy'], [
          ['<b>JPG</b>', 'raster', 'kompresja <b>stratna</b>, małe pliki — zdjęcia'],
          ['<b>PNG</b>', 'raster', 'bezstratny, obsługuje <b>przezroczystość</b> — grafiki, zrzuty ekranu'],
          ['<b>GIF</b>', 'raster', 'max 256 kolorów, <b>animacje</b>'],
          ['<b>BMP</b>', 'raster', 'zwykle bez kompresji — ogromne pliki'],
          ['<b>TIFF</b>', 'raster', 'wysoka jakość — druk, skanowanie'],
          ['<b>WEBP</b>', 'raster', 'nowoczesny format do stron WWW'],
          ['<b>SVG</b>', 'wektor', 'standard grafiki wektorowej w sieci'],
          ['<b>AI</b>', 'wektor', 'format Adobe Illustrator'],
          ['<b>EPS</b>', 'wektor', 'format do druku i wymiany'],
          ['<b>CDR</b>', 'wektor', 'format CorelDRAW'],
        ])}
        ${K('Wektor: <b>SVG, AI, EPS, CDR</b>. Raster: <b>JPG, PNG, GIF, BMP, TIFF, WEBP</b>.')}` },
      { t: 'Operacje na zdjęciach', h: `
        ${T(['Operacja', 'Do czego'], [
          ['Kadrowanie', 'wycięcie fragmentu, poprawa kompozycji'],
          ['Zmiana rozmiaru', 'dopasowanie do strony, maila; <b>zachowaj proporcje</b>!'],
          ['Jasność, kontrast, nasycenie', 'poprawa niedoświetlonych lub bladych zdjęć'],
          ['Zaznaczenia i warstwy', 'edycja tylko części obrazu, łączenie kilku zdjęć (fotomontaż, kompozycje)'],
          ['Retusz (stempel, łatka)', 'usuwanie plam, niepotrzebnych elementów'],
          ['Filtry (rozmycie, wyostrzenie)', 'efekty działające na pikselach'],
        ])}
        ${TIP('Pracując nad projektem, zapisuj wersję roboczą z warstwami (np. XCF w GIMP, PSD), a do publikacji eksportuj kopię w JPG lub PNG.')}` },
    ],

    /* ================= RGB ================= */
    rgb: [
      { t: 'Model RGB — mieszanie światła', h: `
        <p>Ekran tworzy kolory, świecąc trzema rodzajami światła: <b style="color:#ff5d5d">czerwonym (R)</b>, <b style="color:#5dff8a">zielonym (G)</b> i <b style="color:#5da8ff">niebieskim (B)</b>. To model <b>addytywny</b> — światło się <b>dodaje</b>.</p>
        <div class="rgb-demo"><i style="background:#f00;left:30px;top:10px"></i><i style="background:#0f0;left:110px;top:10px"></i><i style="background:#00f;left:70px;top:75px"></i></div>
        ${T(['Mieszanka', 'Wynik'], [
          ['R + G', sw('#ff0') + 'żółty'], ['R + B', sw('#f0f') + 'magenta (purpura)'], ['G + B', sw('#0ff') + 'cyjan (błękit)'],
          ['R + G + B (wszystkie na max)', sw('#fff') + 'biały'], ['brak światła', sw('#000') + 'czarny'],
        ])}
        ${TIP('Drukarka działa odwrotnie: farby <b>pochłaniają</b> światło (model subtraktywny <b>CMYK</b>: cyjan, magenta, żółty, czarny).')}` },
      { t: 'Ile jest kolorów?', h: `
        <p>Każdy kanał ma wartość od <b>0</b> (wyłączony) do <b>255</b> (pełna moc). To 256 poziomów, czyli 8 bitów na kanał.</p>
        <div class="ls-big">256 × 256 × 256 = <b>16 777 216</b> kolorów</div>
        ${T(['Zapis', 'Kolor'], [
          ['rgb(255, 0, 0)', sw('rgb(255,0,0)') + 'czerwony'], ['rgb(0, 128, 0)', sw('rgb(0,128,0)') + 'ciemnozielony'],
          ['rgb(255, 165, 0)', sw('rgb(255,165,0)') + 'pomarańczowy'], ['rgb(128, 128, 128)', sw('rgb(128,128,128)') + 'szary — wszystkie kanały równe'],
        ])}
        <div class="mini-demo" id="rgbDemo"></div>
        ${K('Gdy R = G = B, dostajesz odcień <b>szarości</b>. Im większe liczby, tym jaśniej.')}`,
        init(b) {
          const d = b.querySelector('#rgbDemo'); const v = [255, 128, 0];
          d.innerHTML = '<b>Wypróbuj:</b><div style="display:grid;grid-template-columns:1fr 120px;gap:12px;align-items:center;margin-top:8px"><div class="sl-wrap"></div><div class="out" style="height:100px;border-radius:12px;border:2px solid #fff4"></div></div><div class="cd" style="font-family:var(--mono);margin-top:8px;text-align:center"></div>';
          const wrap = d.querySelector('.sl-wrap'), out = d.querySelector('.out'), cd = d.querySelector('.cd');
          const draw = () => { out.style.background = `rgb(${v})`; cd.textContent = `rgb(${v.join(', ')})  =  #${v.map(x => x.toString(16).toUpperCase().padStart(2, '0')).join('')}`; };
          ['R', 'G', 'B'].forEach((c, k) => { const r = document.createElement('input'); r.type = 'range'; r.min = 0; r.max = 255; r.value = v[k]; r.style.width = '100%'; r.style.accentColor = ['#f55', '#5f8', '#58f'][k]; r.oninput = () => { v[k] = +r.value; draw(); }; wrap.append(r); });
          draw();
        } },
      { t: 'Kolory w zapisie szesnastkowym (HEX)', h: `
        <p>W programach graficznych i w CSS kolor zapisuje się jako <b>#RRGGBB</b> — trzy pary cyfr <b>szesnastkowych</b>, po jednej na kanał.</p>
        <p>System szesnastkowy ma 16 cyfr: <code>0 1 2 3 4 5 6 7 8 9 A B C D E F</code> (A=10, B=11, … F=15).</p>
        <div class="ls-big">#<b style="color:#ff5d5d">FF</b><b style="color:#5dff8a">88</b><b style="color:#5da8ff">00</b> → R=255, G=136, B=0 ${sw('#FF8800')}</div>
        <p><b>Jak przeliczyć parę?</b> pierwsza cyfra × 16 + druga cyfra.</p>
        ${T(['HEX', 'Obliczenie', 'DEC'], [['00', '0·16 + 0', '0'], ['33', '3·16 + 3', '51'], ['66', '6·16 + 6', '102'], ['80', '8·16 + 0', '128'], ['99', '9·16 + 9', '153'], ['CC', '12·16 + 12', '204'], ['FF', '15·16 + 15', '255']])}
        ${K('#000000 = czarny, #FFFFFF = biały, #FF0000 = czerwony, #00FF00 = zielony, #0000FF = niebieski.')}` },
      { t: 'Kolor w grafice informacyjnej', h: `
        <p><b>Grafika informacyjna (infografika)</b> przedstawia informacje obrazem: wykresy, mapy, schematy, osie czasu, piktogramy. Dzielimy ją na <b>narracyjną</b> (opowiada historię, np. „jak powstaje chleb”) i <b>wizualizację danych</b> (liczby, statystyki).</p>
        ${G('<b>Zasady dobrej infografiki</b><ul><li>jeden temat, jasny tytuł</li><li>mało tekstu, dużo obrazu</li><li>2–4 spójne kolory</li><li>czytelna hierarchia: od najważniejszego</li><li>podane źródło danych</li></ul>', '<b>Piktogramy Isotype</b><p>Metoda, w której ilość pokazuje się powtórzonymi, identycznymi ikonkami: 🧍🧍🧍🧍 = 4 000 osób (1 ikona = 1 000). Każda ikona znaczy tyle samo!</p>')}
        ${TIP('Paleta 3–4 kolorów zapisanych w HEX pomaga zachować identyczne barwy w całym projekcie — w infografice, prezentacji i na stronie.')}` },
    ],

    /* ================= PHISHING ================= */
    phishing: [
      { t: 'Czym jest phishing?', h: `
        <p><b>Phishing</b> (od ang. <i>fishing</i> — łowienie ryb) to oszustwo, w którym przestępca <b>podszywa się</b> pod bank, kuriera, sklep, szkołę albo znajomego, żeby wyłudzić <b>hasła, dane karty, pieniądze</b> lub nakłonić Cię do zainstalowania złośliwego programu.</p>
        <div class="chipline"><span>📧 e-mail</span><span>💬 SMS (smishing)</span><span>📞 telefon (vishing)</span><span>📱 komunikatory i media społecznościowe</span><span>🎮 czaty w grach</span></div>
        ${K('Oszust zawsze chce, żebyś zrobił coś <b>szybko</b> i <b>bez zastanowienia</b>: kliknął, zalogował się, zapłacił, pobrał.')}` },
      { t: 'Czerwone flagi — lista kontrolna', h: `
        ${T(['🚩 Sygnał', 'Przykład'], [
          ['Dziwny <b>adres nadawcy</b>', 'alert@bankowo24-<b>weryfikacja.xyz</b>, firma pisząca z @gmail.com'],
          ['<b>Presja czasu</b> i groźby', '„Konto zostanie ZABLOKOWANE w 24h!”, „Oferta ważna 15 minut”'],
          ['Prośba o <b>hasło, kod SMS, PIN, CVV</b>', 'Bank i szkoła NIGDY nie proszą o to w mailu'],
          ['Podejrzany <b>link</b>', 'obca domena, literówki, skrócony link (bit.ly/…)'],
          ['Niebezpieczny <b>załącznik</b>', '<b>faktura.pdf.exe</b> — podwójne rozszerzenie, plik .exe, .scr, .js'],
          ['<b>Zbyt piękne</b>, by było prawdziwe', '„Wygrałeś smartfon!” w loterii, w której nie brałeś udziału'],
          ['<b>Ogólne powitanie</b>', '„Szanowny Kliencie”, „Użytkowniku” zamiast imienia'],
          ['<b>Błędy językowe</b>', '„Drogi zwyciesco”, „nagrode”'],
          ['Drobna <b>dopłata</b>', '„Dopłać 1,99 zł do paczki” — fałszywa bramka płatności'],
        ])}` },
      { t: 'Jak czytać adres strony?', h: `
        <p>Najważniejsza jest <b>domena</b> — część tuż przed pierwszym ukośnikiem <code>/</code>, czytana <b>od prawej</b>.</p>
        <div class="url-split">https://<span class="fake">bankowo24.pl.</span><span class="dm">weryfikacja-konta.ru</span>/login</div>
        <p>Choć widać „bankowo24.pl”, strona naprawdę należy do <b>weryfikacja-konta.ru</b>. To tylko przedrostek mający Cię zmylić.</p>
        <div class="url-split" style="margin-top:10px">https://<span class="dm">strimf<b>I</b>ix.com</span>/konto</div>
        <p><b>Typosquatting</b> — domena udająca prawdziwą przez literówkę: wielkie <b>I</b> zamiast małego <b>l</b>, cyfra <b>1</b> zamiast <b>l</b>, <b>0</b> zamiast <b>o</b>, „rn” zamiast „m”.</p>
        ${K('Nie klikaj w link z wiadomości. Wpisz znany adres <b>samodzielnie</b> albo użyj oficjalnej aplikacji. Kłódka 🔒 (HTTPS) oznacza tylko szyfrowanie — oszuści też ją mają!')}` },
      { t: 'Co zrobić, gdy coś jest podejrzane?', h: `
        <ol>
          <li><b>Nie klikaj</b> linków i nie otwieraj załączników.</li>
          <li>Sprawdź informację <b>innym kanałem</b> — zadzwoń na infolinię z oficjalnej strony, zaloguj się w aplikacji.</li>
          <li><b>Zgłoś</b> wiadomość: w Polsce podejrzane SMS-y przekazuje się bezpłatnie na numer <b>8080</b>, a strony i maile zgłasza się do zespołu CERT Polska.</li>
          <li>Usuń wiadomość / oznacz jako spam.</li>
        </ol>
        ${W('Jeśli już podałeś dane: <b>natychmiast</b> zmień hasło (i w innych serwisach, gdzie było takie samo), zadzwoń do banku i zastrzeż kartę, powiedz o tym dorosłemu.')}` },
      { t: 'Hasła, 2FA i bezpieczne konto', h: `
        ${G('<b>Mocne hasło</b><ul><li>długie — min. 12 znaków</li><li>małe i wielkie litery, cyfry, symbole</li><li>bez imion, dat urodzenia, „qwerty”, „123456”</li><li>najlepiej <b>hasło-zdanie</b>: <code>Fioletowy!Kot_jezdzi_na_rowerze7</code></li></ul>', '<b>Dobre nawyki</b><ul><li><b>inne hasło</b> w każdym serwisie</li><li><b>menedżer haseł</b> zapamięta je za Ciebie</li><li>włącz <b>2FA</b> — drugi składnik (kod z aplikacji, SMS, klucz)</li><li>nie loguj się do banku w otwartym Wi-Fi</li></ul>')}
        ${K('<b>2FA</b> (uwierzytelnianie dwuskładnikowe): nawet jeśli ktoś pozna Twoje hasło, bez drugiego składnika nie wejdzie na konto.')}` },
      { t: 'Złośliwe oprogramowanie (malware)', h: `
        ${T(['Rodzaj', 'Co robi'], [
          ['<b>Wirus</b>', 'dołącza się do plików i infekuje kolejne'], ['<b>Robak</b>', 'sam rozsyła się przez sieć'],
          ['<b>Trojan</b>', 'udaje przydatny program, a w tle daje przestępcy dostęp'], ['<b>Ransomware</b>', 'szyfruje pliki i żąda okupu'],
          ['<b>Spyware</b> / keylogger', 'szpieguje, zapisuje wpisywane hasła'], ['<b>Adware</b>', 'zasypuje reklamami'],
        ])}
        <p><b>Objawy infekcji:</b> komputer nagle zwalnia, wyskakują reklamy, pojawiają się nieznane programy lub paski, zmienia się strona startowa, znajomi dostają od Ciebie dziwne wiadomości.</p>
        <p><b>Infrastruktura krytyczna</b> — systemy kluczowe dla państwa: energetyka, wodociągi, szpitale, transport, łączność, banki. Są szczególnie chronione, bo atak na nie dotyka wszystkich.</p>` },
    ],

    /* ================= FAKT CZY MIT ================= */
    faktmit: [
      { t: 'Nowe technologie', h: `
        ${T(['Technologia', 'Co to jest', 'Uważaj na…'], [
          ['🤖 <b>Sztuczna inteligencja (AI)</b>', 'programy uczące się na danych: rozpoznają mowę, tłumaczą, generują teksty i obrazy', 'AI potrafi <b>zmyślać</b> („halucynacje”) — weryfikuj fakty'],
          ['☁️ <b>Chmura obliczeniowa</b>', 'dane i programy na zdalnych serwerach dostępnych przez Internet (dysk w chmurze, pakiet biurowy online)', 'potrzebny Internet, dane są u dostawcy'],
          ['🖨️ <b>Druk 3D</b>', 'tworzenie przedmiotu warstwa po warstwie z modelu cyfrowego', 'medycyna (protezy), prototypy, części zamienne'],
          ['🦾 <b>Automatyka i robotyka</b>', 'urządzenia działające samodzielnie: robot sprzątający, linia produkcyjna, inteligentny dom', '—'],
          ['🥽 <b>AR / VR</b>', 'AR nakłada obiekty na obraz rzeczywisty; VR przenosi do wirtualnego świata', '—'],
          ['🎭 <b>Deepfake</b>', 'fałszywe nagranie lub obraz wygenerowany przez AI', 'sprawdzaj źródło nagrań'],
        ])}
        ${K('Technologia ma skutki <b>pozytywne</b> (medycyna, nauka, wygoda) i <b>negatywne</b> (uzależnienie, dezinformacja, utrata prywatności). Zapobiegamy im edukacją, prawem i rozsądnym korzystaniem.')}` },
      { t: 'Społeczeństwo w Internecie i e-usługi', h: `
        ${T(['Pojęcie', 'Znaczenie'], [
          ['<b>E-usługi</b>', 'usługi załatwiane przez Internet: bankowość, zakupy, dziennik elektroniczny, rezerwacje'],
          ['<b>E-zasoby</b>', 'materiały w sieci: e-booki, filmy edukacyjne, bazy wiedzy'],
          ['<b>E-learning</b>', 'nauka z wykorzystaniem technologii: kursy online, platformy, webinary'],
          ['<b>ePUAP</b>, <b>profil zaufany</b>', 'załatwianie spraw urzędowych online; profil zaufany potwierdza tożsamość'],
          ['<b>SEO</b> (pozycjonowanie)', 'działania, by strona była wyżej w wynikach wyszukiwania'],
        ])}
        ${W('Pierwszy wynik w wyszukiwarce <b>nie musi</b> być najbardziej wiarygodny — może być reklamą lub dobrze wypozycjonowaną stroną. Sprawdzaj autora, datę i porównuj z innymi źródłami.')}` },
      { t: 'Prawo autorskie i licencje', h: `
        <p>Każdy <b>utwór</b> (zdjęcie, tekst, muzyka, film, program, grafika) jest chroniony prawem autorskim <b>od chwili powstania</b> — nie trzeba go nigdzie rejestrować. To, że coś jest w Internecie, nie znaczy, że możesz to dowolnie wykorzystać.</p>
        ${T(['Możliwość', 'Na czym polega'], [
          ['<b>Dozwolony użytek</b>', 'np. korzystanie do celów edukacyjnych, w gronie rodziny i przyjaciół'],
          ['<b>Prawo cytatu</b>', 'możesz przytoczyć fragment, oznaczając go i podając autora oraz źródło'],
          ['<b>Domena publiczna</b>', 'utwory, do których prawa majątkowe wygasły (zwykle 70 lat po śmierci autora) lub oddane do wolnego użytku (CC0)'],
          ['<b>Licencje Creative Commons</b>', '<b>BY</b> — podaj autora; <b>SA</b> — udostępniaj na tych samych warunkach; <b>NC</b> — tylko niekomercyjnie; <b>ND</b> — bez zmian'],
        ])}
        ${K('Zawsze podawaj <b>autora, tytuł, źródło i licencję</b> materiałów, których używasz w prezentacji czy na stronie.')}` },
      { t: 'Netykieta i cyfrowa tożsamość', h: `
        ${G('<b>Netykieta</b> — zasady kultury w sieci<ul><li>szanuj innych, nie obrażaj</li><li>NIE PISZ WIELKIMI LITERAMI — to krzyk</li><li>nie spamuj, pisz na temat</li><li>nie udostępniaj cudzych zdjęć bez zgody</li><li>sprawdzaj, zanim przekażesz dalej</li></ul>',
            '<b>Cyfrowa tożsamość</b> — wszystko, co o Tobie wiadomo w sieci<ul><li>profile, posty, zdjęcia, komentarze, polubienia</li><li>to Twój <b>ślad cyfrowy</b> — zostaje na długo</li><li>usunięty post mógł już ktoś skopiować</li><li>myśl, jak odbierze to np. przyszły pracodawca</li></ul>')}
        <p><b>Hejt</b> to obraźliwe, nienawistne komentarze. Rani prawdziwych ludzi i może być przestępstwem. Komunikacja przez ekran upraszcza przekaz (brak tonu głosu, mimiki) — łatwo o nieporozumienia.</p>
        ${K('Gdy spotyka Cię <b>cyberprzemoc</b>: nie odpowiadaj agresją, zrób <b>zrzuty ekranu</b>, <b>zablokuj</b> i zgłoś sprawcę, powiedz <b>zaufanej osobie dorosłej</b>. Pomoc: telefon zaufania dla dzieci i młodzieży <b>116 111</b>.')}` },
      { t: 'Twoje dane osobowe', h: `
        <p><b>Profilowanie</b> to automatyczna analiza danych o Tobie (co klikasz, oglądasz, kupujesz), by przewidzieć Twoje zachowania — np. dopasować reklamy czy treści.</p>
        <p>Przepisy o ochronie danych osobowych (<b>RODO</b>) dają Ci prawa:</p>
        <div class="chipline"><span>📄 dostępu do swoich danych</span><span>✏️ ich poprawienia</span><span>🗑️ usunięcia („bycia zapomnianym”)</span><span>✋ sprzeciwu wobec profilowania</span><span>📦 przeniesienia danych</span></div>
        ${TIP('Ochrona danych osobowych i cyberbezpieczeństwo idą w parze: im mniej danych o sobie publikujesz, tym trudniej Cię oszukać lub podszyć się pod Ciebie.')}` },
      { t: 'Powtórka: system i komputer', h: `
        <p>W grze trafisz też na karty o systemie operacyjnym. Szybka powtórka:</p>
        <ul>
          <li><b>Sterowniki</b> zwykle działają w <b>trybie jądra</b>.</li>
          <li><b>Defragmentacja</b> pomaga dyskom HDD, a <b>nie</b> SSD.</li>
          <li><b>System plików</b> (NTFS, FAT32) określa sposób zapisu danych na dysku.</li>
          <li>Na co dzień używaj <b>zwykłego konta</b>, nie administratora.</li>
          <li><b>Kopia zapasowa</b> — na innym nośniku.</li>
          <li><b>Tryb awaryjny</b> uruchamia system z minimum sterowników.</li>
          <li><b>Zasada 5W</b> przy tworzeniu treści: Kto? Co? Gdzie? Kiedy? Dlaczego?</li>
          <li><b>CMS</b> (system zarządzania treścią) pozwala prowadzić stronę bez pisania kodu.</li>
        </ul>` },
    ],

    /* ================= DOKUMENT ================= */
    dokument: [
      { t: 'Style — formatowanie jednym kliknięciem', h: `
        <p><b>Styl</b> to zapisany zestaw formatowania (czcionka, rozmiar, kolor, odstępy). Zamiast formatować każdy tytuł ręcznie, nadajesz mu styl — a zmiana stylu zmienia <b>wszystkie</b> akapity nim oznaczone.</p>
        ${T(['Styl', 'Do czego'], [
          ['<b style="font-size:1.25em;color:#7fa2ff">Nagłówek 1</b>', 'tytuły rozdziałów (najwyższy poziom)'],
          ['<b style="font-size:1.1em;color:#9fb8ff">Nagłówek 2</b>', 'podrozdziały'],
          ['<b><i style="color:#b9cbff">Nagłówek 3</i></b>', 'pod-podrozdziały'],
          ['Tekst podstawowy (Normalny)', 'zwykłe akapity treści'],
        ])}
        ${K('Samo <b>pogrubienie</b> czy powiększenie czcionki <b>nie</b> czyni tekstu nagłówkiem! Edytor rozpoznaje nagłówki tylko po <b>stylu</b>.')}` },
      { t: 'Hierarchia dokumentu', h: `
        <p>Dokument ma strukturę jak drzewo. Numeracja wielopoziomowa zdradza poziom nagłówka:</p>
        <div class="paper" style="margin:10px 0">
          <div style="font-size:1.3rem;font-weight:700;color:#1f3b8f">1. Budowa komputera <small style="color:#999;font-weight:400">← Nagłówek 1</small></div>
          <div style="font-size:1.1rem;font-weight:700;color:#2d55c9;padding-left:12px">1.1. Procesor <small style="color:#999;font-weight:400">← Nagłówek 2</small></div>
          <div style="padding-left:12px">Procesor wykonuje obliczenia… <small style="color:#999">← Tekst</small></div>
          <div style="font-size:1.1rem;font-weight:700;color:#2d55c9;padding-left:12px">1.2. Pamięć <small style="color:#999;font-weight:400">← Nagłówek 2</small></div>
          <div style="font-weight:700;font-style:italic;color:#4a6fd8;padding-left:24px">1.2.1. RAM <small style="color:#999;font-weight:400">← Nagłówek 3</small></div>
          <div style="font-size:1.3rem;font-weight:700;color:#1f3b8f">2. Oprogramowanie <small style="color:#999;font-weight:400">← Nagłówek 1</small></div>
        </div>
        ${K('Jedna liczba (1., 2.) → <b>N1</b>. Dwie (1.1.) → <b>N2</b>. Trzy (1.1.1.) → <b>N3</b>. Pełne zdania z treścią → <b>Tekst</b>. Gdy nie ma numerów — myśl, co jest rozdziałem, a co jego częścią.')}` },
      { t: 'Spisy: treści, ilustracji i tabel', h: `
        ${G('<b>📑 Spis treści</b><p>Wstawiasz: <i>Odwołania → Spis treści</i>. Edytor sam zbiera wszystkie akapity ze stylami <b>Nagłówek 1–3</b> i dopisuje numery stron.</p><p>Po zmianach kliknij <b>Aktualizuj spis</b>.</p>',
            '<b>🖼️ Spis ilustracji i tabel</b><p>Do obrazka lub tabeli dodaj <b>podpis</b>: <i>Odwołania → Wstaw podpis</i> (np. „Rysunek 1. Schemat sieci”).</p><p>Potem <i>Wstaw spis ilustracji</i> — powstanie z podpisów.</p>')}
        ${TIP('W dużych pracach (referat, projekt) spis treści robi się na samym końcu i po każdej zmianie aktualizuje — numery stron same się poprawią.')}` },
      { t: 'Nagłówek, stopka i układ stron', h: `
        ${T(['Element', 'Zastosowanie'], [
          ['<b>Nagłówek</b> i <b>stopka</b>', 'treść powtarzana na górze/dole <b>każdej</b> strony: numer strony, tytuł pracy, autor'],
          ['<b>Strona tytułowa</b>', 'pierwsza strona z tytułem, autorem, datą — często bez numeru strony'],
          ['<b>Podział strony</b>', 'nowy rozdział zawsze od nowej strony (<kbd>Ctrl</kbd> + <kbd>Enter</kbd>) — <b>zamiast</b> wielu Enterów'],
          ['<b>Numeracja i wypunktowania</b>', 'listy; styl punktorów i numerów można dostosować'],
        ])}
        ${W('Puste Entery, by „zepchnąć” tekst na nową stronę, rozjadą się przy pierwszej zmianie. Używaj podziału strony!')}` },
      { t: 'Wspólna praca nad dokumentem', h: `
        ${T(['Funkcja', 'Do czego'], [
          ['<b>Komentarze</b>', 'uwagi na marginesie bez zmiany tekstu'],
          ['<b>Śledzenie zmian</b> (Recenzja)', 'edytor zapisuje, <b>kto i co</b> zmienił; każdą poprawkę można <b>zaakceptować</b> lub <b>odrzucić</b>'],
          ['<b>Współedycja w chmurze</b>', 'kilka osób pisze ten sam dokument jednocześnie'],
          ['<b>Historia wersji</b>', 'powrót do wcześniejszej wersji dokumentu'],
        ])}
        ${K('Pracując w grupie nad referatem, włącz <b>śledzenie zmian</b> — autor dokumentu zdecyduje, które poprawki przyjąć.')}` },
    ],

    /* ================= SLAJD ================= */
    slajd: [
      { t: 'Najpierw plan, potem slajdy', h: `
        <ol><li><b>Cel</b> — co słuchacze mają wiedzieć lub zrobić po prezentacji?</li><li><b>Odbiorcy</b> — klasa, rodzice, jury? Dopasuj język.</li><li><b>Plan</b>: wstęp (o czym i dlaczego) → rozwinięcie (3–5 głównych myśli) → zakończenie (podsumowanie, wnioski, pytania).</li><li>Dopiero teraz otwórz program do prezentacji.</li></ol>
        ${K('Slajdy to <b>pomoc wizualna</b> dla mówcy, a nie tekst do czytania. Najważniejszy jesteś Ty i to, co mówisz.')}` },
      { t: 'Tekst na slajdzie', h: `
        <div class="slide-ex">
          <div class="bad" style="background:#fff;color:#333;font-size:.55rem;line-height:1.2">Drukarki 3D to urządzenia, które pozwalają tworzyć trójwymiarowe obiekty na podstawie cyfrowego modelu, nakładając kolejne warstwy materiału, najczęściej tworzywa sztucznego, które jest podgrzewane w głowicy i wyciskane przez dyszę, a następnie zastyga…</div>
          <div class="good" style="background:#fff;color:#1f3b8f"><b style="font-size:1.1rem">Druk 3D</b><ul style="margin:6px 0;padding-left:16px;color:#333"><li>warstwa po warstwie</li><li>model cyfrowy → przedmiot</li><li>medycyna, przemysł, szkoła</li></ul></div>
        </div>
        <ul><li><b>3–6 punktów</b> na slajd, krótkie hasła zamiast zdań.</li><li>Czcionka czytelna z daleka: min. <b>24 pt</b> dla treści.</li><li><b>1–2 kroje pisma</b> w całej prezentacji.</li><li>Unikaj długich zdań WIELKIMI LITERAMI.</li><li>Sprawdź <b>pisownię</b> — literówki odbierają wiarygodność.</li></ul>` },
      { t: 'Kolory i kontrast', h: `
        <div class="slide-ex">
          <div class="bad" style="background:#fff;color:#fff36b;font:900 1.6rem Impact,sans-serif;display:grid;place-items:center">TYTUŁ</div>
          <div class="good" style="background:#fff;color:#1f3b8f;font:800 1.6rem Segoe UI,sans-serif;display:grid;place-items:center">Tytuł</div>
          <div class="bad" style="background:#18c03a;color:#ff1a1a;font:900 1.3rem Arial;display:grid;place-items:center">WAŻNE!</div>
          <div class="good" style="background:#13254d;color:#fff;font:700 1.3rem Segoe UI;display:grid;place-items:center">Ważne</div>
        </div>
        ${K('Ciemny tekst na jasnym tle lub jasny na ciemnym. Unikaj par <b>czerwony–zielony</b> (problem dla osób z daltonizmem) i jasnych kolorów na białym. Trzymaj się 2–4 kolorów.')}` },
      { t: 'Obrazy, wykresy i źródła', h: `
        <ul>
          <li>Skaluj grafiki <b>proporcjonalnie</b> (przeciągaj za róg z wciśniętym <kbd>Shift</kbd>) — nigdy nie rozciągaj.</li>
          <li>Używaj obrazów dobrej jakości — bez pikselozy.</li>
          <li>Tekst <b>nie może nachodzić</b> na grafikę; zachowaj wyrównanie i odstępy.</li>
          <li>Wykres musi mieć <b>tytuł, opisy osi, kategorie i jednostki</b> lub wartości.</li>
          <li>Podawaj <b>źródła</b>: konkretna strona, autor, licencja. „Źródło: Internet” to nie źródło!</li>
        </ul>
        ${TIP('Dobry zwyczaj: ostatni slajd „Źródła” z listą wszystkich materiałów, z których korzystałeś.')}` },
      { t: 'Animacje i multimedia', h: `
        <p>Animacje i przejścia mają <b>pomagać zrozumieć</b> (np. pokazywać kolejne etapy procesu), a nie bawić efektami.</p>
        ${G('<b>✔ Dobrze</b><ul><li>jeden spokojny rodzaj przejścia</li><li>punkty pojawiają się po kolei, gdy o nich mówisz</li><li>krótki film lub dźwięk, gdy coś ilustruje</li></ul>', '<b>✖ Źle</b><ul><li>wirujące, skaczące napisy</li><li>każdy slajd z innym efektem</li><li>głośne dźwięki przejść</li></ul>')}
        <p>Do slajdów możesz nagrać <b>komentarz głosowy</b> (narrację) — prezentacja „opowie się” sama, np. na lekcji zdalnej.</p>` },
      { t: 'Wystąpienie publiczne', h: `
        <ul>
          <li><b>Przećwicz</b> prezentację na głos i zmierz czas.</li>
          <li>Utrzymuj <b>kontakt wzrokowy</b> ze słuchaczami, nie odwracaj się do ekranu.</li>
          <li><b>Nie czytaj</b> slajdów — opowiadaj własnymi słowami.</li>
          <li>Mów wyraźnie, nie za szybko, rób pauzy.</li>
          <li>Pomoce: pilot do slajdów, wskaźnik, notatki prelegenta (widzisz je tylko Ty).</li>
          <li>Na koniec: podsumowanie i czas na pytania.</li>
        </ul>
        ${K('Dobra prezentacja = <b>plan</b> + <b>czytelne slajdy</b> + <b>przygotowany mówca</b>.')}` },
    ],

    /* ================= FORMUŁA ================= */
    formula: [
      { t: 'Podstawowe pojęcia arkusza', h: `
        ${T(['Pojęcie', 'Znaczenie'], [
          ['<b>Skoroszyt</b>', 'cały plik arkusza (np. .xlsx), może mieć wiele arkuszy'],
          ['<b>Arkusz</b>', 'jedna karta z tabelą (Arkusz1, Arkusz2…)'],
          ['<b>Adres komórki</b>', 'kolumna + wiersz: <code>B3</code> = kolumna B, wiersz 3'],
          ['<b>Zakres</b>', 'prostokąt komórek „od:do”: <code>A1:C3</code> = 3 kolumny × 3 wiersze = 9 komórek'],
          ['<b>Formuła</b>', 'obliczenie zaczynające się od <code>=</code>, np. <code>=B2*2+C2</code>'],
          ['<b>Funkcja</b>', 'gotowe polecenie użyte w formule, np. <code>SUMA</code> w <code>=SUMA(B2:B6)</code>'],
        ])}
        ${K('Dwukropek <code>:</code> = zakres OD–DO. Średnik <code>;</code> = rozdziela osobne argumenty. <code>=SUMA(B2:B6)</code> sumuje 5 komórek, a <code>=SUMA(B2;B6)</code> tylko dwie!')}
        ${TIP('Zaznaczanie: przeciągnij myszą (zakres), <kbd>Ctrl</kbd> + klik (komórki rozrzucone), klik w literę kolumny (cała kolumna).')}` },
      { t: 'Najważniejsze funkcje', h: `
        <table class="sheet" style="margin:6px 0 12px"><tr><th></th><th>A</th><th>B</th></tr><tr class="hdr"><th>1</th><td>Imię</td><td>Punkty</td></tr><tr><th>2</th><td>Ola</td><td style="text-align:right">40</td></tr><tr><th>3</th><td>Kuba</td><td style="text-align:right">70</td></tr><tr><th>4</th><td>Zosia</td><td style="text-align:right">90</td></tr></table>
        ${T(['Funkcja', 'Co zwraca', 'Przykład → wynik'], [
          ['<code>SUMA</code>', 'sumę', '<code>=SUMA(B2:B4)</code> → <b>200</b>'],
          ['<code>ŚREDNIA</code>', 'średnią arytmetyczną', '<code>=ŚREDNIA(B2:B4)</code> → <b>66,7</b>'],
          ['<code>MAX</code> / <code>MIN</code>', 'największą / najmniejszą wartość', '<code>=MAX(B2:B4)</code> → <b>90</b>, <code>=MIN(B2:B4)</code> → <b>40</b>'],
          ['<code>DŁ</code>', 'liczbę znaków tekstu', '<code>=DŁ(A3)</code> → <b>4</b> („Kuba”)'],
          ['<code>JEŻELI</code>', 'wynik zależny od warunku', 'na następnym slajdzie'],
          ['<code>LOS.ZAKR</code>', 'losową liczbę całkowitą z przedziału', '<code>=LOS.ZAKR(1;6)</code> → np. <b>4</b> (rzut kostką)'],
        ])}` },
      { t: 'Funkcja JEŻELI', h: `
        <div class="ls-big">=JEŻELI(<b>warunek</b>; wynik_gdy_PRAWDA; wynik_gdy_FAŁSZ)</div>
        <p>Przykład: <code>=JEŻELI(B2>=50;"zaliczone";"poprawka")</code></p>
        ${T(['B2', 'Warunek B2>=50', 'Wynik'], [['40', 'FAŁSZ', 'poprawka'], ['70', 'PRAWDA', 'zaliczone'], ['50', 'PRAWDA (50 = 50)', 'zaliczone']])}
        ${T(['Operator', 'Znaczenie'], [['<code>&gt;</code> <code>&lt;</code>', 'większe, mniejsze'], ['<code>&gt;=</code> <code>&lt;=</code>', 'większe lub równe, mniejsze lub równe'], ['<code>=</code>', 'równe'], ['<code>&lt;&gt;</code>', 'różne']])}
        ${K('Tekst w formułach zawsze w cudzysłowie: <code>"zaliczone"</code>.')}` },
      { t: 'Kopiowanie formuł i znak $', h: `
        <p>Gdy kopiujesz formułę, adresy się <b>przesuwają</b>. Znak <code>$</code> „przypina” kolumnę lub wiersz.</p>
        ${T(['Rodzaj adresu', 'Zapis', 'Po skopiowaniu o 1 w dół i 1 w prawo'], [
          ['<b>Względny</b>', '<code>B2</code>', '<code>C3</code> — zmienia się wszystko'],
          ['<b>Bezwzględny</b>', '<code>$B$2</code>', '<code>$B$2</code> — nic się nie zmienia'],
          ['<b>Mieszany</b> (blok. kolumna)', '<code>$B2</code>', '<code>$B3</code> — zmienia się tylko wiersz'],
          ['<b>Mieszany</b> (blok. wiersz)', '<code>B$2</code>', '<code>C$2</code> — zmienia się tylko kolumna'],
        ])}
        <p><b>Przykład:</b> w G1 jest kurs euro. W E2 wpisujesz <code>=B2*$G$1</code> i kopiujesz w dół. W E3 będzie <code>=B3*$G$1</code>, w E4 <code>=B4*$G$1</code> — kurs zostaje ten sam.</p>
        ${TIP('Klawisz <kbd>F4</kbd> podczas edycji adresu przełącza: B2 → $B$2 → B$2 → $B2.')}` },
      { t: 'Sortowanie, filtrowanie, tabele przestawne', h: `
        ${G('<b>Sortowanie</b><p>Zmienia <b>kolejność</b> wierszy (A→Z, od największej…). Widzisz wszystkie dane.</p>', '<b>Filtrowanie</b><p><b>Ukrywa</b> wiersze niespełniające warunku (np. tylko klasa 2B). Dane nie są usuwane.</p>')}
        <p><b>Tabela przestawna</b> w kilka sekund <b>podsumowuje i grupuje</b> duże zbiory danych, np. sumę sprzedaży wg miesięcy i sklepów. Elementy: <b>Wiersze</b>, <b>Kolumny</b>, <b>Wartości</b> (suma, liczba, średnia…), <b>Filtry</b>.</p>
        <ul><li><b>Fragmentator</b> — przyciski do wygodnego filtrowania tabeli przestawnej.</li><li><b>Wykres przestawny</b> — wykres zbudowany na tabeli przestawnej.</li><li>Po zmianie danych źródłowych kliknij <b>Odśwież</b>.</li><li>Daty można <b>grupować</b> (miesiące, kwartały, lata).</li></ul>` },
      { t: 'Wykresy i pobieranie danych', h: `
        ${T(['Typ wykresu', 'Kiedy użyć'], [
          ['📊 <b>Kolumnowy / słupkowy</b>', 'porównanie wartości między kategoriami (wyniki klas)'],
          ['📈 <b>Liniowy</b>', '<b>zmiana w czasie</b> (temperatura w roku, liczba odwiedzin)'],
          ['🥧 <b>Kołowy</b>', '<b>udział części w całości</b> (procenty, które sumują się do 100%)'],
          ['⚬ <b>Punktowy (XY)</b>', 'zależność między dwiema wielkościami (wzrost a waga)'],
        ])}
        <p><b>Pobieranie danych:</b> arkusz importuje pliki <b>CSV</b> i tekstowe (dane rozdzielone przecinkami/średnikami), tabele ze stron WWW (<i>Dane → Z sieci Web</i>) i z innych arkuszy. Wymiana danych oszczędza przepisywania i błędów.</p>
        ${K('Wklej specjalnie (<kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>V</kbd>) pozwala wkleić np. same <b>wartości</b> zamiast formuł.')}` },
    ],

    /* ================= HTML ================= */
    html: [
      { t: 'Czym jest HTML?', h: `
        <p><b>HTML</b> (HyperText Markup Language) to język <b>znaczników</b>, którym opisuje się treść strony internetowej. Przeglądarka czyta kod i wyświetla stronę.</p>
        ${HT(['<p class="wazne">To jest akapit.</p>'])}
        <ul><li><code>&lt;p&gt;</code> — znacznik <b>otwierający</b>, <code>&lt;/p&gt;</code> — <b>zamykający</b> (z ukośnikiem).</li><li><code>class="wazne"</code> — <b>atrybut</b>: dodatkowa informacja, zawsze w znaczniku otwierającym, wartość w cudzysłowie.</li><li>Niektóre znaczniki są <b>puste</b> (bez zamknięcia): <code>&lt;img&gt;</code>, <code>&lt;br&gt;</code>, <code>&lt;meta&gt;</code>.</li></ul>
        ${TIP('Stronę napiszesz w zwykłym Notatniku: zapisz plik jako <code>index.html</code> i otwórz w przeglądarce. Zmiany zobaczysz po odświeżeniu (<kbd>F5</kbd>).')}` },
      { t: 'Szkielet dokumentu HTML', h: `
        ${HT(['<!DOCTYPE html>', '<html lang="pl">', '<head>', '  <meta charset="utf-8">', '  <title>Moja strona</title>', '</head>', '<body>', '  <h1>Cześć!</h1>', '  <p>Witaj na mojej stronie.</p>', '</body>', '</html>'])}
        ${T(['Część', 'Rola'], [
          ['<code>&lt;!DOCTYPE html&gt;</code>', 'informuje, że to dokument HTML5 — zawsze na początku'],
          ['<code>&lt;html&gt;</code>', 'obejmuje całą stronę'],
          ['<code>&lt;head&gt;</code>', 'informacje <b>o</b> stronie: kodowanie znaków, tytuł karty, style — niewidoczne na stronie'],
          ['<code>&lt;title&gt;</code>', 'napis na <b>karcie przeglądarki</b>'],
          ['<code>&lt;body&gt;</code>', 'wszystko, co <b>widzi</b> użytkownik'],
        ])}` },
      { t: 'Najważniejsze znaczniki', h: `
        ${T(['Znacznik', 'Do czego', 'Przykład'], [
          ['<code>&lt;h1&gt;</code>…<code>&lt;h6&gt;</code>', 'nagłówki (h1 — najważniejszy)', '<code>&lt;h1&gt;Tytuł&lt;/h1&gt;</code>'],
          ['<code>&lt;p&gt;</code>', 'akapit', '<code>&lt;p&gt;Tekst&lt;/p&gt;</code>'],
          ['<code>&lt;strong&gt;</code>, <code>&lt;b&gt;</code>', 'pogrubienie / ważny tekst', '<code>&lt;strong&gt;ważny&lt;/strong&gt;</code>'],
          ['<code>&lt;em&gt;</code>, <code>&lt;i&gt;</code>', 'kursywa', ''],
          ['<code>&lt;a href=""&gt;</code>', '<b>link</b>; adres w atrybucie <b>href</b>', '<code>&lt;a href="https://example.com"&gt;Wejdź&lt;/a&gt;</code>'],
          ['<code>&lt;img src="" alt=""&gt;</code>', '<b>obraz</b>; <b>src</b> — plik, <b>alt</b> — opis alternatywny', '<code>&lt;img src="kot.jpg" alt="Kot"&gt;</code>'],
          ['<code>&lt;br&gt;</code>', 'przejście do nowej linii', ''],
          ['<code>&lt;div&gt;</code>', 'blok grupujący elementy', ''],
        ])}
        ${K('<b>href</b> = dokąd prowadzi link. <b>src</b> = skąd wziąć obrazek. <b>alt</b> = opis obrazka dla niewidomych i gdy się nie wczyta.')}` },
      { t: 'Listy i tabele', h: `
        ${G('<b>Lista punktowana</b>' + HT(['<ul>', '  <li>HTML</li>', '  <li>CSS</li>', '</ul>']) + '<b>Lista numerowana</b>' + HT(['<ol>', '  <li>Zaloguj się</li>', '  <li>Wybierz kurs</li>', '</ol>']),
            '<b>Tabela</b>' + HT(['<table border="1">', '  <tr>', '    <th>Imię</th><th>Wynik</th>', '  </tr>', '  <tr>', '    <td>Ola</td><td>95</td>', '  </tr>', '</table>']))}
        ${K('<b>ul</b> — unordered (punkty), <b>ol</b> — ordered (numery), <b>li</b> — element listy. <b>tr</b> — wiersz tabeli, <b>th</b> — komórka nagłówkowa, <b>td</b> — zwykła komórka.')}` },
      { t: 'CSS — wygląd strony', h: `
        <p><b>CSS</b> (kaskadowe arkusze stylów) opisuje, jak strona wygląda: kolory, czcionki, odstępy, układ. Reguła CSS:</p>
        <div class="ls-big"><b>selektor</b> { właściwość: wartość; }</div>
        ${HT(['<style>', '  h2 { text-align: center; background: #22e4ff; }', '  p  { color: crimson; font-size: 20px; }', '</style>', '', '<p style="color: navy;">Styl wpisany w znacznik</p>'])}
        ${T(['Właściwość', 'Co zmienia'], [['<code>color</code>', 'kolor tekstu'], ['<code>background</code>', 'tło'], ['<code>font-size</code>', 'rozmiar czcionki'], ['<code>font-family</code>', 'krój pisma'], ['<code>text-align</code>', 'wyrównanie (left, center, right)'], ['<code>padding</code> / <code>margin</code>', 'odstęp wewnętrzny / zewnętrzny'], ['<code>width</code>', 'szerokość']])}
        ${TIP('Style można wpisać w znacznik (<code>style=""</code>), w sekcji <code>&lt;style&gt;</code> albo w osobnym pliku .css dołączonym przez <code>&lt;link rel="stylesheet" href="style.css"&gt;</code> — ta ostatnia metoda jest najlepsza dla większych stron.')}` },
      { t: 'Responsywność i publikowanie', h: `
        <p><b>Strona responsywna</b> dopasowuje się do ekranu: komputera, tabletu, smartfona.</p>
        ${HT(['<meta name="viewport" content="width=device-width, initial-scale=1">'])}
        <ul><li>Znacznik <b>viewport</b> w <code>&lt;head&gt;</code> mówi telefonom, by dopasowały stronę do szerokości ekranu.</li><li>Używaj szerokości w %, <code>max-width: 100%</code> dla obrazów.</li><li>Testuj na różnych urządzeniach (w przeglądarce: <kbd>F12</kbd> → tryb urządzenia).</li></ul>
        <h3>Strony bez kodu i publikowanie treści</h3>
        <ul><li><b>Kreatory wizualne</b> i <b>CMS</b> (system zarządzania treścią) pozwalają budować stronę i dodawać artykuły w panelu, bez pisania kodu.</li><li>Pisz treści według zasady <b>5W</b>: Kto? Co? Gdzie? Kiedy? Dlaczego?</li><li>Dbaj o <b>identyfikację wizualną</b> — stałe kolory, logo, czcionki.</li><li>Korzystaj tylko z <b>legalnych</b> materiałów (własne, CC, domena publiczna) i podawaj źródła.</li></ul>` },
    ],

    /* ================= RELACJE ================= */
    relacje: [
      { t: 'Baza danych — podstawowe pojęcia', h: `
        <p><b>Baza danych</b> to uporządkowany zbiór informacji. W <b>relacyjnej</b> bazie dane trzyma się w <b>tabelach</b> połączonych relacjami. Przykłady: dziennik elektroniczny, sklep internetowy, biblioteka, system rezerwacji.</p>
        <div class="ls-table-wrap"><table class="ls-table"><tr><th>🔑 id_ucznia</th><th>imie</th><th>nazwisko</th><th>id_klasy</th></tr><tr style="outline:2px solid var(--yellow)"><td>1</td><td>Ola</td><td>Nowak</td><td>2</td></tr><tr><td>2</td><td>Kuba</td><td style="outline:2px solid var(--pink)">Wiśniewski</td><td>1</td></tr></table></div>
        ${T(['Pojęcie', 'Znaczenie'], [
          ['<b>Tabela</b>', 'zbiór danych o jednym rodzaju obiektów (Uczniowie)'],
          ['<b>Rekord</b> <span style="color:var(--yellow)">(żółta ramka)</span>', 'jeden <b>wiersz</b> — wszystkie informacje o jednym obiekcie'],
          ['<b>Atrybut</b>', '<b>kolumna</b> — cecha, którą opisujemy (imie, nazwisko)'],
          ['<b>Pole</b> <span style="color:var(--pink)">(różowa ramka)</span>', 'pojedyncza wartość na przecięciu rekordu i atrybutu'],
        ])}` },
      { t: 'Klucz główny i klucz obcy', h: `
        <div class="ls-grid"><div>${T(['🔑 id_ucznia', 'imie', '🔗 id_klasy'], [['1', 'Ola', '2'], ['2', 'Kuba', '1'], ['3', 'Zosia', '2']])}<p class="muted">Tabela <b>Uczniowie</b></p></div><div>${T(['🔑 id_klasy', 'nazwa'], [['1', '2A'], ['2', '2B']])}<p class="muted">Tabela <b>Klasy</b></p></div></div>
        ${G('<b>🔑 Klucz główny</b> (PK)<p>Jednoznacznie identyfikuje każdy rekord. Wartość <b>unikalna</b> i <b>niepusta</b>. Często liczba nadawana automatycznie (autonumerowanie).</p>', '<b>🔗 Klucz obcy</b> (FK)<p>Pole wskazujące na klucz główny w <b>innej</b> tabeli. To ono tworzy <b>relację</b>: id_klasy = 2 u Oli → klasa 2B.</p>')}
        ${K('Ola ma <code>id_klasy = 2</code> → w tabeli Klasy szukamy rekordu z <code>id_klasy = 2</code> → <b>2B</b>. Dzięki temu nazwę klasy zapisujemy tylko raz.')}` },
      { t: 'Rodzaje relacji', h: `
        ${T(['Relacja', 'Znaczenie', 'Przykłady'], [
          ['<b>1:1</b> (jeden do jednego)', 'jednemu rekordowi odpowiada dokładnie jeden', 'osoba – PESEL, kraj – stolica, samochód – tablica rejestracyjna'],
          ['<b>1:N</b> (jeden do wielu)', 'jeden rekord ↔ wiele rekordów w drugiej tabeli', 'klasa – uczniowie, klient – zamówienia, drużyna – zawodnicy'],
          ['<b>N:M</b> (wiele do wielu)', 'po obu stronach może być wiele', 'uczniowie – kółka, autorzy – książki, filmy – aktorzy'],
        ])}
        <p><b>Jak rozpoznać?</b> Zadaj dwa pytania: „Ile B może mieć jedno A?” i „Ile A może mieć jedno B?”. Klasa ma <b>wielu</b> uczniów, uczeń ma <b>jedną</b> klasę → <b>1:N</b>.</p>
        ${K('Relację <b>N:M</b> zapisuje się przez dodatkową <b>tabelę łączącą</b>, np. <code>Zapisy(id_ucznia, id_kolka)</code> — z dwoma kluczami obcymi. Powstają wtedy dwie relacje 1:N.')}` },
      { t: 'Projektowanie i tworzenie bazy', h: `
        <ol><li>Ustal, <b>jakie obiekty</b> opisujesz (uczniowie, klasy…) — każdy to osobna tabela.</li><li>Wypisz <b>atrybuty</b> każdej tabeli.</li><li>Wybierz <b>klucz główny</b>.</li><li>Określ <b>relacje</b> i dodaj klucze obce.</li><li>Dobierz <b>typy danych</b>.</li></ol>
        ${T(['Typ danych', 'Przykład pola'], [['Krótki tekst', 'imie, nazwisko'], ['Liczba', 'punkty, wiek'], ['<b>Data/Godzina</b>', 'data_urodzenia — można sortować i liczyć różnice'], ['Tak/Nie', 'czy_oplacone'], ['Autonumerowanie', 'id_ucznia — klucz główny']])}
        <p>W programie bazodanowym (np. MS Access) tabele tworzy się w <b>Widoku projektu</b>, a relacje w oknie <b>Relacje</b>. <b>Maska wprowadzania</b> wymusza format danych, np. kod pocztowy <code>__-___</code>.</p>` },
      { t: 'Kwerendy — zadawanie pytań bazie', h: `
        <p><b>Kwerenda</b> (zapytanie) wybiera z bazy dane spełniające warunki: filtruje, sortuje, łączy tabele, liczy.</p>
        <div class="ls-big" style="font-size:1.05rem;text-align:left">SELECT imie, nazwisko<br>FROM Uczniowie<br>WHERE id_klasy = 2<br>ORDER BY nazwisko;</div>
        <p>Po polsku: „Pokaż imię i nazwisko uczniów z klasy o id 2, posortowane po nazwisku”. W MS Access kwerendę można też „wyklikać” w siatce projektu.</p>
        ${TIP('Język zapytań to <b>SQL</b>. Używają go niemal wszystkie bazy danych na świecie — od aplikacji w telefonie po systemy banków.')}` },
    ],

    /* ================= BINARNY ================= */
    binarny: [
      { t: 'Systemy pozycyjne', h: `
        <p>W <b>systemie pozycyjnym</b> wartość cyfry zależy od jej <b>pozycji</b>. Każda pozycja to kolejna potęga <b>podstawy</b> systemu.</p>
        <div class="ls-big">345<sub>10</sub> = 3·<b>100</b> + 4·<b>10</b> + 5·<b>1</b></div>
        ${T(['System', 'Podstawa', 'Cyfry', 'Przykład'], [['dwójkowy (binarny)', '2', '0, 1', '1011₂'], ['ósemkowy', '8', '0–7', '17₈'], ['dziesiętny', '10', '0–9', '345₁₀'], ['szesnastkowy', '16', '0–9, A–F', '2F₁₆ lub 0x2F']])}
        ${TIP('Komputer działa na systemie dwójkowym, bo jego elementy mają dwa stany: prąd płynie (1) albo nie (0). Jedna cyfra dwójkowa to <b>bit</b>, 8 bitów to <b>bajt</b>.')}` },
      { t: 'Z dwójkowego na dziesiętny', h: `
        <p>Każdy bit ma swoją <b>wagę</b> — potęgę dwójki. Sumujesz wagi tych pozycji, gdzie stoi <b>1</b>.</p>
        ${T(['128', '64', '32', '16', '8', '4', '2', '1'], [['0', '0', '1', '0', '1', '1', '0', '1']])}
        <div class="ls-big">00101101₂ = 32 + 8 + 4 + 1 = <b>45</b></div>
        <div class="mini-demo"><b>Wypróbuj:</b> klikaj bity.<div class="bitsd" style="margin-top:8px"></div><div class="ls-big res" style="margin-bottom:0"></div></div>
        ${K('Wagi od prawej: <b>1, 2, 4, 8, 16, 32, 64, 128</b>. Na 8 bitach zapiszesz liczby od 0 do 255.')}`,
        init(b) {
          const box = b.querySelector('.bitsd'), res = b.querySelector('.res'); const bits = [0, 0, 1, 0, 1, 1, 0, 1];
          const draw = () => { box.innerHTML = ''; bits.forEach((v, k) => { const bt = document.createElement('button'); bt.className = v ? 'on' : ''; bt.innerHTML = `${v}<small>${2 ** (7 - k)}</small>`; bt.onclick = () => { bits[k] ^= 1; draw(); }; box.append(bt); }); const val = bits.reduce((a, x, k) => a + x * 2 ** (7 - k), 0); res.innerHTML = `${bits.join('')}₂ = <b>${val}</b>₁₀ = 0x${val.toString(16).toUpperCase()} = ${val.toString(8)}₈`; };
          draw();
        } },
      { t: 'Z dziesiętnego na dwójkowy', h: `
        <p>Dzielisz liczbę <b>całkowicie</b> przez 2 i zapisujesz <b>resztę z dzielenia</b>, aż dojdziesz do 0. Wynik czytasz <b>od dołu</b>.</p>
        ${T(['Liczba', 'div 2 (dzielenie całkowite)', 'mod 2 (reszta)'], [['13', '6', '<b>1</b>'], ['6', '3', '<b>0</b>'], ['3', '1', '<b>1</b>'], ['1', '0', '<b>1</b> ↑ czytaj od dołu']])}
        <div class="ls-big">13₁₀ = <b>1101</b>₂</div>
        ${K('<b>Dzielenie całkowite</b>: 13 div 2 = 6 (odrzucamy ułamek). <b>Reszta</b>: 13 mod 2 = 1. W C++: <code>13 / 2</code> → 6 oraz <code>13 % 2</code> → 1.')}
        ${C(['int n = 13;', 'string wynik = "";', 'while (n > 0) {', '    wynik = char(\'0\' + n % 2) + wynik;', '    n = n / 2;', '}', 'cout << wynik;   // 1101'])}` },
      { t: 'Ósemkowy i szesnastkowy', h: `
        <p>Długie liczby dwójkowe łatwiej zapisać krócej. Grupujemy bity od prawej:</p>
        ${G('<b>Szesnastkowy</b> — po <b>4</b> bity<div class="ls-big" style="font-size:1.1rem">0010 1111 → 2 F → <b>0x2F</b> = 47</div>', '<b>Ósemkowy</b> — po <b>3</b> bity<div class="ls-big" style="font-size:1.1rem">101 111 → 5 7 → <b>57₈</b> = 47</div>')}
        ${T(['DEC', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15'], [['HEX', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '<b>A</b>', '<b>B</b>', '<b>C</b>', '<b>D</b>', '<b>E</b>', '<b>F</b>'], ['BIN', '0000', '0001', '0010', '0011', '0100', '0101', '0110', '0111', '1000', '1001', '1010', '1011', '1100', '1101', '1110', '1111']])}
        <p><b>HEX → DEC:</b> 0x2F = 2·16 + 15 = 47. <b>OCT → DEC:</b> 57₈ = 5·8 + 7 = 47.</p>
        ${TIP('Szesnastkowy spotkasz w kolorach (#FF8800), adresach MAC kart sieciowych (00:1A:2B…), adresach IPv6 i komunikatach błędów.')}` },
    ],

    /* ================= PIERWSZE ================= */
    pierwsze: [
      { t: 'Liczby pierwsze i złożone', h: `
        ${G('<b>Liczba pierwsza</b><p>Ma <b>dokładnie dwa</b> dzielniki: 1 i samą siebie.</p><p>2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47…</p>', '<b>Liczba złożona</b><p>Ma <b>więcej niż dwa</b> dzielniki.</p><p>4, 6, 8, 9, 10, 12, 14, 15, 21 (=3·7), 91 (=7·13)…</p>')}
        ${W('<b>1</b> nie jest ani pierwsza, ani złożona (ma jeden dzielnik). <b>2</b> to jedyna parzysta liczba pierwsza. Pułapki: 51 = 3·17, 57 = 3·19, 87 = 3·29, 91 = 7·13 wyglądają na pierwsze, ale nimi nie są!')}
        <h3>Cechy podzielności</h3>
        ${T(['Przez', 'Gdy…'], [['2', 'ostatnia cyfra parzysta'], ['3', 'suma cyfr dzieli się przez 3 (57 → 5+7=12 ✔)'], ['5', 'ostatnia cyfra 0 lub 5'], ['9', 'suma cyfr dzieli się przez 9'], ['10', 'ostatnia cyfra 0']])}` },
      { t: 'Jak sprawdzić, czy liczba jest pierwsza?', h: `
        <p>Sprawdzamy dzielniki od 2 w górę. Wystarczy dojść do <b>√n</b> — jeśli n = a·b, to jeden z czynników jest ≤ √n.</p>
        <p>Przykład: czy 29 jest pierwsza? √29 ≈ 5,4 → sprawdzamy 2, 3, 4, 5. Żadna nie dzieli 29 → <b>pierwsza</b>.</p>
        ${C(['bool czyPierwsza(int n) {', '    if (n < 2) return false;', '    for (int d = 2; d * d <= n; d++)', '        if (n % d == 0) return false;', '    return true;', '}'])}
        ${K('<code>n % d == 0</code> oznacza „reszta z dzielenia równa 0”, czyli <b>d dzieli n</b>. Warunek <code>d * d &lt;= n</code> to sprytny zapis <code>d &lt;= √n</code>.')}
        ${TIP('<b>Funkcja</b> grupuje instrukcje pod jedną nazwą. Raz napisaną <code>czyPierwsza</code> możesz wywołać wiele razy — kod jest krótszy i czytelniejszy.')}` },
      { t: 'Sito Eratostenesa', h: `
        <p>Starożytny algorytm wyszukiwania wszystkich liczb pierwszych do N:</p>
        <ol><li>Wypisz liczby od 2 do N.</li><li>Weź pierwszą niewykreśloną (2) — jest pierwsza. Wykreśl wszystkie jej wielokrotności: 4, 6, 8…</li><li>Weź kolejną niewykreśloną (3), wykreśl 6, 9, 12…</li><li>Powtarzaj. To, co zostanie, to liczby pierwsze.</li></ol>
        <div class="ls-big" style="font-size:1rem;line-height:1.9">${Array.from({ length: 49 }, (_, i) => i + 2).map(n => { let p = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) p = false; return p ? `<b>${n}</b>` : `<span style="opacity:.3;text-decoration:line-through">${n}</span>`; }).join(' ')}</div>` },
      { t: 'Rozkład na czynniki pierwsze', h: `
        <p>Dzielisz liczbę przez <b>najmniejszą</b> liczbę pierwszą, przez którą się dzieli, i powtarzasz z wynikiem, aż zostanie 1.</p>
        ${T(['Liczba', 'Dzielnik'], [['84', '2'], ['42', '2'], ['21', '3'], ['7', '7'], ['1', '—']])}
        <div class="ls-big">84 = <b>2 · 2 · 3 · 7</b></div>
        ${K('<b>Podstawowe twierdzenie arytmetyki</b>: każdą liczbę naturalną większą od 1 można przedstawić jako iloczyn liczb pierwszych — i to <b>tylko w jeden sposób</b> (pomijając kolejność).')}
        ${TIP('Liczby pierwsze chronią Twoje dane! Szyfrowanie (np. RSA w HTTPS) opiera się na tym, że pomnożyć dwie ogromne liczby pierwsze jest łatwo, a rozłożyć wynik na czynniki — praktycznie niemożliwe.')}` },
    ],

    /* ================= SORTOWNIA ================= */
    sortownia: [
      { t: 'Po co sortować?', h: `
        <p><b>Sortowanie</b> (porządkowanie) to ustawienie danych w kolejności: <b>niemalejąco</b> (rosnąco: 1, 3, 3, 7) lub <b>nierosnąco</b> (malejąco: 7, 3, 3, 1).</p>
        ${G('<b>Wyszukiwanie sekwencyjne</b><p>Sprawdzamy element po elemencie od początku. Działa zawsze, ale dla 1000 elementów może trwać 1000 kroków.</p>', '<b>Wyszukiwanie binarne</b><p>Działa tylko na danych <b>posortowanych</b>, ale dla 1000 elementów wystarczy ok. <b>10</b> kroków!</p>')}
        ${K('Uporządkowanie danych ogromnie przyspiesza wyszukiwanie. Kluczowe operacje w sortowaniu to <b>porównanie</b> dwóch elementów i ich <b>zamiana</b>.')}
        <p>Dane do sortowania trzymamy w <b>tablicy</b>: <code>int t[6] = {5, 2, 9, 1, 7, 3};</code> — elementy numerujemy od <b>0</b>: t[0]=5, t[1]=2…</p>` },
      { t: 'Sortowanie bąbelkowe', h: `
        <p>Porównujemy <b>sąsiednie</b> elementy. Jeśli lewy jest większy od prawego — <b>zamieniamy</b>. Po każdym przebiegu największy element „wypływa” na koniec jak bąbelek.</p>
        ${T(['Krok', 'Tablica', 'Co się dzieje'], [['start', '5 2 9 1', ''], ['5 &gt; 2?', '<b>2 5</b> 9 1', 'tak → zamiana'], ['5 &gt; 9?', '2 <b>5 9</b> 1', 'nie → zostaw'], ['9 &gt; 1?', '2 5 <b>1 9</b>', 'tak → zamiana; 9 na swoim miejscu ✔']])}
        ${C(['for (int i = 0; i < n - 1; i++)          // przebiegi', '    for (int j = 0; j < n - 1 - i; j++)  // pary', '        if (t[j] > t[j + 1])', '            swap(t[j], t[j + 1]);'])}
        ${K('Pętle <b>zagnieżdżone</b>. Porównań: n(n−1)/2 — dla 6 elementów maks. <b>15</b>. Jeśli w całym przebiegu nie było zamiany, tablica jest już posortowana. Dla porządku <b>nierosnącego</b> zmień warunek na <code>&lt;</code>.')}` },
      { t: 'Sortowanie przez wstawianie', h: `
        <p>Jak układanie kart w dłoni: lewa część jest już posortowana. Bierzesz kolejny element i <b>wstawiasz</b> go we właściwe miejsce, przesuwając większe w prawo.</p>
        ${T(['Krok', 'Posortowane | reszta', 'Wstawiamy'], [['1', '<b>5</b> | 2 9 1', '2 → przed 5'], ['2', '<b>2 5</b> | 9 1', '9 → na koniec'], ['3', '<b>2 5 9</b> | 1', '1 → na początek'], ['wynik', '<b>1 2 5 9</b>', '']])}
        ${C(['for (int i = 1; i < n; i++) {', '    int x = t[i], j = i - 1;', '    while (j >= 0 && t[j] > x) {', '        t[j + 1] = t[j];   // przesuń w prawo', '        j--;', '    }', '    t[j + 1] = x;          // wstaw', '}'])}
        ${TIP('<b>Wartownik</b> to sztuczny element (np. bardzo mała liczba na początku tablicy), dzięki któremu pętla nie musi sprawdzać warunku <code>j &gt;= 0</code>.')}` },
      { t: 'Wyszukiwanie binarne (połówkowe)', h: `
        <ol><li>Sprawdź element <b>środkowy</b>.</li><li>Jeśli to szukana liczba — koniec!</li><li>Jeśli szukana jest <b>mniejsza</b> — odrzuć prawą połowę. Jeśli <b>większa</b> — lewą.</li><li>Powtarzaj na pozostałej połowie.</li></ol>
        ${T(['Elementów', 'Maks. kroków sekwencyjnie', 'Maks. kroków binarnie'], [['15', '15', '4'], ['1 000', '1 000', '10'], ['1 000 000', '1 000 000', '20']])}
        ${C(['int lewy = 0, prawy = n - 1;', 'while (lewy <= prawy) {', '    int srodek = (lewy + prawy) / 2;', '    if (t[srodek] == x) return srodek;', '    if (t[srodek] < x) lewy = srodek + 1;', '    else prawy = srodek - 1;', '}', 'return -1;   // nie znaleziono'])}
        ${K('Każdy krok dzieli przedział <b>na pół</b>. W grze: zawsze klikaj środek pozostałego przedziału!')}` },
      { t: 'Szybsze algorytmy', h: `
        <p>Bąbelkowe i przez wstawianie są proste, ale dla dużych danych wolne (liczba porównań rośnie jak n²). Szybsze są:</p>
        ${T(['Algorytm', 'Idea', 'Szybkość'], [['Bąbelkowe, przez wstawianie', 'porównywanie i przesuwanie sąsiadów', 'ok. n² — 1 000 000 porównań dla 1000 liczb'], ['<b>Szybkie</b> (quicksort)', 'wybierz element osiowy, podziel na mniejsze i większe, sortuj części', 'ok. n·log n'], ['<b>Przez scalanie</b> (mergesort)', 'dziel na połowy, posortuj, scal dwie posortowane listy', 'ok. n·log n — ok. 10 000 porównań dla 1000 liczb']])}
        ${TIP('W C++ gotową szybką funkcję sortującą daje biblioteka: <code>sort(t, t + n);</code> (#include &lt;algorithm&gt;).')}` },
    ],

    /* ================= DEBUGGER ================= */
    debugger: [
      { t: 'Od problemu do programu', h: `
        <ol><li><b>Specyfikacja problemu</b> — opis danych wejściowych i oczekiwanych wyników. <i>Dane: dwie liczby. Wynik: ich suma.</i></li><li><b>Algorytm</b> — przepis rozwiązania jako <b>lista kroków</b> lub schemat blokowy.</li><li><b>Kod źródłowy</b> — algorytm zapisany w języku programowania (np. C++).</li><li><b>Kompilacja</b> — tłumaczenie kodu źródłowego na <b>kod wynikowy</b> (maszynowy).</li><li><b>Uruchomienie i testy</b> — sprawdzenie dla różnych danych.</li></ol>
        ${G('<b>Kompilator</b><p>Tłumaczy <b>cały</b> program przed uruchomieniem → plik .exe. Np. C++.</p>', '<b>Interpreter</b><p>Tłumaczy i wykonuje kod <b>linijka po linijce</b>. Np. Python, JavaScript.</p>')}
        ${K('Cechy poprawnego algorytmu: <b>skończoność</b> (kończy się), <b>jednoznaczność</b> (każdy krok jasny), <b>poprawność</b> (dobry wynik dla danych ze specyfikacji). Kompilator i interpreter to rodzaje <b>translatorów</b>.')}` },
      { t: 'Szkielet programu w C++', h: `
        ${C(['#include <iostream>        // biblioteka wejścia/wyjścia', 'using namespace std;       // bez tego: std::cout', '', 'int main() {              // tu startuje program', '    int a = 5;             // zmienna', '    cout << "Wynik: " << a * 2 << endl;', '    return 0;              // koniec, wszystko OK', '}'])}
        <ul><li>Każda instrukcja kończy się <b>średnikiem</b> <code>;</code></li><li>Nawiasy klamrowe <code>{ }</code> tworzą <b>blok instrukcji</b>.</li><li>Tekst w cudzysłowie <code>"…"</code>, komentarz po <code>//</code>.</li><li><b>Słowa kluczowe</b> (int, if, for, return…) mają w języku specjalne znaczenie.</li><li>C++ rozróżnia wielkość liter: <code>Wynik</code> ≠ <code>wynik</code>.</li></ul>` },
      { t: 'Zmienne i operatory', h: `
        ${T(['Typ', 'Co przechowuje', 'Przykład'], [['<code>int</code>', 'liczby całkowite', '<code>int wiek = 16;</code>'], ['<code>double</code>', 'liczby rzeczywiste', '<code>double cena = 4.99;</code>'], ['<code>char</code>', 'jeden znak', "<code>char z = 'A';</code>"], ['<code>bool</code>', 'prawda/fałsz', '<code>bool ok = true;</code>'], ['<code>string</code>', 'tekst', '<code>string imie = "Ola";</code>']])}
        <p><code>=</code> to <b>operator przypisania</b>: <code>x = x + 1;</code> → oblicz prawą stronę i wpisz do x. Skrót: <code>x++</code> lub <code>x += 1</code>.</p>
        ${T(['Operator', 'Znaczenie', 'Przykład'], [['<code>+ - *</code>', 'dodawanie, odejmowanie, mnożenie', '<code>3 * 4</code> → 12'], ['<code>/</code>', 'dzielenie — dla dwóch <code>int</code> <b>całkowite</b>!', '<code>17 / 5</code> → <b>3</b>, <code>17 / 5.0</code> → 3.4'], ['<code>%</code>', 'reszta z dzielenia', '<code>17 % 5</code> → <b>2</b>']])}
        ${W('Zmienna bez wartości początkowej (<code>int suma;</code>) zawiera <b>śmieci</b>. Zawsze inicjuj: <code>int suma = 0;</code>')}` },
      { t: 'Wejście, wyjście i warunki', h: `
        ${C(['int x;', 'cout << "Podaj liczbe: ";   // wypisz  <<', 'cin >> x;                   // wczytaj >>', 'if (x % 2 == 0) {', '    cout << "parzysta";', '} else {', '    cout << "nieparzysta";', '}'])}
        ${T(['Porównanie', 'Znaczenie'], [['<code>==</code>', 'równe (<b>dwa</b> znaki!)'], ['<code>!=</code>', 'różne'], ['<code>&lt; &gt; &lt;= &gt;=</code>', 'mniejsze, większe…'], ['<code>&amp;&amp;</code>, <code>||</code>', 'i, lub']])}
        ${K('<code>cout &lt;&lt;</code> — strzałki „do ekranu”. <code>cin &gt;&gt;</code> — strzałki „do zmiennej”. W warunku <code>if (x == 5)</code> — <b>dwa</b> znaki równości; <code>if (x = 5)</code> to błąd logiczny (przypisanie).')}
        <p>Warunki można <b>zagnieżdżać</b> — if wewnątrz if.</p>` },
      { t: 'Pętle, tablice i funkcje', h: `
        ${C(['for (int i = 1; i <= 5; i++)    // start; warunek; krok', '    cout << i << " ";            // 1 2 3 4 5', '', 'int n = 10;', 'while (n > 0) {                 // dopóki warunek prawdziwy', '    n = n - 3;', '}', '', 'int t[3] = {4, 8, 1};           // tablica, t[0] = 4', '', 'int kwadrat(int a) {            // funkcja', '    return a * a;', '}'])}
        ${W('Pętla musi zmierzać do końca! <code>for (int i = 1; i &lt;= 10; i--)</code> nigdy się nie skończy — licznik maleje, a warunek jest zawsze prawdziwy.')}
        ${TIP('Śledź program „na kartce”: wypisz zmienne w tabelce i zmieniaj ich wartości krok po kroku. Tak sprawdzisz, co wypisze program — dokładnie tak, jak w grze.')}` },
      { t: 'Błędy w programach', h: `
        ${G('<b>Błąd składniowy</b><p>Kod łamie zasady języka — <b>kompilator</b> go zgłosi i nie zbuduje programu.</p><ul><li>brak <code>;</code></li><li>tekst bez cudzysłowu</li><li>literówka: <code>#include &lt;iostrem&gt;</code></li><li><code>cin &lt;&lt; x</code> zamiast <code>cin &gt;&gt; x</code></li></ul>', '<b>Błąd logiczny</b><p>Program działa, ale daje <b>zły wynik</b>. Kompilator go nie wykryje!</p><ul><li><code>=</code> zamiast <code>==</code></li><li>niezainicjowana zmienna</li><li>dzielenie całkowite zamiast rzeczywistego</li><li>zły krok pętli (<code>i--</code> zamiast <code>i++</code>)</li></ul>')}
        ${K('Szukając błędu: przeczytaj komunikat kompilatora (podaje numer linii), sprawdź linię wyżej (brak średnika!), a przy złym wyniku prześledź wartości zmiennych.')}` },
    ],
  };
})();
