/* The game code: everything the phones must share, packed into a few characters.
   There is no server; whoever has the same code draws the same letters.

   Bits, first to last:  preset 2 (3 = own choice) | hard letters left out 1 | German alphabet 1 | rounds 3 | time 3 |
   first to finish stops 1 | own categories 3 | seed 16 | and for an own choice: how many 4, which ones as one number.
   Filled up to whole characters of 5 bits, then one check character. */
(() => {
  'use strict';
  const SIGNS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // without I, L, O, U, which are easily misread
  const CATS = window.SLF_CATEGORIES.map(c => c[0]), PRESETS = Object.keys(window.SLF_PRESETS);
  const ROUNDS = [3, 5, 8, 10, 15, 20], TIMES = [60, 90, 120, 180, 0], MAX_CATS = 12, MAX_OWN = 4;

  const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
  const width = k => Math.ceil(Math.log2(choose(CATS.length, k)));
  // A choice of k categories as its place in the list of all such choices (combinatorial number system).
  const toNumber = places => places.reduce((sum, c, i) => sum + (c >= i + 1 ? choose(c, i + 1) : 0), 0);
  function toPlaces(number, k) {
    const out = [];
    for (let i = k; i > 0; i--) { let c = i - 1; while (choose(c + 1, i) <= number) c++; if (c >= i) number -= choose(c, i); out.unshift(c); }
    return out;
  }
  const bits = (n, w) => n.toString(2).padStart(w, '0');
  const check = signs => SIGNS[[...signs].reduce((sum, c, i) => sum + (i + 1) * SIGNS.indexOf(c), 7) % 31];

  const presetOf = cats => PRESETS.find(p => [...window.SLF_PRESETS[p]].sort().join() === [...cats].sort().join()) || null;
  const sorted = cats => CATS.filter(c => cats.includes(c));
  const newSeed = () => crypto.getRandomValues(new Uint16Array(1))[0];

  function encode({ cats, own, rounds, time, stop, skip, german, seed }) {
    const preset = cats.length ? PRESETS.indexOf(presetOf(cats)) : -1;
    let b = bits(preset < 0 ? 3 : preset, 2) + bits(+skip, 1) + bits(+german, 1) + bits(ROUNDS.indexOf(rounds), 3) + bits(TIMES.indexOf(time), 3) + bits(+stop, 1) + bits(own.length, 3) + bits(seed, 16);
    if (preset < 0) {
      b += bits(cats.length, 4);
      if (cats.length) b += bits(toNumber(sorted(cats).map(c => CATS.indexOf(c))), width(cats.length));
    }
    b = b.padEnd(Math.ceil(b.length / 5) * 5, '0');
    const signs = b.match(/.{5}/g).map(x => SIGNS[parseInt(x, 2)]).join('');
    return pretty(signs + check(signs));
  }
  const pretty = signs => signs.match(/.{1,4}/g).join('-');
  const clean = text => text.toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/U/g, 'V').replace(/[^0-9A-Z]/g, '');

  /** The settings in a code, or null if it is not a valid one. `ownCount` own categories have to be typed in. */
  function decode(text) {
    const all = clean(text), signs = all.slice(0, -1);
    if (signs.length < 6 || check(signs) !== all.slice(-1)) return null;
    const b = [...signs].map(c => bits(SIGNS.indexOf(c), 5)).join('');
    let at = 0; const take = w => { at += w; return parseInt(b.slice(at - w, at), 2); };
    const preset = take(2), skip = !!take(1), german = !!take(1), rounds = ROUNDS[take(3)], time = TIMES[take(3)], stop = !!take(1), ownCount = take(3), seed = take(16);
    let cats;
    if (preset < 3) cats = sorted(window.SLF_PRESETS[PRESETS[preset]]);
    else {
      const k = take(4);
      if (Number.isNaN(k) || k > MAX_CATS || (k && at + width(k) > b.length)) return null;
      const number = k ? take(width(k)) : 0;
      if (k && number >= choose(CATS.length, k)) return null;
      cats = k ? toPlaces(number, k).map(i => CATS[i]) : [];
    }
    if (!rounds || time === undefined || ownCount > MAX_OWN || Math.ceil(at / 5) !== signs.length || cats.length + ownCount < 1) return null;
    return { cats, ownCount, rounds, time, stop, skip, german, seed, code: pretty(all) };
  }

  /** The letters of all rounds; no letter comes twice. */
  const letters = ({ seed, skip, german, rounds }) => Site.shuffle(SLF.alphabet(skip, german), Site.seeded(seed * 2654435761)).slice(0, rounds);

  Object.assign(window.SLF, { encode, decode, letters, newSeed, presetOf, sorted, ROUNDS, TIMES, MAX_CATS, MAX_OWN });
})();
