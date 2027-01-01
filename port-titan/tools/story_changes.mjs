// Follows every place of a story from act to act, and lists what is new there, gone, moved or looks different, and which walls have changed. Nothing in a town should
// vanish or turn up by itself: a change is right only if the story tells of it. Who stands about may change. For the storyteller agent (.claude/agents/storyteller.md).
//   node tools/story_changes.mjs STORY [--to ACT] [--place WORD] [--people] [--game FOLDER]        --to stops after that act
//   node tools/story_changes.mjs STORY --was VERSION [--place WORD]      what is new, gone or different since an older version: a branch, a commit, or origin/main
// Floors count as one place if they have nearly the same plan, such as the town by day and by night. In a line like "act1 act2 - act4" the thing is missing where the dash is.
// What ought to last, such as doors, stairs and street lamps, comes first. JUMPS ABOUT is a thing that stands somewhere else on almost every visit. REARRANGED is a place with the same name whose rooms are laid out differently. --people also says where everybody stands.
import { execFileSync } from 'child_process';
import { HOME, options, gameData, readStory, actsOf, floorOf, calls, when, list } from './storylib.mjs';
const { rest, opt, has } = options(), word = opt('place').toLowerCase(), to = opt('to'), was = opt('was'), people = has('people'), game = opt('game', HOME), D = gameData(game), id = rest[0], st = readStory(id, game);

// A floor as things and walls. Things side by side with one letter, such as a long table, are one thing
function read(c, f, s) {
  const F = floorOf(f, D), things = [], seen = new Set();
  for (const t of F.tiles) { if (['start', 'mark', 'foes'].includes(t.l.kind)) continue; const k = t.z * F.W + t.x; if (seen.has(k)) continue; const q = [t]; seen.add(k); for (const a of q) for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const n = (a.z + dz) * F.W + a.x + dx; if (F.at(a.x + dx, a.z + dz) === t.c && !seen.has(n)) { seen.add(n); q.push({ x: a.x + dx, z: a.z + dz }); } }
    const person = t.l.look === 'person'; things.push({ x: t.x, z: t.z, person, l: t.l, drawn: t.l.kind === 'door' ? 'door' : t.l.place || t.l.look, name: person ? calls(t.l, s, D) : t.l.name || t.l.called || '', only: t.l.only ? when(t.l.only) : '', then: t.l.then ? when(t.l.then) : '', size: q.length }); }
  const open = []; for (let z = 0; z < F.H; z++) for (let x = 0; x < F.W; x++) open.push(F.wall(x, z) ? '#' : F.sea(x, z) ? '~' : '.'); return { act: c.id, id: f.id, label: c.id + (c.floors.filter(g => g.name === f.name).length > 1 || f.same ? '/' + f.id : ''), name: f.name, W: F.W, H: F.H, open, things };
}
const all = s => s.chapters.flatMap(c => list(c.floors).map(f => read(c, f, s))), first = n => String(n).split(/\. /)[0];
// how much of the floor is laid out alike, among the tiles that are open in either
const alike = (a, b) => { if (a.W !== b.W || a.H !== b.H) return 0; let n = 0, same = 0; a.open.forEach((c, i) => { if (c !== '#' || b.open[i] !== '#') { n++; if (c === b.open[i]) same++; } }); return same / n; };
const show = t => (t.name ? '"' + first(t.name) + '" ' : '') + '(' + (t.person ? 'person' : t.drawn === 'door' ? 'door' : D.PLACES[t.drawn] || D.PROPS && D.PROPS[t.drawn] || t.drawn) + ') at ' + t.x + ',' + t.z;
const twin = (t, l) => l.find(o => o.x === t.x && o.z === t.z && o.drawn === t.drawn) || l.find(o => o.drawn === t.drawn && Math.abs(o.x - t.x) + Math.abs(o.z - t.z) <= 1 && first(o.name) === first(t.name));
function compare(a, b, out) {
  const A = a.things.filter(t => !t.person), B = b.things.filter(t => !t.person), gone = A.filter(t => !twin(t, B)), fresh = B.filter(t => !twin(t, A));
  for (const t of gone) { const to = fresh.find(o => t.name && first(o.name) === first(t.name) && o.drawn === t.drawn) || fresh.find(o => o.x === t.x && o.z === t.z); if (to) { fresh.splice(fresh.indexOf(to), 1); out.push((to.x === t.x && to.z === t.z ? 'turned into another thing: ' : 'moved: ') + show(t) + ' is now ' + show(to)); } else out.push('gone: ' + show(t)); } for (const t of fresh) out.push('new: ' + show(t));
  const walls = a.open.flatMap((c, i) => c === b.open[i] ? [] : [(c === '#' ? 'opened' : b.open[i] === '#' ? 'closed' : 'changed') + ' ' + i % a.W + ',' + (i / a.W | 0)]); if (walls.length) out.push('walls: ' + (walls.length > 12 ? walls.length + ' tiles are different, such as ' + walls.slice(0, 6).join(', ') : walls.join(', ')));
}

if (was) { // the same floor of the same act, before and now
  let old; try { old = JSON.parse(execFileSync('git', ['show', was + ':port-titan/stories/' + id + '/story.json'], { cwd: game, maxBuffer: 1 << 28, encoding: 'utf8' })); } catch (e) { console.error('There is no story "' + id + '" in the version ' + was); process.exit(2); }
  const A = all(old), B = all(st); let n = 0;
  for (const b of B) { const a = A.find(a => a.act === b.act && a.id === b.id); if (word && !(b.name + ' ' + b.id).toLowerCase().includes(word)) continue; const out = []; if (!a) out.push('the whole floor is new'); else if (a.W !== b.W || a.H !== b.H) out.push('REARRANGED: it was ' + a.W + ' by ' + a.H + ' and is ' + b.W + ' by ' + b.H); else { compare(a, b, out); for (const t of a.things.filter(t => t.person)) if (!b.things.some(o => o.person && o.x === t.x && o.z === t.z)) out.push('a person gone: ' + show(t)); for (const t of b.things.filter(t => t.person)) if (!a.things.some(o => o.person && o.x === t.x && o.z === t.z)) out.push('a new person: ' + show(t)); } if (out.length) { n++; console.log('\n' + b.act + '  ' + b.name + ' (' + b.id + ')'); for (const l of out) console.log('   ' + l); } }
  for (const a of A) if (!B.some(b => b.act === a.act && b.id === a.id)) { n++; console.log('\n' + a.act + '  ' + a.name + ' (' + a.id + ')\n   the whole floor is gone'); } console.log('\n' + n + ' floors are different from ' + was); process.exit(0);
}

const places = []; for (const f of all({ ...st, chapters: actsOf(st, '', to) })) { const p = places.find(p => alike(p[p.length - 1], f) >= .85 || alike(p[0], f) >= .85); if (p) p.push(f); else places.push([f]); }
let n = 0;
for (const p of places) {
  const names = [...new Set(p.map(f => f.name))]; if (word && !(names.join(' ') + ' ' + p.map(f => f.id).join(' ')).toLowerCase().includes(word) || p.length < 2) continue;
  const label = p.map(f => p.filter(g => g.act === f.act).length > 1 ? f.act + '/' + f.id : f.act), rows = [];
  // one row for each thing that ever stands here, with the acts where it does
  for (const [i, f] of p.entries()) for (const t of f.things) { if (t.person) continue; const r = rows.find(r => r.at[i] === undefined && twin(t, [r.last])); if (r) { r.at[i] = t; r.last = t; } else { const at = []; at[i] = t; rows.push({ at, last: t }); } }
  const out = []; for (const r of rows) { const here = p.map((_, i) => r.at[i]), missing = here.filter(t => !t).length, t = here.find(Boolean), sayings = [...new Set(here.filter(Boolean).map(t => first(t.name)))], seenIn = here.map((t, i) => t ? label[i] : '-').join(' ').replace(/(- )+-|-/g, '-');
    if (missing) out.push({ at: t, s: show(t) + ': ' + seenIn + (here.findIndex(Boolean) === 0 ? here[p.length - 1] ? '   COMES AND GOES' : '   VANISHES' : here[p.length - 1] ? '   TURNS UP' : '   ONLY FOR A WHILE') + (t.only ? ' (only there: ' + t.only + ')' : '') }); if (sayings.length > 1) out.push({ at: t, s: 'called ' + sayings.map(s => '"' + s + '"').join(', then ') + ', at ' + t.x + ',' + t.z }); }
  // small things that are somewhere else on every visit are told in one line
  const jumps = []; for (const name of new Set(rows.map(r => first(r.last.name) + '|' + r.last.drawn))) { const same = rows.filter(r => first(r.last.name) + '|' + r.last.drawn === name), some = same.filter(r => p.some((_, i) => !r.at[i])); if (name[0] !== '|' && some.length >= 4 && new Set(p.map((_, i) => same.filter(r => r.at[i]).map(r => r.at[i].x + ',' + r.at[i].z).join(' ')).filter(Boolean)).size > 2) { jumps.push('JUMPS ABOUT: ' + show(some[0].last).replace(/ at \S+$/, '') + ' stands in ' + same.length + ' different spots over ' + p.length + ' visits: ' + label.map((l, i) => l + ' ' + (same.filter(r => r.at[i]).map(r => r.at[i].x + ',' + r.at[i].z).join(' ') || 'none')).join('; ')); for (const r of some) for (const o of out.filter(o => r.at.includes(o.at))) out.splice(out.indexOf(o), 1); } }
  const walls = []; for (let i = 1; i < p.length; i++) { const w = []; compare({ ...p[i - 1], things: [] }, { ...p[i], things: [] }, w); for (const x of w) walls.push(label[i - 1] + ' to ' + label[i] + ': ' + x); }
  if (!out.length && !walls.length && !jumps.length && !people) continue; n++; console.log('\n== ' + names.join(' / ') + '   (' + label.join(', ') + ')'); const LASTS = ['door', 'frontdoor', 'steps', 'stepsdown', 'lift', 'hatch', 'lamppost', 'glass', 'pane', 'fountain', 'stove', 'sink', 'statue', 'tree']; for (const o of out.sort((a, b) => LASTS.includes(b.at.drawn) - LASTS.includes(a.at.drawn) || a.at.z - b.at.z || a.at.x - b.at.x)) console.log('   ' + o.s); for (const w of [...jumps, ...walls]) console.log('   ' + w);
  if (people) for (const [i, f] of p.entries()) console.log('   people in ' + label[i] + ': ' + f.things.filter(t => t.person).map(t => first(t.name) + ' ' + t.x + ',' + t.z + (t.only ? ' [' + t.only + ']' : '')).join('; '));
}
const byName = new Map(); for (const p of places) for (const f of p) { if (!byName.has(f.name)) byName.set(f.name, new Map()); byName.get(f.name).set(p, [...(byName.get(f.name).get(p) || []), f]); }
for (const [name, m] of byName) if (m.size > 1 && (!word || name.toLowerCase().includes(word))) { n++; console.log('\nREARRANGED  ' + name + ': ' + [...m.values()].map(fs => fs.map(f => f.act + '/' + f.id).join(' ') + ' (' + fs[0].W + ' by ' + fs[0].H + ')').join(', and differently in ')); }
console.log('\n' + n + ' places change. For each one, find the line in the story that tells of it (tools/story_read.mjs). If there is none, it is a mistake');
