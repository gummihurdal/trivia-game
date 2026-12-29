/* Stadt Land Fluss: complete games in all three ways, every point checked. */
const { BASE, ok, same, open, slf, text, box, enter, run } = require('./lib');
const URL_ = BASE + 'stadt-land-fluss/';
const got = async (page, c, n) => Promise.all([...Array(n).keys()].map(async k => +await text(page, `#got-${c}-${k}`)));
const setup = async (page, names, more = async () => {}) => {
  await page.goto(URL_);
  while (await page.locator('.namerow').count() < names.length) await page.click('#add-player');
  for (let i = 0; i < names.length; i++) await page.fill('#name-' + i, names[i]);
  await more(); await page.click('#start');
};
const go = async page => { await page.click('#go'); await page.clock.runFor(2500); };
const done = async page => { await page.click('#finish'); await box(page, 'yes'); };

run('stadt land fluss', async () => {
  /* ================= (a) one phone, three rounds, three players ================= */
  let page = await open({ locale: 'de-DE' }); await page.clock.install();
  await setup(page, ['Anna', 'Ben', 'Çelik'], async () => { await page.click('#rounds-3'); await page.click('#time-90'); });
  const L = (await slf(page)).letters; same(new Set(L).size, 3, 'three different letters'); ok(!L.some(x => 'CQXY'.includes(x)), 'no hard letters');
  // Per round: answers[player][category]; # is the letter, ! a wrong letter
  const other = l => l === 'B' ? 'Kiel' : 'Berlin';
  const plan = [
    { a: [['#ö ma', '#eins', '#a', '', '!', '#x'], ['#OEMA', '#zwei', '', '', '#ier', '#x'], ['#ova', '#drei', '', '', '', '#X ']],
      //  same/other      all different  lone       nobody    wrong+lone      all the same
      want: [[5, 5, 10], [10, 10, 10], [20, 0, 0], [0, 0, 0], [0, 20, 0], [5, 5, 5]] },
    { a: [['!', '#a', '#a', '#a', '#a', ''], ['#b', '#a', '#b', '', '#á', '#b'], ['', '#b', '!', '', '', '#c']],
      want: [[0, 20, 0], [5, 5, 10], [10, 10, 0], [20, 0, 0], [5, 5, 0], [0, 10, 10]] },
    { a: [['#a', '', '', '', '', ''], ['#a', '', '', '', '', ''], ['', '', '', '', '', '#a']],
      want: [[5, 5, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 20]] }
  ];
  const totals = [0, 0, 0];
  for (let r = 0; r < 3; r++) {
    for (let turn = 0; turn < 3; turn++) {
      const k = (r + turn) % 3;
      same(await text(page, 'h1'), 'Gib das Handy an ' + ['Anna', 'Ben', 'Çelik'][k] + ' weiter', 'hand over');
      await go(page); same(await text(page, '#tile'), L[r], 'letter on screen');
      same(await page.locator('header button').count(), 1, 'only the quiet pause at the top while playing');
      for (let c = 0; c < 6; c++) await page.fill('#a-' + c, plan[r].a[k][c].replace('#', L[r]).replace('!', other(L[r])));
      if (r === 0 && turn === 1) { // reload in the middle of a round
        await page.clock.runFor(20000); const was = await text(page, '#clock'); await page.reload();
        same(await page.inputValue('#a-1'), L[0] + 'zwei', 'answers there after a reload'); same(await text(page, '#clock'), was, 'clock goes on where it was');
        await page.click('#pause'); await page.clock.runFor(100000); same(await text(page, 'h1'), 'Spiel pausiert', 'paused'); await page.click('#continue'); same(await text(page, '#clock'), was, 'a pause costs nothing');
        await page.click('#finish'); await box(page, 'no'); same(await page.inputValue('#a-1'), L[0] + 'zwei', 'finishing asks first');
      }
      if (r === 2 && turn === 2) await page.clock.runFor(91000); else await done(page); // the last one runs out of time
    }
    same(await text(page, 'h1'), 'Welche Antworten gelten?', 'review');
    for (let c = 0; c < 6; c++) same(await got(page, c, 3), plan[r].want[c], `points of round ${r + 1}, category ${c + 1}`);
    if (r === 0) { // overrule the wrong letter: now two different answers, 10 each; then strike one out of three
      await page.click('#judge-4-0'); same(await got(page, 4, 3), [10, 10, 0], 'overruled'); same(await page.evaluate(() => document.activeElement.id), 'judge-4-0', 'focus stays');
      await page.click('#judge-1-2'); same(await got(page, 1, 3), [10, 10, 0], 'struck out'); await page.click('#judge-0-0'); same(await got(page, 0, 3), [0, 10, 10], 'struck out twin leaves 10');
      await page.click('#judge-0-0'); same(await got(page, 0, 3), [5, 5, 10], 'counted again');
      plan[0].want[4] = [10, 10, 0]; plan[0].want[1] = [10, 10, 0];
    }
    await page.click('#to-board');
    const sums = [0, 1, 2].map(k => plan[r].want.reduce((s, c) => s + c[k], 0)); sums.forEach((s, k) => { totals[k] += s; });
    same((await page.locator('#table tbody tr').nth(r).locator('td').allInnerTexts()).map(Number), sums, 'row of round ' + (r + 1));
    same((await page.locator('#table tfoot td').allInnerTexts()).map(Number), totals, 'totals after round ' + (r + 1));
    if (r < 2) { if (r === 0) { await page.click('#correct'); same(await text(page, 'h1'), 'Welche Antworten gelten?', 'a round can be corrected'); await page.click('#to-board'); } await page.click('#next'); }
  }
  // by hand: round 1: 5+10+20+0+10+5=50, 5+10+0+0+10+5=30, 10+0+0+0+0+5=15; round 2: 0+5+10+20+5+0=40, 20+5+10+0+5+10=50, 0+10+0+0+0+10=20; round 3: 5, 5, 20
  same(totals, [95, 85, 55], 'final totals'); same(await text(page, 'h1'), 'Anna gewinnt!', 'winner');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']); await page.evaluate(() => { navigator.share = undefined; }); await page.click('#share');
  ok((await page.evaluate(() => navigator.clipboard.readText())).startsWith('Stadt Land Fluss: Anna 95, Ben 85, Çelik 55. Anna gewinnt!\nhttp'), 'text to share');
  await page.click('#again'); const g2 = await slf(page); same([g2.names, g2.rounds, g2.round, g2.ans], [['Anna', 'Ben', 'Çelik'], 3, 0, []], 'play again with the same players'); 
  await page.click('#pause'); await page.click('#lang-en'); same(await text(page, 'h1'), 'Game paused', 'language changed during a pause'); await enter(page, '.brand');
  same(await text(page, '#go-slf .go'), 'Continue', 'hub offers the game');

  /* first to finish sets the time; simple points; tie; no limit */
  page = await open({ locale: 'en-US' }); await page.clock.install();
  await setup(page, ['Ada', 'Bo'], async () => { await page.click('#rounds-3'); await page.click('#time-0'); await page.click('#stop'); await page.click('#classic'); });
  await go(page); let l = await text(page, '#tile'); await page.clock.runFor(25000); same(await text(page, '#clock'), '0:25', 'without a limit the clock counts up');
  for (let c = 0; c < 6; c++) { await page.keyboard.type(l + c); await page.keyboard.press('Enter'); } // keyboard: Enter goes to the next field
  await done(page); ok((await text(page, 'main')).includes('Ada has filled in everything. You have 25 seconds.'), 'time of the first is the limit of the second'); await go(page); same(await text(page, '#clock'), '0:25', 'limit runs');
  for (let c = 0; c < 6; c++) await page.fill('#a-' + c, l + c); await page.clock.runFor(26000);
  for (let c = 0; c < 6; c++) same(await got(page, c, 2), [1, 1], 'one point each'); await page.click('#to-board');
  await page.click('#end'); await box(page, 'yes'); same(await text(page, 'h1'), 'A tie: Ada and Bo', 'ended early, tie');

  /* ================= (b) own phones ================= */
  const host = await open({ locale: 'de-DE' }), guest = await open({ locale: 'en-GB' }); await host.clock.install(); await guest.clock.install();
  await setup(host, ['Mia', 'Tom'], async () => {
    await host.click('#mode-own'); await host.click('#rounds-5'); await host.click('#time-60'); await host.click('#preset-custom'); 
    for (const c of ['bird', 'round']) await host.check('#cat-' + c, { force: true }); await host.fill('#own-cat', 'Etwas Blaues'); await host.press('#own-cat', 'Enter');
    same(await text(host, '#picked'), 'Stadt, Land, Sportart, Vorname, Tier, Beruf, Vogel, Etwas Rundes, Etwas Blaues', 'chosen categories');
  });
  const code = (await host.locator('#game-code').innerText()).trim();
  await guest.goto(URL_); await guest.click('#join'); await guest.fill('#code', '123'); await guest.click('#join-go'); same(await text(guest, '.error'), 'That code is not right. Check it sign by sign.', 'wrong code');
  await guest.fill('#code', code.toLowerCase().replace(/-/g, ' ')); await guest.fill('#join-name', 'Tom'); await guest.click('#join-go'); same(await text(guest, '.error'), 'Type in every own category first.', 'own category asked for');
  await guest.fill('#join-own-0', 'Something blue'); await guest.click('#join-go'); await host.click('#everyone');
  let a = await slf(host), b = await slf(guest);
  for (const key of ['letters', 'cats', 'rounds', 'time', 'stop', 'skip', 'german', 'code']) same(b[key], a[key], 'both phones: ' + key);
  same(a.letters.length, 5, 'five letters'); same(new Set(a.letters).size, 5, 'no letter twice');
  for (let r = 0; r < 5; r++) {
    for (const p of [host, guest]) { await p.click('#go'); if (!r) { await p.clock.runFor(100); same(await text(p, '#big'), '3', 'countdown'); await p.clock.runFor(1000); same(await text(p, '#big'), '2', 'countdown'); await p.clock.runFor(4500); } else await p.clock.runFor(5600); }
    same([await text(host, '#tile'), await text(guest, '#tile')], [a.letters[r], a.letters[r]], 'same letter in round ' + (r + 1));
    const [x, y] = [await text(host, '#clock'), await text(guest, '#clock')]; ok(Math.abs(parseInt(x.slice(2) === '00' ? 60 : x.slice(2)) - parseInt(y.slice(2) === '00' ? 60 : y.slice(2))) <= 1, `same clock: ${x} and ${y}`);
    same(await host.locator('.fill').count(), 9, 'nine fields'); same(await guest.locator('.fill label').last().innerText(), 'Something blue', 'own category on the other phone');
    await host.fill('#a-0', a.letters[r] + 'stadt'); await guest.fill('#a-0', a.letters[r] + 'town');
    if (r === 1) { await guest.click('#pause'); await guest.clock.runFor(10000); await guest.click('#continue'); ok(parseInt((await text(guest, '#clock')).slice(2)) <= 50, 'the shared clock does not stop for a pause'); }
    await done(host); await guest.clock.runFor(61000);
    same(await text(guest, '.reading b >> nth=0'), a.letters[r] + 'town', 'answers large for reading aloud');
    await host.click('#enter'); await host.check('#p-0-0-10', { force: true }); await host.check('#p-0-1-20', { force: true }); await host.check('#p-8-1-5', { force: true });
    same(await host.locator('.rank .num').allInnerTexts(), ['+10', '+25'], 'points entered'); await host.click('#to-board'); if (r < 4) await host.click('#next'); await guest.click('#next');
  }
  same(await text(host, 'h1'), 'Tom gewinnt!', 'winner'); same((await host.locator('#table tfoot td').allInnerTexts()), ['50', '125'], 'totals'); same(await text(guest, 'h1'), 'Well played!', 'end on the other phone'); same(await guest.locator('.reading').count(), 5, 'all answers of the guest');
  // the invitation link
  await host.click('#again'); await host.context().grantPermissions(['clipboard-read', 'clipboard-write']); await host.evaluate(() => { navigator.share = undefined; }); await host.click('#invite');
  const link = (await host.evaluate(() => navigator.clipboard.readText())).split('\n')[1]; ok((await slf(host)).code !== code, 'a new game has a new code');
  await guest.goto(link); same(await guest.inputValue('#join-own-0'), 'Etwas Blaues', 'link brings the own categories'); await guest.click('#join-go'); same((await slf(guest)).letters, (await slf(host)).letters, 'same letters through the link');
  await guest.locator('summary').click(); await guest.selectOption('#go-round', { value: '3' }); same((await slf(guest)).round, 3, 'a late phone can go to the right round');

  /* ================= (c) paper ================= */
  page = await open({ locale: 'de-AT' }); await page.clock.install();
  await setup(page, ['Eva', 'Udo', 'Pia', 'Leo'], async () => { await page.click('#mode-paper'); await page.click('#rounds-3'); await page.click('#time-180'); });
  const want = [[10, 25, 5, 0], [15, 5, 20, 7], [30, 0, 5, 100]];
  for (let r = 0; r < 3; r++) {
    await go(page); same(await text(page, '#big'), (await slf(page)).letters[r], 'letter'); same(await text(page, '#clock'), '3:00', 'clock');
    if (r === 0) { await page.clock.runFor(171000); same(await page.locator('.timed.late').count(), 1, 'warning in the last ten seconds'); await page.clock.runFor(10000); }
    else await done(page);
    if (r === 0) { for (const [k, v] of [[0, 10], [1, 20], [2, 5]]) await page.check(`#p-0-${k}-${v}`, { force: true }); await page.check('#p-3-1-5', { force: true }); await page.reload(); same(await page.isChecked('#p-0-1-20'), true, 'points there after a reload'); }
    else { await page.check('#how-sum', { force: true }); for (let k = 0; k < 4; k++) await page.fill('#sum-' + k, want[r][k] + 'x'); }
    await page.click('#to-board'); same((await page.locator('#table tbody tr').nth(r).locator('td').allInnerTexts()).map(Number), want[r], 'paper, round ' + (r + 1)); if (r < 2) await page.click('#next');
  }
  same((await page.locator('#table tfoot td').allInnerTexts()).map(Number), [55, 30, 30, 107], 'paper totals'); same(await text(page, 'h1'), 'Leo gewinnt!', 'paper winner');
  same((await page.locator('.rank .num').allInnerTexts()), ['107 Punkte', '55 Punkte', '30 Punkte', '30 Punkte'], 'ranking');

  /* reduced motion: the letter stands still at once */
  page = await open({ reducedMotion: 'reduce' }); await page.clock.install(); await setup(page, ['A', 'B']); await page.click('#go'); await page.clock.runFor(50); same(await text(page, '#big'), (await slf(page)).letters[0], 'no spinning under reduced motion');
  /* Sport stands where River stood; River is optional */
  for (const [locale, classic, hard, river] of [['en-GB', 'City, Country, Sport, First name, Animal, Job', 'Sport, Mountain', 'River'], ['de-DE', 'Stadt, Land, Sportart, Vorname, Tier, Beruf', 'Sportart, Berg oder Gebirge', 'Fluss']]) {
    page = await open({ locale }); await page.goto(URL_); same(await text(page, '#picked'), classic, 'classic set'); same(await page.locator('#cat-river').isChecked(), false, 'River is off');
    await page.click('#preset-hard'); ok((await text(page, '#picked')).startsWith(hard), 'hard set'); await page.click('#preset-family'); ok(!(await text(page, '#picked')).includes(river), 'family set without River');
    await page.click('#preset-custom'); await page.locator('#cat-river').click({ force: true }); ok((await text(page, '#picked')).includes(river), 'River can be switched on'); await page.reload(); ok((await text(page, '#picked')).includes(river), 'and is then remembered');
  }
  /* what an earlier visit left behind: the remembered set changes once, a running game keeps River until it ends */
  page = await open(); await page.clock.install(); await setup(page, ['A', 'B']);
  await page.evaluate(() => { for (const key of ['games.slf.game', 'games.slf.setup']) { const s = JSON.parse(localStorage[key]); delete s.rev; s.cats = ['city', 'country', 'river', 'name', 'animal', 'job']; localStorage[key] = JSON.stringify(s); } });
  await page.reload(); await go(page); same(await page.locator('.fill label').allInnerTexts(), ['City', 'Country', 'River', 'First name', 'Animal', 'Job'], 'running game keeps River');
  await done(page); await go(page); await done(page); await page.click('#to-board'); await page.click('#end'); await box(page, 'yes'); await page.click('#again'); same((await slf(page)).cats, ['city', 'country', 'sport', 'name', 'animal', 'job'], 'the next game has Sport');
  await page.click('#pause'); await page.click('#new'); await box(page, 'yes'); same(await text(page, '#picked'), 'City, Country, Sport, First name, Animal, Job', 'remembered set changed over');
  /* twelve categories at most */
  page = await open(); await page.goto(URL_); await page.click('#preset-custom'); for (const c of ['plant', 'food', 'drink', 'thing', 'film', 'river', 'colour']) await page.locator('#cat-' + c).click({ force: true });
  same(await page.locator('#all-cats input:checked').count(), 12, 'twelve categories at most');
});
