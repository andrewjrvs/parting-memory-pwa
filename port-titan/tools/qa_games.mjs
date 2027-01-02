// Plays every mini-game that a story brings with it, with several pretend players, and says who can win it, how long it takes, and what the player is told at the end.
// A game that only a perfect player can win, that never ends, or that ends without a word about how it went, is a bug. For the QA agent (.claude/agents/qa.md).
//   node tools/qa_games.mjs STORY [--only WORD] [--act ACT] [--player FILE] [--film FOLDER] [--tries 3] [--game FOLDER]        (needs playwright)
// Time is made up, so minutes of play take seconds. Each player is as slow to react as a person (about a quarter of a second) and touches the middle of a phone-sized screen or what is there.
//   nobody    touches nothing                     slow, quick    tap 2 and 5 times a second without looking            holder    never lets go
//   reader    does what the words on the screen and the shapes ask for (READERS below has one for each game it knows). This is how the game is meant to be played
// --player is a script of your own for a game that READERS does not know: export default (see, hand) => {}. It runs 30 times a second. "see" is what was drawn: {t, w, h, words: [{text, x, y}],
// dots: [{x, y, r, color, line}], boxes: [{x, y, w, h, color}]}, and hand.down(x, y), hand.up(), hand.tap(x, y) and hand.key('ArrowLeft', true) are the fingers. Colors are as the browser writes them.
// --film puts ten pictures of each game as the reader plays it into FOLDER: look at them, because being winnable is not the same as being clear.
// It ends with code 1 if a game cannot be won.
import { createRequire } from 'module';
import { readFileSync, mkdirSync, writeFileSync } from 'fs';
import { join, resolve } from 'path';
import { pathToFileURL } from 'url';
import vm from 'vm';
import { HOME, options, readStory, actsOf, list } from './storylib.mjs';
const { browse3d } = createRequire(import.meta.url)('./serve.js');
const { rest, opt } = options(), only = opt('only').toLowerCase(), act = opt('act'), mine = opt('player'), film = opt('film'), tries = +opt('tries', 3), game = opt('game', HOME), id = rest[0], st = readStory(id, game);

// How a person plays the games there are. Each is run in the page, so it can only use see, hand and its own memory (m).
const READERS = {
  // arm-wrestling: push until the arm is nearly tired, rest it, push against a surge, and use the burst when it is there. The other way to play it is only a button that says Tap
  arm: (see, hand, m) => { const tap = see.words.find(w => w.text === 'Tap'); if (tap) { if (see.t > (m.next || 0)) { hand.tap(tap.x, tap.y); m.next = see.t + .2; } return; } const arm = see.boxes.find(b => b.color === '#8fd6a0' || b.color === '#ff7a5a'), surge = see.boxes.some(b => b.color === '#ff6a4a'); if (!arm) return; const push = surge ? arm.w > 4 : m.push ? arm.w > 34 : arm.w > 62; if (push !== m.push) hand.key('ArrowUp', m.push = push); if (see.dots.some(d => !d.line && d.color === '#ffb04a') && see.t > (m.next || 0)) { hand.key('Space', true); m.next = see.t + 1; } },
  // breathing: hold while it says In, let go while it says Out
  breathe: (see, hand) => { if (see.words.some(w => /^(breathe )?in\b/i.test(w.text))) hand.down(see.w / 2, see.h * .56); else if (see.words.some(w => /^(breathe )?out\b/i.test(w.text))) hand.up(); },
  // the rope: lean away from the ice where the arrow points, ease off when it hurts, press the button when it is full, and hold still on a mark
  dive: (see, hand, m) => { const hurts = see.boxes.some(b => b.color === '#ff6a4a'), says = re => see.words.some(w => re.test(w.text)), side = says(/^(Lean left|Left)$/) ? -1 : says(/^(Lean right|Right)$/) ? 1 : 0, up = says(/^Your bones$/), set = (k, on) => { if (!!m[k] !== on) hand.key(k, m[k] = on); };
    set('ArrowLeft', side < 0); set('ArrowRight', side > 0); set('ArrowUp', up && !hurts); set('ArrowDown', !up && !hurts); if (see.dots.some(d => !d.line && d.color === '#ffb04a') && (up || hurts) && see.t > (m.next || 0)) { hand.key('Space', true); m.next = see.t + 1; } },
  // the long table: the first one holds up a word, and the bowls below have the same words on them
  soup: (see, hand, m) => { const bowls = see.words.filter(w => w.y > see.h * .7), bowl = bowls.find(b => see.words.some(w => w.y < see.h * .6 && w.text === b.text)); if (bowl && see.t > (m.next || 1)) { hand.tap(bowl.x, bowl.y); m.next = see.t + .8; } },
  // the watch: steer toward the two bright lamps, in short presses, which keep the eyes open too
  watch: (see, hand, m) => { const again = see.words.find(w => /try again/i.test(w.text)); if (again) { m.lost = true; hand.tap(again.x, again.y); return; } const l = see.dots.filter(d => !d.line && d.color === '#ffc46a' && d.y > see.h * .2 && d.r > 2.2), off = l.length > 1 ? (Math.min(...l.map(d => d.x)) + Math.max(...l.map(d => d.x))) / 2 - see.w / 2 : 0;
    const side = Math.abs(off) < 14 ? 0 : Math.sign(off); if (side && m.side !== side) { hand.up(); hand.down(see.w * (side < 0 ? .2 : .8), see.h * .6); m.side = side; } else if (!side && m.side) { hand.up(); m.side = 0; } if (!side && see.t > (m.next || 0)) { hand.tap(see.w * (m.flip = !m.flip) ? see.w * .2 : see.w * .8, see.h * .6); m.next = see.t + .9; } }
};
const PLAYERS = { nobody: () => {}, slow: (see, hand, m) => { if (see.t > (m.next || 1)) { hand.tap(see.w / 2, see.h * .6); m.next = see.t + .5; } }, quick: (see, hand, m) => { if (see.t > (m.next || 1)) { hand.tap(see.w / 2, see.h * .6); m.next = see.t + .2; } }, holder: (see, hand) => hand.down(see.w / 2, see.h * .6) };
const w = {}; vm.runInNewContext(readFileSync(join(game, 'minigames.js'), 'utf8'), { window: w, console, URL }); const settings = w.PT_MINIGAMES.settings;
const own = mine ? String((await import(pathToFileURL(resolve(mine)))).default) : '';

const jobs = []; for (const c of actsOf(st, act, act)) for (const e of list(c.events)) for (const s of list(e.do)) if (s.t === 'minigame') { const same = jobs.find(j => j.game === s.game && JSON.stringify(j.set) === JSON.stringify(settings(s.settings))); if (same) { if (!same.acts.includes(c.id)) same.acts.push(c.id); continue; } const j = { acts: [c.id], game: s.game, title: s.title || s.game, set: settings(s.settings), single: !!s.single, intro: s.text || '' }; if (!only || (j.game + ' ' + j.title).toLowerCase().includes(only)) jobs.push(j); }
if (!jobs.length) { console.log('There is no mini-game to play here'); process.exit(0); }
const codeOf = g => { const m = list(st.minigames).find(m => m.id === g); return Buffer.from(JSON.parse(readFileSync(join(game, 'stories', id, m.file + '.json'), 'utf8')).glb, 'base64').toString('utf8'); };
const browser = await browse3d(); let bad = 0; if (film) mkdirSync(film, { recursive: true });

// at most six at a time, so that a small computer keeps up
let room = 6; const queue = []; const turn = async f => { if (!room) await new Promise(r => queue.push(r)); else room--; try { return await f(); } finally { if (queue.length) queue.shift()(); else room++; } };
async function play(j, name, code, seed, shots, limit) {
  const cx = await browser.newContext({ viewport: { width: 412, height: 800 }, hasTouch: true }), page = await cx.newPage(); await page.setContent('<body style="margin:0;background:#123"><div id="ui" style="position:fixed;inset:0"></div>');
  const r = await page.evaluate(async o => {
    let q = o.seed * 7919 + 1; Math.random = () => (q = q * 16807 % 2147483647) / 2147483647;
    // what is drawn is written down as well, so that a player can look at it
    const see = { t: 0, w: innerWidth, h: innerHeight, words: [], dots: [], boxes: [] }, P = CanvasRenderingContext2D.prototype, R = () => Math.min(2, devicePixelRatio || 1), at = (g, x, y) => { const m = g.getTransform(); return { x: (m.a * x + m.c * y + m.e) / R(), y: (m.b * x + m.d * y + m.f) / R(), k: Math.hypot(m.a, m.b) / R() }; }; let arc = null;
    const wrap = (n, f) => { const was = P[n]; P[n] = function (...a) { f(this, a); if (o.shots) return was.apply(this, a); }; }; // without pictures to take, nothing has to be drawn, which is much faster
    wrap('fillText', (g, a) => { if (g.globalAlpha > .15) see.words.push({ text: String(a[0]), x: at(g, a[1], a[2]).x, y: at(g, a[1], a[2]).y }); }); wrap('beginPath', () => { arc = null; }); wrap('arc', (g, a) => { const p = at(g, a[0], a[1]); arc = { x: p.x, y: p.y, r: a[2] * p.k }; });
    wrap('fill', g => { if (arc) see.dots.push({ ...arc, color: String(g.fillStyle), line: false }); }); wrap('stroke', g => { if (arc) see.dots.push({ ...arc, color: String(g.strokeStyle), line: true }); }); wrap('fillRect', (g, a) => { const p = at(g, a[0], a[1]); see.boxes.push({ x: p.x, y: p.y, w: a[2] * p.k, h: a[3] * p.k, color: String(g.fillStyle) }); });
    let end = null, make = null; const no = () => {}, kit = { ui: document.getElementById('ui'), settings: o.set, render: no, tone: no, noise: no, initAudio: no, toast: no, end: r => { end = end || r || {}; }, me: { name: 'Cap', race: 'terran', gender: 'f', look: 1, st: { mig: 12, aim: 12, agi: 12, vig: 12, wit: 12 } }, people: [] }; window.PT_MINIGAME = f => { make = f; };
    (0, eval)(o.code); const g = make(kit); if (g.load) await g.load(); g.start();
    let down = false, late = []; const on = (x, y) => document.elementFromPoint(Math.max(0, Math.min(see.w - 1, x)), Math.max(0, Math.min(see.h - 1, y))) || document.body, send = (type, x, y) => on(x, y).dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, bubbles: true, pointerType: 'touch' })), LAG = o.lag, later = (d, f) => late.push([see.t + d, f]); let lx = see.w / 2, ly = see.h / 2;
    const hand = { down: (x, y) => { if (!down) { down = true; later(LAG, () => send('pointerdown', lx = x, ly = y)); } }, up: () => { if (down) { down = false; later(LAG, () => send('pointerup', lx, ly)); } }, tap: (x, y) => { later(LAG, () => send('pointerdown', x, y)); later(LAG + .08, () => send('pointerup', x, y)); }, key: (code, press) => later(LAG, () => { const e = new KeyboardEvent(press ? 'keydown' : 'keyup', { code, key: code }); if (press && g.key) g.key(e); dispatchEvent(e); }) };
    const fn = (0, eval)('(' + o.player + ')'), m = {}, said = [], dt = 1 / 30, pics = []; let next = 1;
    for (; !end && see.t < o.limit; see.t += dt) { see.words = []; see.dots = []; see.boxes = []; g.frame(dt); for (const w of see.words) if (w.text.length > 7 && !said.includes(w.text)) said.push(w.text);
      if (o.shots && see.t >= next) { const c = document.querySelector('#ui canvas'); if (c) { const s = document.createElement('canvas'); s.width = 206; s.height = 400; const x = s.getContext('2d'); x.drawImage(c, 0, 0, 206, 400); pics.push([see.t, s]); } next += 1.5; }
      late.sort((a, b) => a[0] - b[0]); while (late.length && late[0][0] <= see.t) late.shift()[1](); fn(see, hand, m); }
    let sheet = ''; if (pics.length) { const n = Math.min(10, pics.length), c = document.createElement('canvas'); c.width = 210 * 5; c.height = 420 * Math.ceil(n / 5); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#111'; x.font = '13px sans-serif'; for (let i = 0; i < n; i++) { const [t, s] = pics[Math.round(i * (pics.length - 1) / Math.max(1, n - 1))]; x.drawImage(s, i % 5 * 210, Math.floor(i / 5) * 420 + 18); x.fillText(Math.round(t) + ' s', i % 5 * 210 + 4, Math.floor(i / 5) * 420 + 13); } sheet = c.toDataURL('image/jpeg', .85); }
    return { end: end && { won: end.won === true, title: String(end.title || ''), text: String(end.text || '') }, sec: Math.round(see.t), lost: !!m.lost || said.some(s => /try again|off course/i.test(s)), said: said.slice(0, 40), sheet };
  }, { code, seed, set: j.set, player: PLAYERS[name] ? String(PLAYERS[name]) : own || String(READERS[j.game]), lag: name === 'nobody' ? 0 : .22 + seed * .02, shots, limit }).catch(e => ({ broke: String(e.message).slice(0, 300) }));
  await cx.close(); return r;
}
const names_ = j => [...(own || READERS[j.game] ? ['reader'] : []), 'quick', 'slow', 'holder', 'nobody'];
const going = jobs.map(j => Promise.all(names_(j).map(n => Promise.all(Array.from({ length: n === 'reader' ? tries : 1 }, (_, k) => turn(() => play(j, n, codeOf(j.game), k + 1, n === 'reader' && k === 0 && !!film, n === 'reader' ? 240 : 120)))))));
for (const j of jobs) {
  const notes = [], who = own || READERS[j.game] ? ['reader'] : []; console.log('\n' + j.title + ' (' + j.game + ', ' + j.acts.join(' ') + ')' + (j.intro ? '\n  before it: "' + j.intro + '"' : '')); if (!who.length) notes.push('LOOK   READERS has nobody who knows how to play this one. Write a player for it (--player) before you call it winnable');
  const names = names_(j), all = await going[jobs.indexOf(j)];
  names.forEach((n, i) => { const rs = all[i]; console.log('  ' + n.padEnd(8) + rs.map(r => r.broke ? 'BROKE: ' + r.broke : r.end ? (r.end.won ? 'won' : 'lost') + ' after ' + r.sec + ' s' + (r.lost && r.end.won ? ', not at the first go' : '') : 'no end after ' + r.sec + ' s').join('; ')); });
  const by = Object.fromEntries(names.map((n, i) => [n, all[i]])), won = l => list(l).filter(r => r.end && r.end.won).length, ends = all.flat().filter(r => r.end);
  if (by.reader && won(by.reader) < by.reader.length) notes.push((won(by.reader) ? 'LOOK   ' : 'WRONG  ') + 'a player who does what the game asks wins ' + won(by.reader) + ' of ' + by.reader.length + ' times'); else if (!all.flat().some(r => r.end && r.end.won)) notes.push('WRONG  nobody can win it');
  if (won(by.nobody)) notes.push('LOOK   it is won without touching the screen, so playing makes no difference'); if (by.reader && won(by.reader) && Math.max(...by.reader.filter(r => r.end).map(r => r.sec)) > 150) notes.push('LOOK   it takes more than two and a half minutes');
  const words = new Set(ends.map(r => (r.end.won ? 'won' : 'lost') + ': ' + (j.single ? '(no screen, the story goes straight on)' : '"' + (r.end.title || (r.end.won ? 'You win' : 'Better luck next time')) + '"' + (r.end.text ? ' "' + r.end.text + '"' : '') + ', with the buttons "Play again" and "Go on"'))); for (const x of words) console.log('  the end when ' + x);
  const titles = [...new Set(ends.filter(r => r.end.won).map(r => r.end.title + ' ' + r.end.text))]; if (!j.single && titles.some(t => !/\b(win|won|well done|you did|made it|did it|gives|got)\b/i.test(t))) notes.push('LOOK   the last screen never says that it was won, and offers "Play again". Would a player take it for a loss?');
  const first = (by.reader || by.quick)[0]; if (first && first.said) console.log('  on the screen: ' + first.said.slice(0, 6).map(s => '"' + s + '"').join(', ')); if (first && first.sheet) { const p = join(film, j.acts[0] + '-' + j.game + '-' + jobs.indexOf(j) + '.jpg'); writeFileSync(p, Buffer.from(first.sheet.split(',')[1], 'base64')); console.log('  pictures: ' + p); }
  for (const n of notes) { console.log('  ' + n); if (n.startsWith('WRONG')) bad++; }
}
await browser.close(); console.log('\n' + jobs.length + ' mini-games, ' + bad + ' that cannot be won as they should'); process.exit(bad ? 1 : 0);
