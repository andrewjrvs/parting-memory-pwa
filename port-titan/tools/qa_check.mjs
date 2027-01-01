// Reads a story and lists what is likely to be broken, without opening the game: doors and stairs out in the open, controls that face a wall, things nobody can get to,
// the same person twice, rules that can never come true. It takes a second. For the QA agent (.claude/agents/qa.md), and for anybody who has changed a story.
//   node tools/qa_check.mjs STORY [--from ACT] [--to ACT] [--game FOLDER]
// WRONG is almost surely a bug. LOOK needs somebody to go and see: tools/qa_photos.mjs shows it. --game reads another copy of the game, such as an older version.
// It ends with code 1 if anything is WRONG.
import { HOME, DX, DZ, SIDES, options, gameData, readStory, actsOf, floorOf, calls, goneFrom, when, texts, list } from './storylib.mjs';
const { rest, opt } = options(), from = opt('from'), to = opt('to'), game = opt('game', HOME), D = gameData(game), st = readStory(rest[0], game), acts = actsOf(st, from, to);
const found = new Map(); // the same thing on the same place of several acts is one line
const tell = (bad, kind, act, where, what) => { const k = (bad ? 'WRONG' : 'LOOK ') + ' ' + kind + ' | ' + where + ' | ' + what, e = found.get(k) || { bad, kind, where, what, acts: [] }; if (!e.acts.includes(act)) e.acts.push(act); found.set(k, e); };

// Things that only make sense against a wall, and how sure that is
const ONWALL = new Set(['frontdoor', 'boarded', 'lift', 'hatch', 'hole', 'mirror', 'clock', 'crack', 'patch', 'drape', 'slate', 'coats', 'shelf', 'grate', 'painted', 'leaflet', 'picsaturn', 'picvenus', 'picadmiral', 'piccomet', 'picroses', 'board', 'banner', 'locker', 'drawers', 'reels', 'bottles']);
const BYWALL = new Set(['shelves', 'sink', 'stove', 'station', 'bunks', 'window', 'racks', 'target']);
const LOOKOUT = new Set(['glass', 'bow', 'helm']), SHIPLIKE = new Set(['wren', 'kestrel']);
const both = (a, b) => { // can both be there at the same time, going by goal and flag?
  const A = a.only || {}, B = b.only || {}, g = (x, y) => x.ifGoal && y.ifGoal && !list(x.ifGoal).some(i => list(y.ifGoal).includes(i)); return !g(A, B) && !(A.ifFlag && A.ifFlag === B.ifNot) && !(B.ifFlag && B.ifFlag === A.ifNot); };

for (const c of acts) {
  for (const f of list(c.floors)) {
    const F = floorOf(f, D, goneFrom(c, f)), at = f.name + ' (' + f.id + ')', spot = t => at + ' ' + t.x + ',' + t.z, say = l => calls(l, st, D);
    const people = new Map();
    for (const t of F.tiles) {
      const { x, z, l } = t, d = (l.dir | 0) % 4, back = (d + 2) % 4, bx = x + DX[back], bz = z + DZ[back], side = k => F.wall(x + DX[k], z + DZ[k]), hold = k => side(k) || F.fills(F.thing(x + DX[k], z + DZ[k])), off = k => hold(k) || F.sea(x + DX[k], z + DZ[k]);
      if (l.kind === 'door') { // a door hangs between two walls
        if (!(side(0) && side(2)) && !(side(1) && side(3))) tell(!(off(0) && off(2)) && !(off(1) && off(3)), 'loose door', c.id, spot(t), say(l) + ' does not stand between two walls');
      } else if (l.place === 'steps') { // stairs going up are set into the wall, or they stand in the room like a piece of furniture
        if (!F.wall(bx, bz)) tell(true, 'loose stairs', c.id, spot(t), say(l) + ' has no wall behind it, so it leads nowhere'); else if (!side((d + 1) % 4) || !side((d + 3) % 4)) tell(true, 'loose stairs', c.id, spot(t), say(l) + ' stands out in the room instead of in the wall');
      } else if (ONWALL.has(l.place)) { if (!F.wall(bx, bz)) tell(true, 'nothing behind it', c.id, spot(t), say(l) + ' has no wall behind it (' + SIDES[back] + ')');
      } else if (BYWALL.has(l.place)) { if (F.walk(bx, bz)) tell(false, 'nothing behind it', c.id, spot(t), say(l) + ' stands with its back to the open room (' + SIDES[back] + ')'); }
      if (LOOKOUT.has(l.place)) { // whoever steers or sits at a window looks out
        if (!F.sea(bx, bz)) tell(l.place === 'helm' || SHIPLIKE.has(f.view), l.place === 'helm' ? (F.walk(bx, bz) ? 'controls in mid-room' : 'controls face the wrong way') : 'blind window', c.id, spot(t), say(l) + ' looks ' + SIDES[back] + ', at ' + (F.wall(bx, bz) ? 'a wall' : 'the room') + ', and not outside'); }
      if (l.place === 'rowboat' && ![0, 1, 2, 3].some(k => F.sea(x + DX[k], z + DZ[k]) || ['pool', 'flood'].includes((F.thing(x + DX[k], z + DZ[k]) || {}).place))) tell(false, 'boat on dry land', c.id, spot(t), say(l) + ' has no sea beside it');
      if (l.place && !D.PLACES[l.place]) tell(true, 'unknown furniture', c.id, spot(t), 'the game does not know "' + l.place + '", so nothing or a crate is drawn');
      if (l.doing && !D.DOING[l.doing]) tell(true, 'unknown pose', c.id, spot(t), say(l) + ': the game does not know "' + l.doing + '"');
      if (l.kind !== 'start' && !F.near(x, z) && !F.reach.has(z * F.W + x)) tell(list(c.events).some(e => e.key === t.c && (!e.floor || e.floor === f.id) && list(e.do).some(s => ['goal', 'goto', 'chapter', 'flag'].includes(s.t))), 'out of reach', c.id, spot(t), say(l) + ' cannot be reached from the start of the floor');
      if (l.look === 'person') for (const p of [l, ...list(l.with)]) if (p && p.who) { const was = list(people.get(p.who)); for (const w of was) if (w.c !== t.c && both(w.l, l)) tell(false, 'same person twice', c.id, at, say(l) + ' is at ' + w.x + ',' + w.z + ' and at ' + x + ',' + z + ', and nothing keeps them apart (fine if a step "remove" does)'); people.set(p.who, [...was, t]); }
      // enemies with no character behind them are drawn as the old figure made of blocks
      if (l.kind === 'foes') foes(c, l.group, null, spot(t));
    }
    if (!F.tiles.some(t => t.l.kind === 'start')) tell(true, 'no start', c.id, at, 'the floor has no start tile');
  }
  list(c.events).forEach((e, i) => {
    const en = 'event ' + (i + 1) + (e.floor ? ' on ' + e.floor : ''), fl = list(c.floors).filter(f => !e.floor || f.id === e.floor);
    if (e.floor && !fl.length) tell(true, 'rule without a place', c.id, en, 'there is no floor "' + e.floor + '" in this act');
    else if (['bump', 'step', 'meet', 'win', 'terminal'].includes(e.when) && e.key && !fl.some(f => (f.legend || {})[e.key] && f.grid.some(r => r.includes(e.key)))) tell(true, 'rule without a place', c.id, en, 'waits for "' + e.key + '", which is on no floor');
    for (const s of list(e.do)) { if (s.t === 'goto' && !list(c.floors).some(f => f.id === s.floor)) tell(true, 'leads nowhere', c.id, en, 'goes to the floor "' + s.floor + '", which this act does not have'); if (s.t === 'chapter' && !st.chapters.some(x => x.id === s.id)) tell(true, 'leads nowhere', c.id, en, 'goes to the act "' + s.id + '", which does not exist');
      if (s.t === 'goal' && !list(c.goals).some(g => g.id === s.id)) tell(true, 'leads nowhere', c.id, en, 'sets the goal "' + s.id + '", which this act does not have'); if (['fight', 'spawn', 'defend'].includes(s.t)) foes(c, s.group, s.looks, en); }
  });
  // the same person on two floors of an act, with nothing that says when they are where
  // floors count as open at the same time if doors between them always work, whatever the goal
  const up = {}, root = f => { while (up[f] && up[f] !== f) f = up[f]; return f; }; for (const e of list(c.events)) if (!when(e) && !e.once && e.when === 'bump') for (const s of list(e.do)) if (s.t === 'goto' && !when(s)) for (const f of list(c.floors)) if ((!e.floor || e.floor === f.id) && (f.legend || {})[e.key] && root(f.id) !== root(s.floor)) up[root(f.id)] = root(s.floor);
  const homes = new Map(); for (const f of list(c.floors)) for (const t of floorOf(f, D).tiles) if (t.l.look === 'person') for (const p of [t.l, ...list(t.l.with)]) if (p && p.who) { const h = homes.get(p.who) || new Map(); if (!h.has(f.id)) h.set(f.id, { t, f }); homes.set(p.who, h); }
  for (const [who, h] of homes) { const l = [...h.values()].filter(a => !a.t.l.only && !goneFrom(c, a.f).has(a.t.c)), p = list(st.characters).find(x => x.id === who) || {}; const m = l.filter(a => l.some(b => b !== a && root(a.f.id) === root(b.f.id))); if (m.length > 1) tell(false, 'in two places', c.id, p.name || who, 'is always on ' + m.map(a => a.f.id + ' ' + a.t.x + ',' + a.t.z).join(' and on ') + ', and the crew can walk from one to the other'); }
  // one message on top of the screen that is shown for two different goals
  const notes = new Map(); list(c.events).forEach((e, i) => list(e.do).forEach(s => { if (s.t === 'toast' && String(s.text || '').length > 25) { const k = s.title + '. ' + s.text, n = notes.get(k) || []; if (e.ifGoal || e.when === 'land') n.push({ i, goal: list(e.do).filter(x => x.t === 'goal').map(x => x.id).join() }); notes.set(k, n); } }));
  for (const [k, n] of notes) if (new Set(n.map(x => x.goal)).size > 1) tell(false, 'same message for two goals', c.id, 'events ' + n.map(x => x.i + 1).join(', '), '"' + k.slice(0, 120) + '" comes with the goals ' + [...new Set(n.map(x => x.goal || 'none'))].join(' and '));
  // a talk that starts on an empty tile, with somebody who stands on no tile of that floor
  list(c.events).forEach((e, i) => { const f = e.when === 'step' && list(c.floors).find(f => e.floor ? f.id === e.floor : (f.legend || {})[e.key]); if (!f) return; const t = floorOf(f, D).tiles.find(t => t.c === e.key), here = h => (homes.get(h) || new Map()).has(f.id); for (const name of new Set(list(e.do).filter(s => s.t === 'say').map(s => s.title))) { const who = list(st.characters).filter(x => x.name === name); if (t && who.length && !who.some(x => here(x.id))) tell(false, 'speaks but is not there', c.id, f.name + ' (' + f.id + ') ' + t.x + ',' + t.z, name + ' talks in event ' + (i + 1) + ' and stands nowhere on this floor'); } });
  const set = new Set([list(c.goals)[0] && c.goals[0].id, ...list(c.events).flatMap(e => list(e.do)).filter(s => s.t === 'goal').map(s => s.id)]); for (const g of list(c.goals)) if (!set.has(g.id)) tell(false, 'goal never given', c.id, 'goal ' + g.id, '"' + g.text + '"' + (() => { const n = list(c.events).filter(e => list(e.ifGoal).includes(g.id)).length; return n ? ', and ' + n + ' events wait for it, so nobody ever sees them' : ', and nothing uses it'; })());
  texts(c, (t, where, what) => {
    const left = t.replace(/\*\S(?:[^*]*\S)?\*/g, ''); if (left.includes('*')) tell(true, 'stray mark', c.id, where, what + ' shows a *: "' + left.slice(Math.max(0, left.indexOf('*') - 20), left.indexOf('*') + 20) + '"');
    const plain = t.replace(/\{(captain|crew|next|back|count|had|[Tt]aken \d+)\}/g, '').replace(/\{[^{}|]*\|[^{}|]*\}/g, ''); if (/[{}]|undefined|\bNaN\b|\[object/.test(plain)) tell(true, 'stray mark', c.id, where, what + ' shows code: "' + plain.slice(0, 60) + '"');
    if (/\b(\w+) \1\b/i.test(t) && !/\b(had had|that that|no no|very very|ha ha|bye bye|there there|now now|knock knock|come come|on on|in in|so so)\b/i.test(t)) { const m = /\b(\w+) \1\b/i.exec(t); tell(false, 'word twice', c.id, where, '"' + t.slice(Math.max(0, m.index - 20), m.index + 25).replace(/\n/g, ' ') + '"'); } });
}
function foes(c, group, looks, where) { for (const k of new Set(list(group))) if (['trooper', 'marksman', 'enforcer', 'brawler', 'captain'].includes(k) && !(c.foeLooks || {})[k] && !(looks || {})[k] && !(D.FOELOOKS || {})[k]) tell(false, 'old model', c.id, where, 'the enemy "' + k + '" has no look in foeLooks, so it may be drawn as the old figure made of blocks'); }

// Flags: something waits for them, and nothing turns them on
{ const on = new Set(['parted']), need = new Map(); const go = (o, at) => { if (Array.isArray(o)) return o.forEach(x => go(x, at)); if (!o || typeof o !== 'object') return; if (o.ifFlag) need.set(o.ifFlag, need.get(o.ifFlag) || at); if (typeof o.flag === 'string') on.add(o.flag); if (o.t === 'flag') on.add(o.name); if (o.t === 'draw') list(o.flags).forEach(x => on.add(x)); for (const v of Object.values(o)) go(v, at); };
  for (const c of st.chapters) { go(c.events, c.id); go(c.floors, c.id); } if (st.habit) { on.add(st.habit.clean); on.add(st.habit.slip); } for (const [f, at] of need) if (!on.has(f) && acts.some(c => c.id === at)) tell(true, 'waits for ever', at, 'flag ' + f, 'something in this act waits for it, and nothing in the story turns it on'); }

const all = [...found.values()].sort((a, b) => b.bad - a.bad || a.kind.localeCompare(b.kind)); let kind = '';
for (const e of all) { const k = (e.bad ? 'WRONG' : 'LOOK') + '  ' + e.kind; if (k !== kind) { console.log('\n' + k); kind = k; } console.log('  ' + e.acts.join(' ') + '  ' + e.where + ': ' + e.what); }
console.log('\n' + st.title + ', ' + acts.length + ' acts: ' + all.filter(e => e.bad).length + ' wrong, ' + all.filter(e => !e.bad).length + ' to look at'); process.exit(all.some(e => e.bad) ? 1 : 0);
