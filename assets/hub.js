/* The start page: choose a language and a game; a game in progress is offered for continuing. */
(() => {
  'use strict';
  const { h, t, store } = Site;
  Site.addWords({
    en: {
      hubTitle: 'What shall we play?', hubLede: 'Two games for one table. One phone is enough.',
      triviaLine: '200 questions on ten topics. Two to four players find out who knows more.',
      slfLine: 'One letter, a few categories, and the clock is running. For two to eight players, on the phone or on paper.',
      play: 'Play', goOn: 'Continue', running: 'Game in progress'
    },
    de: {
      hubTitle: 'Was spielen wir?', hubLede: 'Zwei Spiele für einen Tisch. Ein Handy genügt.',
      triviaLine: '200 Fragen aus zehn Gebieten. Zwei bis vier Spieler finden heraus, wer mehr weiß.',
      slfLine: 'Ein Buchstabe, ein paar Kategorien, und die Uhr läuft. Für zwei bis acht Spieler, am Handy oder auf Papier.',
      play: 'Spielen', goOn: 'Weiterspielen', running: 'Spiel läuft'
    }
  });

  /** Trivia saves under its first name since the first version of the site. */
  function triviaRuns() {
    const g = store.get('triviaDuelScores');
    if (!g || !Array.isArray(g.p)) return false;
    const begun = g.p.some(p => p && (p.i > 0 || p.pick !== null)), open = g.p.some(p => p && p.i < (p.q || p.order || []).length);
    return begun && open;
  }
  const slfRuns = () => { const g = store.get('games.slf.game'); return !!(g && g.phase && g.phase !== 'end'); };

  function picture(kind) {
    const tpl = document.createElement('template');
    // Decorative, hidden from screen readers; the letters are the same in both languages.
    tpl.innerHTML = kind === 'trivia'
      ? `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice"><g transform="rotate(-7 170 118)"><rect class="p" x="92" y="30" width="150" height="190" rx="14" stroke-width="3"/><text x="167" y="150" text-anchor="middle" font-size="112">?</text></g>
         <g transform="rotate(5 270 120)"><rect class="p" x="196" y="44" width="142" height="40" rx="10" stroke-width="3"/><rect class="m" x="196" y="94" width="142" height="40" rx="10"/><rect class="p" x="196" y="144" width="142" height="40" rx="10" stroke-width="3"/>
         <text x="212" y="72" font-size="22">A</text><text class="on" x="212" y="122" font-size="22">B</text><text x="212" y="172" font-size="22">C</text>
         <path class="l" d="M240 64h70M240 164h52" stroke-width="7" stroke-linecap="round"/><path class="tick" d="M296 114l8 8 15-17" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`
      : `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice"><path class="red" d="M150 -10v240" stroke-width="2.5"/><rect class="under" x="42" y="118" width="92" height="30" rx="4" transform="rotate(-4 88 133)"/><text x="88" y="146" text-anchor="middle" font-size="104">S</text>
         <g fill="none" class="w" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M176 66c10-16 16 12 26-2s14 10 24-2 16 8 26-1 14 6 22 0"/><path d="M176 116c8-14 18 12 26-2s16 12 26-1 16 7 24 0 16 8 26-1 18 9 28 0"/><path d="M176 166c10-16 16 12 26-2s14 10 24-2 14 6 20 0"/></g><path class="l" d="M168 80h200M168 130h200M168 180h200" stroke-width="2.5"/></svg>`;
    return h('div', { cls: 'art' + (kind === 'slf' ? ' paper' : ''), 'aria-hidden': 'true' }, tpl.content);
  }
  const card = (kind, href, name, line, runs) => h('a', { cls: 'game', href, id: 'go-' + kind }, picture(kind), h('div', { cls: 'words' },
    h('h2', null, name), h('p', { cls: 'soft' }, line), runs ? h('p', { cls: 'state' }, h('mark', null, t('running'))) : null,
    h('div', { cls: 'go' }, h('span', null, runs ? t('goOn') : t('play')))));

  Site.start({
    hub: true,
    screen: () => ({
      title: t('site') + ': ' + t('trivia') + ' ' + t('and') + ' ' + t('slf'),
      body: [h('h1', null, t('hubTitle')), h('p', { cls: 'lede' }, t('hubLede')),
        h('div', { cls: 'games' }, card('trivia', 'trivia/', t('trivia'), t('triviaLine'), triviaRuns()), card('slf', 'stadt-land-fluss/', t('slf'), t('slfLine'), slfRuns()))]
    })
  });
  // Coming back with the browser's back button may show a kept page: look at the saved games again.
  addEventListener('pageshow', e => { if (e.persisted) Site.paint({ first: true }); });
})();
