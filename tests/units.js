/* Without a browser: language tables, questions, points, game code. */
const { ok, same, words, run, ROOT } = require('./lib'), fs = require('fs'), path = require('path');
run('units', async () => {
  same(Object.keys(words.en).sort(), Object.keys(words.de).sort(), 'both languages have the same texts');
  for (const k of Object.keys(words.en)) words.en[k].forEach((v, i) => same(typeof v, typeof words.de[k][i], 'kind of text ' + k));

  const Q = TRIVIA_QUESTIONS;
  same(Q.length, 200, 'number of questions');
  Q.forEach((r, i) => {
    ok(r.length === 11 && r.every(x => typeof x === 'string' && x.trim() === x && x), 'question ' + i + ' complete');
    ok(new Set(r.slice(2, 6)).size === 4 && new Set(r.slice(7, 11)).size === 4, 'question ' + i + ' has four different answers in both languages');
    ok(words.en[r[0]] && words.de[r[0]], 'topic of question ' + i);
    ok(!/[?].+[?]/.test(r[1]) && r[1].endsWith('?') && r[6].endsWith('?'), 'question mark ' + i);
    const digits = r.slice(2, 6).every(x => /^[−\d.]+$/.test(x)); // numbers must be the same numbers
    if (digits) same(r.slice(2, 6), r.slice(7, 11).map(x => x.replace(',', '.')), 'numbers of question ' + i);
  });
  for (const o of [1, 6]) same(new Set(Q.map(r => r[o])).size, 200, 'no question twice');

  ok(SLF_CATEGORIES.length >= 30, 'at least 30 categories: ' + SLF_CATEGORIES.length);
  for (const o of [0, 1, 2]) same(new Set(SLF_CATEGORIES.map(c => c[o])).size, SLF_CATEGORIES.length, 'no category twice');

  same(SLF_PRESETS.classic, ['city', 'country', 'sport', 'name', 'animal', 'job'], 'classic set');
  for (const [name, cats] of Object.entries(SLF_PRESETS)) ok(!cats.includes('river') && new Set(cats).size === cats.length && cats.every(c => SLF_CATEGORIES.some(x => x[0] === c)), 'set ' + name);

  // The functions of the game, with the shared random numbers taken from site.js itself.
  const src = fs.readFileSync(path.join(ROOT, 'assets/site.js'), 'utf8');
  const take = name => { const from = src.indexOf('function ' + name), to = src.indexOf('\n  }\n', from) + 4; return eval('(' + src.slice(from, to) + ')'); };
  global.Site = { seeded: take('seeded'), shuffle: take('shuffle') };
  require(ROOT + '/stadt-land-fluss/rules.js'); require(ROOT + '/stadt-land-fluss/code.js');
  const p = (a, letter = 'K', marks = [], classic = true) => SLF.score(a, marks, letter, classic).map(x => x.points);
  same(p(['Kiel', 'Köln', 'Kassel']), [10, 10, 10], 'three different answers');
  same(p(['Köln', ' koeln', 'Kiel']), [5, 5, 10], 'Köln = koeln');
  same(p(['KÖLN', 'Koln', '']), [5, 5, 0], 'Köln = Koln');
  same(p(['Straßburg', 'STRASSBURG'], 'S'), [5, 5], 'ß = ss');
  same(p(['São Paulo', 'saopaulo', 'Sao-Paulo'], 'S'), [5, 5, 5], 'accents, spaces, hyphens');
  same(p(['Kiel', '', '  ']), [20, 0, 0], 'the only answer');
  same(p(['Kiel', 'Berlin', '']), [20, 0, 0], 'a wrong letter is no answer');
  same(p(['Kiel', 'Berlin', ''], 'K', [null, 'yes']), [10, 10, 0], 'wrong letter overruled');
  same(p(['Kiel', 'kiel', 'Köln'], 'K', ['no']), [0, 10, 10], 'struck out: the other one is alone with it');
  same(p(['Österreich', 'Oman', 'Élan'], 'O'), [10, 10, 0], 'Ö counts as O');
  same(p(['Kiel', 'kiel', 'Berlin'], 'K', [], false), [1, 1, 0], 'simple points');
  same(p(['Duel', 'Dull'], 'D'), [10, 10], 'ue is not u without an umlaut');

  same(SLF.alphabet(true, false).join(''), 'ABCDEFGHIJKLMNOPRSTUVWZ', 'English without hard letters');
  same(SLF.alphabet(true, true).join(''), 'ABDEFGHIJKLMNOPRSTUVWZ', 'German without hard letters');
  same(SLF.alphabet(false, true).length, 26, 'all letters');
  const ids = SLF_CATEGORIES.map(c => c[0]), some = n => Math.floor(Math.random() * n); let trips = 0, longest = 0, twice = 0, wrong = 0;
  for (let i = 0; i < 5000; i++) {
    const own = some(5), k = Math.max(own ? 0 : 1, some(13 - own));
    const s = { cats: i % 4 ? SLF.sorted(Site.shuffle(ids).slice(0, k)) : SLF.sorted(SLF_PRESETS[['classic', 'family', 'hard'][some(3)]]), own: Array(own).fill('x'), rounds: SLF.ROUNDS[some(6)], time: SLF.TIMES[some(5)], stop: !!some(2), skip: !!some(2), german: !!some(2), seed: some(65536) };
    const code = SLF.encode(s), d = SLF.decode(code.toLowerCase().replace(/-/g, ' ').replace(/0/g, 'o').replace(/1/g, 'l'));
    if (d && JSON.stringify([d.cats, d.ownCount, d.rounds, d.time, d.stop, d.skip, d.german, d.seed]) === JSON.stringify([s.cats, own, s.rounds, s.time, s.stop, s.skip, s.german, s.seed])) trips++;
    longest = Math.max(longest, code.length); if (new Set(SLF.letters(s)).size !== s.rounds) twice++;
    const at = some(6), typo = code.replace(/-/g, '').split(''); typo[at] = typo[at] === 'A' ? 'B' : 'A'; if (SLF.decode(typo.join('')) !== null) wrong++;
  }
  same(trips, 5000, 'codes read back'); same(twice, 0, 'games with a letter twice'); same(wrong, 0, 'one wrong sign goes unnoticed');
  same(SLF.decode('HELLO'), null, 'nonsense refused'); same(SLF.decode(''), null, 'empty refused');
  same(SLF.encode({ cats: SLF_PRESETS.classic, own: [], rounds: 5, time: 90, stop: false, skip: true, german: true, seed: 7 }).length, 8, 'a preset has a code of 7 signs');

  // Every page asks for the same version of the shared files, so a phone never mixes old and new.
  const refs = ['index.html', 'trivia/index.html', 'stadt-land-fluss/index.html'].flatMap(f => [...fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/(?:src|href)="([^":]+)"/g)].map(m => [f, m[1]]));
  same([...new Set(refs.map(r => (r[1].match(/\?v=(\d+)$/) || [])[1]))].length, 1, 'one version number on all files');
  refs.forEach(([f, r]) => ok(fs.existsSync(path.join(ROOT, path.dirname(f), r.split('?')[0])), 'file exists: ' + r));
});
