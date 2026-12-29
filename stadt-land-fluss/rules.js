/* The rules as plain functions, without any screen: letters, comparing answers, points. */
window.SLF = window.SLF || {};
(() => {
  'use strict';
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const SPECIAL = { 'ä': 'ae', 'ö': 'oe', 'ü': 'ue', 'ß': 'ss', 'æ': 'ae', 'œ': 'oe', 'ø': 'oe', 'å': 'aa' };
  const PLAIN = { 'ß': 'ss', 'æ': 'ae', 'œ': 'oe', 'ø': 'o', 'ł': 'l', 'đ': 'd', 'ð': 'd', 'þ': 'th', 'ı': 'i' };

  /** Letters in play. The hard ones are Q, X and Y; in a German game also C. */
  const alphabet = (skipHard, german) => [...ABC].filter(c => !skipHard || !(german ? 'CQXY' : 'QXY').includes(c));

  /** Only letters and digits, small, without accents. */
  const bare = s => s.replace(/[æœøłđðþıß]/g, c => PLAIN[c]).normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '');
  /** The spellings of an answer that count as the same: with ä as "ae" and with ä as "a". */
  function spellings(answer) {
    const low = answer.normalize('NFC').toLowerCase();
    return [...new Set([bare(low.replace(/[äöüßæœøå]/g, c => SPECIAL[c])), bare(low)])];
  }
  const same = (a, b) => { const x = spellings(b); return spellings(a).some(s => x.includes(s)); };
  const isEmpty = answer => spellings(answer || '')[0] === '';
  /** First letter without accent: Ä counts as A, É as E. */
  const startsWith = (answer, letter) => bare((answer || '').normalize('NFC').toLowerCase()).slice(0, 1) === letter.toLowerCase();

  /** Points for one category.
      answers[k]: text of player k. marks[k]: 'no' = the players struck it out, 'yes' = counts in spite of the wrong letter.
      classic: 20 the only valid answer, 10 nobody else has it, 5 shared; otherwise 1 for every valid answer.
      Result per player: { points, state: 'empty' | 'letter' | 'no' | 'ok', shared, alone } */
  function score(answers, marks, letter, classic) {
    const state = answers.map((a, k) => isEmpty(a) ? 'empty' : marks[k] === 'no' ? 'no' : !startsWith(a, letter) && marks[k] !== 'yes' ? 'letter' : 'ok');
    const valid = answers.map((_, k) => k).filter(k => state[k] === 'ok');
    // "The same" can run through a third spelling (Koeln, Köln, Koln): follow the chain.
    const group = answers.map((_, k) => k);
    for (const a of valid) for (const b of valid) if (a < b && group[a] !== group[b] && same(answers[a], answers[b])) {
      const from = group[b], to = group[a];
      group.forEach((g, k) => { if (g === from) group[k] = to; });
    }
    return answers.map((_, k) => {
      if (state[k] !== 'ok') return { points: 0, state: state[k], shared: false, alone: false };
      const shared = valid.some(j => j !== k && group[j] === group[k]), alone = valid.length === 1;
      return { points: !classic ? 1 : alone ? 20 : shared ? 5 : 10, state: 'ok', shared, alone };
    });
  }

  Object.assign(window.SLF, { alphabet, same, isEmpty, startsWith, score });
})();
