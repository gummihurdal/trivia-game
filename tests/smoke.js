/* Short walk against a published address:  BASE=https://gummihurdal.github.io/trivia-game/ node tests/smoke.js */
const { BASE, ok, same, open, screen, trivia, slf, text, box, enter, run } = require('./lib');
run('smoke ' + BASE, async () => {
  for (const [lang, locale, hub, t, s] of [['en', 'en-GB', 'What shall we play?', 'Trivia Duel', 'City, Country, River'], ['de', 'de-DE', 'Was spielen wir?', 'Trivia-Duell', 'Stadt Land Fluss']]) {
    const page = await open({ locale });
    await page.goto(BASE); same(await text(page, 'h1'), hub, 'hub'); await screen(page, 'hub');
    await enter(page, '#go-trivia'); same(await text(page, 'h1'), t, 'trivia'); await screen(page, 'trivia'); await page.click('#play-0'); await page.locator('.answer[data-o="0"]').click(); same((await trivia(page)).p[0].score, 1, 'first point');
    await page.goto(BASE); same(await page.locator('#go-trivia mark').count(), 1, 'trivia in progress'); await enter(page, '#go-slf'); same(await text(page, 'h1'), s, 'slf'); await screen(page, 'slf');
    await page.click('#start'); await page.click('#go'); await page.waitForSelector('#a-0'); same(await text(page, '#tile'), (await slf(page)).letters[0], 'round runs'); await screen(page, 'slf round');
  }
  // A game saved by the first version, opened at the old address
  const page = await open(); await page.goto(BASE);
  await page.evaluate(() => { const r = n => [...Array(n).keys()], p = i => ({ order: r(100).reverse(), opts: r(100).map(() => [1, 0, 3, 2]), i, score: i, pick: null }); localStorage.clear(); localStorage.setItem('triviaDuelScores', JSON.stringify({ v: 2, names: ['Old One', 'Old Two'], cur: null, p: [p(12), p(0)] })); });
  await page.goto(BASE); same(await text(page, '#go-trivia .go'), 'Continue', 'old address offers the old game'); await enter(page, '#go-trivia'); same(await text(page, '#play-0 small'), 'Continue at question 13', 'old game continued');
  for (const f of ['assets/share.png', 'manifest.webmanifest', 'assets/icons/icon-512.png']) ok((await page.request.get(BASE + f)).ok(), f);
});
