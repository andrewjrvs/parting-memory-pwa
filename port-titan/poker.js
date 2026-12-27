// Poker for credits: Texas hold'em against the people who sit at a table. The story step "poker" opens it (runPoker() in index.html).
// PT_POKER.play({title, foes: [{name, face, css}], you: {name, face, css}, buy, credits, settle(credits), ctx, sound, onSound}) covers the page
// and resolves when the player leaves, with {hands, credits}. face is a name in packs/people. It needs the empty element #poker.
//
// Everybody sits down with the same number of chips, buy, and a chip is a credit. settle() is told what the crew owns after every hand,
// so a page that closes in the middle of the game loses one hand at most. Each opponent buys in once more, which limits what a sitting can pay.
//
// The first half is the game itself and knows nothing about the page: tools/test_poker.mjs plays thousands of hands with it.
// A card is a number from 0 to 51: card >> 2 is the rank, 0 for a two up to 12 for an ace, and card & 3 is the suit.
window.PT_POKER = (() => {
'use strict';
/* ---------- what a hand is worth ---------- */
const run5 = m => { for (let h = 12; h >= 4; h--) if ((m >> (h - 4) & 31) === 31) return h; return (m & 0x100f) === 0x100f ? 3 : -1; }; // the top of a straight. An ace also goes under a two
// The best five of up to seven cards, as one number: the kind of hand and then the ranks that decide between two of a kind. More is better.
function value(cards) {
  const n = new Array(13).fill(0), suit = [0, 0, 0, 0], count = [0, 0, 0, 0]; let all = 0;
  for (const c of cards) { const r = c >> 2, s = c & 3; n[r]++; suit[s] |= 1 << r; count[s]++; all |= 1 << r; }
  const code = (kind, ...k) => { let v = kind; for (let i = 0; i < 5; i++) v = v * 16 + (k[i] || 0); return v; };
  const top = (m, k, ...not) => { const l = []; for (let r = 12; r >= 0 && l.length < k; r--) if (m >> r & 1 && !not.includes(r)) l.push(r); return l; };
  const f = count.findIndex(x => x >= 5); if (f >= 0) { const h = run5(suit[f]); if (h >= 0) return code(8, h); }
  const four = n.lastIndexOf(4); if (four >= 0) return code(7, four, ...top(all, 1, four));
  const three = n.lastIndexOf(3); let two = -1, low = -1; for (let r = 12; r >= 0; r--) if (n[r] >= 2 && r !== three) { if (two < 0) two = r; else if (low < 0) low = r; }
  if (three >= 0 && two >= 0) return code(6, three, two);
  if (f >= 0) return code(5, ...top(suit[f], 5));
  const h = run5(all); if (h >= 0) return code(4, h);
  if (three >= 0) return code(3, three, ...top(all, 2, three));
  if (low >= 0) return code(2, two, low, ...top(all, 1, two, low));
  if (two >= 0) return code(1, two, ...top(all, 3, two));
  return code(0, ...top(all, 5));
}
const ONE = ['two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king', 'ace'], many = r => ONE[r] + (r === 4 ? 'es' : 's');
function handName(v) {
  const k = Math.floor(v / 16 ** 5), a = Math.floor(v / 16 ** 4) % 16, b = Math.floor(v / 16 ** 3) % 16;
  return [ONE[a] + ' high', 'a pair of ' + many(a), 'two pair, ' + many(a) + ' and ' + many(b), 'three ' + many(a), 'a straight to the ' + ONE[a], 'a flush, ' + ONE[a] + ' high', 'a full house, ' + many(a) + ' over ' + many(b), 'four ' + many(a), a === 12 ? 'a royal flush' : 'a straight flush to the ' + ONE[a]][k];
}

/* ---------- a hand of poker ---------- */
// A seat: {name, chips, cards, bet (in this round), put (in this hand), folded, acted}. One that is out of the game has no chips when the hand begins.
const inHand = s => s.cards.length > 0 && !s.folded;
const pay = (s, n) => { n = Math.min(n, s.chips); s.chips -= n; s.bet += n; s.put += n; };
const after = (T, i, ok) => { for (let k = 1; k <= T.seats.length; k++) { const j = (i + k) % T.seats.length; if (ok(T.seats[j])) return j; } return -1; };
const potOf = T => T.seats.reduce((a, s) => a + s.put, 0);
// What a seat may do: call costs that much, and a raise goes to anything from min to max. Someone who has acted since the last full raise may only call.
function options(T, i) {
  const s = T.seats[i], max = s.bet + s.chips, rivals = T.seats.some((o, j) => j !== i && inHand(o) && o.chips > 0);
  return {call: Math.min(s.chips, T.high - s.bet), raise: rivals && !s.acted && max > T.high, min: Math.min(max, T.high + T.step), max};
}
// The pots, smallest stake first. Nobody can win more from another than they put in themselves. What nobody could match goes back (back).
function pots(T) {
  const out = [], levels = [...new Set(T.seats.filter(inHand).map(s => s.put))].sort((a, b) => a - b); let from = 0;
  for (const l of levels) { let sum = 0, by = 0; for (const s of T.seats) { const n = Math.min(s.put, l) - Math.min(s.put, from); sum += n; if (n) by++; } if (sum) out.push({sum, who: T.seats.filter(s => inHand(s) && s.put >= l), back: by === 1}); from = l; }
  return out;
}
async function betting(T, first, ask, tell) {
  let i = first;
  for (;;) {
    const live = T.seats.filter(inHand); if (live.length < 2) return;
    // whoever is next and still has to say something
    const due = s => inHand(s) && s.chips > 0 && (!s.acted || s.bet < T.high) && (s.bet < T.high || live.some(o => o !== s && o.chips > 0));
    const at = due(T.seats[i]) ? i : after(T, i, due); if (at < 0) return;
    const s = T.seats[at], o = options(T, at), a = await ask(at, o); let did;
    if (a.k === 'raise' && o.raise) {
      const to = Math.max(o.min, Math.min(o.max, Math.round(a.to) || 0)), up = to - T.high, was = T.high; pay(s, to - s.bet); T.high = to; T.raises++;
      // an all-in for less than a full raise has to be called, but does not let anybody raise again
      if (up >= T.step) { T.step = up; for (const x of T.seats) x.acted = false; } did = {k: was ? 'raise' : 'bet', to};
    } else if (a.k === 'fold' && o.call > 0) { s.folded = true; did = {k: 'fold'}; }
    else { pay(s, o.call); did = {k: o.call ? 'call' : 'check', n: o.call}; }
    s.acted = true; did.all = !s.folded && s.chips === 0; await tell('act', at, did); i = (at + 1) % T.seats.length;
  }
}
const freshDeck = rnd => { const d = Array.from({length: 52}, (_, i) => i); for (let i = 51; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; };
// Plays one hand. T: {seats, button, big}. ask(i, options) answers {k: 'fold' | 'call' | 'raise', to}, and tell(what, ...) shows what happens.
async function playHand(T, ask, tell, rnd = Math.random) {
  const S = T.seats, deck = T.deck ? T.deck.slice() : freshDeck(rnd), has = s => s.chips > 0;
  for (const s of S) Object.assign(s, {cards: [], bet: 0, put: 0, folded: false, acted: false, won: 0});
  T.board = []; T.button = after(T, T.button, has); const order = []; for (let i = T.button, k = 0; k < S.length; k++) { i = (i + 1) % S.length; if (has(S[i])) order.push(i); }
  // with two players the button is the small blind and speaks first
  const two = order.length === 2, sb = two ? T.button : order[0], bb = two ? order[0] : order[1];
  for (const i of order) S[i].cards = [deck.pop(), deck.pop()];
  pay(S[sb], T.big / 2); pay(S[bb], T.big); T.high = T.big; T.step = T.big; T.raises = 0; await tell('deal', sb, bb);
  await betting(T, (bb + 1) % S.length, ask, tell); await tell('round');
  for (const n of [3, 1, 1]) {
    if (S.filter(inHand).length < 2) break;
    for (const s of S) { s.bet = 0; s.acted = false; } T.high = 0; T.step = T.big; T.raises = 0;
    if (S.filter(s => inHand(s) && s.chips > 0).length < 2) await tell('show');
    for (let k = 0; k < n; k++) T.board.push(deck.pop()); await tell('board', n);
    await betting(T, (T.button + 1) % S.length, ask, tell); await tell('round');
  }
  const live = S.filter(inHand), shown = live.length > 1; if (shown) for (const s of live) s.value = value(s.cards.concat(T.board));
  const wins = [];
  for (const p of pots(T)) {
    const best = shown ? Math.max(...p.who.map(s => s.value)) : 0, w = shown ? p.who.filter(s => s.value === best) : p.who, share = Math.floor(p.sum / w.length); let odd = p.sum - share * w.length;
    // the odd chips go to the first winners after the button
    for (const i of order) { const s = S[i]; if (!w.includes(s)) continue; const n = share + (odd > 0 ? 1 : 0); odd--; s.chips += n; if (!p.back) { s.won += n; if (!wins.includes(s)) wins.push(s); } }
  }
  await tell('end', wins, shown); return wins;
}

/* ---------- how the others play ---------- */
// They see their own cards and the table, never yours. loose: how much worse than the odds a hand may be. fear: how much a big bet scares them.
// raise: how much better than usual a hand has to be before they raise. bluff: how often they bet with nothing.
const STYLES = [{loose: .05, fear: .08, raise: .02, bluff: .13}, {loose: -.03, fear: .16, raise: .05, bluff: .03}, {loose: 0, fear: .12, raise: 0, bluff: .08}];
// How often these cards win against so many others, by dealing the rest of the hand many times.
function chance(cards, board, foes, rnd, n = 180) {
  const seen = new Set([...cards, ...board]), rest = []; for (let c = 0; c < 52; c++) if (!seen.has(c)) rest.push(c); let won = 0;
  for (let t = 0; t < n; t++) {
    const need = 5 - board.length + foes * 2; for (let i = 0; i < need; i++) { const j = i + Math.floor(rnd() * (rest.length - i)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    let k = 0; const b = board.slice(); while (b.length < 5) b.push(rest[k++]); const me = value(cards.concat(b)); let ties = 1, lost = false;
    for (let f = 0; f < foes && !lost; f++) { const v = value([rest[k++], rest[k++], ...b]); if (v > me) lost = true; else if (v === me) ties++; } if (!lost) won += 1 / ties;
  }
  return won / n;
}
function decide(T, i, o, style, rnd = Math.random) {
  const s = T.seats[i], foes = T.seats.filter(x => x !== s && inHand(x)).length, pot = potOf(T), odds = o.call / (pot + o.call);
  const sure = chance(s.cards, T.board, foes, rnd), e = sure - style.fear * Math.min(1, o.call / (pot - o.call || 1)) * (o.call > T.big ? 1 : 0) + (rnd() - .5) * .08;
  const good = 1 / (foes + 1) + .1 + style.raise + T.raises * .07, bluff = T.raises < 1 && o.call <= T.big && rnd() < style.bluff;
  if (o.raise && (e > good && rnd() < .8 || bluff)) {
    const unit = T.big / 2; let to = T.high + Math.max(T.step, (pot + o.call) * (.4 + rnd() * .5)); to = Math.round(to / unit) * unit;
    if (to - s.bet > s.chips * .6) { if (sure > .72 || T.board.length === 0 && sure > good + .12) to = o.max; else return {k: 'call'}; } return {k: 'raise', to: Math.max(o.min, Math.min(o.max, to))};
  }
  return o.call === 0 || e > odds - style.loose ? {k: 'call'} : {k: 'fold'};
}

/* ---------- the page ---------- */
const SUIT = ['M12 21C5 15 2 11.500 2 7.800 2 4.900 4.200 3 6.800 3 9 3 11 4.300 12 6.500 13 4.300 15 3 17.200 3 19.800 3 22 4.900 22 7.800 22 11.500 19 15 12 21Z', 'M12 2 20.500 12 12 22 3.500 12Z',
  'M12 2a4.600 4.600 0 0 0-4.100 6.700A4.700 4.700 0 1 0 11 15.500C10.900 18 10 20.200 8.500 22h7C14 20.200 13.100 18 13 15.500a4.700 4.700 0 1 0 3.100-6.800A4.600 4.600 0 0 0 12 2Z', 'M12 2C9 6.500 3 9.500 3 13.700 3 16.300 4.900 18 7.200 18c1.500 0 2.900-.7 3.700-1.900C10.700 18.500 10 20.500 8.500 22h7c-1.500-1.500-2.200-3.500-2.400-5.900.8 1.200 2.200 1.900 3.700 1.900 2.300 0 4.200-1.700 4.200-4.300C21 9.500 15 6.500 12 2Z'];
const SUITS = ['hearts', 'diamonds', 'clubs', 'spades'], FACE = r => r < 9 ? String(r + 2) : 'JQKA'[r - 9];
const ORDER = [['Royal flush', 'ten to ace, all in one suit'], ['Straight flush', 'five in a row, all in one suit'], ['Four of a kind', ''], ['Full house', 'three of a kind and a pair'], ['Flush', 'five in one suit'], ['Straight', 'five in a row'], ['Three of a kind', ''], ['Two pair', ''], ['Pair', ''], ['High card', '']];
const HTML = `<style>
#poker{--t:env(safe-area-inset-top,0px);--b:env(safe-area-inset-bottom,0px);--l:env(safe-area-inset-left,0px);--r:env(safe-area-inset-right,0px);--gold:#f0c060;--card:min(15.500vw,8.200vh,68px);position:fixed;inset:0;z-index:12;overflow:hidden;color:#fff6e4;font:500 16px/1.3 Barlow,system-ui,sans-serif;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;
 background:radial-gradient(60% 12% at 20% 20%,rgba(255,240,200,.5),transparent),radial-gradient(70% 9% at 85% 31%,rgba(255,240,200,.4),transparent),linear-gradient(#b87a28,#e0a848 26%,#a86a28 46%,#4a2a1c 47%,#2c1814);display:grid;grid-template:auto minmax(0,1fr) auto auto/minmax(0,1fr);padding:calc(8px + var(--t)) calc(10px + var(--r)) calc(10px + var(--b)) calc(10px + var(--l));gap:8px}
#poker *{box-sizing:border-box}#poker [hidden]{display:none!important}#poker h2,#poker p{margin:0}
#poker button{font:700 17px/1.15 "Chakra Petch",Barlow,sans-serif;color:inherit;border:1px solid rgba(255,226,170,.45);background:rgba(34,16,14,.9);border-radius:8px;min-height:52px;padding:4px 8px;cursor:pointer;touch-action:manipulation}
#poker button:focus-visible,#poker input:focus-visible{outline:2px solid #fff;outline-offset:2px}#poker button:disabled{opacity:.45;cursor:default}
#poker button.go{background:var(--gold);border-color:var(--gold);color:#2a1408}#poker button small{display:block;font:500 13px/1.2 Barlow,sans-serif}
#pk-top{display:flex;gap:8px;align-items:center}#pk-top div{flex:1;min-width:0;background:rgba(34,16,14,.8);border-radius:8px;padding:4px 10px;line-height:1.2}#pk-top b{display:block;font-family:"Chakra Petch",Barlow,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#pk-top small{font-size:14px;color:#f4dcb0}
#poker #pk-top button{flex:none;width:44px;min-height:44px;padding:0;display:grid;place-items:center;font-size:20px}#pk-top svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#pk-table{position:relative;display:flex;flex-direction:column;justify-content:space-evenly;align-items:center;gap:6px;min-height:0;max-width:760px;width:100%;margin:auto;height:100%;max-height:660px}
#pk-table:before{content:"";position:absolute;inset:44px 0 0;border-radius:44px;background:radial-gradient(circle at 50% 35%,#7c2432,#55141f 75%);border:7px solid #c99a4a;box-shadow:inset 0 0 0 2px #6a4018,inset 0 0 30px rgba(0,0,0,.45),0 10px 24px rgba(0,0,0,.4)}
#pk-table>*{position:relative}#pk-seats{display:flex;justify-content:space-around;width:100%;padding:0 8px}
.pk-seat{width:32%;display:flex;flex-direction:column;align-items:center;text-align:center;transition:opacity .2s}.pk-seat.off{opacity:.5}
.pk-face{position:relative;width:min(17vw,8.500vh,72px);aspect-ratio:1;border-radius:50%;background:#d8b070;border:3px solid #6a4018;display:grid;place-items:center;font:700 24px "Chakra Petch",sans-serif;color:#3a1c10}.pk-face canvas{width:100%;height:100%;border-radius:50%;display:block}
.pk-seat.turn .pk-face{border-color:#fff;box-shadow:0 0 0 3px var(--gold)}
.pk-dealer{position:absolute;right:-8px;bottom:-4px;width:22px;height:22px;border-radius:50%;background:#fff6e4;color:#2a1408;font:700 13px/22px Barlow,sans-serif;text-align:center}
.pk-seat b{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px;line-height:1.25}.pk-chips{font-size:14px;color:#ffe2a8;font-variant-numeric:tabular-nums}
.pk-hold{display:flex;gap:3px;height:calc(var(--card)*.9);margin:3px 0;--w:calc(var(--card)*.64)}
.pk-say{min-height:22px;padding:1px 8px;border-radius:11px;font-weight:700;font-size:13px;line-height:20px;white-space:nowrap}.pk-say.on{background:rgba(20,6,8,.75)}.pk-say.up{background:var(--gold);color:#2a1408}
.pk-card{--c:var(--w,var(--card));width:var(--c);height:calc(var(--c)*1.4);border-radius:calc(var(--c)*.11);background:#fffaf0;color:#1c1a26;position:relative;box-shadow:0 1px 3px rgba(0,0,0,.5);animation:pk-in .22s ease-out backwards;flex:none}
.pk-card.red{color:#c41e2e}.pk-card i{position:absolute;left:9%;top:5%;font:700 calc(var(--c)*.52)/1 Barlow,sans-serif;letter-spacing:-.06em}.pk-card svg{position:absolute;right:8%;bottom:7%;width:56%;fill:currentColor}
.pk-card.back{background:repeating-linear-gradient(45deg,#c99a4a 0 2px,transparent 2px 7px),repeating-linear-gradient(-45deg,#c99a4a 0 2px,#23406e 2px 7px);border:2px solid #fffaf0}
.pk-card.best{box-shadow:0 0 0 3px var(--gold),0 0 12px var(--gold)}.pk-card.dim{filter:brightness(.6)}
.pk-slot{width:var(--card);height:calc(var(--card)*1.4);border-radius:calc(var(--card)*.11);border:1px dashed rgba(255,226,170,.35)}
@keyframes pk-in{from{transform:translateY(-26px) rotate(6deg);opacity:0}}@media(prefers-reduced-motion:reduce){.pk-card{animation:none}}
#pk-mid{display:grid;justify-items:center;gap:6px}#pk-pot{font:700 18px "Chakra Petch",Barlow,sans-serif;color:#ffe2a8}#pk-board{display:flex;gap:5px}
#pk-line{min-height:2.600em;padding:0 14px;display:grid;place-items:center;text-align:center;font-weight:700;font-size:17px;text-wrap:balance}
#pk-me{display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;align-items:center;padding:0 8px;width:100%;max-width:480px;margin:auto}#pk-me .pk-hold{--w:calc(var(--card)*1.22);gap:6px;height:auto;margin:0;min-height:calc(var(--card)*1.71);min-width:calc(var(--card)*2.44 + 6px)}
#pk-me.turn .pk-card{box-shadow:0 0 0 2px var(--gold)}#pk-me.off .pk-card{filter:brightness(.55)}#pk-info{display:grid;gap:2px;justify-items:start}#pk-info b{font-size:18px}#pk-info .pk-chips{font-size:17px}#pk-info .pk-dealer{position:static;display:inline-block;margin-left:6px}#pk-hand{color:#ffe2a8;min-height:1.300em}
#pk-acts{display:grid;gap:8px;min-height:60px;width:100%;max-width:560px;margin:auto}.pk-row{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px}.pk-row button{min-height:60px}
#pk-acts .pk-row.sm button{min-height:44px;font-size:15px}#pk-acts input{width:100%;height:36px;margin:0;accent-color:var(--gold)}
#pk-pop{position:absolute;inset:0;display:grid;place-items:center;overflow:auto;background:rgba(20,8,6,.7);padding:calc(12px + var(--t)) calc(16px + var(--r)) calc(12px + var(--b)) calc(16px + var(--l));z-index:2}
#pk-pop>div{width:min(100%,380px);display:grid;gap:12px;padding:16px;border-radius:12px;border:2px solid #c99a4a;background:#34161a}#pk-pop h2{font:700 24px/1.15 "Chakra Petch",Barlow,sans-serif}#pk-pop ol{margin:0;padding-left:26px;display:grid;gap:3px}#pk-pop li small{font-size:14px;color:#f4dcb0}#pk-btns{display:grid;gap:8px}
@media(max-height:520px) and (orientation:landscape){#poker{--card:min(6.200vw,13vh);grid-template:auto minmax(0,1fr) auto/minmax(0,1.700fr) minmax(0,1fr);background:linear-gradient(#b87a28,#e0a848 30%,#4a2a1c 60%,#2c1814)}#pk-top{grid-column:1/-1}#pk-table{grid-row:2/4}#pk-table:before{inset:26px 0 0}#pk-me{grid-row:2;gap:8px;padding:0}#pk-acts{grid-row:3}.pk-face{width:min(6vw,12vh)}#pk-line{min-height:1.300em;font-size:15px}#pk-mid{gap:2px}.pk-row button{min-height:52px;font-size:15px}
 #pk-seats{padding:0}.pk-seat b{font-size:14px;letter-spacing:-.02em}.pk-seat{width:33%;display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:4px;text-align:left;justify-items:start;align-items:center}.pk-face{grid-row:1/3}.pk-hold,.pk-say{margin:2px 0}#pk-pop ol{grid-template-columns:1fr 1fr;column-gap:26px}#pk-pop>div{width:min(100%,560px);gap:8px}}
</style>
<div id="pk-top"><button id="pk-off" aria-label="Leave the table"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button><div><b id="pk-title"></b><small id="pk-sub"></small></div><button id="pk-help" aria-label="How to play, and which hand beats which">?</button><button id="pk-snd" aria-label="Sound"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path id="pk-wav" d="M16.5 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/></svg></button></div>
<div id="pk-table"><div id="pk-seats"></div><div id="pk-mid"><div id="pk-pot"></div><div id="pk-board"></div></div><div id="pk-line" role="status"></div></div>
<div id="pk-me"><div class="pk-hold"></div><div id="pk-info"><b></b><span class="pk-chips"></span><span id="pk-hand"></span><span class="pk-say"></span></div></div>
<div id="pk-acts"></div><section id="pk-pop" hidden><div><h2></h2><div id="pk-text"></div><div id="pk-btns"></div></div></section>`;
let root = null, opt = {}, T = null, done = null, bin = null, pocket = 0, played = 0, going = false, open = false, muted = false, ac = null, speed = 1, game = 0;
const $ = n => root.querySelector('#pk-' + n), el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const cr = n => n + (n === 1 ? ' credit' : ' credits'), cap = t => t[0].toUpperCase() + t.slice(1), me = () => T.seats[0];
// Waits as long as this game is open. When the player has left, whatever was waiting stops there for good.
const wait = ms => { const g = game; return new Promise(r => setTimeout(() => { if (g === game) r(); }, ms * speed)); };
function tone(f, len = .09, vol = .05, late = 0, type = 'triangle') { if (!ac || muted) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + late; o.type = type; o.frequency.value = f; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0005, t + len); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + len); }
const snd = {card: () => tone(320, .05, .06), chip: () => { tone(1500, .05, .05); tone(1900, .05, .04, .05); }, turn: () => tone(660, .1, .05), win: () => [523, 659, 784].forEach((f, i) => tone(f, .16, .08, i * .1)), lose: () => tone(220, .25, .06)};
function card(c, best) {
  if (c == null) { const e = el('div', 'pk-card back'); e.setAttribute('role', 'img'); e.setAttribute('aria-label', 'A hidden card'); return e; }
  const s = c & 3, e = el('div', 'pk-card' + (s < 2 ? ' red' : '') + (best ? best.has(c) ? ' best' : ' dim' : '')); e.setAttribute('role', 'img'); e.setAttribute('aria-label', cap(ONE[c >> 2]) + ' of ' + SUITS[s]);
  e.append(el('i', '', FACE(c >> 2))); e.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + SUIT[s] + '"/></svg>'); return e;
}
// The pictures in packs/people show the whole figure, so the head is looked for: it is at the top of what is not transparent.
function face(box, p) {
  box.textContent = (p.name || '?')[0]; if (p.css) box.style.background = p.css; if (!p.face) return; const im = new Image();
  im.onload = () => { try {
    const w = im.naturalWidth, h = im.naturalHeight, c = el('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, w, h).data; let y0 = -1, sum = 0, n = 0;
    for (let y = 0; y < h && (y0 < 0 || y < y0 + h * .07); y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 90) { if (y0 < 0) y0 = y; sum += x; n++; }
    if (!n) return; const s = h * .165, o = el('canvas'); o.width = o.height = 160; const q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; q.fillStyle = '#4a2a2c'; q.fillRect(0, 0, 160, 160); q.drawImage(im, sum / n - s / 2, y0 - s * .1, s, s, 0, 0, 160, 160); box.textContent = ''; box.append(o);
  } catch (e) {} };
  im.src = 'packs/people/' + p.face + '.webp';
}

/* ---------- drawing the table ---------- */
const dealer = () => { const d = el('span', 'pk-dealer', 'D'); d.title = 'The dealer button'; return d; };
// key: cards that are on the table already are not drawn again, so that only new ones slide in
function fill(box, list, best) { const key = list.join() + (best ? '!' : ''); if (box.dataset.key === key) return; const old = best ? [] : (box.dataset.key || '').split(',').filter(Boolean); box.dataset.key = key; list.forEach((c, i) => { if (!best && old[i] === String(c) && box.children[i]) return; const e = c === 'slot' ? el('div', 'pk-slot') : card(c === 'back' ? null : c, best); if (best) e.style.animation = 'none'; else e.style.animationDelay = i * .07 + 's'; if (box.children[i]) box.children[i].replaceWith(e); else box.append(e); }); while (box.children.length > list.length) box.lastChild.remove(); }
function draw() {
  T.seats.forEach((s, i) => {
    const e = s.el, hold = e.querySelector('.pk-hold'), out = !s.cards.length; e.classList.toggle('turn', T.turn === i); e.classList.toggle('off', s.folded || s.gone || out && going);
    fill(hold, s.folded && i ? [] : i && !s.open ? s.cards.map(() => 'back') : s.cards, s.open && T.best && !s.folded ? T.best : null);
    e.querySelector('.pk-chips').textContent = s.gone ? 'Out of the game' : cr(s.chips); const d = e.querySelector('.pk-dealer'); if (d) d.hidden = !(T.button === i && !s.gone);
    const q = e.querySelector('.pk-say'); q.textContent = s.say || ''; q.className = 'pk-say' + (s.say ? ' on' : '') + (s.up ? ' up' : '');
  });
  $('pot').textContent = potOf(T) && going ? 'Pot ' + potOf(T) : ''; $('pot').style.visibility = $('pot').textContent ? '' : 'hidden';
  fill($('board'), [...T.board, ...Array(5 - T.board.length).fill('slot')], T.best);
  const m = me(); $('hand').textContent = m.cards.length && !m.folded ? cap(handName(value(m.cards.concat(T.board)))) : m.folded ? 'You folded' : '';
}
const line = t => { $('line').textContent = t || ''; };
// The five cards out of seven that make the hand.
function bestFive(s) { const all = s.cards.concat(T.board); for (let a = 0; a < 7; a++) for (let b = a + 1; b < 7; b++) { const f = all.filter((_, i) => i !== a && i !== b); if (value(f) === s.value) return f; } return all; }
// Buttons only count once they have been on the screen for a moment, so that a tap meant for the last ones presses nothing.
function buttons(box, rows) {
  const shown = performance.now(); let first = null;
  box.replaceChildren(...rows.map(r => { if (r instanceof Node) return r; const e = el('div', 'pk-row' + (r.sm ? ' sm' : '')); for (const [t, f, o = {}] of r.of || r) { const b = el('button', o.go ? 'go' : '', t); b.type = 'button'; if (o.note) b.append(el('small', '', o.note)); b.disabled = !!o.off; b.onclick = () => { if (performance.now() - shown > 300 * speed) f(); }; e.append(b); if (o.go) first = b; } return e; }));
  if (first && matchMedia('(pointer: fine)').matches) first.focus({preventScroll: true});
}
let popOut = null;
function pop(title, body, list, out) {
  $('pop').querySelector('h2').textContent = title; $('text').replaceChildren(...[].concat(body).map(b => b instanceof Node ? b : el('p', '', b))); popOut = out; $('pop').hidden = false; $('pop').scrollTop = 0;
  buttons($('btns'), list.map(([t, f, o]) => [[t, () => { shut(); f(); }, o]]));
}
function shut() { popOut = null; $('pop').hidden = true; }
function help() {
  if (!$('pop').hidden) return; const l = el('ol'); for (const [n, t] of ORDER) { const i = el('li', '', n); if (t) i.append(el('small', '', ', ' + t)); l.append(i); }
  pop('Which hand wins', ['You have two cards of your own and share the five on the table. The best five cards win the pot. The strongest hands come first:', l, 'Check: stay in without betting. Call: match the bet. Fold: give up this hand and what you have put in.'], [['Back to the game', () => {}, {go: 1}]], () => {});
}

/* ---------- the player's turn ---------- */
const mine = (i, o) => new Promise(res => {
  const s = me(), pot = potOf(T), box = $('acts'), end = a => { buttons(box, []); T.turn = -1; res(a); }; snd.turn(); line(o.call ? 'It costs you ' + cr(o.call) + ' to stay in.' : 'Your turn.');
  const base = () => buttons(box, [[['Fold', () => end({k: 'fold'}), {off: !o.call}], o.call ? [o.call === s.chips ? 'All in' : 'Call', () => end({k: 'call'}), {go: 1, note: cr(o.call)}] : ['Check', () => end({k: 'call'}), {go: 1}]].concat(o.raise ? [[T.high ? 'Raise' : 'Bet', o.min === o.max ? () => end({k: 'raise', to: o.max}) : more, {note: o.min === o.max ? 'All in, ' + s.chips : 'from ' + o.min}]] : [])]);
  const more = () => {
    let to = o.min; const r = el('input'); r.type = 'range'; r.min = o.min; r.max = o.max; r.step = 1; r.setAttribute('aria-label', T.high ? 'Raise to' : 'Bet'); const fit = n => Math.max(o.min, Math.min(o.max, Math.round(n)));
    const set = (n, moved) => { to = fit(n); if (!moved) r.value = to; const b = box.querySelector('.go'); if (b) b.textContent = to === o.max ? 'All in, ' + (to - s.bet) : (T.high ? 'Raise to ' : 'Bet ') + to; }, part = k => fit(T.high + (pot + o.call) * k);
    buttons(box, [{sm: 1, of: [['Lowest', () => set(o.min)], ['Half pot', () => set(part(.5))], ['Pot', () => set(part(1))], ['All in', () => set(o.max)]]}, r, [['Back', base], ['', () => end({k: 'raise', to}), {go: 1}]]]); r.oninput = () => set(+r.value, true); set(o.min);
  };
  base();
});
async function ask(i, o) { T.turn = i; draw(); if (!i) return mine(i, o); line(T.seats[i].name + ' is thinking.'); await wait(500 + Math.random() * 700); const a = decide(T, i, o, STYLES[(i - 1) % STYLES.length]); T.turn = -1; return a; }
async function tell(what, a, b) {
  const S = T.seats;
  if (what === 'deal') { S[a].say = 'Blind ' + S[a].bet; S[b].say = 'Blind ' + S[b].bet; draw(); snd.card(); line('A new hand.'); await wait(800); }
  else if (what === 'act') { const s = S[a]; s.up = b.k === 'raise' || b.k === 'bet'; s.say = b.k === 'fold' ? 'Fold' : b.all ? 'All in ' + s.bet : {check: 'Check', call: 'Call ' + b.n, bet: 'Bet ' + b.to, raise: 'Raise to ' + b.to}[b.k]; draw(); (b.k === 'fold' || b.k === 'check' ? snd.card : snd.chip)(); await wait(a ? 550 : 250); }
  else if (what === 'round') { for (const s of S) { s.say = s.folded ? 'Fold' : inHand(s) && !s.chips ? 'All in' : ''; s.up = false; } draw(); await wait(250); }
  else if (what === 'show') { let turned = false; for (const s of S) if (inHand(s) && !s.open) { s.open = true; turned = true; } if (turned) { line('No more bets. The cards are turned over.'); draw(); await wait(1200); } }
  else if (what === 'board') { line(a === 3 ? 'The first three cards.' : T.board.length === 4 ? 'The fourth card.' : 'The last card.'); draw(); snd.card(); await wait(me().folded ? 600 : 950); }
  else if (what === 'end') {
    if (b) { for (const s of S) if (inHand(s)) s.open = true; line('The cards are turned over.'); draw(); await wait(900); const w = a[0]; T.best = new Set(a.flatMap(bestFive)); for (const s of S) if (inHand(s)) s.say = a.includes(s) ? '+' + s.won : ''; for (const s of a) s.up = true; const n = a.map(s => s === me() ? 'You' : s.name);
      line(a.length > 1 ? n.join(' and ') + ' win a share of the pot.' : (w === me() ? 'You win ' : w.name + ' wins ') + w.won + ' with ' + handName(w.value) + '.'); }
    else { const w = a[0] || S.find(inHand); w.say = '+' + w.won; w.up = true; line((w === me() ? 'Everybody else folds. You win ' : 'Everybody else folds. ' + w.name + ' wins ') + w.won + '.'); }
    (a.includes(me()) ? snd.win : me().put ? snd.lose : snd.card)(); draw(); await wait(500);
  }
}

/* ---------- sitting down, and leaving ---------- */
const owned = () => pocket + me().chips;
async function hands() {
  for (;;) {
    for (const s of T.seats) Object.assign(s, {say: '', up: false, open: false}); T.best = null; T.turn = -1; me().open = true; going = true; buttons($('acts'), []); await playHand(T, ask, tell); going = false; played++; opt.settle(owned());
    const news = []; for (const s of T.seats.slice(1)) if (!s.chips && !s.gone) { if (s.more-- > 0) { s.chips = opt.buy; news.push(s.name + ' buys in again.'); } else { s.gone = true; news.push(s.name + ' has had enough, and is out.'); } }
    if (news.length) { line($('line').textContent + ' ' + news.join(' ')); } const chips = me().chips; draw();
    if (T.seats.slice(1).every(s => s.gone)) { await wait(900); return pop('You cleaned them out', 'There is nobody left to play. You leave with ' + cr(chips) + ' from the table.', [['Take the money', leave, {go: 1}]], leave); }
    if (!chips) { await wait(900); const can = pocket >= opt.buy, again = await new Promise(r => pop('You are out of chips', can ? 'The crew still has ' + cr(pocket) + '.' : 'The crew has ' + cr(pocket) + ' left, and a seat costs ' + opt.buy + '.', (can ? [['Buy in again for ' + opt.buy, () => r(true)]] : []).concat([['Leave the table', () => r(false), {go: 1}]]), () => r(false))); if (!again) return leave(); pocket -= opt.buy; me().chips = opt.buy; draw(); continue; }
    await new Promise(r => buttons($('acts'), [[['Leave with ' + chips, leave], ['Next hand', r, {go: 1}]]]));
  }
}
// The way out. In the middle of a hand it asks first, because what has been bet stays in the pot. Answers false when the table stays open.
function back() {
  if (!open) return; if (!$('pop').hidden) { const f = popOut; shut(); if (f) f(); return open ? false : undefined; }
  if (going && me().put && !me().folded) { pop('Leave in the middle of a hand?', 'The ' + cr(me().put) + ' you have bet will stay in the pot. You keep the other ' + me().chips + '.', [['Keep playing', () => {}, {go: 1}], ['Fold and leave', leave]], () => {}); return false; }
  leave();
}
function leave() { if (!open) return; open = false; game++; const f = done, credits = owned(); opt.settle(credits); bin.abort(); root.hidden = true; root.textContent = ''; root = T = done = null; f({hands: played, credits}); }
function play(o) {
  if (open || o.credits < o.buy || !o.foes.length) return Promise.resolve(null); opt = o; open = true; game++; played = 0; going = false; muted = o.sound === false; ac = o.ctx || null; pocket = o.credits - o.buy;
  root = document.getElementById('poker'); root.innerHTML = HTML; root.hidden = false; bin = new AbortController(); $('title').textContent = o.title || 'Poker'; const big = Math.max(2, Math.round(o.buy / 50) * 2); $('sub').textContent = 'Blinds ' + big / 2 + ' and ' + big;
  T = {big, board: [], turn: -1, best: null, seats: [o.you, ...o.foes.slice(0, 3)].map((p, i) => ({name: p.name, chips: o.buy, cards: [], bet: 0, put: 0, more: 1, el: i ? el('div', 'pk-seat') : $('me')}))}; T.button = Math.floor(Math.random() * T.seats.length);
  T.seats.forEach((s, i) => { if (!i) { s.el.querySelector('b').append(s.name, dealer()); return; } const f = el('div', 'pk-face'), pic = el('span'); pic.style.cssText = 'display:grid;place-items:center;width:100%;height:100%;border-radius:50%'; f.append(pic, dealer()); face(pic, o.foes[i - 1]); s.el.append(f, el('b', '', s.name), el('span', 'pk-chips'), el('div', 'pk-hold'), el('span', 'pk-say')); $('seats').append(s.el); });
  const on = (e, n, f, c) => e.addEventListener(n, f, {signal: bin.signal, capture: !!c}), wav = () => { $('wav').style.opacity = muted ? 0 : 1; }; wav(); on($('off'), 'click', back); on($('help'), 'click', help); on($('snd'), 'click', () => { muted = !muted; wav(); if (o.onSound) o.onSound(!muted); });
  // keys belong to the table and not to the floor behind it
  on(window, 'keydown', e => { e.stopPropagation(); if (e.code === 'Escape' && !e.repeat) back(); }, true); on(window, 'keyup', e => e.stopPropagation(), true);
  draw(); return new Promise(r => { done = r; hands(); });
}
return {play, back, rules: {value, handName, playHand, options, pots, decide, STYLES}, test: {set speed(v) { speed = v; }, get T() { return T; }}};
})();
