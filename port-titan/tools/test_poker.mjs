// Tests the rules of poker.js, and that the table neither makes nor loses credits:  node tools/test_poker.mjs [HANDS]
import { readFileSync } from 'fs';
import assert from 'assert/strict';
globalThis.window = {}; for (const f of ['shared.js', 'poker.js']) (0, eval)(readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const { value, handName, playHand, options, pots, decide, STYLES } = window.PT_POKER.rules;
const c = t => t.split(' ').map(x => '23456789TJQKA'.indexOf(x[0]) * 4 + 'hdcs'.indexOf(x[1])), v = t => value(c(t));

// from the best hand to the worst
const order = ['Th Jh Qh Kh Ah 2c 3d', '9s Ts Js Qs Ks 2c 3d', 'Ah 2h 3h 4h 5h Kc Kd', '9h 9d 9c 9s Kd 2c 3c', 'Kh Kd Kc 5s 5d 2c 3h', 'Qh Qd Qc Ks Kd 2c 3h', 'Ah 9h 7h 4h 2h Kc Kd', 'Th Jd Qc Ks Ad 2c 3d', 'Ah 2d 3c 4s 5d Kc 9d', '7h 7d 7c Ks 2d 4c Th', 'Ah Ad 3c 3s Kd 7c 9h', 'Kh Kd Qc Qs 2d 2c Ah', 'Ah Ad 9c 7s 5d 2c 3h', 'Kh Kd Ac 7s 5d 2c 3h', 'Ah Kd 9c 7s 5d 2c 3h'];
for (let i = 1; i < order.length; i++) assert(v(order[i - 1]) > v(order[i]), order[i - 1] + ' beats ' + order[i]);
assert.equal(v('Ah Kd 9c 7s 5d 2c 3h'), v('Ac Ks 9d 7h 5c 2d 3s')); assert.equal(v('2h 2d Ac Ks Qd Jc 9h'), v('2h 2d Ac Ks Qd Jc 3h'), 'only five cards count');
assert.equal(v('Kh Kd Qc Qs 2d 2c Ah'), v('Kh Kd Qc Qs 2d 3c Ah'), 'a third pair is only a kicker'); assert.equal(v('Kh Kd Kc Qs Qd Qc 2h'), v('Kh Kd Kc Qs Qd 3c 2h'), 'two threes make a full house');
assert.equal(handName(v('Kh Kd Kc 5s 5d 2c 3h')), 'a full house, kings over fives'); assert.equal(handName(v('6h 6d Kc 5s Ad 2c 3h')), 'a pair of sixes'); assert.equal(handName(v(order[0])), 'a royal flush');

const seat = (chips, i) => ({ name: 'S' + i, chips, cards: [], bet: 0, put: 0 }), quiet = async () => {};
// A hand with these cards and answers. The deck is dealt from the end: two each from the seat after the button, then the table.
async function fixed(chips, cards, board, answers, button = chips.length - 1) {
  const T = { seats: chips.map(seat), button, big: 10 }, asked = []; T.deck = [...c(board).reverse(), ...cards.flatMap(c).reverse()];
  await playHand(T, async (i, o) => { asked.push([i, o]); const a = answers.shift(); return a === undefined ? { k: 'call' } : a; }, quiet); return { T, asked, chips: T.seats.map(s => s.chips) };
}
{ // three all in for different sums: a main pot, a side pot, and what nobody can match goes back. The button moves to seat 0, so seat 1 is dealt first
  const r = await fixed([100, 40, 200], ['Ah Ad', 'Kh Kd', 'Qh Qd'], '2c 3d 7s 8c Jd', [{ k: 'raise', to: 100 }, { k: 'call' }, { k: 'raise', to: 200 }]);
  assert.deepEqual(r.chips, [0, 120, 220]); }
{ // a split pot, with the odd chip to the first one after the button
  const r = await fixed([100, 100, 100], ['2h 3d', 'Ah Kd', 'Ac Ks'], 'Qc Jd Ts 4c 4d', [{ k: 'raise', to: 25 }, { k: 'fold' }, { k: 'call' }]); assert.deepEqual(r.chips, [102, 95, 103]); }
{ // everybody folds to the big blind
  const r = await fixed([100, 100, 100], ['2h 3d', 'Ah Kd', 'Ac Ks'], 'Qc Jd Ts 4c 4d', [{ k: 'fold' }, { k: 'fold' }]); assert.deepEqual(r.chips, [100, 95, 105]); }
{ // with two, the button is the small blind and speaks first, and the other speaks first after that. The big blind may raise when everybody only calls
  const r = await fixed([100, 100], ['2h 3d', 'Ah Kd'], 'Qc Jd Ts 4c 4d', [], 1); assert.deepEqual(r.asked.slice(0, 3).map(x => x[0]), [0, 1, 1]); assert(r.asked[1][1].raise); }
{ // an all-in for less than a full raise must be called but cannot be raised again
  const r = await fixed([200, 200, 55], ['Ah Ad', 'Kh Kd', 'Qh Qd'], '2c 3d 7s 8c Jd', [{ k: 'raise', to: 40 }, { k: 'call' }, { k: 'raise', to: 55 }]); assert.deepEqual([r.asked[3][0], r.asked[3][1].call, r.asked[3][1].raise], [0, 15, false]); }

// Whole sittings: nothing appears or disappears, and every bet is allowed. What simple ways to play earn from the people at the table, in big blinds for 100 hands.
const N = +process.argv[2] || 1500, ways = { 'one of them': (T, i, o) => decide(T, i, o, STYLES[2]), 'always call': () => ({ k: 'call' }), 'always all in': (T, i, o) => ({ k: 'raise', to: o.max }), 'always fold': (T, i, o) => ({ k: 'fold' }), 'at random': (T, i, o) => { const r = Math.random(); return r < .2 ? { k: 'fold' } : r < .75 ? { k: 'call' } : { k: 'raise', to: o.min + Math.floor(Math.random() * (o.max - o.min + 1)) }; } };
for (const [name, me] of Object.entries(ways)) {
  let net = 0; const foes = [0, 0, 0];
  for (let n = 0; n < N; n++) {
    const T = { seats: [50, 50, 50, 50].map(seat), button: n % 4, big: 2 }; if (n % 3 === 0) T.seats.forEach(s => { s.chips = Math.floor(Math.random() * 90); }); if (T.seats.filter(s => s.chips).length < 2) continue;
    const had = T.seats.map(s => s.chips), all = had.reduce((a, b) => a + b);
    await playHand(T, async (i, o) => { assert.deepEqual(o, options(T, i)); assert(o.call >= 0 && o.call <= T.seats[i].chips && T.seats[i].chips > 0); assert.equal(T.seats.reduce((a, s) => a + s.chips + s.put, 0), all); return i ? decide(T, i, o, STYLES[i - 1]) : me(T, i, o); }, async w => { if (w === 'round') assert.equal(pots(T).reduce((a, p) => a + p.sum, 0), T.seats.reduce((a, s) => a + s.put, 0)); });
    assert.equal(T.seats.reduce((a, s) => a + s.chips, 0), all); assert(T.seats.every(s => s.chips >= 0 && Number.isInteger(s.chips))); if (n % 3) { net += T.seats[0].chips - had[0]; foes.forEach((_, i) => { foes[i] += T.seats[i + 1].chips - had[i + 1]; }); }
  }
  const per = x => (x / 2 / (N * 2 / 3) * 100).toFixed(0).padStart(6); console.log(name.padEnd(14), per(net), '   the others', foes.map(per).join(' '));
}
console.log('ok');
