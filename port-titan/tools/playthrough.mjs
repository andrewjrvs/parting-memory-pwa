// Plays a story by itself, from one act to the next, by going wherever the map draws its circle. It reports where it gets stuck and what breaks.
//   node tools/playthrough.mjs STORY [--from ACT] [--to ACT] [--crew 3] [--seed 1] [--say] [--fights]        (needs playwright)
// --to stops when that act begins. --crew is how many come along, the captain included. --seed picks other answers. --say prints what is said.
// --pick people,honesty takes the answers that add most to those values, and with --worst the ones that add least. A flag can be named there too.
// --fights leaves the fights as hard as they are, and tells how each went. Without it, one hit is enough for every enemy. Mini-games, shops and poker are passed over.
import { createRequire } from 'module';
const { GAME, serve, browse3d, atHome } = createRequire(import.meta.url)('./serve.js');
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args.splice(i, 2)[1]; }, has = n => { const i = args.indexOf('--' + n); if (i >= 0) args.splice(i, 1); return i >= 0; };
const say = has('say'), hard = has('fights'), from = opt('from', ''), to = opt('to', ''), crew = +opt('crew', 3), seed = +opt('seed', 1), pick = opt('pick', ''), worst = has('worst'), id = args[0], problems = [];
const site = await serve(GAME, { change: (p, b) => p === '/game/core.js' ? String(b).replace('tweens.push({t:0,dur,fn,res})', 'tweens.push({t:0,dur:dur*.04,fn,res})') : p === '/game/frame.js' ? String(b).replace('window.__game={', 'window.__game={cond,get goal(){return run&&run.goal;},chapterNow,habitRun,') : p === '/game/story.js' ? String(b).replace('async function runSteps(steps){', 'async function runSteps(steps){if(window.T&&T.saw)T.saw(steps.filter(s=>cond(s)));').replace("else if(s.t==='chapter'){", "else if(s.t==='chapter'){if(T.to===s.id){T.done='reached '+s.id;state='title';return;}") : b });
const browser = await browse3d(), cx = await browser.newContext({ viewport: { width: 412, height: 800 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), page = await cx.newPage();
page.on('pageerror', e => { if (!/serviceWorker/.test(e.message)) { problems.push(String(e.stack || e).slice(0, 500)); console.log('ERROR ' + String(e.stack || e).slice(0, 500)); } });
page.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/favicon|404/.test(t)) { problems.push(t.slice(0, 300)); console.log('ERROR ' + t.slice(0, 300)); } else if (t.startsWith('~')) console.log(t.slice(1)); });
await atHome(page, GAME); await page.goto(site.url); await page.waitForFunction(() => window.__game && __game.state === 'title');
const end = await page.evaluate(async o => {
  const G = __game, gl = G.renderer.getContext(), sleep = ms => new Promise(r => setTimeout(r, ms)); await G.loadPacks(); for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) if (gl[n]) gl[n] = () => {};
  const T = window.T = { to: o.to }, log = t => console.log('~' + t); let q = o.seed * 7919 % 2147483647; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647;
  T.saw = l => { G.choice = Math.floor(rnd() * 4);
    if (o.pick) for (const s of l) if (s.t === 'choice' && s.options.some(x => x.add || x.flag)) { const w = s.options.map(x => Object.entries(x.add || {}).reduce((a, [k, n]) => a + (o.pick.split(',').includes(k) ? n : 0), 0) * (o.worst ? -1 : 1) + (o.pick.split(',').includes(x.flag) ? 1000 : 0)); G.choice = w.indexOf(Math.max(...w)); break; }
    if (o.say) for (const s of l) if (s.t === 'say' || s.t === 'choice' || s.t === 'card') log('    [' + (s.title || 'card') + '] ' + String(s.text).replace(/\n+/g, ' / ')); for (const s of l) if (s.t === 'toast' && /error/i.test(s.title)) log('ERROR ' + s.title + s.text); };
  const st = PT_STORIES.clean(await (await fetch('stories/' + o.id + '/story.json')).json()), who = (name, race, gender, a, b) => ({ name, race, gender, look: 1, weapons: [a, b], st: { mig: 12, aim: 13, agi: 12, vig: 13, wit: 12 } });
  for (const k of ['minigames', 'pictures', 'models']) for (const m of st[k] || []) if (!m.key) m.key = 'a'.repeat(40);
  const team = [who('Cap', 'terran', 'f', 'rifle', 'saber'), who('Two', 'martian', 'm', 'pistols', 'knives'), who('Three', 'jovian', 'f', 'shotgun', 'sword'), who('Four', 'holo', 'm', 'rifle', 'medkit')].slice(0, o.crew); team[0].cap = true;
  G.auto = true; document.getElementById('teamAct').hidden = true; const going = G.startStory(st, team, null, o.from); going.catch(e => log('ERROR ' + (e.stack || e))); let goal = '', act = '', floor = '', stuck = 0, last = '', n = 0, t0 = performance.now(), calm = 0;
  const weak = setInterval(() => { if (!o.hard && G.state === 'combat') for (const u of G.units) if (!u.hero) u.hp = Math.min(u.hp, 1); if (!o.hard) for (const h of G.party) h.hp = h.max; if (G.state === 'shipfight') G.ship.hull = G.ship.max; 
    if (G.state === 'combat' && !fight) { fight = G.units.length && G.units.filter(u => !u.hero).map(u => u.kind).join(' '); if (o.hard) log('  fight: ' + fight); } if (G.state !== 'combat' && fight) { if (o.hard) log('  after: ' + G.party.map(h => h.hp + '/' + h.max).join(', ') + ' potions ' + G.inv.potions + ' level ' + G.inv.plevel); fight = 0; } }, 40); let fight = 0, landed = '', lands = 0;
  while (G.state !== 'won' && G.state !== 'over' && !T.done && performance.now() - t0 < 1500000) {
    await sleep(12); const c = G.chapterNow(); if (!c) continue; if (c.id !== act) { act = c.id; log('== ' + c.title + '   crew ' + G.party.map(h => h.name).join(' ') + ', level ' + G.inv.plevel + ', potions ' + G.inv.potions + ', hush ' + JSON.stringify(G.run.habit || null) + ' values ' + JSON.stringify(G.run.values)); }
    if (G.goal !== goal) { goal = G.goal; log('  goal ' + goal + '   (' + (G.map && G.map.id) + ')'); stuck = 0; }
    if (G.busy || !['explore', 'space'].includes(G.state)) { calm = 0; continue; } if (++calm < 2) continue;
    const s = G.spots(); if (!s.length) { if (++stuck > 120) { log('STUCK at goal ' + goal + ' on ' + (G.map && G.map.id) + ', nothing to go to. Flags: ' + Object.keys(G.run.flags).filter(k => G.run.flags[k]).join(' ')); break; } continue; }
    if (G.state === 'space') { const b = s[0]; log('  lands on ' + b.id); if (b.id + goal === landed) { if (++lands > 6) { log('STUCK at goal ' + goal + ': landing on ' + b.id + ' again and again'); break; } await sleep(200); } else { landed = b.id + goal; lands = 0; } G.ship.x = b.x; G.ship.z = b.z; await document.getElementById('landBtn').onclick(); continue; }
    const W = G.map.W, way = G.walkFrom(G.pos.x, G.pos.z), k = s[0][0], x = k % W, z = k / W | 0, key = G.map.id + ':' + k + ':' + goal; if (key === last) { if (++n > 14) { log('STUCK at goal ' + goal + ': ' + G.map.id + ' ' + x + ',' + z + ' ' + (G.map.data.grid[z][x]) + ' again and again. Flags: ' + Object.keys(G.run.flags).filter(f => G.run.flags[f]).join(' ')); break; } } else { last = key; n = 0; }
    let near = null; for (let d = 0; d < 4; d++) { const a = x + [0, 1, 0, -1][d], b = z + [-1, 0, 1, 0][d], m = b * W + a, w = way.get(m); if (w && !w.shut && (!G.map.props.get(m) || m === G.pos.z * W + G.pos.x) && !(G.map.enc.has(m))) if (!near || w.steps < near.s) near = { a, b, d: (d + 2) % 4, s: w.steps }; }
    if (!near) { log('STUCK: nowhere to stand beside ' + G.map.id + ' ' + x + ',' + z); break; }
    { const p = G.map.props.get(k); if (n && p && p.back != null) near = { a: x, b: z, d: p.back }; }        // a thing flat on a wall is looked at from its own square
    Object.assign(G.pos, { x: near.a, z: near.b, px: near.a * 4, pz: near.b * 4, dir: near.d, yaw: -near.d * Math.PI / 2 }); await G.step(1, 0);
  }
  clearInterval(weak); return { state: G.state, done: T.done, sec: Math.round((performance.now() - t0) / 1000), level: G.inv.plevel };
}, { id, from, to, crew, seed, say, hard, pick, worst }).catch(e => ({ broke: String(e).slice(0, 600) }));
console.log(JSON.stringify(end)); await browser.close(); site.close(); process.exit(problems.length || end.broke ? 1 : 0);
