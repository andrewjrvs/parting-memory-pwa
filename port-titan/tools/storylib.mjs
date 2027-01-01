// What the tools of the QA agent and the storyteller agent share (qa_*.mjs and story_*.mjs): reading a story without opening the game, and finding a way round its floors.
import { readFileSync, existsSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import vm from 'vm';
export const HOME = join(dirname(fileURLToPath(import.meta.url)), '..');
export const DX = [0, 1, 0, -1], DZ = [-1, 0, 1, 0], SIDES = ['north', 'east', 'south', 'west'];

// Options of the command line: opt('from', 'act1') takes "--from act3" out of the list, has('say') takes "--say" out, and what stays is in rest.
export function options() {
  const rest = process.argv.slice(2);
  return { rest, opt: (n, d = '') => { const i = rest.indexOf('--' + n); return i < 0 ? d : rest.splice(i, 2)[1]; }, has: n => { const i = rest.indexOf('--' + n); if (i < 0) return false; rest.splice(i, 1); return true; } };
}
// data.js of a game folder, as the game sees it
export function gameData(game = HOME) { const w = {}; vm.runInNewContext(readFileSync(join(game, 'data.js'), 'utf8'), { window: w, console }); return w.PT_DATA; }
export const storyIds = (game = HOME) => readdirSync(join(game, 'stories')).filter(n => existsSync(join(game, 'stories', n, 'story.json')));
export function readStory(id, game = HOME) {
  const f = join(game, 'stories', id || '?', 'story.json');
  if (!existsSync(f)) { console.error('There is no story "' + (id || '') + '". The stories are: ' + storyIds(game).join(', ')); process.exit(2); }
  return JSON.parse(readFileSync(f, 'utf8'));
}
// The acts to look at: all of them, or those from one to another (both included). "act3" alone with to = the same act.
export function actsOf(st, from, to) {
  const ids = st.chapters.map(c => c.id), a = from ? ids.indexOf(from) : 0, b = to ? ids.indexOf(to) : ids.length - 1;
  if (a < 0 || b < 0) { console.error('The acts of this story are: ' + ids.join(', ')); process.exit(2); }
  return st.chapters.slice(a, b + 1);
}
export const list = v => Array.isArray(v) ? v : v == null ? [] : [v];

// A floor as tiles. at(x, z) is the character there, '#' outside the map. thing(x, z) is its letter's entry in the legend.
// gone: letters that a step takes away in this act, which do not stay in the way
export function floorOf(f, D, gone = new Set()) {
  const g = f.grid, W = Math.max(...g.map(r => r.length)), H = g.length, L = f.legend || {};
  const at = (x, z) => (g[z] || '')[x] || '#', thing = (x, z) => '#.,~'.includes(at(x, z)) ? undefined : L[at(x, z)];
  // things that the crew cannot stand on. A supply crate is gone once it has been opened. Thin ones against a wall (PAST), people's marks and enemies leave the tile free
  const fills = l => !!l && l.look !== 'crate' && !['start', 'mark', 'foes', 'door', 'terminal'].includes(l.kind) && !(l.place in D.PAST) && !['carpet', 'ringmat', 'courtside', 'chandelier', 'arch'].includes(l.place);
  const wall = (x, z) => at(x, z) === '#' || (thing(x, z) || {}).kind === 'terminal', sea = (x, z) => at(x, z) === '~';
  const walk = (x, z) => !wall(x, z) && !sea(x, z) && (!fills(thing(x, z)) || gone.has(at(x, z)));
  const tiles = []; for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { const l = thing(x, z); if (l) tiles.push({ x, z, c: at(x, z), l }); }
  // every tile that can be reached from the start, or from anywhere the crew is put down. Doors count as open
  const reach = new Set(), q = tiles.filter(t => t.l.kind === 'start').map(t => t.z * W + t.x);
  if (!q.length) for (let k = 0; k < W * H && !q.length; k++) if (walk(k % W, k / W | 0)) q.push(k);
  for (const k of q) reach.add(k);
  while (q.length) { const k = q.pop(), x = k % W, z = k / W | 0; for (let d = 0; d < 4; d++) { const a = x + DX[d], b = z + DZ[d], n = b * W + a; if (a < 0 || b < 0 || a >= W || b >= H || reach.has(n) || !walk(a, b)) continue; reach.add(n); q.push(n); } }
  return { f, W, H, L, at, thing, wall, sea, walk, fills, tiles, reach, near: (x, z) => [0, 1, 2, 3].some(d => reach.has((z + DZ[d]) * W + x + DX[d])) };
}
// What a thing is, for a person who reads the report
export function calls(l, st, D) {
  const c = l.who && list(st.characters).find(c => c.id === l.who), who = c ? c.name || l.called || l.who : l.name || l.called;
  if (l.look === 'person') return (who || 'somebody without a name') + (l.place ? ' (at: ' + (D.PLACES[l.place] || l.place) + ')' : '') + (l.doing ? ' (' + (D.DOING[l.doing] || l.doing).toLowerCase() + ')' : '') + (list(l.with).length ? ' with ' + l.with.filter(Boolean).map(w => { const p = list(st.characters).find(c => c.id === w.who); return p && p.name || 'somebody'; }).join(', ') : '');
  const is = l.kind === 'door' ? 'door' : l.kind === 'foes' ? 'enemies: ' + list(l.group).join(' ') : l.kind === 'mark' ? 'an empty mark' : l.kind === 'terminal' ? 'terminal' : l.place ? D.PLACES[l.place] || l.place : D.PROPS && D.PROPS[l.look] || l.look || l.kind;
  return (l.name || l.title ? '"' + (l.name || l.title) + '", drawn as: ' : '') + is + (l.art ? ' [' + list(l.art).join(' ') + ']' : '') + (l.sign ? ', sign "' + l.sign + '"' : '') + (l.locked ? ', locked' : '');
}
// The conditions of an event, a step, an answer or a thing, in words. '' if there are none
export function when(o) {
  const w = []; if (o.ifGoal) w.push('goal ' + list(o.ifGoal).join(' or ')); if (o.ifFlag) w.push('after ' + o.ifFlag); if (o.ifNot) w.push('before ' + o.ifNot);
  for (const k in o.ifValue || {}) w.push(k + ' is ' + list(o.ifValue[k]).join(' or ')); if (o.ifCrew) w.push('with a ' + list(o.ifCrew).join(' or ') + ' in the crew'); if (o.ifNoCrew) w.push('with no ' + list(o.ifNoCrew).join(' or ') + ' in the crew'); if (o.ifDrawn) w.push('if ' + o.ifDrawn + ' was drawn');
  return w.join(', ');
}
// The letters that steps of an act take away from a floor
export const goneFrom = (c, f) => new Set(list(c.events).flatMap(e => list(e.do).filter(s => s.t === 'remove' && (s.floor || e.floor || f.id) === f.id).map(s => s.key)));
// Every place in a story where the player reads something: fn(text, where, what)
export function texts(c, fn) {
  const t = (s, where, what) => { if (typeof s === 'string' && s) fn(s, where, what); };
  t(c.title, c.id, 'title of the act'); t(c.intro, c.id, 'intro'); if (c.card) t(c.card.text, c.id, 'card'); for (const g of list(c.goals)) t(g.text, c.id + ' goal ' + g.id, 'goal');
  for (const f of list(c.floors)) { t(f.name, c.id + ' ' + f.id, 'name of the floor'); for (const [k, l] of Object.entries(f.legend || {})) for (const o of [l, l.then || {}]) { t(o.name, c.id + ' ' + f.id + ' ' + k, 'name of a thing'); t(o.sign, c.id + ' ' + f.id + ' ' + k, 'sign'); t(o.title, c.id + ' ' + f.id + ' ' + k, 'name of a fight'); } }
  list(c.events).forEach((e, i) => list(e.do).forEach((s, j) => { const at = c.id + ' event ' + (i + 1) + ' step ' + (j + 1) + (e.floor ? ' (' + e.floor + (e.key ? ' ' + e.key : '') + ')' : ''); t(s.title, at, s.t + ' title'); t(s.text, at, s.t); t(s.note, at, s.t); t(s.button, at, 'button'); for (const o of list(s.options)) t(o.label, at, 'answer'); }));
}
