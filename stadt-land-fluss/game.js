/* City, Country, River / Stadt Land Fluss: the screens and the course of a game. Rules: rules.js, code: code.js. */
(() => {
  'use strict';
  const { h, t, btn, choice, toggle, store, range, icon, ICONS, ask, nameOf, listing } = Site;
  const CATS = window.SLF_CATEGORIES, PRESETS = window.SLF_PRESETS;
  const GAME = 'games.slf.game', SETUP = 'games.slf.setup', MODES = ['phone', 'own', 'paper'];
  const MIN = 2, MAX = 8, COUNT_MS = 3000, SPIN_MS = 1500, HOLD_MS = 900, LEAST_S = 10, OWN_LEN = 30;
  const german = () => Site.lang === 'de';
  const label = id => CATS.find(c => c[0] === id)[german() ? 2 : 1];

  /* On 29 Dec 2026 Sport took the place of River in the ready-made sets. A selection remembered from before
     (without rev 2) is changed over once; River can still be switched on by hand. A game in progress keeps its categories. */
  const REV = 2;
  const renewed = s => s.rev === REV ? s.cats : SLF.sorted(s.cats.map(c => c === 'river' ? 'sport' : c));

  /* ---------- set-up: remembered for the next game ---------- */
  function loadSetup() {
    const s = store.get(SETUP) || {}, names = Site.savedNames(), known = CATS.map(c => c[0]);
    const pick = (v, list, other) => list.includes(v) ? v : other;
    const cats = Array.isArray(s.cats) ? SLF.sorted(renewed(s).filter(c => known.includes(c))).slice(0, SLF.MAX_CATS) : PRESETS.classic;
    return {
      mode: pick(s.mode, MODES, 'phone'), names: range(Math.min(MAX, Math.max(MIN, Number.isInteger(s.players) ? s.players : names.length))).map(k => names[k] || ''),
      cats: [...cats], own: Array.isArray(s.own) ? s.own.filter(x => typeof x === 'string').slice(0, Math.min(SLF.MAX_OWN, SLF.MAX_CATS - cats.length)) : [],
      rounds: pick(s.rounds, SLF.ROUNDS, 5), time: pick(s.time, SLF.TIMES, 120), stop: s.stop === true, skip: s.skip !== false, classic: s.classic !== false
    };
  }
  let D = loadSetup();
  const saveSetup = () => { const { names, ...rest } = D; store.set(SETUP, { ...rest, rev: REV, players: names.length }); Site.saveNames(names); };

  /* ---------- the game ----------
     phase  lobby (code) > ready > play > read (own phone) > review (one phone) or points (typed in) > board > ready … end
     ans[r][k][c]   answers; on own phones k is always 0, the owner of the phone
     marks[r][k][c] 'no' struck out, 'yes' counts anyway
     give[r][k][c], sums[r][k], how[r]   points typed in, by category or as totals
     ms / at        time used so far / wall-clock start (own phones: the clock must agree, so it never pauses) */
  const okGame = g => g && g.v === 1 && MODES.includes(g.mode) && ['lobby', 'ready', 'play', 'read', 'review', 'points', 'board', 'end'].includes(g.phase)
    && [g.names, g.cats, g.own, g.letters, g.ans, g.marks, g.give, g.sums, g.how].every(Array.isArray) && g.cats.every(c => CATS.some(x => x[0] === c)) && Number.isInteger(g.round) && g.round >= 0 && g.round < g.letters.length;
  let G = store.get(GAME); if (!okGame(G)) G = null;
  const save = () => { if (G) store.set(GAME, G); else store.del(GAME); };
  function newGame(set, more) {
    const g = { v: 1, rev: REV, mode: set.mode, names: [...set.names], cats: [...set.cats], own: [...set.own], rounds: set.rounds, time: set.time, stop: set.stop, skip: set.skip, german: set.german ?? german(), classic: set.classic,
      seed: set.seed ?? SLF.newSeed(), join: false, round: 0, turn: 0, done: 0, phase: set.mode === 'own' && !more ? 'lobby' : 'ready', paused: false, ans: [], marks: [], give: [], sums: [], how: [], ms: 0, at: 0, lim: 0, best: null, bestBy: null, ...more };
    g.letters = SLF.letters(g); g.code = SLF.encode(g);
    return g;
  }
  let fx = null, fxTimers = [], clock = null; // the countdown and the spinning letter are never saved
  let J = null;                               // joining: { code, own, name }
  let catsOpen = false;

  const catNames = () => [...G.cats.map(label), ...G.own];
  const name = k => nameOf(G.names, k);
  const letter = () => G.letters[G.round];
  const player = () => G.mode === 'phone' ? (G.round + G.turn) % G.names.length : 0; // another player begins each round
  const cell = (table, r, k) => { const row = G[table][r] || (G[table][r] = []); return row[k] || (row[k] = []); };
  const to = phase => { G.phase = phase; save(); Site.paint(); };

  /** Points of one category in one round, for all players of a one-phone game. */
  const judge = (r, c) => SLF.score(G.names.map((_, k) => cell('ans', r, k)[c] || ''), G.names.map((_, k) => cell('marks', r, k)[c]), G.letters[r], G.classic);
  function roundPoints(r, k) {
    const cats = range(catNames().length);
    if (G.mode === 'phone') return cats.reduce((sum, c) => sum + judge(r, c)[k].points, 0);
    if (G.how[r] === 'sum') return (G.sums[r] || [])[k] || 0;
    return cats.reduce((sum, c) => sum + (cell('give', r, k)[c] || 0), 0);
  }
  const total = k => range(G.done).reduce((sum, r) => sum + roundPoints(r, k), 0);

  /* ================= set-up screen ================= */
  const rulesLink = () => h('a', { cls: 'btn', href: '#rules', id: 'rules' }, h('span', null, t('rules')));
  const block = (...x) => h('section', { cls: 'block' }, ...x);

  function setupScreen() {
    const change = (key, value, keep) => { D[key] = value; saveSetup(); Site.paint({ keep }); };
    const count = D.cats.length + D.own.length, preset = SLF.presetOf(D.cats) || 'custom';
    const setCats = (cats, keep) => {
      if (cats.length + D.own.length > SLF.MAX_CATS) { Site.say(t('atMost', SLF.MAX_CATS)); Site.paint({ keep }); return; }
      change('cats', SLF.sorted(cats), keep);
    };
    const ownField = h('input', { type: 'text', id: 'own-cat', maxlength: OWN_LEN, placeholder: t('ownCatHolder'), autocomplete: 'off', enterkeyhint: 'done', onkeydown: e => { if (e.key === 'Enter') addOwn(); } });
    function addOwn() {
      const text = ownField.value.trim();
      if (!text) { ownField.focus(); return; }
      if (count >= SLF.MAX_CATS) { Site.say(t('atMost', SLF.MAX_CATS)); return; }
      change('own', [...D.own, text], D.own.length + 1 < SLF.MAX_OWN ? 'own-cat' : 'drop-' + D.own.length);
    }
    return { title: t('slf'), body: [
      h('h1', null, t('slf')), h('p', { cls: 'lede' }, t('lede')),
      h('div', { cls: 'links' }, btn(t('join'), () => { J = { code: '', own: [], name: Site.savedNames()[0] || '' }; Site.paint(); }, '', { id: 'join' }), rulesLink()),
      block(h('fieldset', null, h('legend', null, t('way')), h('div', { cls: 'ways' }, MODES.map(m => h('label', { cls: 'way' }, h('input', { type: 'radio', name: 'mode', id: 'mode-' + m, value: m, checked: D.mode === m, onchange: () => change('mode', m, 'mode-' + m) }), h('span', null, h('b', null, t(m)), h('small', null, t(m + 'Hint')))))))),
      block(h('h2', null, t('players')), Site.nameFields(D.names, { min: MIN, max: MAX, changed: saveSetup, resized: id => { saveSetup(); Site.paint({ keep: id || 'add-player' }); } })),
      block(choice('preset', t('cats'), [...Object.keys(PRESETS), 'custom'].map(p => [p, t(p)]), preset, p => { if (p === 'custom') { catsOpen = true; Site.paint({ keep: 'cat-' + CATS[0][0] }); } else { setCats(PRESETS[p], 'preset-' + p); } }),
        h('p', { cls: 'picked', id: 'picked' }, [...D.cats.map(label), ...D.own].join(', ') || t('needOne')),
        h('details', { open: catsOpen, ontoggle: e => { catsOpen = e.target.open; } }, h('summary', { id: 'cats-open' }, t('pick')),
          h('p', { cls: 'soft' }, t('chosen', count) + '. ' + t('atMost', SLF.MAX_CATS)),
          h('div', { cls: 'chips', role: 'group', 'aria-label': t('pick'), id: 'all-cats' }, CATS.map(([id]) => h('label', { cls: 'chip' }, h('input', { type: 'checkbox', id: 'cat-' + id, checked: D.cats.includes(id),
            onchange: e => setCats(e.target.checked ? [...D.cats, id] : D.cats.filter(c => c !== id), 'cat-' + id) }), h('span', null, label(id))))),
          D.own.length < SLF.MAX_OWN ? h('div', { cls: 'adder' }, h('label', { cls: 'field' }, t('ownCat'), ownField), btn(t('add'), addOwn, '', { id: 'own-add' })) : null,
          D.own.length ? h('ul', { cls: 'owns' }, D.own.map((c, i) => h('li', null, h('span', null, c), h('button', { type: 'button', cls: 'icon-btn', id: 'drop-' + i, 'aria-label': t('dropCat', c), title: t('dropCat', c), onclick: () => change('own', D.own.filter((_, j) => j !== i), 'own-cat') }, icon(ICONS.close))))) : null)),
      block(choice('rounds', t('rounds'), SLF.ROUNDS.map(n => [n, String(n)]), D.rounds, v => change('rounds', v, 'rounds-' + v))),
      block(choice('time', t('time'), SLF.TIMES.map(n => [n, n ? t('secs', n) : t('noLimit')]), D.time, v => change('time', v, 'time-' + v))),
      block(h('h2', null, t('more')),
        toggle('skip', t('skip'), t(german() ? 'skipDe' : 'skipEn'), D.skip, on => change('skip', on, 'skip')),
        toggle('stop', t('stop'), t({ phone: 'stopPhone', own: 'stopOwn', paper: 'stopPaper' }[D.mode]), D.stop, on => change('stop', on, 'stop')),
        toggle('classic', t('points'), t('pointsHint'), D.classic, on => change('classic', on, 'classic'))),
      h('div', { cls: 'acts' }, btn(t('start'), () => {
        if (!count) { catsOpen = true; Site.paint({ keep: 'cats-open' }); Site.say(t('needOne')); return; }
        saveSetup(); G = newGame(D); save(); Site.paint();
      }, 'main', { id: 'start' }))
    ] };
  }

  /* ================= own phones: invitation and joining ================= */
  const summary = g => h('div', { cls: 'soft' }, h('p', null, [...g.cats.map(label), ...g.own].join(', ')), h('p', null, t('roundsN', g.rounds) + ', ' + (g.time ? t('each', t('minutes', g.time)) : t('unlimited'))));
  const codeView = code => h('div', { cls: 'bigsheet paper' }, h('p', { cls: 'codebig' + (code.length > 9 ? ' long' : ''), id: 'game-code' }, code.split('-').flatMap((part, i, all) => i < all.length - 1 ? [h('span', null, part + '-'), h('wbr')] : [h('span', null, part)])));

  function lobbyScreen() {
    const link = '#' + new URLSearchParams({ join: G.code, ...(G.own.length ? { own: JSON.stringify(G.own) } : {}) });
    return { title: t('slf'), body: [h('h1', null, t('invite')), h('p', { cls: 'lede' }, t('inviteHow')), h('div', { cls: 'block' }, codeView(G.code)),
      G.own.length ? h('div', { cls: 'block' }, h('p', null, t('readOwn')), h('ul', { cls: 'reading' }, G.own.map(c => h('li', null, h('b', null, c))))) : null,
      block(h('h2', null, t('gameIs')), summary(G)),
      h('div', { cls: 'acts two' }, btn(t('everyone'), () => to('ready'), 'main', { id: 'everyone' }), btn(t('inviteShare'), () => Site.share(t('inviteText', G.code), Site.siteUrl('stadt-land-fluss/') + link), '', { id: 'invite' }), btn(t('newSetup'), askNew, '', { id: 'new' }))] };
  }

  function joinScreen() {
    const found = h('div', { role: 'status' }), error = h('p', { cls: 'error', role: 'alert' }), owns = h('div', { cls: 'names' });
    let game = null;
    const look = () => {
      game = SLF.decode(J.code); error.textContent = '';
      found.replaceChildren(...(game ? [h('section', { cls: 'block' }, h('h2', null, t('gameIs')), summary({ ...game, own: [] }))] : []));
      owns.replaceChildren(...(game && game.ownCount ? [h('p', null, t('typeOwn', game.ownCount)), ...range(game.ownCount).map(i => h('label', { cls: 'field' }, t('ownN', i + 1), h('input', { type: 'text', id: 'join-own-' + i, maxlength: OWN_LEN, value: J.own[i] || '', autocomplete: 'off', oninput: e => { J.own[i] = e.target.value; } })))] : []));
    };
    async function join() {
      if (!game) { error.textContent = t('badCode'); document.getElementById('code').focus(); return; }
      const own = range(game.ownCount).map(i => (J.own[i] || '').trim());
      const gap = own.indexOf('');
      if (gap >= 0) { error.textContent = t('fillOwn'); document.getElementById('join-own-' + gap).focus(); return; }
      if (G && G.phase !== 'end' && !await ask({ title: t('replace'), text: t('replaceText'), yes: t('replaceYes'), no: t('cancel') })) return;
      Site.saveNames([J.name]);
      G = newGame({ ...game, mode: 'own', own, names: [J.name], classic: true }, { join: true });
      D = loadSetup(); J = null; save(); Site.paint();
    }
    look();
    return { title: t('joinTitle'), body: [h('h1', null, t('joinTitle')), h('p', { cls: 'lede' }, t('joinLede')),
      h('div', { cls: 'block names' },
        h('label', { cls: 'field' }, t('code'), h('input', { type: 'text', id: 'code', value: J.code, maxlength: 24, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', oninput: e => { J.code = e.target.value; look(); }, onkeydown: e => { if (e.key === 'Enter') join(); } })),
        h('label', { cls: 'field' }, t('yourName'), h('input', { type: 'text', id: 'join-name', value: J.name, maxlength: Site.MAX_NAME, placeholder: t('player', 1), autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', oninput: e => { J.name = e.target.value; } })),
        owns), found, error,
      h('div', { cls: 'acts two' }, btn(t('joinGo'), join, 'main', { id: 'join-go' }), btn(t('back'), () => { J = null; Site.paint(); }, 'bare', { id: 'back' }))] };
  }

  /* ================= a round ================= */
  const limitFor = () => G.mode === 'phone' && G.stop && G.best !== null ? Math.min(G.time || Infinity, Math.max(LEAST_S, Math.ceil(G.best / 1000))) : G.time;

  function readyScreen() {
    const base = { title: t('slf') + ': ' + t('round', G.round + 1, G.rounds), play: true, onpause: pause };
    const where = h('p', { cls: 'soft' }, t('round', G.round + 1, G.rounds));
    if (G.mode === 'phone') {
      const who = name(player()), limit = limitFor(), faster = limit !== G.time;
      return { ...base, body: h('div', { cls: 'handover' }, where, h('h1', null, t('handTo', who)), h('p', { cls: 'lede' }, t('handHint')),
        h('p', null, faster ? t('fasterLimit', name(G.bestBy), t('minutes', limit)) : limit ? t('yourTime', t('minutes', limit)) : t('yourOpen')),
        h('div', { cls: 'acts guard' }, btn(t('handGo', who), launch, 'main', { id: 'go' }))) };
    }
    if (G.mode === 'paper') return { ...base, body: h('div', { cls: 'handover' }, where, h('h1', null, t('paperTitle')), h('p', { cls: 'lede' }, t('paperHint2')), h('p', null, catNames().join(', ')), h('div', { cls: 'acts guard' }, btn(t('paperGo'), launch, 'main', { id: 'go' }))) };
    return { ...base, body: h('div', { cls: 'handover' }, where, h('h1', null, t('togetherTitle')), h('p', { cls: 'lede' }, t('togetherHint')), h('div', { cls: 'acts guard' }, btn(t('togetherGo'), launch, 'main', { id: 'go' })),
      G.join && G.rounds > 1 ? h('details', null, h('summary', null, t('wrongRound')), h('label', { cls: 'field' }, t('goRound'), h('select', { id: 'go-round', onchange: e => { G.round = +e.target.value; save(); Site.paint({ keep: 'go' }); } }, range(G.rounds).map(r => h('option', { value: String(r), selected: r === G.round }, String(r + 1)))))) : null) };
  }

  /** Starts a round. It is saved as running at once, so a reload during the countdown loses nothing. */
  function launch() {
    G.lim = limitFor(); G.ms = 0; G.at = Date.now() + COUNT_MS + SPIN_MS + HOLD_MS; G.phase = 'play'; save();
    const after = (ms, f) => fxTimers.push(setTimeout(f, ms));
    const spin = () => { fx = { kind: 'spin' }; Site.paint(); after(SPIN_MS + HOLD_MS, () => { endFx(); Site.paint(); Site.signal('go'); }); };
    if (G.mode !== 'own') { spin(); return; }
    range(3).forEach(i => after(i * 1000, () => { fx = { kind: 'count', n: 3 - i }; Site.signal('tick'); if (i) { document.getElementById('big').textContent = 3 - i; } else Site.paint(); }));
    after(COUNT_MS, spin);
  }
  function endFx() { fxTimers.forEach(clearTimeout); fxTimers = []; fx = null; }

  function fxScreen() {
    const base = { title: t('slf'), play: true, onpause: pause, cls: 'show' };
    if (fx.kind === 'count') return { ...base, body: [h('h1', null, t('getReady')), h('div', { cls: 'bigsheet paper' }, h('span', { cls: 'letter', id: 'big', role: 'status' }, String(fx.n)))] };
    const big = h('span', { cls: 'letter', 'aria-hidden': 'true', id: 'big' }), said = h('h1', { role: 'status' }, t('getReady'));
    const land = () => { big.textContent = letter(); big.classList.remove('spinning'); void big.offsetWidth; big.classList.add('landed'); said.textContent = t('letterIs', letter()); };
    if (Site.still()) { big.textContent = letter(); big.classList.add('landed'); said.textContent = t('letterIs', letter()); }
    else {
      const abc = SLF.alphabet(G.skip, G.german); big.classList.add('spinning'); let i = Math.floor(Math.random() * abc.length);
      big.textContent = abc[i];
      // The steps get slower towards the end, like a wheel running out.
      let at = 0; for (let step = 50; at + step < SPIN_MS - 60; step *= 1.13) { at += step; fxTimers.push(setTimeout(() => { i = (i + 1) % abc.length; big.textContent = abc[i]; }, at)); }
      fxTimers.push(setTimeout(land, SPIN_MS));
    }
    return { ...base, body: [said, h('div', { cls: 'bigsheet paper' }, big)] };
  }

  /** The running clock; ends the round by itself when the time is up. */
  function timerView() {
    const digits = h('span', { cls: 'clock', role: 'timer', id: 'clock' }), fill = h('i'), spoken = h('span', { cls: 'sr', role: 'status' });
    let shown = null;
    const show = (ms, first) => {
      G.ms = Math.max(0, ms);
      const sec = G.lim ? Math.max(0, Math.ceil(G.lim - G.ms / 1000)) : Math.floor(G.ms / 1000);
      if (sec === shown) return;
      shown = sec; digits.textContent = Site.mmss(sec);
      if (!first) save();
      if (!G.lim) return;
      digits.setAttribute('aria-label', t('timeLeft', sec));
      fill.style.transform = 'scaleX(' + sec / G.lim + ')';
      if (sec <= 10) { const zone = digits.closest('.timed'); if (zone) zone.classList.add('late'); if (sec > 0 && !first) Site.signal('tick'); }
      if (sec === 30 || sec === 10) spoken.textContent = t('timeLeft', sec);
      if (sec === 0 && !first) { Site.signal('end'); Site.say(t('timeUp')); endRound(false); }
    };
    const from = G.mode === 'own' ? Date.now() - G.at : G.ms;
    show(from, true); clock = Site.clock(from, ms => show(ms, false)); Site.awake(true);
    return { digits, spoken, track: G.lim ? h('div', { cls: 'track', 'aria-hidden': 'true' }, fill) : null, late: G.lim && shown <= 10 };
  }
  function stopClock() { if (clock) { clock.stop(); clock = null; Site.awake(false); } }

  function playScreen() {
    const time = timerView(), base = { title: t('slf') + ': ' + t('letter') + ' ' + letter(), play: true, onpause: pause }, late = time.late ? ' late' : '';
    if (G.mode === 'paper') return { ...base, body: h('div', { cls: 'table timed' + late }, h('h1', { cls: 'sr' }, t('letterIs', letter())), h('div', { cls: 'bigsheet paper' }, h('span', { cls: 'letter landed', 'aria-hidden': 'true', id: 'big' }, letter())), time.digits, time.track, time.spoken,
      h('ul', { cls: 'catlist' }, catNames().map(c => h('li', null, c))),
      h('div', { cls: 'acts' }, btn(t('stopRound'), async () => { if (await ask({ title: t('stopAsk'), text: t('stopText'), yes: t('stopYes'), no: t('cancel') }) && clock) endRound(false); }, '', { id: 'finish' }))) };

    const k = player(), mine = cell('ans', G.round, k), cats = catNames();
    const field = (c, i) => h('div', { cls: 'fill' }, h('label', { for: 'a-' + i }, c), h('div', null, h('span', { 'aria-hidden': 'true' }, letter()),
      h('input', { type: 'text', id: 'a-' + i, value: mine[i] || '', maxlength: 40, autocomplete: 'off', autocorrect: 'off', autocapitalize: 'words', spellcheck: 'false', enterkeyhint: i + 1 < cats.length ? 'next' : 'done', 'data-focus': i === 0,
        oninput: e => { mine[i] = e.target.value; save(); },
        onkeydown: e => { if (e.key !== 'Enter') return; e.preventDefault(); const next = document.getElementById('a-' + (i + 1)); next ? next.focus() : e.target.blur(); } })));
    async function finish() {
      const ms = G.ms, empty = cats.filter((_, i) => SLF.isEmpty(mine[i])).length;
      const yes = await ask({ title: t('finishAsk'), text: t('finishEmpty', empty), yes: t('finishYes'), no: t('keepOn') });
      if (!yes || !clock) return; // the time may have run out while the question was open
      if (cats.every((_, i) => !SLF.isEmpty(mine[i]) && SLF.startsWith(mine[i], letter())) && (G.best === null || ms < G.best)) { G.best = ms; G.bestBy = k; }
      endRound(true);
    }
    return { ...base, body: h('div', { cls: 'timed' + late }, h('h1', { cls: 'sr' }, t('letterIs', letter())),
      h('div', { cls: 'sticky' }, h('div', { cls: 'line' }, h('span', { cls: 'tile', 'aria-hidden': 'true', id: 'tile' }, letter()), h('p', { cls: 'who' }, h('b', null, name(k)), h('span', { cls: 'soft' }, t('round', G.round + 1, G.rounds))), time.digits), time.track, time.spoken),
      h('div', { cls: 'fills' }, cats.map(field)), h('div', { cls: 'acts' }, btn(t('finished'), finish, 'main', { id: 'finish' }))) };
  }
  function endRound() {
    stopClock(); Site.closeBox();
    if (G.mode === 'paper') { to('points'); return; }
    if (G.mode === 'own') { to('read'); return; }
    G.turn++;
    to(G.turn < G.names.length ? 'ready' : 'review');
  }
  function nextRound() { G.round++; G.turn = 0; G.best = null; G.bestBy = null; to('ready'); }

  /* ================= answers and points ================= */
  const readList = (r, k = 0) => h('ul', { cls: 'reading' }, catNames().map((c, i) => { const a = (cell('ans', r, k)[i] || '').trim(); return h('li', null, h('small', null, c), h('b', { cls: a ? null : 'none' }, a || t('none'))); }));

  function readScreen() {
    const last = G.round + 1 >= G.rounds;
    return { title: t('readTitle', letter()), body: [h('h1', null, t('readTitle', letter())), h('p', { cls: 'lede' }, t('readHint')), readList(G.round),
      h('div', { cls: 'acts' }, G.join ? (last ? btn(t('toEnd'), () => to('end'), 'main', { id: 'next' }) : btn(t('nextRound'), nextRound, 'main', { id: 'next' })) : btn(t('enter'), () => to('points'), 'main', { id: 'enter' }))] };
  }

  const roundSums = () => h('ul', { cls: 'rank' }, G.names.map((_, k) => h('li', null, h('span', { cls: 'who' }, name(k)), h('span', { cls: 'num' }, t('plus', roundPoints(G.round, k))))));
  const toBoard = () => btn(t('toBoard'), () => { G.done = Math.max(G.done, G.round + 1); to(G.done >= G.rounds || G.over ? 'end' : 'board'); }, 'main', { id: 'to-board' });

  function reviewScreen() {
    const r = G.round, L = letter();
    const line = (c, k, s) => {
      const answer = (cell('ans', r, k)[c] || '').trim(), mark = cell('marks', r, k), id = 'judge-' + c + '-' + k, cat = catNames()[c];
      const set = v => { mark[c] = v; save(); Site.paint({ keep: id }); };
      const note = { empty: null, letter: h('small', { cls: 'why' }, t('wrongLetter', L)), no: h('small', { cls: 'why' }, t('struck')), ok: s.alone && G.classic ? h('small', null, t('alone')) : s.shared && G.classic ? h('small', null, t('shared')) : null }[s.state];
      const button = s.state === 'empty' ? null
        : s.state === 'ok' ? btn(t('strike'), () => set(mark[c] === 'yes' ? null : 'no'), '', { id, 'aria-label': t('strike') + ': ' + t('pointsFor', name(k), cat) })
          : btn(t(s.state === 'no' ? 'restore' : 'anyway'), () => set(s.state === 'no' ? null : 'yes'), s.state === 'no' ? '' : 'wide', { id, 'aria-label': t(s.state === 'no' ? 'restore' : 'anyway') + ': ' + t('pointsFor', name(k), cat) });
      return h('li', { cls: s.state === 'ok' || s.state === 'empty' ? null : 'out', 'data-state': s.state }, h('div', { cls: 'ans' }, h('small', null, name(k)), answer ? h('b', null, answer) : h('span', { cls: 'soft' }, t('none')), note), h('span', { cls: 'got', id: 'got-' + c + '-' + k }, String(s.points)), button);
    };
    return { title: t('reviewTitle'), body: [h('h1', null, t('reviewTitle')), h('p', { cls: 'lede' }, t('reviewHint', L)),
      catNames().map((cat, c) => { const s = judge(r, c); return block(h('h2', null, cat), h('ul', { cls: 'judge' }, G.names.map((_, k) => line(c, k, s[k])))); }),
      block(h('h2', null, t('sumNow')), roundSums()), h('div', { cls: 'acts' }, toBoard())] };
  }

  function pointsScreen() {
    const r = G.round, how = G.how[r] || 'cat', sums = h('div', null, roundSums()), refresh = () => { save(); sums.replaceChildren(roundSums()); };
    const steps = G.classic ? [0, 5, 10, 20] : [0, 1];
    const byCat = () => catNames().map((cat, c) => block(h('h2', null, cat), G.names.map((_, k) => { const got = cell('give', r, k); return h('div', { cls: 'entry', role: 'radiogroup', 'aria-label': t('pointsFor', name(k), cat) }, h('span', { cls: 'nm' }, name(k)),
      h('div', { cls: 'seg' }, steps.map(p => h('label', null, h('input', { type: 'radio', name: 'p-' + c + '-' + k, id: 'p-' + c + '-' + k + '-' + p, checked: (got[c] || 0) === p, 'aria-label': t('pts', p), onchange: () => { got[c] = p; refresh(); } }), h('span', null, String(p)))))); })));
    const bySum = () => block(G.names.map((_, k) => h('label', { cls: 'entry' }, h('span', { cls: 'nm' }, name(k)), h('input', { type: 'text', inputmode: 'numeric', id: 'sum-' + k, maxlength: 3, 'aria-label': t('sumOf', name(k)), value: String((G.sums[r] || [])[k] || ''), placeholder: '0',
      oninput: e => { e.target.value = e.target.value.replace(/\D/g, ''); (G.sums[r] || (G.sums[r] = []))[k] = +e.target.value; refresh(); } }))));
    return { title: t('enterTitle'), body: [h('h1', null, t('enterTitle')), h('p', { cls: 'lede' }, t('enterHint', letter())),
      block(choice('how', t('enterHow'), [['cat', t('byCat')], ['sum', t('bySum')]], how, v => { G.how[r] = v; save(); Site.paint({ keep: 'how-' + v }); })),
      how === 'cat' ? byCat() : bySum(), block(h('h2', null, t('sumNow')), sums), h('div', { cls: 'acts' }, toBoard())] };
  }

  /* ================= scoreboard and end ================= */
  function scoreTable() {
    const ks = range(G.names.length), head = (x, more) => h('th', { scope: 'col', ...more }, x);
    return h('div', { cls: 'scroll', tabindex: '0', role: 'region', 'aria-label': t('table') }, h('table', { id: 'table' }, h('thead', null, h('tr', null, head(t('roundCol')), ks.map(k => head(name(k))))),
      h('tbody', null, range(G.done).map(r => h('tr', null, h('th', { scope: 'row' }, r + 1 + ' (' + G.letters[r] + ')'), ks.map(k => h('td', null, String(roundPoints(r, k))))))),
      h('tfoot', null, h('tr', null, h('th', { scope: 'row' }, t('total')), ks.map(k => h('td', null, String(total(k))))))));
  }
  function boardScreen() {
    const final = G.phase === 'end', ks = range(G.names.length), sum = ks.map(total), best = Math.max(...sum), order = [...ks].sort((a, b) => sum[b] - sum[a]), won = order.filter(k => sum[k] === best);
    const headline = final ? (won.length > 1 ? t('tie', listing(won.map(name))) : t('wins', name(won[0]))) : t('boardTitle');
    const list = h('ul', { cls: 'rank block' }, order.map(k => h('li', { cls: final && sum[k] === best ? 'won' : null }, h('span', { cls: 'who' }, name(k), final ? null : h('small', null, t('thisRound', roundPoints(G.done - 1, k)))), h('span', { cls: 'num' }, t('pts', sum[k])))));
    const fix = btn(t('correct'), () => { G.over = final; to(G.mode === 'phone' ? 'review' : 'points'); }, '', { id: 'correct' });
    const acts = final
      ? h('div', { cls: 'acts two' }, btn(t('again'), () => { G = newGame({ ...G, cats: renewed(G), german: german(), seed: undefined }); save(); Site.paint(); }, 'main', { id: 'again' }), btn(t('share'), () => Site.share(t('shareText', order.map(k => name(k) + ' ' + sum[k]).join(', '), headline.replace(/([^!])$/, '$1.')), Site.siteUrl('stadt-land-fluss/')), '', { id: 'share' }), btn(t('newSetup'), () => { G = null; save(); D = loadSetup(); Site.paint(); }, '', { id: 'new' }), fix, rulesLink())
      : h('div', { cls: 'acts two' }, btn(t('nextRound'), nextRound, 'main', { id: 'next' }), fix, btn(t('endNow'), async () => { if (await ask({ title: t('endAsk'), text: t('endText'), yes: t('endYes'), no: t('cancel') })) to('end'); }, '', { id: 'end' }));
    return { title: t('slf') + ': ' + headline, body: [h('h1', null, headline), final ? null : h('p', { cls: 'lede' }, t('after', G.done, G.rounds)), list, acts, block(h('h2', null, t('table')), scoreTable())] };
  }
  function joinedEnd() {
    return { title: t('allTitle'), body: [h('h1', null, t('allTitle')), h('p', { cls: 'lede' }, t('allHint')),
      range(G.round + 1).filter(r => (G.ans[r] || []).length).map(r => block(h('h2', null, t('round', r + 1, G.rounds) + ', ' + t('letter') + ' ' + G.letters[r]), readList(r))),
      h('div', { cls: 'acts two' }, btn(t('joinNext'), () => { J = { code: '', own: [], name: G.names[0] }; Site.paint(); }, 'main', { id: 'join' }), btn(t('newSetup'), () => { G = null; save(); Site.paint(); }, '', { id: 'new' }))] };
  }

  /* ================= pause, new game, rules ================= */
  function pause() { endFx(); G.paused = true; save(); Site.paint(); }
  async function askNew() {
    if (await ask({ title: t('newAsk'), text: t('newText'), yes: t('newYes'), no: t('cancel') })) { G = null; save(); D = loadSetup(); Site.paint(); }
  }
  const pausedScreen = () => ({ title: t('paused'), body: [h('h1', null, t('paused')), h('p', { cls: 'lede' }, t(G.mode === 'own' && G.phase === 'play' ? 'pausedWall' : 'pausedHint')), h('p', { cls: 'block' }, t('round', G.round + 1, G.rounds)),
    h('div', { cls: 'acts two' }, btn(t('goOn'), () => { G.paused = false; save(); Site.paint(); }, 'main', { id: 'continue' }), rulesLink(), btn(t('newSetup'), askNew, '', { id: 'new' }))] });

  let rulesFromHere = false;
  const rulesScreen = () => ({ title: t('slf') + ': ' + t('rules'), cls: 'rules', body: [h('h1', null, t('rules')), h('p', { cls: 'lede' }, t('slf')), t('rulesText').map(([title, lines]) => [h('h2', null, title), h('ul', null, lines.map(x => h('li', null, x)))]),
    h('div', { cls: 'acts' }, btn(t('back'), () => { if (rulesFromHere) history.back(); else { history.replaceState(null, '', location.pathname); Site.paint(); } }, 'main', { id: 'back' }))] });

  /** An invitation link opens the join screen with everything filled in. */
  function readInvitation() {
    const p = new URLSearchParams(location.hash.slice(1));
    if (!p.get('join')) return;
    let own = []; try { own = JSON.parse(p.get('own') || '[]').map(String).slice(0, SLF.MAX_OWN); } catch (e) { own = []; }
    J = { code: p.get('join'), own, name: Site.savedNames()[0] || '' };
    history.replaceState(null, '', location.pathname);
  }
  addEventListener('hashchange', () => { rulesFromHere = location.hash === '#rules'; readInvitation(); endFx(); Site.paint(); });
  readInvitation();

  Site.start({ screen() {
    stopClock();
    if (location.hash === '#rules') return rulesScreen();
    if (J) return joinScreen();
    if (!G) return setupScreen();
    if (G.paused) return pausedScreen();
    if (fx) return fxScreen();
    switch (G.phase) {
      case 'lobby': return lobbyScreen();
      case 'ready': return readyScreen();
      case 'play': return playScreen();
      case 'read': return readScreen();
      case 'review': return reviewScreen();
      case 'points': return pointsScreen();
      case 'board': return boardScreen();
      default: return G.join ? joinedEnd() : boardScreen();
    }
  } });
})();
