/* Every screen of the hub and both games, in both languages, at 1280, 390 and 320 px; axe at 390 px, light and dark. */
const { BASE, ok, same, open, screen, text, box, enter, run } = require('./lib');
const LONG = ['Maximiliane-Theodora', 'Wolfgang Amadeus Mzt', 'Þórður', 'Lea', 'Hieronymus', 'Bartholomäus-Friedri', 'Jo', 'WWWWWWWWWWWWWWWWWWWW'];
async function walk(lang, width, dark) {
  const page = await open({ locale: lang === 'de' ? 'de-DE' : 'en-GB', viewport: { width, height: width > 600 ? 900 : 700 }, colorScheme: dark ? 'dark' : 'light' });
  await page.clock.install();
  const axe = width === 390, s = name => screen(page, name, { axe });
  const other = lang === 'de' ? 'en' : 'de';
  /** On screens without play the language can be changed there and back. */
  const both = async name => { await s(name); const h = await page.locator('main').innerText(); await page.click('#lang-' + other); await screen(page, name); await page.click('#lang-' + lang); const again = await page.locator('main').innerText(); if (again !== h) { const i = [...h].findIndex((c, k) => c !== again[k]); ok(false, 'language there and back: ' + name + ': ' + JSON.stringify([h.slice(i - 20, i + 40), again.slice(i - 20, i + 40)])); }; };

  await page.goto(BASE); same(await page.evaluate(() => document.documentElement.lang), lang, 'first visit follows the browser'); await both('hub');
  /* trivia */
  await enter(page, '#go-trivia'); await both('trivia start'); await page.click('#add-player'); await page.click('#add-player'); for (let i = 0; i < 4; i++) await page.fill('#name-' + i, LONG[i]); await page.click('#len-10'); await page.click('#limit-30'); await both('trivia, four players');
  for (let k = 0; k < 4; k++) {
    await page.click(k ? '#next-player' : '#play-0');
    for (let i = 0; i < 10; i++) { if (i < 2 && k < 2) await s('trivia question'); await page.locator('.answer').nth(i % 4).click(); if (i < 4 && !k) await s('trivia answered'); await page.click('#next'); }
    if (!k) { await both('trivia own result'); await page.click('#back'); await both('trivia overview'); await page.click('#names'); await s('trivia names box'); await box(page, 'no'); await page.click('#new'); await s('trivia new game box'); await box(page, 'no'); await page.click('#play-0'); }
  }
  await page.locator('summary').first().click(); await both('trivia final result');
  /* stadt land fluss */
  const U = BASE + 'stadt-land-fluss/';
  await page.goto(U); await both('slf set-up'); await page.click('#rules'); await page.waitForSelector('main.rules'); await both('slf rules'); await page.click('#back'); await page.waitForSelector('#start');
  await page.click('#preset-custom'); await page.fill('#own-cat', 'Donaudampfschifffahrtsgesells'); await page.click('#own-add'); await page.locator('#cat-excuse').click({ force: true }); await page.locator('#cat-holiday').click({ force: true });
  while (await page.locator('.namerow').count() < 8) await page.click('#add-player'); for (let i = 0; i < 8; i++) await page.fill('#name-' + i, LONG[i]); await both('slf set-up, everything open');
  await page.click('#stop'); await page.click('#rounds-3'); await page.click('#start');
  for (let k = 0; k < 8; k++) {
    if (k < 2) await s('slf hand over'); await page.click('#go'); await page.clock.runFor(700); if (!k) await s('slf spinning'); await page.clock.runFor(1100); if (!k) await s('slf letter'); await page.clock.runFor(700);
    const l = await text(page, '#tile'); if (!k) await s('slf fill in, empty'); await page.fill('#a-0', (k % 2 ? l : '9') + 'ie allerlängste Antwort, die man tippen'); await page.fill('#a-1', l + 'x'); if (k === 1) for (let c = 2; c < 9; c++) await page.fill('#a-' + c, l + 'xyz'); if (k < 2) await s('slf fill in');
    await page.click('#finish'); if (!k) await s('slf finish box'); await box(page, 'yes');
  }
  await page.click('#judge-0-1'); await both('slf review'); await page.click('#to-board'); await both('slf scoreboard'); await page.click('#next'); await page.click('#pause'); await both('slf paused'); await page.click('#continue'); await page.click('#pause'); await page.click('#new'); await s('slf new game box'); await box(page, 'yes');
  await page.click('#mode-own'); await page.click('#start'); await both('slf code'); await page.click('#everyone'); await s('slf together'); await page.click('#go'); await page.clock.runFor(200); await s('slf countdown'); await page.clock.runFor(5400); await page.fill('#a-0', 'Grindelwaldgletscherschluchtweg'); await page.click('#finish'); await box(page, 'yes'); await both('slf read aloud'); await page.click('#enter'); await both('slf enter points'); await page.locator('#how-sum').click({ force: true }); await both('slf enter totals'); await page.click('#to-board'); await page.click('#end'); await box(page, 'yes'); await both('slf end');
  const code = await page.evaluate(() => JSON.parse(localStorage['games.slf.game']).code);
  await page.click('#new'); await page.click('#mode-paper'); await page.click('#start'); await s('slf paper ready'); await page.click('#go'); await page.clock.runFor(2500); await s('slf paper round'); await page.clock.runFor(112000); await s('slf paper, last seconds'); await page.click('#finish'); await s('slf stop box'); await box(page, 'yes');
  await enter(page, '.brand'); await both('hub, game in progress'); await page.goto(U + '#join=' + code + '&own=' + encodeURIComponent('["Donaudampfschifffahrtsgesells"]')); await both('slf join'); await page.fill('#join-name', LONG[7]); await page.click('#join-go'); await s('slf leave box'); await box(page, 'yes'); await page.locator('summary').click(); await s('slf guest ready'); await page.selectOption('#go-round', { value: '2' }); await page.click('#go'); await page.clock.runFor(5600); await page.click('#finish'); await box(page, 'yes'); await page.click('#next'); await both('slf guest end');
  // sound and vibration are off until switched on
  same([await page.isChecked('#sound'), await page.isChecked('#vibrate')], [false, false], 'sound and vibration off at first'); await page.locator('#sound').click(); await page.reload(); same(await page.isChecked('#sound'), true, 'sound stays on');
  await page.context().close();
}
run('screens', async () => { for (const w of [[1280], [390], [390, true], [320]]) await Promise.all(['en', 'de'].map(lang => walk(lang, ...w))); });
