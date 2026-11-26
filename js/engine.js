/* Byte War — silnik kampanii */
(function () {
  'use strict';
  const KEY = 'bitwa_bajtow_v2';

  /* ---------- narzędzia ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === false || v == null) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'style' && typeof v === 'object') { for (const [sk, sv] of Object.entries(v)) sk.startsWith('--') ? el.style.setProperty(sk, sv) : (el.style[sk] = sv); }
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid == null || kid === false) continue;
      el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return el;
  }
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const I = (x, c) => Icons.el(x, c), IH = (x, c) => Icons.html(x, c);

  /* ---------- stan ---------- */
  const DEF = { name: '', avatar: '🤖', xp: 0, missions: {}, stickers: {}, ach: {}, stats: { maxCombo: 0, stages: 0, perfect: 0, bosses: 0, lessons: 0, sectors: {} }, last: null, muted: false };
  let state = JSON.parse(JSON.stringify(DEF));
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { Object.assign(state, s); state.stats = Object.assign({}, DEF.stats, s.stats || {}); } } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { } };

  const RANKS = [
    [0, 'Nowicjusz'], [250, 'Uczeń Bitu'], [700, 'Kadet Kodu'], [1400, 'Operator Sieci'], [2400, 'Technik Systemów'],
    [3800, 'Inżynier Danych'], [5600, 'Haker Etyczny'], [8000, 'Architekt Systemów'], [11000, 'Cyber-Mistrz'], [15000, 'Legenda Bajtów']
  ];
  function rank(xp) {
    let i = 0; while (i + 1 < RANKS.length && xp >= RANKS[i + 1][0]) i++;
    const cur = RANKS[i][0], next = RANKS[i + 1] ? RANKS[i + 1][0] : cur;
    return { i, title: RANKS[i][1], pct: next > cur ? (xp - cur) / (next - cur) : 1, next };
  }

  const SECTORS = [
    { id: 'sys', name: 'Sprzęt i Sieć', sub: 'Systemy operacyjne, konsola, adresy IP', color: '#22e4ff', icon: '🖥️' },
    { id: 'gfx', name: 'Pracownia Grafiki', sub: 'Piksele, wektory, kolory i infografiki', color: '#ff3df2', icon: '🎨' },
    { id: 'cyber', name: 'Cyber i Społeczeństwo', sub: 'Bezpieczeństwo, tożsamość, prawo, nowe technologie', color: '#9dff4a', icon: '🛡️' },
    { id: 'office', name: 'Biuro Przyszłości', sub: 'Dokumenty, prezentacje, arkusze', color: '#ffd23f', icon: '📊' },
    { id: 'web', name: 'Web i Bazy Danych', sub: 'HTML, CSS, relacje i kwerendy', color: '#ff8a3d', icon: '🌐' },
    { id: 'code', name: 'Algorytmy i Kod', sub: 'Systemy liczbowe, liczby pierwsze, sortowanie, C++', color: '#a78bfa', icon: '⚙️' },
  ];
  const missions = []; const byId = {};
  function mission(def) { def.nodes.forEach((n, i) => n.i = i); missions.push(def); byId[def.id] = def; }
  const sectorOf = m => SECTORS.find(s => s.id === m.sector);
  const ms = id => (state.missions[id] = state.missions[id] || { nodes: {}, best: {} });
  const nodeDone = (m, i) => (ms(m.id).nodes[i] || 0) > 0;
  const unlocked = (m, i) => i === 0 || nodeDone(m, i - 1);
  const playNodes = m => m.nodes.filter(n => n.type !== 'lesson');
  const mStars = m => playNodes(m).reduce((a, n) => a + (ms(m.id).nodes[n.i] || 0), 0);
  const mProgress = m => m.nodes.filter(n => nodeDone(m, n.i)).length / m.nodes.length;
  const mComplete = m => m.nodes.every(n => nodeDone(m, n.i));
  const nodeMin = n => n.min || (n.type === 'lesson' ? 2 * (n.slides || []).length + 1 : n.type === 'boss' ? 5 : 5);

  /* ---------- naklejki i osiągnięcia ---------- */
  const STICKERS = [
    ['mouse', '🖱️', 'Myszka', 0], ['kbd', '⌨️', 'Klawiatura', 0], ['floppy', '💾', 'Dyskietka', 0], ['cd', '💿', 'Płyta', 0], ['plug', '🔌', 'Wtyczka', 0], ['printer', '🖨️', 'Drukarka', 0],
    ['dish', '📡', 'Antena', 0], ['battery', '🔋', 'Bateria', 0], ['bulb', '💡', 'Pomysł', 0], ['abacus', '🧮', 'Liczydło', 0], ['clip', '📎', 'Spinacz', 0], ['folder', '🗂️', 'Segregator', 0],
    ['chart', '📊', 'Wykres', 0], ['trend', '📈', 'Trend', 0], ['lens', '🔍', 'Lupa', 0], ['magnet', '🧲', 'Magnes', 0], ['phones', '🎧', 'Słuchawki', 0], ['joy', '🕹️', 'Joystick', 0],
    ['phone', '📱', 'Smartfon', 0], ['pc', '🖥️', 'Monitor', 0], ['laptop', '💻', 'Laptop', 0], ['disk', '💽', 'Dysk', 0], ['cam', '📷', 'Aparat', 0], ['key', '🔑', 'Klucz', 0],
    ['robot', '🤖', 'Robot', 1], ['sat', '🛰️', 'Satelita', 1], ['lock', '🔐', 'Sejf', 1], ['dna', '🧬', 'Kod życia', 1], ['flask', '🧪', 'Eksperyment', 1], ['rocket', '🚀', 'Rakieta', 1],
    ['shield', '🛡️', 'Tarcza', 1], ['brain', '🧠', 'Mózg', 1], ['scope', '🔭', 'Teleskop', 1], ['zap', '⚡', 'Błyskawica', 1], ['ufo', '🛸', 'UFO', 1], ['gear', '⚙️', 'Zębatka', 1],
    ['dragon', '🐉', 'Smok Kodu', 2], ['alien', '👾', 'Kosmiczny Bajt', 2], ['arm', '🦾', 'Cyber-ramię', 2], ['galaxy', '🌌', 'Galaktyka', 2], ['wizard', '🧙', 'Czarodziej Algorytmów', 2], ['unicorn', '🦄', 'Jednorożec Danych', 2], ['orb', '🔮', 'Kula Predykcji', 2],
    ['crown', '👑', 'Korona Bajtów', 3], ['gem', '💎', 'Diament Danych', 3], ['rainbow', '🌈', 'Tęczowy Piksel', 3], ['trophy', '🏆', 'Puchar Areny', 3], ['comet', '☄️', 'Kometa', 3],
  ];
  const RAR = [{ n: 'Zwykła', c: '#9fb0d8' }, { n: 'Rzadka', c: '#22e4ff' }, { n: 'Epicka', c: '#c77dff' }, { n: 'LEGENDARNA', c: '#ffd23f' }];
  function rollSticker(luck = 0) {
    const r = Math.random() * 100 - luck * 12;
    const tier = r < 3 ? 3 : r < 14 ? 2 : r < 42 ? 1 : 0;
    return pick(STICKERS.filter(s => s[3] === tier));
  }
  const ACH = [
    ['first_lesson', '📖', 'Mól książkowy', 'Ukończ pierwszą lekcję', s => s.stats.lessons >= 1],
    ['first_stage', '👣', 'Pierwszy krok', 'Ukończ pierwszy etap', s => s.stats.stages >= 1],
    ['combo10', '🔥', 'W transie', 'Zrób combo 10', s => s.stats.maxCombo >= 10],
    ['combo25', '☄️', 'Nie do zatrzymania', 'Zrób combo 25', s => s.stats.maxCombo >= 25],
    ['perfect', '💯', 'Perfekcjonista', 'Zdobądź 3 gwiazdki w etapie', s => s.stats.perfect >= 1],
    ['perfect10', '🥇', 'Złota rączka', '3 gwiazdki w 10 etapach', s => s.stats.perfect >= 10],
    ['perfect40', '🌟', 'Gwiazdozbiór', '3 gwiazdki w 40 etapach', s => s.stats.perfect >= 40],
    ['boss1', '⚔️', 'Pogromca', 'Pokonaj pierwszego bossa', s => s.stats.bosses >= 1],
    ['boss5', '🗡️', 'Łowca bossów', 'Pokonaj 5 bossów', s => s.stats.bosses >= 5],
    ['mission1', '🎖️', 'Misja wykonana', 'Ukończ całą misję', s => missions.filter(mComplete).length >= 1],
    ['mission5', '🏅', 'Weteran', 'Ukończ 5 misji', s => missions.filter(mComplete).length >= 5],
    ['mission15', '👑', 'Legenda Areny', 'Ukończ wszystkie misje', s => missions.length && missions.every(mComplete)],
    ['lessons20', '🎓', 'Akademik', 'Ukończ 20 lekcji', s => s.stats.lessons >= 20],
    ['stick10', '🎴', 'Kolekcjoner', 'Zbierz 10 różnych naklejek', s => Object.keys(s.stickers).length >= 10],
    ['stick30', '🗃️', 'Archiwista', 'Zbierz 30 różnych naklejek', s => Object.keys(s.stickers).length >= 30],
    ['legend', '🍀', 'Szczęściarz', 'Zdobądź legendarną naklejkę', s => Object.keys(s.stickers).some(id => (STICKERS.find(x => x[0] === id) || [])[3] === 3)],
    ['sectors', '🧭', 'Wszechstronny', 'Ukończ etap w każdym sektorze', s => SECTORS.every(x => s.stats.sectors[x.id])],
    ['xp5000', '💠', 'Pięć tysięcy', 'Zdobądź 5000 XP', s => s.xp >= 5000],
  ];
  function checkAch() {
    const got = [];
    for (const a of ACH) if (!state.ach[a[0]] && a[4](state)) { state.ach[a[0]] = Date.now(); got.push(a); }
    if (got.length) save();
    got.forEach((a, k) => setTimeout(() => { sfx.ach(); toast(`<span class="toast-ic">${IH(a[1])}</span> <b>Osiągnięcie!</b> ${a[2]} <span class="muted">— ${a[3]}</span>`, 'gold'); }, 900 + k * 1400));
  }

  /* ---------- dźwięk ---------- */
  let actx = null;
  function tone(freq, dur, type = 'square', vol = 0.04, when = 0, slide) {
    if (state.muted) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime + when;
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { }
  }
  let comboPitch = 0;
  const sfx = {
    good() { const p = 1 + Math.min(comboPitch, 24) * 0.04; tone(660 * p, .07); tone(990 * p, .12, 'square', .04, .06); },
    bad() { tone(220, .12, 'sawtooth', .05, 0, 120); tone(140, .22, 'sawtooth', .05, .1); },
    click() { tone(520, .03, 'triangle', .05); },
    tick() { tone(1400, .02, 'sine', .03); },
    win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .2, 'square', .04, i * .09)); },
    lvl() { [392, 523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, .16, 'triangle', .07, i * .08)); },
    combo(n) { [0, 4, 7, 12].forEach((s, i) => tone(440 * 2 ** ((s + Math.min(n, 30) / 3) / 12), .12, 'square', .05, i * .05)); },
    ach() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, .25, 'triangle', .06, i * .1)); },
    count() { tone(440, .12, 'square', .05); },
    go() { tone(880, .3, 'square', .06, 0); tone(1320, .3, 'square', .04, .05); },
    chest() { [300, 400, 500, 650, 800, 1000].forEach((f, i) => tone(f, .1, 'triangle', .06, i * .05)); },
    rare(t) { const b = [523, 659, 784, 1046, 1318, 1568]; b.slice(0, 3 + t).forEach((f, i) => tone(f, .3, 'triangle', .07, i * .09)); },
    hit() { tone(180, .15, 'square', .07, 0, 60); tone(900, .05, 'square', .04); },
    hurt() { tone(120, .4, 'sawtooth', .08, 0, 50); },
    whoosh() { tone(200, .25, 'sine', .04, 0, 1200); },
  };

  /* ---------- efekty ---------- */
  const fx = $('#fx'); const ctx = fx.getContext('2d'); let parts = []; let fxRun = false;
  const DPR = () => window.devicePixelRatio || 1;
  function resizeFx() { fx.width = innerWidth * DPR(); fx.height = innerHeight * DPR(); }
  addEventListener('resize', resizeFx); resizeFx();
  const COLS = ['#22e4ff', '#ff3df2', '#9dff4a', '#ffd23f', '#a78bfa', '#ff8a3d'];
  function startFx() { if (!fxRun) { fxRun = true; requestAnimationFrame(fxStep); } }
  function confetti(n = 140) {
    for (let i = 0; i < n; i++) parts.push({ k: 'c', x: fx.width / 2 + (Math.random() - .5) * fx.width * .4, y: fx.height * .35, vx: (Math.random() - .5) * 24, vy: -Math.random() * 24 - 6, s: (Math.random() * 6 + 4) * DPR(), c: pick(COLS), r: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 1, g: .6, d: .006 });
    startFx();
  }
  function burst(el, color, n = 22) {
    let x = fx.width / 2, y = fx.height / 2;
    if (el && el.getBoundingClientRect) { const r = el.getBoundingClientRect(); x = (r.left + r.width / 2) * DPR(); y = (r.top + r.height / 2) * DPR(); }
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = (Math.random() * 7 + 3) * DPR(); parts.push({ k: 's', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, s: (Math.random() * 3 + 2) * DPR(), c: color || pick(COLS), life: 1, g: .15, d: .028 }); }
    parts.push({ k: 'r', x, y, rad: 6 * DPR(), c: color || '#fff', life: 1, d: .05 });
    startFx();
  }
  function fxStep() {
    ctx.clearRect(0, 0, fx.width, fx.height);
    parts = parts.filter(p => p.life > 0 && p.y < fx.height + 60);
    for (const p of parts) {
      p.life -= p.d; ctx.globalAlpha = Math.max(0, p.life);
      if (p.k === 'r') { p.rad += 5 * DPR(); ctx.strokeStyle = p.c; ctx.lineWidth = 3 * DPR(); ctx.beginPath(); ctx.arc(p.x, p.y, p.rad, 0, 7); ctx.stroke(); continue; }
      p.vy += p.g; p.vx *= .985; p.x += p.vx; p.y += p.vy;
      if (p.k === 'c') { p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); }
      else { ctx.fillStyle = p.c; ctx.shadowColor = p.c; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill(); ctx.shadowBlur = 0; }
    }
    ctx.globalAlpha = 1;
    if (parts.length) requestAnimationFrame(fxStep); else { fxRun = false; ctx.clearRect(0, 0, fx.width, fx.height); }
  }
  function toast(msg, type = '') {
    const t = h('div', { class: 'toast ' + type, html: msg });
    $('#toasts').append(t);
    setTimeout(() => { t.style.transition = 'opacity .4s, transform .4s'; t.style.opacity = 0; t.style.transform = 'translateY(10px)'; setTimeout(() => t.remove(), 400); }, 3200);
  }
  function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
  function floatText(txt, cls, near) {
    const r = (near || $('.hud-score') || document.body).getBoundingClientRect();
    const f = h('div', { class: 'floaty ' + (cls || '') }, txt);
    f.style.left = (r.left + r.width / 2) + 'px'; f.style.top = (r.top + Math.min(r.height / 2, 40)) + 'px';
    document.body.append(f); setTimeout(() => f.remove(), 1100);
  }
  function callout(txt, color) {
    const c = h('div', { class: 'callout', style: { '--cc': color || '#ffd23f' } }, txt);
    document.body.append(c); setTimeout(() => c.remove(), 1300);
  }
  function flash(kind) { const f = h('div', { class: 'screen-flash ' + kind }); document.body.append(f); setTimeout(() => f.remove(), 500); }

  /* ---------- topbar ---------- */
  const main = $('#main');
  function renderTop() {
    const r = rank(state.xp);
    const chip = $('#playerChip'); chip.innerHTML = '';
    chip.append(
      h('div', { class: 'p-info' },
        h('div', { class: 'p-name' }, state.name || 'Agent'),
        h('div', { class: 'p-rank' }, `Poz. ${r.i + 1} · ${r.title}`),
        h('div', { class: 'xpbar', title: `${state.xp} XP` }, h('i', { style: { width: (r.pct * 100) + '%' } }))),
      h('div', { class: 'avatar' }, state.avatar));
    $('#muteBtn').innerHTML = IH(state.muted ? 'mute' : 'vol');
  }
  $('#muteBtn').onclick = () => { state.muted = !state.muted; save(); renderTop(); };
  $('#logoBtn').onclick = () => renderHub();
  $('#playerChip').onclick = () => profileModal();
  const acBtn = $('#acBtn'); if (acBtn) acBtn.onclick = () => renderAcademy();
  const colBtn = $('#colBtn'); if (colBtn) colBtn.onclick = () => renderCollection();
  if (acBtn) acBtn.innerHTML = IH('book'); if (colBtn) colBtn.innerHTML = IH('cards');

  function profileModal(first) {
    const avs = ['🤖', '👾', '🦊', '🐉', '🦉', '👽', '🐼', '🦄', '🐙', '🧠', '⚡', '🚀', '🐸', '🦖', '🐧', '🦁'];
    let av = state.avatar;
    const inp = h('input', { class: 'input', id: 'nick', maxlength: 18, placeholder: 'np. ByteNinja', value: state.name });
    const avWrap = h('div', { class: 'avatars' }, avs.map(a => h('button', {
      class: a === av ? 'sel' : '', onclick: e => { av = a; avWrap.querySelectorAll('button').forEach(b => b.classList.remove('sel')); e.currentTarget.classList.add('sel'); sfx.click(); }
    }, a)));
    const go = () => {
      const n = inp.value.trim(); if (!n) { shake(inp); return; }
      state.name = n; state.avatar = av; save(); bg.remove(); renderTop(); if (first) renderHub();
    };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    const bg = h('div', { class: 'modal-bg' }, h('div', { class: 'modal' },
      h('h2', {}, first ? [I('zap'), ' Rejestracja agenta'] : 'Twój profil'),
      h('p', { class: 'muted' }, first ? 'Przed Tobą 15 misji. Każda to lekcje, kilka różnych gier i walka z bossem. Zbieraj gwiazdki, naklejki i osiągnięcia — awansuj aż do rangi Legendy Bajtów!' : 'Zmień pseudonim lub awatar.'),
      inp, avWrap,
      h('div', { class: 'row', style: { justifyContent: 'flex-end' } },
        !first && h('button', { class: 'btn ghost', onclick: e => {
          const b = e.currentTarget;
          if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = '⚠ Kliknij ponownie, by wyzerować'; b.style.color = 'var(--red)'; return; }
          const keep = { name: state.name, avatar: state.avatar, muted: state.muted };
          state = Object.assign(JSON.parse(JSON.stringify(DEF)), keep); save(); bg.remove(); renderTop(); renderHub(); toast('Postęp wyzerowany.');
        } }, 'Reset postępu'),
        !first && h('button', { class: 'btn ghost', onclick: () => bg.remove() }, 'Anuluj'),
        h('button', { class: 'btn primary', onclick: go }, first ? 'Wchodzę!' : 'Zapisz'))));
    document.body.append(bg); setTimeout(() => inp.focus(), 50);
  }

  /* ---------- nawigacja ---------- */
  let current = null, pageKey = null;
  document.addEventListener('keydown', e => { if (pageKey && !current) pageKey(e); });
  function stopCurrent() { pageKey = null; if (current) { current._cleanup(); current = null; } $('.countdown')?.remove(); }
  function screen() { stopCurrent(); main.innerHTML = ''; scrollTo(0, 0); }
  const starsHtml = (n, cls = '') => [0, 1, 2].map(i => `<span class="${i < n ? 'on' : 'off'} ${cls}">${Icons.svg('star')}</span>`).join('');

  /* ---------- hub ---------- */
  function renderHub() {
    screen();
    const totalStars = missions.reduce((a, m) => a + mStars(m), 0);
    const maxStars = missions.reduce((a, m) => a + playNodes(m).length * 3, 0);
    const done = missions.filter(mComplete).length;
    const r = rank(state.xp);
    const last = state.last && byId[state.last];
    main.append(h('section', { class: 'hero' },
      h('div', { class: 'hero-main' },
        h('div', { class: 'hero-kicker' }, `Witaj, ${state.name || 'Agencie'} ${state.avatar}`),
        h('h1', { class: 'glitch', 'data-text': 'BYTE WAR' }, h('span', {}, 'BYTE WAR')),
        h('p', {}, `${missions.length} misji po ok. 45 minut. W każdej: lekcje, kilka różnych gier, combo, skrzynki z naklejkami i walka z bossem na koniec.`),
        h('div', { class: 'row' },
          last && !mComplete(last) ? h('button', { class: 'btn primary big', style: { '--c': sectorOf(last).color }, onclick: () => renderMap(last) }, I('play'), 'Kontynuuj:', I(last.icon), last.title) :
            h('button', { class: 'btn primary big', onclick: () => { const nd = missions.filter(m => !mComplete(m)); renderMap(nd.length ? nd[0] : missions[0]); } }, I('play'), 'Graj'),
          h('button', { class: 'btn big', onclick: renderCollection }, I('cards'), 'Kolekcja'),
          h('button', { class: 'btn big ghost', onclick: renderAcademy }, I('book'), 'Powtórka'))),
      h('div', { class: 'stats' },
        h('div', { class: 'stat', style: { '--c': '#ffd23f' } }, h('div', { class: 's-ic' }, I('star')), h('div', { class: 'v' }, `${totalStars}`), h('div', { class: 'l' }, `z ${maxStars} gwiazdek`)),
        h('div', { class: 'stat', style: { '--c': '#22e4ff' } }, h('div', { class: 's-ic' }, I('flag')), h('div', { class: 'v' }, `${done}/${missions.length}`), h('div', { class: 'l' }, 'misji')),
        h('div', { class: 'stat', style: { '--c': '#ff3df2' } }, h('div', { class: 's-ic' }, I('cards')), h('div', { class: 'v' }, `${Object.keys(state.stickers).length}`), h('div', { class: 'l' }, `z ${STICKERS.length} naklejek`)),
        h('div', { class: 'progress-big' },
          h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('b', { class: 'rank-t' }, I('medal'), r.title), h('span', { class: 'muted' }, r.next > state.xp ? `${state.xp} XP · do awansu ${r.next - state.xp}` : 'Maksymalna ranga!')),
          h('div', { class: 'xpbar' }, h('i', { style: { width: (r.pct * 100) + '%' } }))))));
    const wrap = h('div', { class: 'sectors' }); main.append(wrap);
    for (const s of SECTORS) {
      const list = missions.filter(m => m.sector === s.id); if (!list.length) continue;
      wrap.append(h('section', { class: 'sector', style: { '--c': s.color } },
        h('div', { class: 'sector-h' }, h('div', { class: 'sicon' }, I(s.icon)), h('h2', {}, s.name, h('small', {}, s.sub))),
        h('div', { class: 'mcards' }, list.map(m => missionCard(m)))));
    }
  }
  function missionCard(m) {
    const p = mProgress(m), st = mStars(m), mx = playNodes(m).length * 3, comp = mComplete(m);
    const boss = m.nodes.find(n => n.type === 'boss');
    return h('button', { class: 'mcard' + (comp ? ' complete' : p > 0 ? ' started' : ''), onclick: () => { sfx.click(); renderMap(m); } },
      h('div', { class: 'mc-top' }, h('div', { class: 'mc-icon' }, I(m.icon)),
        h('div', { class: 'mc-txt' }, h('h3', {}, m.title), h('p', {}, m.tagline)),
        h('div', { class: 'mc-boss', title: 'Boss: ' + boss.boss.name }, comp ? I('trophy') : boss.boss.icon)),
      h('div', { class: 'mc-bar' }, h('i', { style: { width: (p * 100) + '%' } })),
      h('div', { class: 'mc-foot' },
        h('span', { class: 'mf star' }, I('star'), `${st}/${mx}`), h('span', { class: 'mf' }, I('layers'), `${m.nodes.length} węzłów`), h('span', { class: 'mf' }, I('clock'), `~${m.nodes.reduce((a, n) => a + nodeMin(n), 0)} min`),
        h('span', { class: 'mc-status' }, comp ? 'UKOŃCZONA' : p > 0 ? `${Math.round(p * 100)}%` : 'NOWA')));
  }

  /* ---------- mapa misji ---------- */
  const NODE_IC = { lesson: 'book', stage: 'gamepad', boss: 'skull' };
  function renderMap(m, focusI) {
    screen(); state.last = m.id; save();
    const s = sectorOf(m); const boss = m.nodes.find(n => n.type === 'boss');
    const cur = m.nodes.findIndex(n => !nodeDone(m, n.i));
    const pathBox = h('div', { class: 'mpath' });
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'mpath-svg');
    pathBox.append(svg);
    const X = [50, 74, 82, 64, 36, 18, 26, 50];
    const els = m.nodes.map((n, i) => {
      const done = nodeDone(m, n.i), open = unlocked(m, n.i);
      const stars = ms(m.id).nodes[n.i] || 0;
      const el = h('div', { class: `mnode t-${n.type} ${done ? 'done' : open ? 'open' : 'locked'} ${i === cur ? 'current' : ''}`, style: { left: X[i % X.length] + '%' } },
        h('button', { class: 'mn-btn', disabled: !open, onclick: () => openNode(m, n), title: n.title },
          h('span', { class: 'mn-ic' }, open ? (n.type === 'boss' ? n.boss.icon : I(n.icon || NODE_IC[n.type])) : I('lock')),
          done && n.type === 'lesson' ? h('span', { class: 'mn-check' }, I('check')) : null),
        h('div', { class: 'mn-lbl' },
          h('small', {}, n.type === 'lesson' ? 'LEKCJA' : n.type === 'boss' ? 'BOSS' : `ETAP`),
          h('b', {}, n.title),
          n.type !== 'lesson' && done ? h('span', { class: 'mn-stars', html: starsHtml(stars) }) : h('span', { class: 'muted mf' }, I('clock'), `${nodeMin(n)} min`)),
        i === cur ? h('div', { class: 'mn-you' }, state.avatar) : null);
      pathBox.append(el); return el;
    });
    const total = m.nodes.reduce((a, n) => a + nodeMin(n), 0);
    main.append(h('div', { class: 'map-wrap', style: { '--c': s.color } },
      h('div', { class: 'map-head' },
        h('button', { class: 'btn ghost', onclick: renderHub }, I('left'), 'Arena'),
        h('div', { class: 'mh-ic' }, I(m.icon)),
        h('div', { class: 'mh-txt' }, h('span', { class: 'tag' }, I(s.icon), s.name), h('h1', {}, m.title), h('p', { class: 'muted' }, m.tagline)),
        h('div', { class: 'mh-stats' },
          h('div', {}, h('b', {}, `${mStars(m)}/${playNodes(m).length * 3}`), h('small', {}, 'gwiazdek')),
          h('div', {}, h('b', {}, `${Math.round(mProgress(m) * 100)}%`), h('small', {}, 'postępu')),
          h('div', {}, h('b', {}, `~${total}`), h('small', {}, 'minut')))),
      h('div', { class: 'map-boss' + (mComplete(m) ? ' beaten' : '') }, h('span', { class: 'mb-ic' }, mComplete(m) ? I('trophy') : boss.boss.icon), h('div', {}, h('small', {}, mComplete(m) ? 'POKONANY BOSS' : 'NA KOŃCU CZEKA'), h('b', {}, boss.boss.name), h('div', { class: 'muted' }, boss.boss.taunt || ''))),
      pathBox));
    requestAnimationFrame(() => {
      const br = pathBox.getBoundingClientRect();
      const pts = els.map(e => { const b = e.querySelector('.mn-btn').getBoundingClientRect(); return [b.left + b.width / 2 - br.left, b.top + b.height / 2 - br.top]; });
      svg.setAttribute('viewBox', `0 0 ${br.width} ${br.height}`);
      let d = `M ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const my = (y0 + y1) / 2; d += ` C ${x0} ${my}, ${x1} ${my}, ${x1} ${y1}`; }
      const doneIdx = Math.max(0, cur === -1 ? pts.length - 1 : cur);
      let d2 = `M ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i <= doneIdx; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const my = (y0 + y1) / 2; d2 += ` C ${x0} ${my}, ${x1} ${my}, ${x1} ${y1}`; }
      svg.innerHTML = `<path d="${d}" class="mp-bg"/><path d="${d2}" class="mp-done"/>`;
      const target = els[focusI != null ? focusI : Math.max(0, cur)];
      if (target && (focusI != null || cur > 1)) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (focusI != null) { target.classList.add('unlock-anim'); burst(target.querySelector('.mn-btn'), s.color, 36); }
    });
  }
  function openNode(m, n) {
    if (!unlocked(m, n.i)) return; sfx.click();
    if (n.type === 'lesson') return openLesson(m, n);
    stageIntro(m, n);
  }

  /* ---------- lekcje ---------- */
  function slidesOf(m, n) { const L = (Arena.lessons || {})[m.id] || []; return n ? n.slides.map(i => L[i]).filter(Boolean) : L; }
  function openLesson(m, n, review) {
    screen();
    const L = slidesOf(m, n); const s = sectorOf(m); let k = 0;
    if (!L.length) { markLesson(m, n); return; }
    const body = h('div', { class: 'ls-body' }); const dots = h('div', { class: 'ls-dots' });
    const prev = h('button', { class: 'btn', onclick: () => go(k - 1) }, I('left'), 'Wstecz');
    const next = h('button', { class: 'btn primary', onclick: () => go(k + 1) }, 'Dalej', I('right'));
    const head = h('div', { class: 'ls-head' }); const count = h('span', { class: 'muted ls-count' });
    const back = () => review ? renderAcademy() : renderMap(m);
    main.append(h('div', { class: 'panel lesson', style: { '--c': s.color } },
      h('div', { class: 'row', style: { justifyContent: 'space-between' } },
        h('span', { class: 'tag' }, I('book'), `${review ? 'Powtórka' : 'Lekcja'} · ${m.title}${n ? ' · ' + n.title : ''}`),
        h('button', { class: 'btn ghost sm', onclick: back }, I('x'), 'Zamknij')),
      head, dots, body, h('div', { class: 'row ls-nav' }, prev, count, next)));
    function go(j) {
      if (j < 0) return;
      if (j >= L.length) return review ? renderAcademy() : markLesson(m, n);
      k = j; sfx.click();
      const sl = L[k];
      head.innerHTML = `<h2>${sl.t}</h2>`;
      body.innerHTML = sl.h; body.classList.remove('ls-in'); void body.offsetWidth; body.classList.add('ls-in');
      dots.innerHTML = ''; L.forEach((_, q) => dots.append(h('button', { class: 'ls-dot' + (q === k ? ' on' : q < k ? ' past' : ''), title: L[q].t, onclick: () => go(q) })));
      count.textContent = `${k + 1} / ${L.length}`;
      prev.disabled = k === 0;
      next.innerHTML = k === L.length - 1 ? IH('check') + (review ? 'Zamknij' : 'Ukończ lekcję') : 'Dalej' + IH('right');
      if (sl.init) sl.init(body);
      const p = main.querySelector('.lesson'); if (p && p.getBoundingClientRect().top < 0) p.scrollIntoView({ behavior: 'smooth' });
    }
    pageKey = e => { if (e.key === 'ArrowRight') go(k + 1); if (e.key === 'ArrowLeft') go(k - 1); if (e.key === 'Escape') back(); };
    go(0);
  }
  function markLesson(m, n) {
    const first = !nodeDone(m, n.i);
    const before = rank(state.xp).i;
    if (first) { ms(m.id).nodes[n.i] = 3; state.xp += 25; state.stats.lessons++; }
    save(); renderTop();
    sfx.win();
    if (first) { toast(`${IH('cap')} Lekcja ukończona! <b>+25 XP</b>`, 'good'); }
    if (rank(state.xp).i > before) levelUp();
    checkAch();
    renderMap(m, first ? Math.min(n.i + 1, m.nodes.length - 1) : n.i);
  }
  function levelUp() { setTimeout(() => { sfx.lvl(); confetti(260); callout(`AWANS! ${rank(state.xp).title}`, '#ffd23f'); }, 500); }

  /* ---------- intro etapu ---------- */
  function stageIntro(m, n) {
    screen();
    const s = sectorOf(m); const best = ms(m.id).best[n.i]; const st = ms(m.id).nodes[n.i] || 0;
    const prevLesson = [...m.nodes].slice(0, n.i).reverse().find(x => x.type === 'lesson');
    const isBoss = n.type === 'boss';
    const startBtn = h('button', { class: 'btn primary big', onclick: () => runStage(m, n) }, ...(isBoss ? [I('swords'), 'WALCZ!'] : [I('play'), 'START']));
    main.append(h('div', { class: 'panel stage-intro' + (isBoss ? ' boss-intro' : ''), style: { '--c': s.color } },
      h('div', { class: 'intro-head' },
        h('div', { class: 'intro-icon' + (isBoss ? ' boss-float' : '') }, isBoss ? n.boss.icon : I(n.icon || 'gamepad')),
        h('div', {}, h('span', { class: 'tag' }, I(m.icon), `${m.title} · ${isBoss ? 'BOSS' : 'Etap'}`), h('h2', {}, isBoss ? n.boss.name : n.title), h('div', { class: 'muted', html: isBoss ? (n.boss.taunt || '') : (n.desc || '') }))),
      h('h4', {}, isBoss ? 'Zasady walki' : 'Jak grać'),
      h('ul', {}, (isBoss ? [
        'Odpowiadaj na pytania z całej misji — każda dobra odpowiedź to cios w bossa.',
        'Seria 3+ dobrych odpowiedzi = <b>cios krytyczny</b> (podwójne obrażenia)!',
        `Zła odpowiedź lub koniec czasu = boss atakuje i tracisz ${Icons.svg('heart', 'heart on')}. Masz 3 serca.`,
        'Gdy boss straci połowę życia — wścieknie się i przyspieszy!'] : n.how || []).map(x => h('li', { html: x }))),
      h('div', { class: 'row', style: { marginTop: '22px', justifyContent: 'space-between' } },
        h('button', { class: 'btn ghost', onclick: () => renderMap(m) }, I('left'), 'Mapa misji'),
        h('div', { class: 'row' },
          best != null ? h('span', { class: 'muted' }, `Rekord: ${best} · `, h('span', { class: 'mn-stars', html: starsHtml(st) })) : null,
          prevLesson ? h('button', { class: 'btn', onclick: () => openLesson(m, prevLesson) }, I('book'), 'Lekcja') : null,
          startBtn))));
    startBtn.focus();
    pageKey = e => { if (e.key === 'Enter') { e.preventDefault(); startBtn.click(); } };
  }

  /* ---------- API etapu ---------- */
  const COMBO_T = [[0, 1], [3, 1.5], [6, 2], [10, 3], [15, 4]];
  const multOf = c => COMBO_T.reduce((a, t) => c >= t[0] ? t[1] : a, 1);
  const CALLS = { 5: ['ŚWIETNIE!', '#9dff4a'], 10: ['COMBO ×3!', '#22e4ff'], 15: ['NIE DO ZATRZYMANIA!', '#ff3df2'], 20: ['GENIUSZ!', '#ffd23f'], 30: ['LEGENDARNIE!', '#ff8a3d'], 40: ['CYBER-BÓG!', '#a78bfa'] };
  function makeApi(m, n, root, hud) {
    const cleanups = []; let ended = false; const notes = []; const items = {};
    const scoreEl = hud.querySelector('.hud-score'), slot = hud.querySelector('.hud-slot');
    const comboEl = hud.querySelector('.combo'); const s = sectorOf(m);
    let base = 0, bonus = 0, combo = 0, maxCombo = 0, goods = 0, bads = 0;
    const drawCombo = () => {
      const mult = multOf(combo);
      comboEl.classList.toggle('on', combo >= 3);
      comboEl.innerHTML = `<b>${IH('flame')}${combo}</b><span>×${mult}</span><i style="width:${Math.min(100, (combo % 5) * 20 + (combo >= 3 ? 20 : 0))}%"></i>`;
      comboEl.classList.remove('bump'); void comboEl.offsetWidth; comboEl.classList.add('bump');
    };
    const xsfx = Object.assign({}, sfx, {
      good() {
        combo++; goods++; maxCombo = Math.max(maxCombo, combo); comboPitch = combo; sfx.good(); drawCombo();
        if (CALLS[combo]) { callout(CALLS[combo][0], CALLS[combo][1]); sfx.combo(combo); }
        root.classList.remove('glow-ok'); void root.offsetWidth; root.classList.add('glow-ok');
      },
      bad() {
        if (combo >= 5) floatText(`COMBO ${combo} ✖`, 'neg', comboEl);
        combo = 0; bads++; comboPitch = 0; sfx.bad(); drawCombo(); flash('bad'); shake(hud);
      },
    });
    const api = {
      root, sfx: xsfx, toast, confetti, burst, shake, callout, flash, util: Arena.util, mission: m, node: n,
      get ended() { return ended; }, get combo() { return combo; },
      get score() { return base + bonus; },
      add(v, near) {
        if (!v) return;
        if (v > 0) {
          const mult = multOf(combo); const b = Math.round(v * (mult - 1));
          base += v; bonus += b;
          floatText('+' + (v + b) + (mult > 1 ? ` ×${mult}` : ''), mult >= 3 ? 'big' : '', near);
          burst(near || scoreEl, mult >= 2 ? pick(COLS) : s.color, mult >= 3 ? 34 : 18);
        } else { base = Math.max(0, base + v); floatText(String(v), 'neg', near); }
        scoreEl.textContent = base + bonus;
        scoreEl.classList.remove('pop'); void scoreEl.offsetWidth; scoreEl.classList.add('pop');
      },
      hudItem(key, cls = '') { if (!items[key]) { items[key] = h('div', { class: 'hud-item ' + cls }); slot.append(items[key]); } return items[key]; },
      on(t, ev, fn, o) { t.addEventListener(ev, fn, o); cleanups.push(() => t.removeEventListener(ev, fn, o)); },
      every(ms_, fn) { const id = setInterval(() => { if (!ended) fn(); }, ms_); cleanups.push(() => clearInterval(id)); return id; },
      later(ms_, fn) { const id = setTimeout(() => { if (!ended) fn(); }, ms_); cleanups.push(() => clearTimeout(id)); return id; },
      loop(fn) {
        let id, last = performance.now(), alive = true;
        const step = t => { if (ended || !alive) return; const dt = Math.min(.05, (t - last) / 1000); last = t; if (fn(dt) === false) { alive = false; return; } id = requestAnimationFrame(step); };
        id = requestAnimationFrame(step);
        const stop = () => { alive = false; cancelAnimationFrame(id); }; cleanups.push(stop); return stop;
      },
      timer(sec, onEnd) {
        const el = api.hudItem('timer', 'timer'); let left = sec * 1000, last = performance.now(), paused = false, stopped = false, lastWhole = Math.ceil(sec);
        const draw = () => { const v = Math.max(0, Math.ceil(left / 1000)); el.innerHTML = IH('clock') + v + 's'; el.classList.toggle('warn', v <= 5); };
        draw();
        const id = api.every(100, () => {
          const now = performance.now(); if (paused || stopped) { last = now; return; }
          left -= now - last; last = now;
          const w = Math.ceil(left / 1000); if (w !== lastWhole) { lastWhole = w; if (w <= 5 && w > 0) sfx.tick(); }
          draw(); if (left <= 0) { stopped = true; clearInterval(id); onEnd && onEnd(); }
        });
        return { get left() { return Math.max(0, left / 1000); }, add(sv) { left += sv * 1000; draw(); floatText((sv > 0 ? '+' : '') + sv + 's', sv > 0 ? 'time' : 'neg', el); }, pause() { paused = true; }, resume() { paused = false; }, stop() { stopped = true; clearInterval(id); el.classList.remove('warn'); } };
      },
      note(t) { if (t && !notes.includes(t)) notes.push(t); },
      end(max, msg, extra) { if (ended) return; api._cleanup(); finishStage(m, n, { base, bonus, max, notes, msg, maxCombo, goods, bads, extra: extra || {} }); },
      _cleanup() { ended = true; comboPitch = 0; cleanups.splice(0).forEach(f => { try { f(); } catch (e) { } }); }
    };
    drawCombo();
    return api;
  }

  async function runStage(m, n) {
    screen();
    const s = sectorOf(m);
    const hud = h('div', { class: 'hud' },
      h('button', { class: 'btn ghost sm icon-only', onclick: () => stageIntro(m, n), title: 'Przerwij' }, I('x')),
      h('div', { class: 'hud-title' }, n.type === 'boss' ? h('span', { class: 'emo' }, n.boss.icon) : I(n.icon || 'gamepad'), h('span', {}, n.type === 'boss' ? n.boss.name : n.title)),
      h('div', { class: 'hud-slot' }), h('div', { class: 'combo' }), h('div', { class: 'hud-score' }, '0'));
    const root = h('div', { class: 'game-root' });
    main.append(h('div', { class: 'game-wrap', style: { '--c': s.color } }, hud, root));
    const api = makeApi(m, n, root, hud); current = api;
    // odliczanie
    const cd = h('div', { class: 'countdown' }); document.body.append(cd);
    for (const t of ['3', '2', '1']) { if (api.ended || current !== api) { cd.remove(); return; } cd.innerHTML = `<span>${t}</span>`; sfx.count(); await wait(480); }
    if (api.ended || current !== api) { cd.remove(); return; }
    cd.innerHTML = `<span class="go">${n.type === 'boss' ? 'WALKA!' : 'START!'}</span>`; sfx.go(); setTimeout(() => cd.remove(), 520);
    try { n.type === 'boss' ? Arena.M.boss(api, n) : n.start(api); } catch (e) { console.error(e); toast('Ups, błąd gry: ' + esc(e.message), 'bad'); }
  }

  /* ---------- wynik etapu ---------- */
  function finishStage(m, n, r) {
    current = null;
    const s = sectorOf(m);
    const pct = r.max > 0 ? Math.min(1, r.base / r.max) : 0;
    const isBoss = n.type === 'boss';
    let stars = pct >= .85 ? 3 : pct >= .6 ? 2 : pct >= .3 ? 1 : 0;
    if (isBoss && !r.extra.won) stars = 0;
    const total = r.base + r.bonus;
    const st = ms(m.id); const prevStars = st.nodes[n.i] || 0; const prevBest = st.best[n.i];
    const isBest = prevBest == null || total > prevBest;
    const firstClear = prevStars === 0 && stars > 0;
    if (isBest) st.best[n.i] = total;
    st.nodes[n.i] = Math.max(prevStars, stars);
    state.stats.maxCombo = Math.max(state.stats.maxCombo, r.maxCombo);
    if (stars > 0) { state.stats.stages++; state.stats.sectors[m.sector] = 1; }
    if (stars === 3 && prevStars < 3) state.stats.perfect++;
    const wasComplete = isBoss && prevStars > 0;
    if (isBoss && r.extra.won && !wasComplete) state.stats.bosses++;
    const xp = Math.round(total / 4) + stars * 20 + (firstClear ? 40 : 0) + (isBoss && r.extra.won && !wasComplete ? 150 : 0);
    const before = rank(state.xp).i; state.xp += xp; save(); renderTop();
    const acc = r.goods + r.bads ? Math.round(r.goods / (r.goods + r.bads) * 100) : 100;
    const nextNode = m.nodes[n.i + 1];
    const missionDone = isBoss && r.extra.won;

    screen();
    const scoreEl = h('div', { class: 'big' }, '0');
    const chestBox = h('div', { class: 'chest-box' });
    const panel = h('div', { class: 'panel end-score' + (missionDone ? ' mission-done' : ''), style: { '--c': s.color } },
      missionDone ? h('div', { class: 'md-banner' }, h('div', { class: 'md-trophy' }, I('trophy')), h('h1', {}, 'MISJA UKOŃCZONA!'), h('p', {}, `${n.boss.name} pokonany! Opanowałeś: ${m.title}.`)) :
        h('h2', { class: 'end-title' }, stars === 0 ? (isBoss ? `${n.boss.icon} Boss wygrał tę rundę…` : 'Prawie! Spróbuj jeszcze raz') : stars === 3 ? 'PERFEKCYJNIE!' : stars === 2 ? 'Świetna robota!' : 'Etap zaliczony!'),
      h('div', { class: 'end-stars', html: starsHtml(stars) }),
      scoreEl,
      h('div', { class: 'end-stats' },
        h('div', {}, h('b', {}, r.base), h('small', {}, 'punkty')),
        h('div', {}, h('b', { style: { color: 'var(--yellow)' } }, '+' + r.bonus), h('small', {}, 'bonus combo')),
        h('div', {}, h('b', {}, I('flame'), r.maxCombo), h('small', {}, 'max combo')),
        h('div', {}, h('b', {}, acc + '%'), h('small', {}, 'celność'))),
      h('div', { class: 'muted' }, isBest && prevBest != null ? [I('trophy'), ' NOWY REKORD!'] : prevBest != null ? `Rekord: ${prevBest}` : ''),
      r.msg ? h('p', { html: r.msg }) : null,
      h('div', { class: 'xp-gain' }, `+${xp} XP`),
      chestBox,
      r.notes.length ? h('div', { style: { textAlign: 'left' } }, h('h4', {}, I('bulb'), ' Do zapamiętania'), h('ul', { class: 'notes' }, r.notes.slice(0, 14).map(x => h('li', { html: x })))) : null,
      h('div', { class: 'row center', style: { marginTop: '22px' } },
        h('button', { class: 'btn', onclick: () => renderMap(m) }, I('map'), 'Mapa misji'),
        h('button', { class: 'btn' + (stars === 0 ? ' primary' : ''), onclick: () => runStage(m, n) }, I('retry'), 'Jeszcze raz'),
        stars > 0 && nextNode ? h('button', { class: 'btn primary big', onclick: () => renderMap(m, nextNode.i) }, 'Dalej:', nextNode.type === 'boss' ? h('span', { class: 'emo' }, nextNode.boss.icon) : I(nextNode.type === 'lesson' ? 'book' : nextNode.icon || 'gamepad'), nextNode.type === 'boss' ? 'BOSS' : nextNode.title, I('right')) : null,
        missionDone ? h('button', { class: 'btn primary big', onclick: renderHub }, I('globe'), 'Wybierz kolejną misję') : null));
    main.append(panel);
    // odliczanie wyniku
    const t0 = performance.now(), D = 900;
    const step = () => { const p = Math.max(0, Math.min(1, (performance.now() - t0) / D)); scoreEl.textContent = Math.round(total * (1 - (1 - p) ** 3)); if (p < 1 && scoreEl.isConnected) requestAnimationFrame(step); };
    setTimeout(() => { scoreEl.textContent = total; }, D + 100);
    requestAnimationFrame(step);
    if (stars > 0) {
      const luck = (isBoss ? 2 : 0) + (stars === 3 ? 1 : 0);
      const rolls = isBoss ? 2 : stars === 3 ? 2 : 1;
      chestBox.append(h('div', { class: 'chest-hint muted' }, 'Kliknij skrzynkę, aby ją otworzyć!'),
        h('button', { class: 'chest' + (isBoss ? ' gold' : ''), onclick: e => openChest(e.currentTarget, rolls, luck) }, I(isBoss ? 'crown' : 'gift')));
    }
    if (stars >= 2 || missionDone) { setTimeout(() => { confetti(missionDone ? 400 : stars === 3 ? 220 : 120); sfx.win(); }, 300); }
    if (missionDone) setTimeout(() => { confetti(300); sfx.lvl(); }, 1300);
    if (rank(state.xp).i > before) levelUp();
    checkAch();
  }
  function openChest(btn, rolls, luck) {
    if (btn.dataset.open) return; btn.dataset.open = 1;
    btn.classList.add('opening'); sfx.chest();
    setTimeout(() => {
      const box = btn.parentElement; box.innerHTML = '';
      const row = h('div', { class: 'loot-row' }); box.append(row);
      for (let i = 0; i < rolls; i++) {
        const st = rollSticker(luck); const isNew = !state.stickers[st[0]];
        state.stickers[st[0]] = (state.stickers[st[0]] || 0) + 1;
        if (!isNew) state.xp += 10 + st[3] * 15;
        const card = h('div', { class: `loot r${st[3]}`, style: { '--rc': RAR[st[3]].c, animationDelay: (i * .35) + 's' } },
          h('div', { class: 'loot-em' }, st[1]), h('b', {}, st[2]), h('small', {}, RAR[st[3]].n), h('span', { class: 'loot-new' }, isNew ? 'NOWA!' : `duplikat +${10 + st[3] * 15} XP`));
        row.append(card);
        setTimeout(() => { sfx.rare(st[3]); burst(card, RAR[st[3]].c, 30 + st[3] * 20); if (st[3] >= 2) confetti(80 + st[3] * 60); if (st[3] === 3) callout('LEGENDARNA!', '#ffd23f'); }, 300 + i * 350);
      }
      save(); renderTop(); checkAch();
    }, 700);
  }

  /* ---------- kolekcja ---------- */
  function renderCollection() {
    screen();
    const have = Object.keys(state.stickers).length;
    main.append(h('section', { class: 'academy-hero' }, h('h1', {}, I('cards'), 'Kolekcja'),
      h('p', { class: 'muted' }, 'Naklejki wypadają ze skrzynek po każdym zaliczonym etapie. 3 gwiazdki = lepsze szanse, a skrzynka bossa to złota skrzynia! Duplikaty zamieniają się w XP.')));
    main.append(h('div', { class: 'col-grid-wrap' },
      h('div', { class: 'row', style: { justifyContent: 'space-between', marginBottom: '10px' } }, h('b', {}, `Naklejki: ${have}/${STICKERS.length}`)),
      h('div', { class: 'rar-legend', html: RAR.map(r => `<span><i style="background:${r.c}"></i>${r.n}</span>`).join('') }),
      h('div', { class: 'col-grid' }, STICKERS.map(st => {
        const c = state.stickers[st[0]];
        return h('div', { class: `col-card r${st[3]} ${c ? 'got' : 'nope'}`, style: { '--rc': RAR[st[3]].c }, title: c ? `${st[2]} (${RAR[st[3]].n}) ×${c}` : '???' },
          h('div', { class: 'loot-em' }, c ? st[1] : I('help')), h('small', {}, c ? st[2] : '???'), c > 1 ? h('span', { class: 'cnt' }, '×' + c) : null);
      }))));
    main.append(h('h2', { style: { marginTop: '30px' } }, I('medal'), `Osiągnięcia ${Object.keys(state.ach).length}/${ACH.length}`),
      h('div', { class: 'ach-grid' }, ACH.map(a => h('div', { class: 'ach' + (state.ach[a[0]] ? ' got' : '') }, h('div', { class: 'ach-ic' }, I(state.ach[a[0]] ? a[1] : 'lock')), h('div', {}, h('b', {}, a[2]), h('div', { class: 'muted' }, a[3]))))));
    const st = state.stats;
    main.append(h('h2', { style: { marginTop: '30px' } }, I('trend'), 'Statystyki'),
      h('div', { class: 'stats', style: { gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' } },
        [['Ukończone lekcje', st.lessons], ['Zaliczone etapy', st.stages], ['Etapy na 3★', st.perfect], ['Pokonani bossowie', st.bosses], ['Rekord combo', st.maxCombo], ['XP', state.xp]].map(([l, v]) => h('div', { class: 'stat' }, h('div', { class: 'v' }, v), h('div', { class: 'l' }, l)))));
  }

  /* ---------- powtórka ---------- */
  function renderAcademy() {
    screen();
    main.append(h('section', { class: 'academy-hero' }, h('h1', {}, I('book'), 'Powtórka'),
      h('p', { class: 'muted' }, 'Wszystkie materiały z misji w jednym miejscu — przejrzyj je przed sprawdzianem albo gdy utkniesz w grze. Strzałki ← → przełączają slajdy.')));
    const wrap = h('div', { class: 'sectors' }); main.append(wrap);
    for (const s of SECTORS) {
      const list = missions.filter(m => m.sector === s.id); if (!list.length) continue;
      wrap.append(h('section', { class: 'sector', style: { '--c': s.color } },
        h('div', { class: 'sector-h' }, h('div', { class: 'sicon' }, I(s.icon)), h('h2', {}, s.name, h('small', {}, s.sub))),
        h('div', { class: 'ac-list' }, list.map(m => {
          const L = slidesOf(m);
          return h('div', { class: 'ac-item' + (mComplete(m) ? ' done' : '') },
            h('div', { class: 'ac-ic' }, I(m.icon)),
            h('div', { class: 'ac-txt' }, h('b', {}, m.title), h('div', { class: 'muted' }, L.map(x => x.t.replace(/<[^>]+>/g, '')).join(' · '))),
            h('div', { class: 'ac-btns' },
              h('button', { class: 'btn primary', onclick: () => openLesson(m, null, true) }, I('book'), `${L.length} slajdów`),
              h('button', { class: 'btn ghost', onclick: () => renderMap(m) }, I('map'), 'Misja')));
        }))));
    }
  }

  /* ---------- kolorowanie kodu ---------- */
  function hlCpp(line) {
    const re = /("(?:[^"\\]|\\.)*")|(\/\/.*$)|(#\s*\w+\s*<[^>]*>|#\s*\w+)|(\b\d+(?:\.\d+)?\b)|(\b(?:int|double|float|char|bool|void|for|while|do|if|else|return|using|namespace|const|long|string|true|false|break|continue|cout|cin|endl|std|main|swap)\b)/g;
    let out = '', last = 0, mm;
    while ((mm = re.exec(line))) {
      out += esc(line.slice(last, mm.index));
      const cls = mm[1] ? 'str' : mm[2] ? 'com' : mm[3] ? 'pre' : mm[4] ? 'num' : 'kw';
      out += `<span class="tk-${cls}">${esc(mm[0])}</span>`; last = re.lastIndex;
    }
    return out + esc(line.slice(last));
  }
  function codeBlock(lines, lang = 'cpp', onLine) {
    if (typeof lines === 'string') lines = lines.split('\n');
    const el = h('div', { class: 'code' + (onLine ? ' clickable' : '') });
    lines.forEach((l, k) => {
      const ln = h('div', { class: 'ln' }, h('span', { class: 'n' }, k + 1), h('span', { html: lang === 'cpp' ? hlCpp(l) : esc(l) }));
      if (onLine) ln.addEventListener('click', () => onLine(k, ln));
      el.append(ln);
    });
    return el;
  }

  function boot() { renderTop(); renderHub(); if (!state.name) profileModal(true); }

  window.Arena = { mission, boot, codeBlock, hl: hlCpp, lessons: {}, M: {}, util: { h, $, shuffle, rnd, pick, esc, wait }, sfx, missions };
})();
