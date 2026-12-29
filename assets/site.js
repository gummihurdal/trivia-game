/* Shared by the hub and both games: language, names, sound, storage, the frame of a screen,
   question boxes, sharing, the clock and the random numbers. No outside request, no build step. */
window.Site = (() => {
  'use strict';
  const ROOT = document.documentElement.dataset.root; // path from this page to the hub

  /* ---------- storage: only in this browser ---------- */
  const store = {
    get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode: play on without saving */ } },
    del(key) { try { localStorage.removeItem(key); } catch (e) { /* same */ } }
  };

  /* ---------- language ---------- */
  const LANGS = ['en', 'de'];
  function firstLanguage() {
    const saved = store.get('games.lang');
    if (LANGS.includes(saved)) return saved;
    const wish = (navigator.languages || [navigator.language || 'en']).map(l => l.slice(0, 2).toLowerCase());
    return wish.find(l => LANGS.includes(l)) || 'en';
  }
  let lang = firstLanguage();
  const words = { en: {}, de: {} };
  const addWords = table => LANGS.forEach(l => Object.assign(words[l], table[l]));
  /** Text for a key; an entry may be a function (plurals, names in a sentence). */
  function t(key, ...args) {
    const entry = words[lang][key];
    if (entry === undefined) throw new Error('No text "' + key + '" in ' + lang);
    return typeof entry === 'function' ? entry(...args) : entry;
  }

  /* ---------- building elements ---------- */
  const PROPS = ['value', 'checked', 'disabled', 'open', 'selected'];
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (PROPS.includes(k)) e[k] = v;
      else e.setAttribute(k === 'cls' ? 'class' : k, v === true ? '' : v);
    }
    e.append(...kids.flat(Infinity).filter(k => k !== null && k !== undefined && k !== false));
    return e;
  }
  function icon(path) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    for (const [k, v] of Object.entries({ d: path, fill: 'none', stroke: 'currentColor', 'stroke-width': '2.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) p.setAttribute(k, v);
    s.append(p);
    return s;
  }
  const ICONS = { pause: 'M9 5v14M15 5v14', close: 'M6 6l12 12M18 6L6 18', check: 'M5 12.5l4.5 4.5L19 7.5' };
  const btn = (label, onclick, cls = '', more = {}) => h('button', { type: 'button', cls: ('btn ' + cls).trim(), onclick, ...more }, h('span', null, label));
  /** One choice out of several, as real radio buttons. options: [[value, label], ...] */
  function choice(name, legend, options, value, onpick) {
    return h('fieldset', null, h('legend', null, legend), h('div', { cls: 'chips' }, options.map(([v, label]) =>
      h('label', { cls: 'chip' }, h('input', { type: 'radio', name, id: name + '-' + v, value: String(v), checked: v === value, onchange: () => onpick(v) }), h('span', null, label)))));
  }
  const toggle = (id, label, hint, on, onchange) => h('label', { cls: 'switch' },
    h('input', { type: 'checkbox', role: 'switch', id, checked: on, onchange: e => onchange(e.target.checked) }),
    h('span', null, h('b', null, label), hint ? h('small', null, hint) : null));

  /* ---------- names, shared by both games ---------- */
  const MAX_NAME = 20;
  const savedNames = () => { const n = store.get('games.names'); return Array.isArray(n) ? n.filter(x => typeof x === 'string').slice(0, 8) : []; };
  /** Remembers the names of this game and keeps further ones from a bigger earlier game. */
  const saveNames = list => store.set('games.names', [...list, ...savedNames().slice(list.length)].slice(0, 8));
  const nameOf = (list, k) => (list[k] || '').trim() || t('player', k + 1);
  /** Name fields for min to max players; `list` is changed in place, changed() is called after every change. */
  function nameFields(list, { min, max, changed, resized }) {
    const row = (_, k) => h('div', { cls: 'namerow' },
      h('label', { cls: 'field' }, t('nameLabel', k + 1), h('input', {
        type: 'text', id: 'name-' + k, maxlength: MAX_NAME, value: list[k], placeholder: t('player', k + 1), autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', enterkeyhint: 'next',
        oninput: e => { list[k] = e.target.value; changed(); },
        onkeydown: e => { if (e.key === 'Enter') { const next = document.getElementById('name-' + (k + 1)); next ? next.focus() : e.target.blur(); } }
      })),
      resized && list.length > min ? h('button', { type: 'button', cls: 'icon-btn', 'aria-label': t('removePlayer', nameOf(list, k)), title: t('removePlayer', nameOf(list, k)), onclick: () => { list.splice(k, 1); resized(null); } }, icon(ICONS.close)) : null);
    return h('div', { cls: 'names' }, list.map(row),
      resized && list.length < max ? btn(t('addPlayer'), () => { list.push(savedNames()[list.length] || ''); resized('name-' + (list.length - 1)); }, '', { id: 'add-player' }) : null);
  }

  /* ---------- sound and vibration: off until the player switches them on ---------- */
  const feel = Object.assign({ sound: false, vibrate: false }, store.get('games.feel'));
  let audio = null;
  function wakeAudio() {
    if (!feel.sound) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audio) audio = new Ctx();
    if (audio.state === 'suspended') audio.resume();
  }
  addEventListener('pointerdown', wakeAudio, { passive: true });
  addEventListener('keydown', wakeAudio);
  const TONES = { tick: [[880, 0, .05]], go: [[660, 0, .1], [990, .11, .16]], right: [[660, 0, .09], [880, .09, .16]], wrong: [[220, 0, .2]], end: [[523, 0, .16], [392, .18, .16], [262, .36, .4]] };
  const BUZZ = { tick: 30, go: 60, right: 30, wrong: [40, 60, 40], end: [200, 100, 300] };
  function signal(kind) {
    if (feel.vibrate && navigator.vibrate) navigator.vibrate(BUZZ[kind]);
    if (!feel.sound || !audio) return;
    for (const [pitch, at, long] of TONES[kind]) {
      const osc = audio.createOscillator(), vol = audio.createGain(), from = audio.currentTime + at;
      osc.type = 'triangle'; osc.frequency.value = pitch;
      vol.gain.setValueAtTime(.0001, from); vol.gain.exponentialRampToValueAtTime(.25, from + .01); vol.gain.exponentialRampToValueAtTime(.0001, from + long);
      osc.connect(vol).connect(audio.destination); osc.start(from); osc.stop(from + long + .02);
    }
  }
  const setFeel = (key, on) => { feel[key] = on; store.set('games.feel', feel); wakeAudio(); signal('go'); };

  /* ---------- keep the screen on while a clock runs ---------- */
  let wantAwake = false, lock = null;
  async function awake(on) {
    wantAwake = on;
    try {
      if (on && !lock && navigator.wakeLock && document.visibilityState === 'visible') {
        lock = await navigator.wakeLock.request('screen');
        lock.addEventListener('release', () => { lock = null; });
        if (!wantAwake) lock.release();
      } else if (!on && lock) await lock.release();
    } catch (e) { lock = null; }
  }
  document.addEventListener('visibilitychange', () => { if (wantAwake && document.visibilityState === 'visible') awake(true); });

  /* ---------- question box, message, sharing ---------- */
  let box = null;
  const closeBox = () => { if (box) box.close(''); };
  /** Shows a box; answers the promise with true (main button) or false (other button, Escape). */
  function ask({ title, text, body, yes, no }) {
    closeBox();
    return new Promise(done => {
      const d = box = h('dialog', { 'aria-labelledby': 'box-title' }, h('h2', { id: 'box-title' }, title), text ? h('p', { cls: 'soft' }, text) : null, body || null,
        h('div', { cls: 'acts' }, btn(yes, () => d.close('yes'), 'main', { id: 'box-yes' }), no ? btn(no, () => d.close(''), '', { id: 'box-no', autofocus: !body }) : null));
      d.addEventListener('close', () => { d.remove(); if (box === d) box = null; done(d.returnValue === 'yes'); });
      document.body.append(d); d.showModal();
    });
  }
  const messages = h('div', { cls: 'toast', role: 'status' });
  let messageEnd = 0;
  function say(text) { messages.textContent = text; clearTimeout(messageEnd); messageEnd = setTimeout(() => { messages.textContent = ''; }, 3500); }
  const siteUrl = path => new URL(ROOT + (path || ''), location.href.split('#')[0]).href;
  /** Phone: the share sheet. Elsewhere: copy. If neither works: show the text to copy by hand. */
  async function share(text, url) {
    if (navigator.share) {
      try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const all = text + '\n' + url;
    try { await navigator.clipboard.writeText(all); say(t('copied')); } catch (e) {
      ask({ title: t('copyByHand'), body: h('p', { cls: 'copytext' }, all), yes: t('close') });
    }
  }

  /* ---------- the clock ----------
     Counts real time from `from` milliseconds on; tick(ms) five times a second until stop(). */
  function clock(from, tick) {
    const start = Date.now() - from;
    const run = () => tick(Date.now() - start);
    const id = setInterval(run, 200);
    return { stop: () => clearInterval(id) };
  }
  const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- random numbers ---------- */
  /** Same seed, same row of numbers on every phone (mulberry32). */
  function seeded(seed) {
    let a = seed >>> 0;
    return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  }
  function shuffle(list, random = Math.random) {
    const a = [...list];
    for (let j = a.length - 1; j > 0; j--) { const k = Math.floor(random() * (j + 1)); [a[j], a[k]] = [a[k], a[j]]; }
    return a;
  }
  const range = n => Array.from({ length: n }, (_, k) => k);

  /* ---------- the frame ----------
     page.screen() gives { title, body, play, onpause }: play screens show only a quiet pause. */
  let page = null;
  const main = document.querySelector('main'), top = h('header'), foot = h('footer');
  const langButton = l => h('button', { type: 'button', id: 'lang-' + l, lang: l, 'aria-pressed': String(l === lang), 'aria-label': l.toUpperCase() + ', ' + words[l].langName, onclick: () => setLang(l) }, l.toUpperCase());
  function setLang(l) {
    if (l === lang) return;
    lang = l; store.set('games.lang', l); paint({ keep: 'lang-' + l });
  }
  /** Draws the current screen. keep: stay at the same place and give the focus back to that id. */
  function paint({ keep, first } = {}) {
    const y = scrollY, unfolded = keep ? [...main.querySelectorAll('details')].map(d => d.open) : [], s = page.screen();
    document.documentElement.lang = lang;
    document.title = s.title;
    if (s.play) {
      top.className = 'top play';
      top.replaceChildren(h('button', { type: 'button', cls: 'quiet', id: 'pause', onclick: s.onpause }, icon(ICONS.pause), t('pause')));
    } else {
      top.className = 'top';
      const inside = [h('img', { src: ROOT + 'assets/icons/icon.svg', alt: '', width: 32, height: 32 }), t('site')];
      top.replaceChildren(page.hub ? h('span', { cls: 'brand' }, inside) : h('a', { cls: 'brand', href: ROOT, 'aria-label': t('toHub') }, inside),
        h('div', { cls: 'langs', role: 'group', 'aria-label': t('language') }, LANGS.map(langButton)));
      foot.className = 'foot';
      foot.replaceChildren(h('div', { cls: 'switches' },
        toggle('sound', t('sound'), '', feel.sound, on => setFeel('sound', on)),
        navigator.vibrate ? toggle('vibrate', t('vibrate'), '', feel.vibrate, on => setFeel('vibrate', on)) : null),
      h('p', { cls: 'note' }, t('private')));
    }
    foot.hidden = !!s.play;
    main.className = s.cls || '';
    main.replaceChildren(...[s.body].flat(Infinity).filter(Boolean));
    if (keep) {
      const folds = [...main.querySelectorAll('details')];
      if (folds.length === unfolded.length) folds.forEach((d, k) => { d.open = d.open || unfolded[k]; });
      scrollTo(0, y); const e = document.getElementById(keep); if (e) e.focus({ preventScroll: true });
      return;
    }
    scrollTo(0, 0);
    if (first) return;
    const target = main.querySelector('[data-focus]') || main.querySelector('h1');
    if (target) { if (target.tagName === 'H1') target.tabIndex = -1; target.focus({ preventScroll: true }); }
  }
  function start(p) {
    page = p;
    document.body.prepend(top); document.body.append(foot, messages);
    paint({ first: true });
  }

  addWords({
    en: {
      langName: 'English', site: 'Game Table', toHub: 'Game Table: all games', language: 'Language', pause: 'Pause', sound: 'Sound', vibrate: 'Vibration',
      private: 'Names, answers and scores stay on this device.', close: 'Close', cancel: 'Cancel', copied: 'Copied. You can paste it anywhere.', copyByHand: 'Copy this text',
      player: n => 'Player ' + n, nameLabel: n => 'Name of player ' + n, addPlayer: 'Add a player', removePlayer: n => 'Remove ' + n,
      trivia: 'Trivia Duel', slf: 'City, Country, River', and: 'and'
    },
    de: {
      langName: 'Deutsch', site: 'Spieltisch', toHub: 'Spieltisch: alle Spiele', language: 'Sprache', pause: 'Pause', sound: 'Ton', vibrate: 'Vibration',
      private: 'Namen, Antworten und Punkte bleiben auf diesem Gerät.', close: 'Schließen', cancel: 'Abbrechen', copied: 'Kopiert. Du kannst es überall einfügen.', copyByHand: 'Kopiere diesen Text',
      player: n => 'Spieler ' + n, nameLabel: n => 'Name von Spieler ' + n, addPlayer: 'Spieler hinzufügen', removePlayer: n => n + ' entfernen',
      trivia: 'Trivia-Duell', slf: 'Stadt Land Fluss', and: 'und'
    }
  });
  /** "Anna", "Anna and Ben", "Anna, Ben and Cleo" */
  const listing = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ' + t('and') + ' ' + a[a.length - 1];

  return { store, t, addWords, get lang() { return lang; }, h, icon, ICONS, btn, choice, toggle, savedNames, saveNames, nameOf, nameFields, MAX_NAME,
    signal, awake, ask, closeBox, say, share, siteUrl, clock, mmss, still, seeded, shuffle, range, paint, start, listing };
})();
