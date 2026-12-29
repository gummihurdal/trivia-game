/* Trivia Duel: two to four players, each with their own questions, one after the other on one phone. */
(() => {
  'use strict';
  const { h, t, btn, choice, store, range, shuffle, icon, ICONS, nameOf } = Site;
  const BANK = window.TRIVIA_QUESTIONS;
  const KEY = 'triviaDuelScores'; // the key of the first version: its saved games are taken over
  const LENGTHS = [10, 20, 50, 'all'], LIMITS = [0, 15, 30], MIN = 2, MAX = 4;

  /* Saved state
     names, len (questions each or 'all'), limit (seconds, 0 = none), cur (who is on screen, null = overview),
     p[k]: q     = question numbers in playing order
           opts  = per turn the order of the answers (0 is always the right one)
           i     = current turn, score, pick = chosen answer (null = open, -1 = time ran out)
           used  = milliseconds already used for this question
           miss  = turns answered wrongly */
  const mostEach = players => Math.floor(BANK.length / players);
  function newGame(names, len, limit) {
    const n = len === 'all' ? mostEach(names.length) : len, deck = shuffle(range(BANK.length));
    return { v: 3, names, len, limit, cur: null, p: names.map((_, k) => {
      const q = deck.slice(k * n, (k + 1) * n);
      return { q, opts: q.map(() => shuffle(range(4))), i: 0, score: 0, pick: null, used: 0, miss: [] };
    }) };
  }
  const isInt = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
  const isPerm = (a, n) => Array.isArray(a) && a.length === n && range(n).every(k => a.includes(k));
  const okNames = s => s && Array.isArray(s.names) && s.names.length >= MIN && s.names.length <= MAX && s.names.every(x => typeof x === 'string');
  const okPlayer = p => p && Array.isArray(p.q) && p.q.length > 0 && p.q.every(x => isInt(x, 0, BANK.length - 1)) && Array.isArray(p.opts) && p.opts.length === p.q.length && p.opts.every(o => isPerm(o, 4))
    && isInt(p.i, 0, p.q.length) && isInt(p.score, 0, p.q.length) && (p.pick === null || isInt(p.pick, -1, 3)) && Number.isFinite(p.used) && Array.isArray(p.miss);
  const okGame = s => s && s.v === 3 && okNames(s) && LENGTHS.includes(s.len) && LIMITS.includes(s.limit) && Array.isArray(s.p) && s.p.length === s.names.length && s.p.every(okPlayer) && (s.cur === null || isInt(s.cur, 0, s.p.length - 1));

  /** Version 2 had two fixed sets of 100: player k played the rows k*100 to k*100+99. */
  function fromVersion2(s) {
    if (!s || s.v !== 2 || !Array.isArray(s.p) || s.p.length !== 2) return null;
    return { v: 3, names: s.names, len: 'all', limit: 0, cur: s.cur, p: s.p.map((p, k) =>
      p && isPerm(p.order, 100) ? { q: p.order.map(o => k * 100 + o), opts: p.opts, i: p.i, score: p.score, pick: p.pick, used: 0, miss: [] } : null) };
  }
  function load() {
    const saved = store.get(KEY), s = saved && saved.v === 2 ? fromVersion2(saved) : saved;
    if (okGame(s)) return s;
    const shared = Site.savedNames();
    return newGame(okNames(saved) ? saved.names : shared.filter(x => x.trim()).length >= 2 ? shared.slice(0, 2) : ['Sarah', 'Gudmundur'], 'all', 0);
  }
  let G = load(), clock = null;
  const save = () => store.set(KEY, G);

  const name = k => nameOf(G.names, k);
  const size = p => p.q.length, over = p => p.i >= size(p), begun = p => p.i > 0 || p.pick !== null;
  const row = id => { const r = BANK[id], o = Site.lang === 'de' ? 6 : 1; return { topic: r[0], ask: r[o], answers: r.slice(o + 1, o + 5) }; };
  const go = k => { G.cur = k; save(); Site.paint(); };
  const deal = (len = G.len, limit = G.limit) => { G = newGame(G.names, len, limit); save(); };

  /* ---------- overview: before the game its settings, during the game who plays next ---------- */
  function overview() {
    const running = G.p.some(begun);
    const redraw = keep => { save(); Site.paint({ keep }); };
    const parts = [h('h1', null, t('trivia')), h('p', { cls: 'lede' }, t('lede'))];
    if (!running) {
      parts.push(h('section', { cls: 'block' }, h('h2', null, t('players')), Site.nameFields(G.names, { min: MIN, max: MAX,
        changed: () => { save(); Site.saveNames(G.names); document.querySelectorAll('[data-n]').forEach(e => { e.textContent = name(+e.dataset.n); }); },
        resized: id => { deal(); redraw(id || 'add-player'); } })),
      h('section', { cls: 'block' }, choice('len', t('count'), LENGTHS.map(n => [n, n === 'all' ? t('all', mostEach(G.names.length)) : String(n)]), G.len, v => { deal(v); redraw('len-' + v); })),
      h('section', { cls: 'block' }, choice('limit', t('limit'), LIMITS.map(n => [n, n ? t('secs', n) : t('noLimit')]), G.limit, v => { deal(G.len, v); redraw('limit-' + v); })));
    }
    parts.push(h('section', { cls: 'block' }, h('h2', null, t(running ? 'whoNext' : 'whoStarts')), h('div', { cls: 'whos' }, G.p.map((p, k) =>
      h('button', { type: 'button', cls: 'btn who-btn' + (over(p) ? '' : ' main'), id: 'play-' + k, onclick: () => go(k) }, h('span', { 'data-n': k }, name(k)),
        h('small', null, over(p) ? t('seeResult') : begun(p) ? t('goOnAt', p.i + 1) : t('perPlayer', size(p))))))));
    if (running) {
      parts.push(h('section', { cls: 'block' }, h('h2', null, t('scores')), h('ul', { cls: 'rank' }, G.p.map((p, k) => h('li', null, h('span', { cls: 'who' }, name(k), h('small', null,
        begun(p) ? t('soFar', p.score, p.i + (p.pick === null ? 0 : 1)) : t('notYet'))), h('span', { cls: 'num' }, p.score))))),
      h('div', { cls: 'acts two' }, btn(t('names'), changeNames, '', { id: 'names' }), btn(t('newGame'), askNew, '', { id: 'new' })));
    }
    return { title: t('trivia') + ': ' + Site.listing(G.names.map((_, k) => name(k))), body: parts };
  }
  async function changeNames() {
    const draft = [...G.names];
    if (await Site.ask({ title: t('names'), body: Site.nameFields(draft, { min: MIN, max: MAX, changed() {} }), yes: t('saveNames'), no: t('cancel') })) {
      G.names = draft; save(); Site.saveNames(draft); Site.paint({ keep: 'names' });
    }
  }
  async function askNew() {
    if (await Site.ask({ title: t('newGameAsk'), text: t('newGameText'), yes: t('newGameYes'), no: t('cancel') })) { deal(); Site.paint(); }
  }

  /* ---------- one question ---------- */
  function question(k) {
    const p = G.p[k], n = size(p), { topic, ask, answers } = row(p.q[p.i]);
    const score = h('span', null, t('points', p.score)), fill = h('i'), after = h('div', { cls: 'after' }), verdict = h('p', { cls: 'verdict', role: 'status' });
    const time = h('span', { cls: 'clock', role: 'timer' }), spoken = h('span', { cls: 'sr', role: 'status' });
    const holder = h('div', { cls: 'asking' });
    fill.style.transform = 'scaleX(' + p.i / n + ')';
    const buttons = p.opts[p.i].map(o => h('button', { type: 'button', cls: 'btn answer', 'data-o': o, onclick: () => answer(o) }, h('span', null, answers[o])));

    function reveal() {
      buttons.forEach(b => {
        const o = +b.dataset.o; b.disabled = true;
        if (o === 0) { b.classList.add('right'); b.append(icon(ICONS.check), h('span', { cls: 'sr' }, t('rightMark'))); }
        else if (o === p.pick) { b.classList.add('wrong'); b.append(icon(ICONS.close), h('span', { cls: 'sr' }, t('wrongMark'))); }
      });
      verdict.textContent = p.pick === 0 ? t('right') : p.pick === -1 ? t('late', answers[0]) : t('wrong', answers[0]);
      const next = btn(p.i + 1 < n ? t('next') : t('seeResult'), () => { p.i++; p.pick = null; p.used = 0; save(); Site.paint(); }, 'main', { id: 'next' });
      after.append(next);
      return next;
    }
    function answer(o) {
      if (p.pick !== null) return;
      stopClock();
      p.pick = o;
      if (o === 0) p.score++; else p.miss.push(p.i);
      save(); score.textContent = t('points', p.score);
      Site.signal(o === 0 ? 'right' : o === -1 ? 'end' : 'wrong');
      const next = reveal();
      next.focus({ preventScroll: true }); next.scrollIntoView({ block: 'nearest' });
    }
    if (p.pick !== null) reveal();
    else if (G.limit) {
      let shown = null;
      const tick = ms => {
        p.used = ms;
        const left = Math.max(0, Math.ceil(G.limit - ms / 1000));
        if (left === shown) return;
        shown = left; time.textContent = left; time.setAttribute('aria-label', t('secondsLeft', left));
        holder.classList.toggle('late', left <= 5);
        if (left === 5) spoken.textContent = t('secondsLeft', left);
        if (left <= 5 && left > 0) Site.signal('tick');
        save();
        if (left === 0) answer(-1);
      };
      // The clock runs only while the question is on screen, so a pause or a reload costs nothing.
      clock = Site.clock(p.used, tick); tick(p.used); Site.awake(true);
    }
    holder.append(h('div', { cls: 'status' }, h('b', null, name(k)), score), h('div', { cls: 'track', 'aria-hidden': 'true' }, fill),
      h('div', { cls: 'meta soft' }, h('span', null, t('questionOf', p.i + 1, n), h('br'), t(topic)), G.limit && p.pick === null ? time : null), spoken,
      h('h1', { cls: 'question' }, ask), h('div', { cls: 'answers guard' }, buttons), verdict, after);
    return { title: t('trivia') + ': ' + name(k), play: true, onpause: () => go(null), body: holder };
  }
  function stopClock() { if (clock) { clock.stop(); clock = null; Site.awake(false); } }

  /* ---------- results ---------- */
  const missedList = k => G.p[k].miss.length ? h('details', null, h('summary', null, t('missed', name(k), G.p[k].miss.length)), h('ul', { cls: 'missed' }, G.p[k].miss.map(i => {
    const r = row(G.p[k].q[i]); return h('li', null, h('b', null, r.ask), t('answerIs', r.answers[0]));
  }))) : null;

  function ownResult(k) {
    const p = G.p[k], next = range(G.p.length).map(j => (k + j) % G.p.length).find(j => !over(G.p[j]));
    return { title: t('trivia') + ': ' + name(k), body: [h('h1', null, t('yourScore', name(k))), h('p', { cls: 'sum' }, p.score, h('small', null, ' / ' + size(p))), h('p', { cls: 'lede' }, t('percent', Math.round(100 * p.score / size(p)))),
      h('div', { cls: 'block stack' }, h('h2', null, t('handTo', name(next))), btn(begun(G.p[next]) ? name(next) + ': ' + t('goOnAt', G.p[next].i + 1) : t('nextPlayer', name(next)), () => go(next), 'main', { id: 'next-player' }), btn(t('back'), () => go(null), 'bare', { id: 'back' })),
      h('div', { cls: 'block' }, missedList(k))] };
  }
  function finalResult() {
    const best = Math.max(...G.p.map(p => p.score)), order = range(G.p.length).sort((a, b) => G.p[b].score - G.p[a].score), won = order.filter(k => G.p[k].score === best);
    const headline = won.length > 1 ? t('tie', Site.listing(won.map(name))) : t('wins', name(won[0]));
    const line = k => name(k) + ' ' + G.p[k].score + ' / ' + size(G.p[k]);
    return { title: t('trivia') + ': ' + t('result'), body: [h('h1', null, headline),
      h('ul', { cls: 'rank block' }, order.map(k => h('li', { cls: G.p[k].score === best ? 'won' : null }, h('span', { cls: 'who' }, name(k), h('small', null, t('percent', Math.round(100 * G.p[k].score / size(G.p[k]))))), h('span', { cls: 'num' }, G.p[k].score + ' / ' + size(G.p[k]))))),
      h('div', { cls: 'acts two' }, btn(t('rematch'), () => { deal(); Site.paint(); }, 'main', { id: 'rematch' }), btn(t('share'), () => Site.share(t('shareText', order.map(line).join(', '), headline.replace(/([^!])$/, '$1.')), Site.siteUrl('trivia/')), '', { id: 'share' }), btn(t('names'), changeNames, '', { id: 'names' })),
      h('div', { cls: 'block' }, order.map(missedList))] };
  }

  Site.saveNames(G.names); save();
  Site.start({ screen() {
    stopClock();
    if (G.p.every(over)) return finalResult();
    if (G.cur === null) return overview();
    return over(G.p[G.cur]) ? ownResult(G.cur) : question(G.cur);
  } });
})();
