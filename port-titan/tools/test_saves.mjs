// Tests how update.js moves a saved game to a newer version of its story:  node tools/test_saves.mjs
import { readFileSync } from 'fs';
import assert from 'assert/strict';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
globalThis.window = {}; (0, eval)(read('update.js'));
const { rebase, pairEvents } = window.PT_UPDATE, past = { board: 0 }, copy = o => JSON.parse(JSON.stringify(o));

const old = { id: 's1', from: 'tale', version: 'a', chapters: [{ id: 'one', goals: [{ id: 'g1' }, { id: 'g2' }], start: { floor: 'hall' }, events: [
  { when: 'start', do: [{ t: 'say', text: 'Hello' }] }, { when: 'bump', key: 'a', floor: 'hall', once: true, do: [{ t: 'say', text: 'First' }] }, { when: 'bump', key: 'a', floor: 'hall', do: [{ t: 'say', text: 'Again' }] },
  { when: 'enter', key: 'cave', once: true, do: [] }],
floors: [{ id: 'hall', grid: ['##########', '#S..a..c.#', '#..E.D...#', '####.#####', '#.....x..#', '##########'], legend: { S: { kind: 'start', dir: 1 }, a: { kind: 'prop', look: 'person', name: 'Ann' }, c: { kind: 'prop', look: 'crate', loot: { potions: 1 } },
  E: { kind: 'foes', group: ['drone'] }, D: { kind: 'door', locked: true }, x: { kind: 'mark' } } }, { id: 'cave', grid: ['####', '#..#', '####'], legend: {} }] }] };
const W = 10, k = (x, z) => z * W + x;
const save = (more = {}) => ({ kind: 'game', id: 'auto-s1', story: copy(old), credits: 7, pos: { x: 1, z: 4, dir: 2 }, run: { chapter: 'one', goal: 'g2', flags: { met: true }, fired: { 'one:0': 1, 'one:1': 1, 'one:3': 1 }, bodies: [], loc: { type: 'floor', id: 'hall' },
  floors: { hall: { seen: Array.from({ length: 60 }, (_, i) => i % 2), props: [k(4, 1), k(7, 1), k(5, 2)], doors: [[k(5, 2), true]], enc: [{ k: k(3, 2), group: ['drone'], boss: false, fists: false, letter: 'E' }] } }, ...more } });
const next = fn => { const s = copy(old); s.id = 's2'; s.version = 'b'; fn(s.chapters[0], s.chapters[0].floors[0]); return s; };
const hall = g => g.run.floors.hall, swap = (f, z, row) => { f.grid[z] = row; };

{ // the same story: nothing changes, and the old save is left alone
  const g = save(), was = copy(g), n = rebase(g, old, { past }); assert.deepEqual(g, was); assert.deepEqual(n.run.fired, g.run.fired); assert.deepEqual(n.pos, g.pos); assert.deepEqual(hall(n).seen, hall(g).seen);
  assert.deepEqual(hall(n).props, hall(g).props); assert.deepEqual(hall(n).doors, hall(g).doors); assert.equal(hall(n).enc.length, 1); }
{ // events that moved, or say something else now, are still the ones that ran. A new one has not run. The save keeps its story id, and so its autosave
  const n = rebase(save(), next(c => { c.events[1].do[0].text = 'Reworded'; c.events.splice(1, 0, { when: 'bump', key: 'z', floor: 'hall', once: true, do: [] }); }), { past });
  assert.deepEqual(n.run.fired, { 'one:0': 1, 'one:2': 1, 'one:4': 1 }); assert.equal(n.story.id, 's1'); assert.equal(n.story.version, 'b'); assert.equal(n.credits, 7); assert.deepEqual(n.run.flags, { met: true }); }
assert.deepEqual([...pairEvents(old.chapters[0].events, old.chapters[0].events.slice().reverse())].sort(), [[0, 3], [1, 2], [2, 1], [3, 0]]);
{ // what was taken, beaten or opened stays so, also where it has moved to. What is new is there
  const g = save(); Object.assign(hall(g), { props: [k(4, 1)], doors: [], enc: [] });
  const n = rebase(g, next((c, f) => { swap(f, 1, '#S.a..cb.#'); swap(f, 2, '#..E..D..#'); swap(f, 4, '#.b...xF.#'); f.legend.b = { kind: 'prop', look: 'scenery', place: 'board' }; f.legend.F = { kind: 'foes', group: ['trooper'] }; }), { past }), h = hall(n);
  assert.deepEqual(h.props.sort(), [k(3, 1), k(7, 1), k(2, 4)].sort()); assert.deepEqual(h.doors, []); assert.deepEqual(h.enc.map(e => [e.k, e.group[0]]), [[k(7, 4), 'trooper']]); }
{ // an unlocked door stays unlocked, one that nobody touched follows the story, and one that an event locked stays locked
  const door = (from, to, now) => { const g = save(); g.story.chapters[0].floors[0].legend.D.locked = from; hall(g).doors = [[k(5, 2), now]]; return hall(rebase(g, next((c, f) => { f.legend.D.locked = to; }), { past })).doors[0][1]; };
  assert.equal(door(true, true, false), false); assert.equal(door(true, false, true), false); assert.equal(door(false, false, true), true); assert.equal(door(false, true, false), false); }
{ // enemies that an event brought in stay, those that the story changed are changed, and those that an event changed are not
  const g = save(); hall(g).enc.push({ k: k(6, 4), group: ['captain'], boss: true, letter: 'x' });
  const n = rebase(g, next((c, f) => { f.legend.E.group = ['drone', 'drone']; }), { past }); assert.deepEqual(hall(n).enc.map(e => [e.k, e.group.length, e.boss]), [[k(3, 2), 2, false], [k(6, 4), 1, true]]);
  hall(g).enc[0].group = ['loader']; assert.deepEqual(hall(rebase(g, next((c, f) => { f.legend.E.group = ['drone', 'drone']; }), { past })).enc[0].group, ['loader']); }
{ // the crew stood in a room that is gone, on a tile that has something on it now, or on a floor that is gone
  const gone = next((c, f) => { swap(f, 3, '##########'); swap(f, 4, '##########'); }); assert.deepEqual(rebase(save(), gone, { past }).pos, { x: 4, z: 2, dir: 2 });
  const shut = next((c, f) => { swap(f, 3, '##########'); }); assert.deepEqual(rebase(save(), shut, { past }).pos, { x: 4, z: 2, dir: 2 }, 'not left in a room without a way out');
  const table = next((c, f) => { swap(f, 4, '#t....x..#'); f.legend.t = { kind: 'prop', look: 'crate' }; }); assert.deepEqual(rebase(save(), table, { past }).pos, { x: 2, z: 4, dir: 2 });
  const board = next((c, f) => { swap(f, 4, '#t....x..#'); f.legend.t = { kind: 'prop', look: 'scenery', place: 'board' }; }); assert.deepEqual(rebase(save(), board, { past }).pos, { x: 1, z: 4, dir: 2 });
  const n = rebase(save({ loc: { type: 'floor', id: 'cave' } }), next(c => { c.floors.pop(); }), { past }); assert.deepEqual(n.run.loc, { type: 'floor', id: 'hall' }); assert.equal(n.pos.x, -1); }
{ // a wider floor keeps what the crew has seen in its place
  const n = rebase(save(), next((c, f) => { f.grid = f.grid.map(r => r + '#'); }), { past }); assert.equal(hall(n).seen.length, 66); assert.equal(hall(n).seen[2 * 11 + 3], 1); assert.equal(hall(n).seen[2 * 11 + 4], 0); }
{ // a goal that is gone gives way to the one in its place, and an act that is gone is an error
  assert.equal(rebase(save(), next(c => { c.goals[1].id = 'g9'; }), { past }).run.goal, 'g9'); assert.throws(() => rebase(save(), next(c => { c.id = 'two'; }), { past }), /no longer has the act/); }

// Every act of the stories that come with the game, moved to the same story: every event is itself.
for (const s of JSON.parse(read('stories/library.json')).stories) { const st = JSON.parse(read('stories/' + s.folder + '/story.json')); for (const c of st.chapters) for (const [a, b] of pairEvents(c.events || [], c.events || [])) assert.equal(a, b); }
// A story with a step or a trigger that this version does not have is turned away, and none of the game's own stories is.
for (const f of ['shared.js', 'data.js', 'moves.js', 'stories.js']) (0, eval)(read(f));
{ const { mustKnow } = window.PT_STORIES, st = (e, s) => ({ kind: 'story', chapters: [{ events: [{ when: e, do: [{ t: 'say' }, { t: s }] }] }] });
  mustKnow(st('bump', 'join')); mustKnow(null); mustKnow({ chapters: [null, { events: [null, {}] }] });
  assert.throws(() => mustKnow(st('bump', 'levitate')), e => e.stale && /"levitate"/.test(e.message)); assert.throws(() => mustKnow(st('sneeze', 'say')), /"sneeze"/); assert.throws(() => mustKnow(st('bump', 'constructor')), /"constructor"/);
  for (const s of JSON.parse(read('stories/library.json')).stories) mustKnow(JSON.parse(read('stories/' + s.folder + '/story.json'))); }
console.log('ok');
