/* Shared by all tests: browser, checks of a screen, reading the saved games. */
const fs = require('fs'), path = require('path');
const MODULES = process.env.NODE_MODULES || path.join(process.env.HOME, 'WhiteLabelApp/app/node_modules');
const { chromium } = require(path.join(MODULES, 'playwright'));
let Axe = null; try { const a = require(path.join(MODULES, '@axe-core/playwright')); Axe = a.default || a.AxeBuilder; } catch (e) { /* optional */ }
const BASE = process.env.BASE || 'http://localhost:8931/';
const ROOT = path.join(__dirname, '..');

/* The language tables, read outside the browser. */
const words = { en: {}, de: {} };
global.window = global;
global.Site = { addWords: t => ['en', 'de'].forEach(l => { for (const [k, v] of Object.entries(t[l])) (words[l][k] = words[l][k] || []).push(v); }) };
for (const f of ['trivia/strings.js', 'stadt-land-fluss/strings.js']) require(path.join(ROOT, f));
for (const f of ['assets/site.js', 'assets/hub.js']) { // the tables inside these files
  const src = fs.readFileSync(path.join(ROOT, f), 'utf8'), from = src.indexOf('addWords({') + 9;
  let depth = 0, i = from; do { if (src[i] === '{') depth++; if (src[i] === '}') depth--; i++; } while (depth);
  global.Site.addWords(eval('(' + src.slice(from, i) + ')'));
}
require(path.join(ROOT, 'stadt-land-fluss/categories.js')); require(path.join(ROOT, 'trivia/questions.js'));
const plain = l => new Set([...Object.values(words[l]).flat().flat(3).filter(x => typeof x === 'string'), ...global.SLF_CATEGORIES.map(c => c[l === 'de' ? 2 : 1])]);
const only = { en: new Set([...plain('en')].filter(x => !plain('de').has(x))), de: new Set([...plain('de')].filter(x => !plain('en').has(x))) };

const count = { checks: 0, screens: 0, failed: 0, axe: 0 };
const ok = (good, text) => { count.checks++; if (!good) { count.failed++; console.log('  FAILED  ' + text); } };
const same = (a, b, text) => ok(JSON.stringify(a) === JSON.stringify(b), text + ': got ' + JSON.stringify(a) + ', expected ' + JSON.stringify(b));

let browser;
const open = async (options = {}) => {
  browser = browser || await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'en-GB', ...options });
  context.on('request', r => { if (!r.url().startsWith(new URL(BASE).origin) && !r.url().startsWith('data:')) ok(false, 'request to another host: ' + r.url()); });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) ok(false, 'console: ' + m.text()); });
  page.on('pageerror', e => ok(false, 'script error: ' + e.message));
  page.on('response', r => { if (r.status() >= 400) ok(false, r.status() + ' ' + r.url()); });
  return page;
};

/** Everything a screen must satisfy: nothing cut off, targets big enough, one language, no serious axe fault. */
async function screen(page, name, { axe = false } = {}) {
  count.screens++;
  await page.evaluate(() => document.fonts.ready);
  const lang = await page.evaluate(() => document.documentElement.lang), width = page.viewportSize().width, at = `${name} [${lang}, ${width}px]`;
  const found = await page.evaluate(() => {
    const out = [], wide = document.documentElement.scrollWidth, seen = e => e.checkVisibility({ visibilityProperty: true });
    if (wide > innerWidth) out.push('page scrolls sideways: ' + wide);
    for (const e of document.querySelectorAll('body *')) {
      if (!seen(e) || e.closest('.sr, svg, .art') || (e.closest('.scroll') && !e.matches('.scroll'))) continue;
      const r = e.getBoundingClientRect(), label = e.tagName + '.' + e.className + ' "' + e.textContent.slice(0, 40) + '"';
      if (r.right > innerWidth + 1 || r.left < -1) { if (!e.matches('.sticky')) out.push('reaches outside: ' + label); }
      if (!e.matches('input, select, .scroll, .bigsheet, .letter, .track, .track i, .timed') && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') out.push('text cut or spilling: ' + label);
      if (e.matches('button, a, select, summary, input')) {
        const box = (e.matches('input[type=radio], input[type=checkbox]') ? e.closest('label') : e).getBoundingClientRect();
        if (box.height < 47.5 || box.width < 47.5) out.push('target ' + Math.round(box.width) + 'x' + Math.round(box.height) + ': ' + label + (e.id || ''));
      }
    }
    if (!document.querySelector('h1')) out.push('no heading');
    if (document.querySelectorAll('[id]').length !== new Set([...document.querySelectorAll('[id]')].map(e => e.id)).size) out.push('double id');
    return out;
  });
  ok(!found.length, at + ': ' + found.slice(0, 5).join(' | '));
  const lines = await page.evaluate(() => [document.title, ...document.body.innerText.split('\n'), ...[...document.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')), ...[...document.querySelectorAll('[placeholder]')].map(e => e.placeholder)].map(x => x.trim()));
  const strange = lines.filter(x => only[lang === 'de' ? 'en' : 'de'].has(x) && !['English', 'Deutsch'].includes(x));
  ok(!strange.length, at + ': text in the other language: ' + strange.join(' | '));
  if (axe && Axe) {
    count.axe++;
    const r = await new Axe({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
    const bad = r.violations.filter(v => ['serious', 'critical'].includes(v.impact));
    ok(!bad.length, at + ': axe ' + bad.map(v => v.id + ' ' + v.nodes[0].html.slice(0, 120) + ' ' + (v.nodes[0].any[0] || {}).message).join(' | '));
  }
}
const saved = (page, key) => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
const slf = page => saved(page, 'games.slf.game'), trivia = page => saved(page, 'triviaDuelScores');
const text = (page, sel) => page.locator(sel).innerText();

/** Answers the question box and waits until it is gone. */
const box = async (page, answer) => { await page.click('#box-' + answer); await page.waitForSelector('dialog', { state: 'detached' }); };
/** Follows a link to another page of the site and waits until that page has drawn itself. */
const enter = async (page, link) => { const from = page.url(); await page.click(link); await page.waitForURL(u => u.href !== from); await page.waitForSelector('main h1', { state: 'attached' }); };

const finish = async label => { if (browser) await browser.close(); console.log(`${label}: ${count.checks} checks on ${count.screens} screens (${count.axe} with axe), ${count.failed} failed`); process.exit(count.failed ? 1 : 0); };
const run = (label, f) => f().catch(e => { count.failed++; console.log('  STOPPED  ' + e.stack.split('\n').slice(0, 12).join('\n')); }).then(() => finish(label));
module.exports = { BASE, ROOT, words, ok, same, open, screen, saved, slf, trivia, text, box, enter, run };
