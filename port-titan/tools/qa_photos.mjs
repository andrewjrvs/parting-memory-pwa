// Takes a picture of everything that stands on the floors of a story, from where a player would stand to look at it, with its name below. So whoever looks at them
// can see whether a thing looks like its name, stands where it should, and is there at all. For the QA agent and the storyteller agent (.claude/agents).
//   node tools/qa_photos.mjs STORY --act ACT [--only WORD] [--goal GOAL] [--flags a,b] [--all] [--out FOLDER] [--game FOLDER]        (needs playwright)
// It writes sheets of 12 pictures each, ACT-FLOOR-1.jpg and so on, to FOLDER (qa-photos in the system's temporary folder), and prints what is on them.
// --only takes the floors with WORD in their id or name, or after a colon only the things with that word, such as --only town:lamp. --goal and --flags set how far the story is:
// without them everything is there that comes and goes. Without --all, what looks the same and stands in the same place as in an earlier act is left out,
// and so is the third of a kind on one floor.
// A floor takes about half a minute without a graphics chip. Run acts side by side, not more than four at once.
import { createRequire } from 'module';
import { mkdirSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { HOME, DX, DZ, options, gameData, readStory, actsOf, floorOf, calls, goneFrom, when, list } from './storylib.mjs';
const { serve, browse3d, atHome } = createRequire(import.meta.url)('./serve.js');
const { rest, opt, has } = options(), act = opt('act'), [fl, word = ''] = opt('only').toLowerCase().split(':'), goal = opt('goal'), flags = opt('flags').split(',').filter(Boolean), all = has('all'), out = opt('out', join(tmpdir(), 'qa-photos')), game = opt('game', HOME), id = rest[0];
const D = gameData(game), st = readStory(id, game); if (!act) { console.error('Say which act: --act ' + st.chapters.map(c => c.id).join(' | ')); process.exit(2); }
const c = actsOf(st, act, act)[0], before = st.chapters.slice(0, st.chapters.indexOf(c)), key = (f, l, x, z) => f.name + x + ',' + z + JSON.stringify(l), known = new Set(); mkdirSync(out, { recursive: true });
if (!all && !word) for (const b of before) for (const f of list(b.floors)) for (const t of floorOf(f, D).tiles) known.add(key(f, t.l, t.x, t.z));

// Where to stand: two steps in front of it if there is room, or one, or whatever side there is
function spotFor(F, t, letter) {
  const d = (t.l.dir | 0) % 4, free = (x, z) => F.walk(x, z) && F.at(x, z) !== letter, tries = [];
  for (const k of [d, (d + 1) % 4, (d + 3) % 4, (d + 2) % 4]) { const a = [t.x + DX[k], t.z + DZ[k]], b = [a[0] + DX[k], a[1] + DZ[k]]; if (free(...a)) tries.push(free(...b) ? { x: b[0], z: b[1], k, far: 2 } : { x: a[0], z: a[1], k, far: 1 }); }
  const front = tries[0] && tries[0].k === d ? tries[0] : tries.find(s => s.far === 2) || tries[0]; return front && { x: front.x, z: front.z, dir: (front.k + 2) % 4 };
}
const jobs = [];
for (const f of list(c.floors)) {
  if (fl && !(f.id + ' ' + f.name).toLowerCase().includes(fl)) continue; const F = floorOf(f, D, goneFrom(c, f)), seen = new Set(), often = new Map(), shots = [];
  for (const t of F.tiles) {
    if (['start', 'mark', 'foes'].includes(t.l.kind)) continue; const says = calls(t.l, st, D); if (word && !says.toLowerCase().includes(word)) continue;
    if (known.has(key(f, t.l, t.x, t.z)) || seen.has(t.c) && (F.at(t.x - 1, t.z) === t.c || F.at(t.x, t.z - 1) === t.c)) continue; seen.add(t.c);
    const same = (often.get(says) || 0) + 1; often.set(says, same); if (same > 2 && !all && !word) continue;
    const s = spotFor(F, t, t.c); if (!s) { console.log('  nowhere to stand: ' + f.id + ' ' + t.x + ',' + t.z + ' ' + says); continue; }
    shots.push({ ...s, at: t.x + ',' + t.z, says, when: t.l.only ? when(t.l.only) : '' });
  }
  if (shots.length) jobs.push({ floor: f.id, name: f.name, fps: !!f.fps, shots });
}
if (!jobs.length) { console.log('Nothing new to look at in ' + act + (before.length ? '. --all shows what was there before too' : '')); process.exit(0); }

const site = await serve(game), browser = await browse3d(), cx = await browser.newContext({ viewport: { width: 400, height: 270 }, serviceWorkers: 'block' }), page = await cx.newPage();
page.on('pageerror', e => { if (!/serviceWorker/.test(e.message)) console.log('ERROR ' + String(e.stack || e).slice(0, 300)); });
await atHome(page, game); await page.goto(site.url); await page.waitForFunction(() => window.__game && __game.state === 'title');
await page.evaluate(async o => {
  const G = __game; await G.loadPacks(); const st = PT_STORIES.clean(await (await fetch('stories/' + o.id + '/story.json')).json()); st.start = o.act;
  for (const c of st.chapters) { c.events = []; c.attacks = false; delete c.card; delete c.intro; for (const f of c.floors) { f.fps = false; for (const l of Object.values(f.legend)) if (!o.goal && !o.flags.length) delete l.only; } }
  G.auto = true; await G.startStory(st, [{ name: 'Cap', race: 'terran', gender: 'f', look: 1, weapons: ['pistol', 'saber'], st: { mig: 12, aim: 12, agi: 12, vig: 12, wit: 12 }, cap: true }], null, '');
  if (o.goal) G.run.goal = o.goal; for (const f of o.flags) G.run.flags[f] = true;
}, { id, act, goal, flags });
for (const j of jobs) {
  const sheets = await page.evaluate(async j => {
    const G = __game, sleep = ms => new Promise(r => setTimeout(r, ms)), W = 400, H = 270, CAP = 44, N = 12, out = []; await G.gotoFloor(j.floor);
    const calm = async () => { for (let n = 0, t = performance.now(); n < 4 && performance.now() - t < 20000; n = Object.keys(G.charLoads).length || G.busy ? 0 : n + 1) await sleep(50); }; await calm();
    let cv, g, i = 0; for (const s of j.shots) {
      if (i % N === 0) { cv = document.createElement('canvas'); const left = Math.min(N, j.shots.length - i); cv.width = 3 * W; cv.height = Math.ceil(left / 3) * (H + CAP); g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); out.push(cv); }
      Object.assign(G.pos, { x: s.x, z: s.z, px: s.x * 4, pz: s.z * 4, dir: s.dir, yaw: -s.dir * Math.PI / 2 }); await G.step(0, 0).catch(() => {}); Object.assign(G.pos, { x: s.x, z: s.z, px: s.x * 4, pz: s.z * 4, dir: s.dir, yaw: -s.dir * Math.PI / 2 }); G.busy = false;
      await sleep(120); await calm(); const x = i % N % 3 * W, y = Math.floor(i % N / 3) * (H + CAP); const fov = G.wCam.fov; G.wCam.fov = 46; G.wCam.updateProjectionMatrix(); G.renderer.render(G.world, G.wCam); G.wCam.fov = fov; G.wCam.updateProjectionMatrix(); g.drawImage(G.renderer.domElement, x, y, W, H);
      g.fillStyle = '#111'; g.font = '13px sans-serif'; const words = ((i + 1) + '. ' + s.says).split(' '), lines = ['']; for (const w of words) { if (g.measureText(lines[lines.length - 1] + ' ' + w).width > W - 12) lines.push(''); lines[lines.length - 1] += ' ' + w; } lines.slice(0, 2).forEach((l, n) => g.fillText(l + (n === 1 && lines.length > 2 ? '…' : ''), x + 3, y + H + 16 + n * 17)); i++;
    }
    return out.map(c => c.toDataURL('image/jpeg', .82));
  }, j);
  console.log('\n' + j.floor + ', ' + j.name); sheets.forEach((d, n) => { const p = join(out, act + '-' + j.floor + '-' + (n + 1) + '.jpg'); writeFileSync(p, Buffer.from(d.split(',')[1], 'base64')); console.log('  ' + p + ': ' + (n * 12 + 1) + ' to ' + Math.min(j.shots.length, n * 12 + 12)); });
  j.shots.forEach((s, n) => console.log('  ' + (n + 1) + '. at ' + s.at + ': ' + s.says + (s.when ? '   (only there: ' + s.when + ')' : '')));
}
await browser.close(); site.close();
