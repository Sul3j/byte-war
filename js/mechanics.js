/* Wspólne mechaniki etapów */
(function () {
  const { h, shuffle, rnd, pick, esc } = Arena.util;
  const M = Arena.M;
  const norm = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ').replace(',', '.');

  /* ---------------- QUIZ ----------------
     q: {q, options[], answer(idx), explain, code?, lang?, input?, before?(wrap), time?}  */
  M.quiz = function (api, qs, opt = {}) {
    const { container = api.root, time = 20, points = 10, onDone, label = 'Pytanie' } = opt;
    let i = 0, correct = 0;
    const wrap = h('div', { class: 'quiz' }); container.append(wrap);
    const prog = api.hudItem('qprog');
    const pbar = h('div', { class: 'q-progress' }); container.insertBefore(pbar, wrap);
    let keyHandler = null;
    api.on(document, 'keydown', e => keyHandler && keyHandler(e));
    function show() {
      if (api.ended) return;
      pbar.innerHTML = qs.map((_, k) => `<i class="${k < i ? 'd' : k === i ? 'c' : ''}"></i>`).join('');
      if (i >= qs.length) { keyHandler = null; prog.textContent = '✔'; onDone ? onDone(correct) : api.end(qs.length * points); return; }
      const q = qs[i]; prog.textContent = `${label} ${i + 1}/${qs.length}`;
      wrap.innerHTML = ''; wrap.classList.remove('q-in'); void wrap.offsetWidth; wrap.classList.add('q-in');
      if (q.before) q.before(wrap);
      if (q.q) wrap.append(h('div', { class: 'q-text', html: q.q }));
      if (q.code) wrap.append(Arena.codeBlock(q.code, q.lang || 'cpp'));
      const bar = h('div', { class: 'q-timer' }, h('i')); wrap.append(bar);
      const T = (q.time || time) * 1000, t0 = performance.now(); let done = false;
      const tid = api.every(50, () => {
        const el = performance.now() - t0; bar.firstChild.style.width = Math.max(0, 100 - el / T * 100) + '%';
        if (el >= T && !done) resolve(null);
      });
      let optsEl, inputEl, btns = [];
      const order = q.input ? null : (q.keep ? q.options.map((o, k) => k) : shuffle(q.options.map((o, k) => k)));
      if (q.input) {
        inputEl = h('input', { class: 'input', placeholder: q.placeholder || 'Wpisz odpowiedź…', autocomplete: 'off', id: 'qin' });
        wrap.append(h('div', { class: 'q-input' }, inputEl, h('button', { class: 'btn primary', onclick: () => resolve(inputEl.value) }, 'OK')));
        setTimeout(() => inputEl.focus(), 30);
        inputEl.addEventListener('keydown', e => { if (e.key === 'Enter' && !done) { e.stopPropagation(); resolve(inputEl.value); } });
      } else {
        optsEl = h('div', { class: 'opts' + (q.options.length > 4 ? ' many' : '') + (q.grid ? ' grid-' + q.grid : '') });
        order.forEach((k, n) => { const b = h('button', { class: 'opt', onclick: () => resolve(k) }, h('span', { class: 'k' }, n + 1), h('span', { html: q.options[k] })); btns[k] = b; optsEl.append(b); });
        wrap.append(optsEl);
      }
      keyHandler = e => { if (done || q.input) return; const n = parseInt(e.key); if (n >= 1 && n <= order.length) resolve(order[n - 1]); };
      function isOk(c) {
        if (c == null) return false;
        if (!q.input) return c === q.answer;
        const ans = [].concat(q.answer); const v = norm(c);
        return ans.some(a => typeof a === 'number' ? Math.abs(parseFloat(v) - a) < 0.051 : norm(a) === v);
      }
      function resolve(c) {
        if (done) return; done = true; clearInterval(tid);
        const ok = isOk(c);
        const near = optsEl ? (btns[c] || optsEl) : inputEl;
        if (ok) { const speed = Math.max(0, 1 - (performance.now() - t0) / T); api.add(points + Math.round(speed * 4), near); api.sfx.good(); correct++; }
        else { api.sfx.bad(); api.note(q.explain || ''); }
        if (optsEl) { optsEl.classList.add('locked'); btns.forEach((b, k) => { if (k === q.answer) b.classList.add('ok'); else if (k === c) b.classList.add('no'); else b.classList.add('dim'); }); }
        if (inputEl) { inputEl.disabled = true; inputEl.classList.add(ok ? 'ok' : 'no'); }
        const right = q.input ? [].concat(q.answer)[0] : null;
        const fb = h('div', { class: 'feedback ' + (ok ? 'ok' : 'no') },
          h('div', { class: 'fh' }, ok ? pick(['✔ Dobrze!', '✔ Tak jest!', '✔ Brawo!', '✔ Idealnie!']) : (c == null ? '⌛ Czas minął!' : '✖ Niestety')),
          !ok && q.input ? h('div', { html: `Poprawna odpowiedź: <b>${esc(String(right).replace('.', ','))}</b>` }) : null,
          q.explain ? h('div', { class: 'muted', html: q.explain }) : null);
        wrap.append(fb);
        const go = () => { i++; show(); };
        if (ok) { const t = api.later(q.explain ? 1500 : 800, go); keyHandler = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clearTimeout(t); keyHandler = null; go(); } }; fb.append(h('div', { class: 'auto-next' })); }
        else {
          const nextBtn = h('button', { class: 'btn primary', style: { marginTop: '10px' }, onclick: () => { keyHandler = null; go(); } }, i + 1 < qs.length ? 'Dalej ▶' : 'Zakończ ▶');
          fb.append(h('div', {}, nextBtn));
          keyHandler = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextBtn.click(); } };
        }
      }
    }
    show();
  };
  Arena.quiz = M.quiz;

  /* ---------------- SORTER ----------------
     bins: [{label, color}], items: [[text, binIdx, explain]] */
  M.sorter = function (api, cfg) {
    const { bins, items, n = 20, lives = 3, speed0 = 40, inc = 4.5, onDone, prompt } = cfg;
    const deck = shuffle(items).slice(0, n); const N = deck.length;
    let idx = -1, y = 0, speed = speed0, life = lives, card = null, busy = true;
    const livesEl = api.hudItem('lives'), prog = api.hudItem('prog');
    const drawL = () => { livesEl.innerHTML = Icons.hearts(life, lives); };
    const arena = h('div', { class: 'fall-arena', style: { '--bins': bins.length } });
    const binEls = bins.map((b, k) => h('div', { class: 'fall-bin', style: { '--bc': b.color || 'var(--c)' }, onclick: () => decide(k) },
      h('div', { class: 'fb-label' }, h('span', { class: 'fb-key' }, bins.length === 2 ? (k ? '→' : '←') : k + 1), b.label)));
    const binsRow = h('div', { class: 'fall-bins' }, binEls);
    arena.append(binsRow, h('div', { class: 'fall-floor' }), h('div', { class: 'fall-stars' }));
    const fb = h('div', { class: 'fall-fb' }, prompt || 'Klikaj właściwą kolumnę albo używaj klawiszy.');
    api.root.append(arena, fb);
    drawL();
    function next() {
      idx++; if (idx >= N || life <= 0) return over();
      prog.textContent = `${idx + 1}/${N}`;
      card = h('div', { class: 'fall-card' }, deck[idx][0]); arena.append(card);
      y = 0; busy = false; speed = speed0 + idx * inc;
    }
    function over() {
      stopLoop();
      if (life <= 0) { api.callout('KONIEC ŻYĆ', '#ff4d6d'); }
      api.later(700, () => onDone ? onDone() : api.end(N * 10));
    }
    function decide(k) {
      if (busy || !card) return; busy = true;
      const item = deck[idx]; const ok = item[1] === k;
      const target = binEls[k].getBoundingClientRect(), ar = arena.getBoundingClientRect();
      card.style.transition = 'all .28s cubic-bezier(.5,-0.3,.7,1)';
      card.style.left = (target.left - ar.left + target.width / 2) + 'px';
      card.style.top = (ar.height - 40) + 'px'; card.style.opacity = 0; card.style.transform = 'translateX(-50%) scale(.6)';
      const c = card; setTimeout(() => c.remove(), 300); card = null;
      binEls[k].classList.remove('hit-ok', 'hit-no'); void binEls[k].offsetWidth; binEls[k].classList.add(ok ? 'hit-ok' : 'hit-no');
      if (ok) { api.add(10, binEls[k]); api.sfx.good(); fb.innerHTML = `<span class="okc">✔</span> ${item[2] || ''}`; }
      else { life--; api.sfx.bad(); fb.innerHTML = `<span class="noc">✖ To: ${bins[item[1]].label}.</span> ${item[2] || ''}`; api.note(`<b>${item[0]}</b> → ${bins[item[1]].label}. ${item[2] || ''}`); }
      drawL(); api.later(260, next);
    }
    function miss() {
      busy = true; const item = deck[idx]; life--; api.sfx.bad();
      fb.innerHTML = `<span class="noc">⌛ Za późno! To: ${bins[item[1]].label}.</span> ${item[2] || ''}`; api.note(`<b>${item[0]}</b> → ${bins[item[1]].label}. ${item[2] || ''}`);
      card.classList.add('crash'); const c = card; setTimeout(() => c.remove(), 300); card = null; drawL(); api.later(350, next);
    }
    api.on(document, 'keydown', e => {
      if (bins.length === 2) { if (['ArrowLeft', 'a', 'A'].includes(e.key)) { e.preventDefault(); decide(0); } if (['ArrowRight', 'd', 'D'].includes(e.key)) { e.preventDefault(); decide(1); } }
      const k = parseInt(e.key); if (k >= 1 && k <= bins.length) decide(k - 1);
    });
    const stopLoop = api.loop(dt => {
      if (!card || busy) return;
      y += speed * dt; card.style.top = y + 'px';
      const lim = arena.clientHeight - binsRow.offsetHeight - card.offsetHeight - 4;
      card.classList.toggle('danger', y > lim * .7);
      if (y > lim) miss();
    });
    api.later(300, next);
  };

  /* ---------------- SWIPE ---------------- cards: [[cat, text, value(0/1), explain]] */
  M.swipe = function (api, cfg) {
    const { cards, n = 14, labels = ['MIT', 'FAKT'], time = 0, onDone } = cfg;
    const deck = shuffle(cards).slice(0, n); const N = deck.length;
    let i = 0, lock = false;
    const prog = api.hudItem('prog');
    const zone = h('div', { class: 'swipe-zone' });
    const fb = h('div', { class: 'feedback', style: { visibility: 'hidden' } }, '…');
    api.root.append(zone,
      h('div', { class: 'swipe-btns' },
        h('button', { class: 'btn red', onclick: () => answer(0) }, `← ✖ ${labels[0]}`),
        h('button', { class: 'btn green', onclick: () => answer(1) }, `${labels[1]} ✔ →`)), fb);
    let card;
    const mk = (item, back) => h('div', { class: 'swipe-card' + (back ? ' back' : '') },
      h('div', { class: 'stamp f' }, labels[1]), h('div', { class: 'stamp m' }, labels[0]),
      h('div', { class: 'cat' }, item[0]), h('div', { class: 'st' }, item[1]));
    let tm = null;
    function render() {
      zone.innerHTML = ''; prog.textContent = `Karta ${Math.min(i + 1, N)}/${N}`;
      if (i + 2 < N) zone.append(mk(deck[i + 2], true));
      if (i + 1 < N) zone.append(mk(deck[i + 1], true));
      card = mk(deck[i]); zone.append(card); bindDrag(card); lock = false;
      if (time) { tm && tm.stop(); tm = api.timer(time, () => { if (!lock) { lock = true; api.sfx.bad(); api.note(`<b>${deck[i][2] ? labels[1] : labels[0]}:</b> ${deck[i][1]} — ${deck[i][3]}`); fbShow(false, deck[i]); i++; api.later(500, step); } }); }
    }
    function bindDrag(c) {
      let sx = 0, dx = 0, drag = false;
      c.addEventListener('pointerdown', e => { if (lock) return; drag = true; sx = e.clientX; c.setPointerCapture(e.pointerId); c.style.transition = 'none'; });
      c.addEventListener('pointermove', e => {
        if (!drag) return; dx = e.clientX - sx;
        c.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
        c.querySelector('.stamp.f').style.opacity = Math.max(0, dx / 120);
        c.querySelector('.stamp.m').style.opacity = Math.max(0, -dx / 120);
      });
      const up = () => { if (!drag) return; drag = false; c.style.transition = 'transform .25s'; if (Math.abs(dx) > 100) answer(dx > 0 ? 1 : 0); else { c.style.transform = ''; c.querySelectorAll('.stamp').forEach(s => s.style.opacity = 0); } dx = 0; };
      c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    }
    function fbShow(ok, item) {
      fb.style.visibility = 'visible'; fb.className = 'feedback ' + (ok ? 'ok' : 'no');
      fb.innerHTML = `<div class="fh">${ok ? '✔ Dobrze' : '✖ Pudło'} – to ${item[2] ? labels[1] : labels[0]}</div><div class="muted">${item[3] || ''}</div>`;
    }
    function step() { if (i >= N) { tm && tm.stop(); api.later(600, () => onDone ? onDone() : api.end(N * 10)); } else render(); }
    function answer(v) {
      if (lock || i >= N) return; lock = true; tm && tm.stop();
      const item = deck[i]; const ok = v === item[2];
      card.style.transition = 'transform .35s, opacity .35s';
      card.style.transform = `translateX(${v ? 600 : -600}px) rotate(${v ? 30 : -30}deg)`; card.style.opacity = 0;
      card.querySelector(v ? '.stamp.f' : '.stamp.m').style.opacity = 1;
      if (ok) { api.add(10, zone); api.sfx.good(); } else { api.sfx.bad(); api.note(`<b>${item[2] ? labels[1] : labels[0]}:</b> ${item[1]} — ${item[3]}`); }
      fbShow(ok, item); i++; api.later(380, step);
    }
    api.on(document, 'keydown', e => { if (e.key === 'ArrowRight') answer(1); if (e.key === 'ArrowLeft') answer(0); });
    render();
  };

  /* ---------------- MATCH (pary) ---------------- pairs: [[a, b]] */
  M.match = function (api, cfg) {
    const { pairs, per = 5, rounds = 3, time = 45, left = 'Pojęcie', right = 'Znaczenie', onDone } = cfg;
    const pool = shuffle(pairs); const R = Math.min(rounds, Math.ceil(pool.length / per));
    let r = 0, total = 0; const prog = api.hudItem('prog');
    const box = h('div'); api.root.append(box);
    let timer;
    function round() {
      if (r >= R) return onDone ? onDone() : api.end(total * 10);
      const set = pool.slice(r * per, r * per + per); if (!set.length) { r = R; return round(); }
      total += set.length; prog.textContent = `Runda ${r + 1}/${R}`;
      let selL = null, selR = null, left_ = set.length, done = false;
      const L = shuffle(set.map((p, k) => ({ k, t: p[0] }))), Rr = shuffle(set.map((p, k) => ({ k, t: p[1] })));
      const colL = h('div', { class: 'mcol' }, h('div', { class: 'mcol-h' }, left)), colR = h('div', { class: 'mcol' }, h('div', { class: 'mcol-h' }, right));
      const btnsL = L.map(o => { const b = h('button', { class: 'mtile l', html: o.t, onclick: () => sel('L', o, b) }); colL.append(b); return b; });
      const btnsR = Rr.map(o => { const b = h('button', { class: 'mtile r', html: o.t, onclick: () => sel('R', o, b) }); colR.append(b); return b; });
      box.innerHTML = ''; box.append(h('div', { class: 'match-board' }, colL, h('div', { class: 'mlink' }, '⇄'), colR));
      timer && timer.stop(); timer = api.timer(time, () => finishRound(true));
      function sel(side, o, b) {
        if (done || b.classList.contains('gone')) return; api.sfx.click();
        if (side === 'L') { btnsL.forEach(x => x.classList.remove('sel')); selL = { o, b }; } else { btnsR.forEach(x => x.classList.remove('sel')); selR = { o, b }; }
        b.classList.add('sel');
        if (selL && selR) {
          const a = selL, c = selR; selL = selR = null;
          if (a.o.k === c.o.k) {
            a.b.classList.add('gone'); c.b.classList.add('gone'); a.b.classList.remove('sel'); c.b.classList.remove('sel');
            api.add(10, c.b); api.sfx.good(); left_--; if (left_ === 0) finishRound(false);
          } else {
            api.sfx.bad(); [a.b, c.b].forEach(x => { x.classList.add('wrong'); setTimeout(() => x.classList.remove('wrong', 'sel'), 450); });
            api.note(`<b>${set[a.o.k][0]}</b> — ${set[a.o.k][1]}`);
          }
        }
      }
      function finishRound(timeout) {
        if (done) return; done = true; timer.stop();
        if (timeout) { set.forEach((p, k) => { if (!btnsL.find((b, q) => L[q].k === k).classList.contains('gone')) api.note(`<b>${p[0]}</b> — ${p[1]}`); }); api.callout('CZAS!', '#ff4d6d'); }
        else { const bonus = Math.round(timer.left); if (bonus > 0) { api.add(bonus, box); api.callout(`RUNDA! +${bonus}`, '#9dff4a'); } }
        r++; api.later(900, round);
      }
    }
    round();
  };

  /* ---------------- ORDER (kolejność) ---------------- sets: [{title, items[]}] */
  M.order = function (api, cfg) {
    const { sets, mono = false, onDone } = cfg;
    let s = 0; const prog = api.hudItem('prog');
    function show() {
      if (s >= sets.length) return onDone ? onDone() : api.end(sets.length * 30);
      const S = sets[s]; prog.textContent = `Zadanie ${s + 1}/${sets.length}`;
      let arr = shuffle(S.items); while (arr.join('|') === S.items.join('|')) arr = shuffle(S.items);
      let sel = null, tries = 0, done = false;
      const list = h('div', { class: 'order-list' + (mono ? ' mono' : '') }); const fb = h('div');
      const btn = h('button', { class: 'btn primary', onclick: check }, '✔ Sprawdź kolejność');
      function draw() {
        list.innerHTML = '';
        arr.forEach((line, k) => list.append(h('button', { class: 'order-item' + (sel === k ? ' sel' : ''), onclick: () => {
          if (done) return; api.sfx.click();
          if (sel === null) sel = k; else { [arr[sel], arr[k]] = [arr[k], arr[sel]]; sel = null; }
          draw();
        } }, h('span', { class: 'oi-n' }, k + 1), h('span', { html: mono ? esc(line) : line }))));
      }
      function check() {
        tries++;
        const okCount = arr.filter((l, k) => l === S.items[k]).length; const ok = okCount === arr.length;
        [...list.children].forEach((b, k) => b.classList.add(arr[k] === S.items[k] ? 'ok' : 'no'));
        if (ok || tries >= 3) {
          done = true; btn.remove();
          if (ok) { api.add(tries === 1 ? 30 : tries === 2 ? 20 : 10, list); api.sfx.good(); }
          else { api.sfx.bad(); arr = S.items.slice(); draw(); [...list.children].forEach(b => b.classList.add('ok')); api.note(`${S.title}: ${S.items.map(x => mono ? esc(x) : x).join(' → ')}`); }
          fb.innerHTML = ''; fb.append(h('div', { class: 'feedback ' + (ok ? 'ok' : 'no') }, h('div', { class: 'fh' }, ok ? '✔ Idealna kolejność!' : 'Oto poprawna kolejność.'), S.ex ? h('div', { class: 'muted', html: S.ex }) : null,
            h('button', { class: 'btn primary', style: { marginTop: '10px' }, onclick: () => { s++; show(); } }, 'Dalej ▶')));
        } else {
          api.sfx.bad(); fb.innerHTML = `<div class="feedback no"><div class="fh">Na miejscu: ${okCount}/${arr.length} (próba ${tries}/3). Zielone są dobrze.</div></div>`;
          api.later(1500, () => { if (!done) [...list.children].forEach(b => b.classList.remove('ok', 'no')); });
        }
      }
      api.root.innerHTML = '';
      api.root.append(h('div', { class: 'mission' }, h('div', { class: 'mi' }, '🧩'), h('div', { class: 'mt', html: S.title + '<div class="muted" style="font-size:.85rem;font-weight:400">Kliknij dwa elementy, aby zamienić je miejscami.</div>' })), list, h('div', { class: 'row', style: { marginTop: '12px' } }, btn), fb);
      draw();
    }
    show();
  };

  /* ---------------- TERMINAL ---------------- tasks: [{t, re, a, out, ex, prompt?(p)}] */
  M.terminal = function (api, cfg) {
    const { tasks, time = 240, story, onDone } = cfg;
    let i = 0, tries = 0, hinted = false, busy = true, prompt = 'C:\\Users\\agent>';
    const log = h('div', { class: 'term-log' });
    const promptEl = h('span', { class: 'prompt' }, prompt);
    const input = h('input', { autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Polecenie', id: 'term' });
    const missionT = h('div', { class: 'mt' });
    const hintBtn = h('button', { class: 'btn', onclick: hint }, '💡 Podpowiedź');
    const prog = api.hudItem('prog');
    api.root.append(
      h('div', { class: 'mission' }, h('div', { class: 'mi' }, '🎯'), h('div', { style: { flex: 1 } }, h('div', { class: 'muted', style: { fontSize: '.8rem' } }, 'MISJA'), missionT), hintBtn),
      h('div', { class: 'terminal' },
        h('div', { class: 'term-bar' }, h('i'), h('i'), h('i'), 'Wiersz polecenia — agent@PRACOWNIA'),
        log, h('div', { class: 'term-line', onclick: () => input.focus() }, promptEl, input)));
    const print = (txt, cls = '') => { log.append(h('div', { class: cls, html: txt })); log.scrollTop = log.scrollHeight; };
    print('Microsoft Windows [Wersja 10.0.19045]\n(c) Symulator konsoli. Wpisz polecenie i naciśnij Enter.\n', 'info');
    if (story) print(story, 'story');
    const finish = () => { busy = true; timer.stop(); api.later(900, () => onDone ? onDone() : api.end(tasks.length * 10)); };
    const timer = api.timer(time, () => { print('\n⏱ KONIEC CZASU!', 'err'); finish(); });
    function load() {
      if (i >= tasks.length) { print('\n★ WSZYSTKIE ZADANIA WYKONANE ★', 'ok'); return finish(); }
      tries = 0; hinted = false; busy = false; hintBtn.disabled = false;
      prog.textContent = `Zadanie ${i + 1}/${tasks.length}`;
      missionT.innerHTML = tasks[i].t;
      print(`\n[${i + 1}] ${tasks[i].t}`, 'task');
      input.value = ''; input.focus();
    }
    function hint() {
      if (hinted || busy) return; hinted = true; hintBtn.disabled = true; api.sfx.click();
      const word = tasks[i].a.split(' ')[0];
      print(`💡 Polecenie zaczyna się od: <b>${esc(word.slice(0, 2))}${'_'.repeat(Math.max(0, word.length - 2))}</b> (${word.length} liter)`, 'info');
      input.focus();
    }
    api.on(input, 'keydown', e => {
      if (e.key !== 'Enter') return;
      const raw = input.value; const v = raw.trim().toLowerCase().replace(/\s+/g, ' ');
      if (!v || busy) return;
      print(esc(prompt + raw), 'cmd'); input.value = '';
      const t = tasks[i];
      if (t.re.test(v)) {
        api.add((tries === 0 ? 10 : 5) - (hinted ? 3 : 0), input); api.sfx.good();
        if (t.clear) log.innerHTML = '';
        if (t.out) print(esc(t.out));
        if (t.prompt) { prompt = t.prompt(prompt); promptEl.textContent = prompt; }
        print('✔ ' + t.ex, 'ok');
        i++; busy = true; api.later(650, load);
      } else {
        tries++; api.sfx.bad();
        print(`'${esc(raw.trim().split(' ')[0])}' — to nie to polecenie. Spróbuj jeszcze raz.`, 'err');
        if (tries >= 2) { print(`➜ Poprawnie: <b>${esc(t.a)}</b>  —  ${t.ex}`, 'info'); api.note(t.ex); i++; busy = true; api.later(1500, load); }
      }
    });
    load();
  };

  /* ---------------- BOSS ---------------- */
  M.boss = function (api, node) {
    const B = node.boss; const HP = B.hp || 12; let hp = HP, lives = 3, rage = false, idx = 0, busy = false, dmgTotal = 0;
    let pool = shuffle(node.pool());
    const hpFill = h('i'), hpTxt = h('span');
    const bossEl = h('div', { class: 'boss-em' }, B.icon);
    const hearts = api.hudItem('lives');
    const qBox = h('div', { class: 'boss-q' });
    const arena = h('div', { class: 'boss-arena' },
      h('div', { class: 'boss-top' }, h('div', { class: 'boss-name' }, B.name), h('div', { class: 'boss-hp' }, hpFill, hpTxt)),
      bossEl, h('div', { class: 'boss-say' }));
    api.root.append(arena, qBox);
    const say = t => { const s = arena.querySelector('.boss-say'); s.textContent = t; s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); };
    const drawHp = () => { hpFill.style.width = (hp / HP * 100) + '%'; hpTxt.textContent = `${hp}/${HP}`; hearts.innerHTML = Icons.hearts(lives, 3); arena.classList.toggle('rage', rage); };
    drawHp(); say(B.taunt || 'Nie masz szans!');
    let keyH = null; api.on(document, 'keydown', e => keyH && keyH(e));
    function ask() {
      if (hp <= 0 || lives <= 0) return;
      if (idx >= pool.length) { pool = shuffle(node.pool()); idx = 0; }
      const q = pool[idx++]; busy = false;
      const T = (rage ? 9 : 13) * 1000 * (q.code ? 1.8 : 1); const t0 = performance.now();
      const bar = h('div', { class: 'q-timer' }, h('i'));
      const order = shuffle(q.options.map((o, k) => k));
      const opts = h('div', { class: 'opts' });
      const btns = [];
      order.forEach((k, n) => { const b = h('button', { class: 'opt', onclick: () => resolve(k) }, h('span', { class: 'k' }, n + 1), h('span', { html: q.options[k] })); btns[k] = b; opts.append(b); });
      qBox.innerHTML = ''; qBox.append(h('div', { class: 'q-text', html: q.q }), q.code ? Arena.codeBlock(q.code) : '');
      if (q.before) { const w = h('div', { class: 'boss-extra' }); q.before(w); qBox.append(w); }
      qBox.append(bar, opts);
      keyH = e => { const n = parseInt(e.key); if (n >= 1 && n <= order.length) resolve(order[n - 1]); };
      const tid = api.every(50, () => { const el = performance.now() - t0; bar.firstChild.style.width = Math.max(0, 100 - el / T * 100) + '%'; if (el >= T) resolve(null); });
      function resolve(c) {
        if (busy) return; busy = true; clearInterval(tid); keyH = null;
        opts.classList.add('locked'); btns.forEach((b, k) => b.classList.add(k === q.answer ? 'ok' : k === c ? 'no' : 'dim'));
        if (c === q.answer) {
          const crit = api.combo >= 2; const dmg = Math.min(hp, crit ? 2 : 1);
          api.sfx.good(); api.add(10 * dmg, bossEl); hp -= dmg; dmgTotal += dmg;
          api.sfx.hit(); bossEl.classList.remove('hit'); void bossEl.offsetWidth; bossEl.classList.add('hit');
          if (crit) { api.callout('CIOS KRYTYCZNY!', '#ffd23f'); }
          if (!rage && hp <= HP / 2 && hp > 0) { rage = true; api.later(400, () => { api.callout(`${B.name.split(' ')[0].toUpperCase()} SIĘ WŚCIEKA!`, '#ff4d6d'); say(B.rage || 'Teraz się zacznie!'); }); }
          else say(pick(['Auć!', 'To tylko draśnięcie!', 'Grrr…', 'Jak to możliwe?!', 'Nie tak mocno!', 'Szczęściarz…']));
        } else {
          api.sfx.bad(); api.sfx.hurt(); lives--; api.note(q.explain || '');
          bossEl.classList.remove('attack'); void bossEl.offsetWidth; bossEl.classList.add('attack');
          say(pick(['Ha! Pudło!', 'Słabo!', 'Mam cię!', 'Za wolno!', 'Hahaha!']));
          if (q.explain) api.toast('✖ ' + q.explain, 'bad');
        }
        drawHp();
        if (hp <= 0) return win();
        if (lives <= 0) return lose();
        api.later(c === q.answer ? 650 : 1500, ask);
      }
    }
    function win() {
      qBox.innerHTML = ''; say(B.defeat || 'Nieeeee…!'); bossEl.classList.add('dead'); api.sfx.win();
      api.confetti(260); api.callout('ZWYCIĘSTWO!', '#9dff4a');
      api.add(lives * 25, arena);
      api.later(2200, () => api.end(HP * 10 + 75, `Pokonałeś: <b>${B.name}</b>! Zostało serc: ${lives}`, { won: true }));
    }
    function lose() {
      qBox.innerHTML = ''; say(B.win || 'Wróć, gdy się podszkolisz!'); arena.classList.add('lost');
      api.later(1800, () => api.end(HP * 10 + 75, `Boss przetrwał z ${hp}/${HP} HP. Powtórz lekcje i spróbuj ponownie!`, { won: false }));
    }
    api.later(600, ask);
  };
})();
