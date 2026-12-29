/* Trivia Duel: the saved game of the first version, whole rounds, limits, players, reload. */
const { BASE, ok, same, open, trivia, text, box, enter, run } = require('./lib');
const bank = global.TRIVIA_QUESTIONS;
const right = page => page.locator('.answer[data-o="0"]').click(), wrong = page => page.locator('.answer[data-o="2"]').click();
run('trivia', async () => {
  /* ---- a game begun on the old page at the old address ---- */
  let page = await open();
  await page.route('**/old', r => r.fulfill({ path: __dirname + '/fixtures/first-version.html', contentType: 'text/html' }));
  await page.goto(BASE + 'old');
  await page.fill('input >> nth=0', 'Ásta'); await page.fill('input >> nth=1', 'Jón');
  await page.click('button.big >> nth=1');
  for (let i = 0; i < 4; i++) { await page.locator('#app button').nth(i % 4).click(); await page.click('button.primary'); }
  const shown = await text(page, '.q'), before = await trivia(page);
  same([before.v, before.p[1].i], [2, 4], 'old version saved four turns');
  await page.goto(BASE);
  same(await text(page, '#go-trivia .go'), 'Continue', 'hub offers the old game');
  await enter(page, '#go-trivia');
  same(await page.evaluate(() => location.pathname.endsWith('/trivia/')), true, 'new address');
  const after = await trivia(page), score = before.p[1].score;
  same([after.v, after.names, after.p[1].i, after.p[1].score, after.p[1].q[4]], [3, ['Ásta', 'Jón'], 4, score, 100 + before.p[1].order[4]], 'old game taken over');
  const straight = s => s.replace(/[‘’]/g, "'");
  const now = straight(await text(page, '.question'));
  ok(now === shown || bank[after.p[1].q[4]][1] === await text(page, '.question'), 'the same question is on screen');
  await page.click('#pause'); same(await page.locator('#play-1 small').innerText(), 'Continue at question 5', 'overview knows the place');
  await page.click('#play-1'); await right(page); same((await trivia(page)).p[1].score, score + 1, 'the old game goes on counting');

  /* ---- a whole German round, everything right ---- */
  page = await open({ locale: 'de-CH' });
  await page.goto(BASE + 'trivia/'); same(await text(page, 'h1'), 'Trivia-Duell', 'German by the language of the browser');
  await page.fill('#name-0', 'Zoë'); await page.fill('#name-1', 'Björn'); await page.click('#len-10');
  const first = (await trivia(page)).p.flatMap(p => p.q); same(new Set(first).size, 20, 'no question for both');
  await page.click('#play-0');
  same(await page.locator('header button').count(), 1, 'only the quiet pause at the top while playing');
  for (let i = 0; i < 10; i++) {
    const id = (await trivia(page)).p[0].q[i];
    same(await text(page, '.question'), bank[id][6], 'German question'); 
    same((await page.locator('.answer').allInnerTexts()).sort(), bank[id].slice(7).sort(), 'German answers');
    if (i === 3) { await page.reload(); same(await text(page, '.question'), bank[id][6], 'same question after a reload'); }
    await page.getByRole('button', { name: bank[id][7], exact: true }).click(); await page.click('#next');
  }
  ok((await text(page, '.sum')).replace(/\s/g, '') === '10/10', 'full score 10 / 10');
  await page.click('#next-player');
  for (let i = 0; i < 10; i++) { await (i < 7 ? right(page) : wrong(page)); await page.click('#next'); }
  same(await text(page, 'h1'), 'Zoë gewinnt!', 'winner'); same((await page.locator('.rank .num').allInnerTexts()), ['10 / 10', '7 / 10'], 'both scores');
  same(await page.locator('summary').innerText(), 'Björn: 3 Fragen verpasst', 'missed questions');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.evaluate(() => { navigator.share = undefined; }); await page.click('#share');
  ok((await page.evaluate(() => navigator.clipboard.readText())).startsWith('Trivia-Duell: Zoë 10 / 10, Björn 7 / 10. Zoë gewinnt!\nhttp'), 'text to share');
  await page.click('#rematch');
  const second = await trivia(page); ok(JSON.stringify(second.p.flatMap(p => p.q)) !== JSON.stringify(first), 'rematch mixes anew');
  same([second.names, second.len, second.p.map(p => p.score)], [['Zoë', 'Björn'], 10, [0, 0]], 'rematch keeps names and settings');

  /* ---- three and four players, "all", tie ---- */
  await page.click('#add-player'); await page.fill('#name-2', 'Cem'); await page.click('#len-all');
  same((await trivia(page)).p.map(p => p.q.length), [66, 66, 66], 'three players share the 200 questions');
  await page.click('#add-player'); same((await trivia(page)).p.map(p => p.q.length), [50, 50, 50, 50], 'four players'); same(await page.locator('#add-player').count(), 0, 'four is the most');
  await page.getByRole('button', { name: 'Spieler 4 entfernen' }).click(); await page.getByRole('button', { name: 'Cem entfernen' }).click();
  await page.click('#len-10'); await page.click('#play-0');
  for (let k = 0; k < 2; k++) { for (let i = 0; i < 10; i++) { await right(page); await page.click('#next'); } if (!k) await page.click('#next-player'); }
  same(await text(page, 'h1'), 'Unentschieden: Zoë und Björn', 'tie');

  /* ---- time limit; a pause costs nothing ---- */
  await page.click('#rematch'); await page.clock.install(); await page.click('#limit-15'); await page.click('#play-0');
  await page.clock.runFor(6000); same(await text(page, '.clock'), '9', 'clock runs'); await page.click('#pause'); await page.clock.runFor(60000); await page.click('#play-0');
  same(await text(page, '.clock'), '9', 'clock stood still during the pause'); await page.clock.runFor(9500);
  ok((await text(page, '.verdict')).startsWith('Die Zeit ist um. Richtig ist: '), 'time over'); same((await trivia(page)).p[0].pick, -1, 'no answer counted');
  await page.click('#next'); await page.click('#pause'); await page.click('#new'); await page.keyboard.press('Escape'); same((await trivia(page)).p[0].i, 1, 'cancel keeps the game');
  await page.click('#new'); await box(page, 'yes'); same((await trivia(page)).p.map(p => p.i), [0, 0], 'new game');

  /* ---- keyboard only ---- */
  await page.locator('#play-1').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  ok((await trivia(page)).p[1].pick !== null, 'answered with the keyboard'); await page.keyboard.press('Enter'); same((await trivia(page)).p[1].i, 1, 'next with the keyboard');
});
