// Walks through the whole game and reports what breaks: it opens every floor of every story and looks round from each start, then starts one fight of each
// kind, the ship fight, the arcade games, the viewer, a save and the menus.
//   node tools/test_floors.mjs [FOLDER] [--out FILE] [--same FILE] [--only WORD]        (needs playwright)
// FOLDER is the game's own folder (the default) or one that tools/pwa.py built. Nothing in it is changed.
// --out keeps what was counted on every floor. --same compares with a file kept before a change to the code: a floor must still hold the same things. It may be built
// from fewer shapes than before, but not from many more.
// --only runs the parts with WORD in their name, such as gala, nine-decks or fights.
import { createRequire } from 'module';
import { readFile, writeFile } from 'fs/promises';
import { join } from 'path';
const { GAME, serve, browse3d, atHome } = createRequire(import.meta.url)('./serve.js');
const args = process.argv.slice(2), opt = n => { const i = args.indexOf('--' + n); return i < 0 ? '' : args.splice(i, 2)[1]; };
const out = opt('out'), same = opt('same'), only = opt('only'), root = args[0] || GAME;
const site = await serve(root), home = site.url, browser = await browse3d();
const problems = [], counts = {};

async function open(name) {
  const cx = await browser.newContext({ viewport: { width: 412, height: 800 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), page = await cx.newPage();
  page.on('pageerror', e => { if (!/serviceWorker/.test(e.message)) problems.push(name + ': ' + String(e.stack || e).slice(0, 400)); });
  page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) problems.push(name + ': ' + m.text().slice(0, 400)); });
  await atHome(page, root);
  await page.goto(home); await page.waitForFunction(() => window.__game && __game.state === 'title');
  await page.evaluate(async () => {
    const G = __game, gl = G.renderer.getContext(); await G.loadPacks();
    // nothing is drawn, so that this runs quickly without a graphics chip. Everything up to the drawing itself still happens
    for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) if (gl[n]) gl[n] = () => {};
    const sleep = ms => new Promise(r => setTimeout(r, ms)), T = window.T = { sleep, until: async (f, ms, what) => { const t = performance.now(); while (!f()) { if (performance.now() - t > ms) throw new Error('waited too long for ' + what); await sleep(30); } } };
    T.settled = async () => { let calm = 0; await T.until(() => { calm = Object.keys(G.charLoads).length || G.busy ? 0 : calm + 1; return calm > 5; }, 60000, 'the models'); };
    T.crew = [['A', 'terran', 'f', 1, 'rifle', 'saber'], ['B', 'martian', 'm', 3, 'pistols', 'knives'], ['C', 'jovian', 'f', 2, 'launcher', 'sword'], ['D', 'holo', 'm', 0, 'shotgun', 'medkit']].map(([name, race, gender, look, a, b]) => ({ name, race, gender, look, weapons: [a, b], st: { mig: 14, aim: 14, agi: 12, vig: 14, wit: 12 } }));
    // the story without its events, so that every floor can be opened in turn
    T.begin = async (id, act, events) => { const st = await (await fetch('stories/' + id + '/story.json')).json(); if (act) st.start = act; for (const c of st.chapters) { c.events = events || []; c.attacks = false; } G.auto = true; G.choice = 0; await G.startStory(st, T.crew.slice(0, st.maxCrew || 4), null, ''); return st; };
  });
  return { page, cx };
}

async function floorsOf(id, act, floors) {
  const name = id + ' ' + act, { page, cx } = await open(name);
  try {
    await page.evaluate(([id, act]) => T.begin(id, act), [id, act]);
    for (const f of floors) {
      const r = await page.evaluate(async f => {
        const G = __game; G.auto = true; if (G.map && G.map.data && G.map.data.id !== f || !G.map || G.state !== 'explore') await G.gotoFloor(f);
        G.auto = !G.map.data.fps; if (G.map.data.fps) await G.gotoFloor(f); await T.settled();
        // furniture loads by itself, and is counted once nothing more comes
        for (let was = -1, now = 0, k = 0; was !== now && k < 20; k++) { was = now; await T.sleep(150); now = 0; G.world.traverse(o => { now += o.isMesh ? 1 : 0; }); }
        const n = {}, count = k => { n[k] = (n[k] || 0) + 1; }; for (const p of G.map.props.values()) count(p.place || p.type); n.enemies = G.map.enc.size;
        n.shapes = 0; const calls = []; let lights = 0; G.world.traverse(o => { if (o.isLight) lights++; else if (o.isMesh && !o.isSkinnedMesh) n.shapes++; }); n.lights = lights;
        if (!G.fp) for (let i = 0; i < 4; i++) { await G.step(0, 0).catch(() => {}); G.pos.yaw = -i * Math.PI / 2; await T.sleep(60); calls.push(G.renderer.info.render.calls); }
        else await T.sleep(300);
        // what settle() has called still must not have moved since
        let moved = ''; const m = new THREE.Matrix4(); G.world.traverse(o => { if (o.matrixAutoUpdate || moved) return; m.compose(o.position, o.quaternion, o.scale); if (m.elements.some((v, i) => Math.abs(v - o.matrix.elements[i]) > 1e-4)) { const own = []; for (let q = o; q && q !== G.world; q = q.parent) for (const p of G.map.props.values()) if (p.mesh === q) own.push(p.place || p.type); moved = own.join() || o.type; } });
        return { n, calls, bad: moved ? 'something moves that is settled: ' + moved : G.state !== 'explore' ? 'the floor did not open: ' + G.state : G.map.data.fps && !G.fp ? 'first person did not start' : '' };
      }, f).catch(e => ({ bad: String(e.message).slice(0, 300) }));
      counts[id + ':' + act + ':' + f] = r.n; if (r.bad) problems.push(name + ' ' + f + ': ' + r.bad); console.log((r.bad ? 'BAD ' : 'ok  ') + id + ' ' + act + ' ' + f + '  draw calls ' + (r.calls || []).join(' '));
    }
  } catch (e) { problems.push(name + ': ' + String(e.message).slice(0, 300)); }
  await cx.close();
}

// Each check runs in a game of its own floor. It throws if something is wrong.
const CHECKS = {
  ...Object.fromEntries([0, 1, 2].map(part => ['fights with every enemy, part ' + (part + 1), new Function('return (async () => { const part = ' + part + ';' + `
    const G = __game, k = Object.keys(PT_DATA.FOES).filter((_, i) => i % 3 === part); await T.begin('brotherhood'); G.auto = true;
    for (let i = 0; i < k.length; i += 5) {
      G.party.forEach(h => { h.hp = h.max = h.mx = 9e5; });
      // everyone gets a turn or two, and then one hit is enough
      const weak = setTimeout(() => { for (const u of G.units) if (!u.hero) u.hp = Math.min(u.hp, 1); }, 5000);
      await G.battle(k.slice(i, i + 5), 'Test ' + i); clearTimeout(weak); if (G.state !== 'explore') throw new Error('a fight with ' + k.slice(i, i + 5) + ' ended in ' + G.state);
    }` + '})()')])),
  'fist fight, grenades and a level': async () => { const G = __game; await T.begin('brotherhood'); G.party.forEach(h => { h.hp = h.max = 900; }); await G.battle(['brawler', 'trooper'], 'Fists', undefined, true); G.grenades = 5; const l = G.inv.plevel; G.addXp(400); if (G.inv.plevel <= l) throw new Error('no new level'); await G.battle(['drone', 'drone', 'trooper'], 'Again'); },
  // everyone who is drawn lighter must still be drawn: with a material per group, a shape without groups shows nothing
  'holos far away in a fight': async () => { const G = __game, was = T.crew; T.crew = [['f', 1], ['f', 2], ['m', 1], ['m', 3]].map(([gender, look], i) => Object.assign({}, was[3], { name: 'H' + i, gender, look })); await T.begin('brotherhood'); G.auto = false; G.party.forEach(h => { h.hp = h.max = 900; }); await T.settled(); G.battle(['trooper'], 'Far');
    await T.until(() => G.state === 'combat', 20000, 'the fight'); G.setZoom(0); const far = h => { const a = []; h.g.traverse(o => { if (o.isSkinnedMesh) a.push(o); }); return a; };
    await T.until(() => G.party.every(h => G.mixers.some(x => x.far && h.g.getObjectById(x.g.id))), 30000, 'the lighter shapes');
    for (const h of G.party) for (const o of far(h)) { const g = o.geometry, n = g.index.count; if (Array.isArray(o.material) && !o.material.every((_, i) => g.groups.some(x => x.materialIndex === i && x.start === 0 && x.count === n))) throw new Error(h.gender + h.look + ' is not drawn from far away'); } },
  // the map shows what has been on the screen with nothing in front of it, and no more
  'what the crew sees goes on the map': async () => { const G = __game, need = (ok, what) => { if (!ok) throw new Error(what); }, at = (x, z) => G.map.seen[z * G.map.W + x], real = window.fetch, press = code => window.dispatchEvent(new KeyboardEvent('keydown', { code, key: code, bubbles: true }));
    const grid = ['#############', '#S....D....##', '#...#.#....##', '#.s.#.###.###', '#...#.#....##', '#...#.#....##', '#############'], legend = { S: { kind: 'start', dir: 1 }, D: { kind: 'door', name: 'A door' }, s: { kind: 'prop', look: 'scenery', place: 'shelves', dir: 2 } };
    for (const fps of [false, true]) { window.fetch = async (u, o) => { const r = await real(u, o); if (!/brotherhood.story\.json/.test(u)) return r; const st = await r.json(), f = st.chapters[0].floors[0]; for (const k of Object.keys(f)) if (!['id', 'name'].includes(k)) delete f[k]; Object.assign(f, { grid, legend, fps }); return { ok: true, json: async () => st }; };
      const st = await T.begin('brotherhood').finally(() => { window.fetch = real; }), how = fps ? ' in first person' : ''; if (G.map.data.id !== st.chapters[0].floors[0].id) await G.gotoFloor(st.chapters[0].floors[0].id); G.auto = !fps; if (fps) await G.gotoFloor(G.map.data.id); await T.settled(); if (fps) await T.until(() => G.fp && G.fp.loaded, 60000, 'first person');
      await T.sleep(300); need(at(5, 1) && at(6, 1), 'the door at the end of the hall is not on the map' + how); need(!at(7, 1) && !at(8, 1), 'the map shows what is behind a shut door' + how); need(!at(5, 4), 'the map shows what is round the corner' + how); need(!at(1, 5), 'the map shows what is behind the crew' + how);
      if (fps) { G.fp.yaw = -Math.PI; await T.sleep(600); } else { G.busy = false; press('KeyD'); await T.until(() => !G.busy && G.pos.dir === 2, 9000, 'the turn'); } need(at(1, 5), 'a turn shows nothing new' + how);
      const k = 1 * G.map.W + 6; G.map.props.get(k).locked = false; if (fps) { G.fp.yaw = -Math.PI / 2; await T.sleep(600); } else { G.busy = false; press('KeyA'); await T.until(() => !G.busy && G.pos.dir === 1, 9000, 'the turn back'); } need(!at(8, 1), 'the door lets the crew see through' + how);
      await G.interact(G.map.props.get(k), k); await T.sleep(600); need(at(8, 1) && at(10, 1), 'an open door shows nothing' + how); G.showTitle(); } },
  // in front of a free seat there is a button, the view goes to the seat and turns, and afterwards everything is as it was
  'sitting down': async () => { const G = __game, need = (ok, what) => { if (!ok) throw new Error(what); }, real = window.fetch, press = code => window.dispatchEvent(new KeyboardEvent('keydown', { code, key: code, bubbles: true })), some = n => Array.from({ length: n }, () => ({ race: 'terran', gender: 'f', figure: 1 }));
    const grid = ['#######', '#.....#', '#..T..#', '#..S..#', '#.....#', '#######'], k = 2 * 7 + 3, at = (x, z) => Math.hypot(G.wCam.position.x - x, G.wCam.position.z - z) < .1;
    for (const fps of [false, true]) for (const [what, thing, x, z, yaw] of [['a bench that faces the crew', { look: 'scenery', place: 'seat', dir: 2 }, 12, 7.7, Math.PI], ['a bench that faces right', { look: 'scenery', place: 'seat', dir: 1 }, 11.7, 8.85, -Math.PI / 2],
      ['a table with one free chair', { look: 'person', race: 'terran', gender: 'm', figure: 1, place: 'foodtable', dir: 2, with: some(2) }, 12, 9.05, 0], ['a full table', { look: 'person', race: 'terran', gender: 'm', figure: 1, place: 'foodtable', dir: 2, with: some(3) }], ['a plant', { look: 'scenery', place: 'plant', dir: 2 }]]) {
      const how = what + (fps ? ' in first person' : ''); window.fetch = async (u, o) => { const r = await real(u, o); if (!/brotherhood.story\.json/.test(u)) return r; const st = await r.json(), f = st.chapters[0].floors[0]; for (const k of Object.keys(f)) if (!['id', 'name'].includes(k)) delete f[k]; Object.assign(f, { grid, legend: { S: { kind: 'start', dir: 0 }, T: { kind: 'prop', ...thing } }, fps }); return { ok: true, json: async () => st }; };
      const st = await T.begin('brotherhood').finally(() => { window.fetch = real; }); G.auto = false; if (G.map.data.id !== st.chapters[0].floors[0].id || fps) await G.gotoFloor(st.chapters[0].floors[0].id); await T.settled(); if (fps) await T.until(() => G.fp && G.fp.loaded, 60000, 'first person'); G.busy = false; await T.sleep(400);
      const button = document.getElementById(fps ? 'fpSit' : 'sitBtn'), was = JSON.stringify([G.pos, fps && [G.fp.x, G.fp.z, G.fp.yaw]]); need(button.hidden === (x == null), (x == null ? 'there is a button for ' : 'there is no button for ') + how); if (x == null) { press('KeyX'); need(!G.SIT.at, 'the crew sits on ' + how); G.showTitle(); continue; }
      press('KeyX'); await T.until(() => G.SIT.at && G.SIT.at.done, 9000, 'sitting on ' + how); await T.sleep(200); need(at(x, z) && G.wCam.position.y < 1.7, 'the view is not on the seat of ' + how + ': ' + G.wCam.position.toArray().map(v => v.toFixed(2))); need(Math.cos(G.wCam.rotation.y - yaw) > .99, 'the view looks the wrong way from ' + how);
      const y = G.SIT.at.yaw; press('ArrowLeft'); await T.sleep(400); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowLeft' })); need(G.SIT.at.yaw > y + .1, 'the view does not turn on ' + how); await T.sleep(300); need(at(x, z), 'the view left the seat of ' + how);
      press('KeyX'); await T.until(() => !G.SIT.at && !G.busy, 9000, 'standing up from ' + how); await T.sleep(200); need(JSON.stringify([G.pos, fps && [G.fp.x, G.fp.z, G.fp.yaw]]) === was, 'the crew is somewhere else after ' + how); G.showTitle(); } },
  'the map of a place is kept': async () => { const G = __game, st = await T.begin('long-way-up', 'act1'), sum = () => G.map.seen.reduce((a, b) => a + b, 0), need = (what, n) => { if (sum() < n) throw new Error(what + ': ' + sum() + ' tiles are on the map, and there were ' + n); };
    await G.gotoFloor('town'); const few = sum(); G.map.seen.fill(1, 0, 900); const all = sum(); if (few >= all) throw new Error('the town was known from the start');
    await G.gotoFloor('flat'); await G.gotoFloor('town'); need('after a visit to another floor', all); await G.gotoFloor('night'); need('the town by night', all); G.map.seen.fill(1, 900, 1000); await G.gotoFloor('town'); need('what was seen by night', all + 50);
    const now = sum(); await G.startChapter('act2'); await G.gotoFloor('town'); need('in the next act', now); await G.gotoFloor('hall'); if (sum() > 400) throw new Error('a place that is new is on the map');
    let s = JSON.parse(JSON.stringify(G.snapshot('g1', 'Test'))); G.showTitle(); G.applySave(s); await G.gotoFloor('town'); need('after loading', now);
    s = PT_UPDATE.rebase(JSON.parse(JSON.stringify(G.snapshot('g1', 'Test'))), st, { past: PT_DATA.PAST }); G.showTitle(); G.applySave(s); need('after a story update', now); await G.startChapter('act3'); await G.gotoFloor('town'); need('an act after the update', now); },
  'fight by hand': async () => { const G = __game; await T.begin('brotherhood'); G.auto = false; G.party.forEach(h => { h.hp = h.max = 900; }); let over = false; G.battle(['drone', 'mole'], 'By hand').then(() => { over = true; }); setTimeout(() => { for (const u of G.units) if (!u.hero) u.hp = Math.min(u.hp, 1); }, 9000);
    await T.until(() => { if (over) return true; if (G.state === 'combat' && G.cur && G.cur.hero) { const t = [...G.targets][0]; if (t != null && !G.acted) G.tapCell(t % 32, t / 32 | 0); else document.getElementById('endBtn').click(); G.auto = true; } return false; }, 60000, 'the fight'); },
  'an empty first weapon, on the grid and in first person': async () => { const G = __game, need = (ok, what) => { if (!ok) throw new Error(what); }, $ = id => document.getElementById(id); await T.begin('brotherhood');
    const pick = (id, v) => { $(id).value = v; $(id).onchange({ target: $(id) }); }, a = G.party[0]; G.openSheet(0); const first = a.weapons[0]; pick('shW', ''); need(a.weapons[0] === null && a.weapon === 'fists' && a.bare && a.rng === 1 && G.stash.includes(first), 'the first slot is not empty');
    need(/fists/.test($('shD').textContent), 'the sheet says ' + $('shD').textContent); pick('shW', first); need(a.weapon === first && !a.bare && !G.stash.includes(first), 'the weapon did not come back'); pick('shW', ''); $('shClose').click();
    const [, b, c, d] = G.party; b.weapons = [null, null]; b.wi = 0; b.weapon = 'fists'; c.weapons = [null, 'knuckles']; c.wi = 0; c.weapon = 'fists'; d.weapons = [null, null]; d.wi = 0; d.weapon = 'fists'; G.party.forEach(h => { h.hp = h.max = h.mx = 900; });
    // saved and read again, and saves with the old mode
    const read = o => { const g = JSON.parse(JSON.stringify(G.snapshot('t', 't'))); return G.hydrate(Object.assign(g.party[0], o)); }, now = h => [h.weapons.join('+'), h.weapon, h.bare].join(); for (const [o, want] of [[{}, '+' + a.weapons[1] + ',fists,true'], [{ weapons: undefined }, 'pistol+,pistol,false'],
      [{ weapons: ['pistol', 'knuckles'], fists: true }, 'pistol+knuckles,knuckles,true'], [{ weapons: ['rifle', null], fists: true }, '+rifle,fists,true'], [{ weapons: ['rifle', 'sword'], fists: true }, 'rifle+sword,rifle,false']]) need(now(read(o)) === want, 'read as ' + now(read(o)) + ' and not ' + want);
    G.auto = false; G.grenades = 9; let over = false, hits = 0; const seen = new Set(); G.battle(['drone', 'trooper'], 'Fists').then(() => { over = true; }); await T.until(() => G.state === 'combat' && G.cur, 60000, 'the fight'); need(G.party.every(h => h.bare && h.rng === 1), 'somebody has a weapon in hand');
    // the first one swaps to the second weapon and back, and then punches an enemy who is put beside them. The others only wait
    let foe = null; await T.until(() => { if (over) return true; if (foe && foe.hp < 500) hits = 1; const u = G.cur; if (G.state !== 'combat' || !u || !u.sk || u.auto || G.targets === null) return false; const s = $('swapBtn'); need(!$('grenBtn').hidden, 'no grenades');
      if (u !== a) { need(s.hidden, 'a swap to nothing'); seen.add(u); } else if (!foe) { foe = G.units.find(e => !e.hero); foe.hp = foe.max = 500; foe.x = a.x; foe.z = a.z - 1; need(!s.hidden, 'no way to the second weapon'); s.click(); need(!a.bare && a.weapon === a.weapons[1] && s.textContent === 'Use fists', 'no swap: ' + s.textContent);
        s.click(); need(a.bare && a.weapon === 'fists', 'no swap back'); need(G.targets.has(foe.z * 32 + foe.x), 'nobody to punch'); G.tapCell(foe.x, foe.z); return false; } else if (!hits) return false;
      if (hits && seen.size > 1) for (const e of G.units) if (!e.hero) { e.hp = 0; e.dead = true; } $('endBtn').click(); return false; }, 60000, 'the end of the fight');
    need(hits && a.weapon === 'fists' && a.bare, 'after the fight: ' + hits + ' ' + a.weapon);
    G.showTitle(); const st = await T.begin('nine-decks'), ch = st.chapters.find(c => c.floors.some(f => f.fps)); G.STORY.weapons = ''; G.party.forEach(h => { h.weapons = [null, 'rifle']; h.wi = 0; h.weapon = 'fists'; }); G.auto = false; await G.gotoFloor(ch.floors.find(f => f.fps).id);
    await T.until(() => G.fp && G.fp.loaded, 60000, 'first person'); await T.sleep(300); need(G.fp.arms.join() === 'fists,rifle' && G.fp.h.weapon === 'fists' && !$('fpGren').hidden, 'first person has ' + G.fp.arms); },
  'brass knuckles, in hand and with an empty first weapon': async () => { const G = __game, need = (ok, what) => { if (!ok) throw new Error(what); }; await T.begin('brotherhood'); const [a, b, c, d] = G.party; for (const h of G.party) { h.weapons = ['pistol', 'knuckles']; h.wi = 0; h.weapon = 'pistol'; h.hp = h.max = h.mx = 900; }
    b.wi = 1; b.weapon = 'knuckles'; c.weapons = [null, 'knuckles']; c.weapon = 'fists'; d.weapons = [null, null]; d.weapon = 'fists'; G.auto = false; let over = false; G.battle(['brawler', 'trooper'], 'Knuckles').then(() => { over = true; }); const rings = h => { let n = 0; h.g.traverse(o => { if (o.geometry && o.geometry.type === 'TorusGeometry' && o.parent.visible) n++; }); return n; };
    await T.until(() => G.state === 'combat' && G.cur && G.cur.sk && !G.cur.auto, 60000, 'a turn'); await T.sleep(300);
    need(!a.bare && a.rng > 1 && b.bare && b.rng === 1 && c.bare && d.bare, 'the wrong hands are empty'); need(rings(a) === 0 && rings(b) === 8 && rings(c) === 8 && rings(d) === 0, 'rings: ' + G.party.map(rings));
    const worn = c.dbonus; c.weapons = [null, null]; G.derive(c); need(worn - c.dbonus === 3, 'they add ' + (worn - c.dbonus)); c.weapons = [null, 'knuckles']; G.derive(c);
    // swapping to them and back
    let tried = false, bareSeen = false; await T.until(() => { if (over) return true; const u = G.cur; if (G.state !== 'combat' || !u || !u.sk || u.auto) return false; const s = document.getElementById('swapBtn'); if (u === b && !tried) { tried = true; need(!s.hidden, 'no way back to the pistol'); s.click(); need(!b.bare && b.rng > 1 && rings(b) === 0, 'still fists after the swap'); s.click(); need(b.bare && b.rng === 1 && rings(b) === 8, 'not fists after the swap'); }
      if (u === c) need(s.hidden, 'fists can swap to knuckles that are on'); if (u === c) bareSeen = true; if (tried && bareSeen) for (const e of G.units) if (!e.hero) { e.hp = 0; e.dead = true; } document.getElementById('endBtn').click(); return false; }, 60000, 'the end'); need(tried, 'nobody swapped'); need(b.bare && b.weapon === 'knuckles', 'the choice is lost'); },
  'ship fight': async () => { const G = __game; await T.begin('brotherhood'); G.enterSpace(); G.auto = true; for (const k of ['gunboat', 'raider-martian']) { const i = Object.keys(G.ENEMIES).find(x => G.ENEMIES[x].ship === k); if (i == null) throw new Error('no ' + k); G.ship.hull = G.ship.max = 900; await G.shipFight(Array.isArray(G.ENEMIES) ? +i : i); if (!['space', 'explore'].includes(G.state)) throw new Error('ended in ' + G.state); } },
  'crew aboard the ship': async () => { const G = __game, six = ['E', 'F'].map((name, i) => Object.assign({}, T.crew[i], { name })), seen = new Set(); await T.begin('brotherhood'); const all = G.party.concat(JSON.parse(JSON.stringify(G.party.slice(1, 3).map(({ mesh, ...h }) => h))).map((h, i) => Object.assign(h, { name: six[i].name })));
    const visit = async (ship, n, hurt) => { G.setCraft(ship); G.party.splice(0, 9, ...all.slice(0, n)); G.party.forEach((h, i) => { h.hp = i === 1 && hurt ? 0 : h.max; }); G.enterSpace(); G.busy = false; document.getElementById('shipBtn').click(); await T.until(() => G.state === 'explore' && !G.busy, 9000, 'the ' + ship);
      const at = [...G.map.props].filter(([, p]) => p.type === 'person'), who = at.flatMap(([, p]) => [p, ...p.with].map(w => w.crew.name)), what = ship + ' with ' + n + ': ';
      if (who.slice().sort().join() !== G.party.filter(h => !h.cap).map(h => h.name).sort().join()) throw new Error(what + 'aboard are ' + who); if (hurt && !at.some(([, p]) => p.asleep && p.crew.name === G.party[1].name)) throw new Error(what + 'the wounded one is not in bed');
      // every free tile can still be walked to, and so can the tiles beside each of the crew
      const way = G.walkFrom(G.pos.x, G.pos.z); G.map.g.forEach((r, z) => r.forEach((v, x) => { const k = z * G.map.W + x; if (v === 0 && !way.has(k)) throw new Error(what + 'nobody can get to ' + x + ', ' + z); }));
      for (const [k, p] of at) { seen.add(ship + ' ' + p.place); if (p.place === 'helm') continue; await G.interact(p, k); if (!document.getElementById('toast').textContent.includes(p.crew.name)) throw new Error(what + p.place + ' says nothing'); }
      if (JSON.stringify(G.snapshot('g1', 'Test')).includes('"says"')) throw new Error(what + 'they are in the save'); return at; };
    const plans = Object.entries(PT_DATA.CRAFT).map(([k, c]) => { const d = PT_DATA[c.deck]; if (!d) throw new Error(k + ' has no deck'); return d.grid.join('\n').replace(/[^#~\n]/g, '.'); }); if (new Set(plans).size < plans.length) throw new Error('two ships share a floor plan');
    for (const ship of Object.keys(PT_DATA.CRAFT)) for (const [n, hurt] of [[1], [2, true], [4], [6], [6, true]]) await visit(ship, n, hurt);
    // the other end of the bigger ship and back: whoever was sent away is drawn again
    await T.settled(); const go = async (x, z) => { Object.assign(G.pos, { x, z, px: x * 4, pz: z * 4 }); await G.step(0, 0).catch(() => {}); G.reveal && G.reveal(); await T.sleep(300); }; await go(3, 5); await go(29, 5); await T.settled(); await T.sleep(300); for (const p of G.map.props.values()) if (p.type === 'person' && p.mesh.userData.out && !p.mesh.userData.away) throw new Error(p.crew.name + ' did not come back'); document.getElementById('leaveBtn').click(); await T.until(() => G.state === 'space' && !G.busy, 9000, 'the controls'); console.log([...seen].join(', ')); },
  'blockade, arcade and poker': async () => { const G = __game, click = async (sel, re) => { await T.until(() => [...document.querySelectorAll(sel)].some(b => re.test(b.textContent) && b.offsetParent), 9000, 'the button ' + re); await T.sleep(400); [...document.querySelectorAll(sel)].find(b => re.test(b.textContent) && b.offsetParent).click(); };
    const hidden = async what => { let n = 0; for (const x of G.mixers) { if (x.t) continue; const u = x.mixer.update; x.t = 1; x.mixer.update = function (t) { n++; return u.call(this, t); }; } await T.sleep(400); if (n) throw new Error(n + ' updates of people behind ' + what); };
    await T.begin('brotherhood', 'act2'); G.auto = true; await G.gotoFloor('arcade'); await T.settled(); G.auto = false;
    const at = [...G.map.props].find(([, p]) => p.type === 'scenery' && /^arcade/.test(p.place || '')); let done = false; G.interact(at[1], at[0]).then(() => { done = true; }); await click('#story button', /^Play/); await T.until(() => G.state === 'arcade', 9000, 'the arcade'); await T.sleep(500); await hidden('the arcade'); PT_ARCADE.leave(); await T.until(() => done, 9000, 'the way out of the arcade'); G.busy = false;
    G.auto = true; await G.gotoFloor('promenade'); await T.settled(); G.auto = false; G.credits = 500; done = false; G.runPoker({ at: 'L', title: 'Poker', names: ['X'], stakes: ['50'] }).then(() => { done = true; }); await click('#story button', /^Sit down/); await T.until(() => G.state === 'arcade', 9000, 'poker'); await T.sleep(1500); await T.until(() => { const p = document.querySelector('#pk-pop'), b = p && !p.hidden && [...document.querySelectorAll('#pk-btns button')].find(x => /^Fold/.test(x.textContent)); if (b) b.click(); else PT_POKER.back(); return done; }, 15000, 'the way out of poker');
    G.busy = false; done = false; G.runBlockade({ title: 'Flagship' }).then(() => { done = true; }); await T.until(() => G.state === 'blockade', 15000, 'the blockade'); await T.sleep(400); PT_BLOCKADE.test.step(.03); PT_BLOCKADE.close(); },
  'first person defense and duel': async () => { const G = __game, st = await T.begin('brotherhood'); const ev = await (await fetch('stories/brotherhood/story.json')).json(); let d = null, u = null, act = null; for (const c of ev.chapters) for (const e of c.events) for (const s of e.do || []) { if (s.t === 'defend' && !d) { d = s; act = c.id; } if (s.t === 'duel' && !u) u = [s, c.id, e.floor]; }
    for (const [s, a, run] of [[d, act, x => G.defend(x)], [u[0], u[1], x => G.fpDuel(x)]]) { await T.begin('brotherhood', a); const f = s.floor || u[2]; if (f) await G.gotoFloor(f); await T.settled(); G.auto = false; let over = false; run(Object.assign({}, s, { waves: [['trooper', 'drone']] })).then(() => { over = true; });
      await T.until(() => { const b = document.querySelector('#story:not([hidden]) button'); if (b) b.click(); return G.state === 'fps' && G.fp; }, 30000, s.t); await T.sleep(6500); if (!G.fp.foes.length) throw new Error('nobody came in ' + s.t); G.fp.h.hp = 900; G.showTitle(); } },
  'editor data, crew screen, viewer and saves': async () => { const G = __game; G.showCreate(); await T.sleep(1500); G.showTitle(); await T.begin('brotherhood'); G.auto = true; const s = JSON.parse(JSON.stringify(G.snapshot('g1', 'Test'))); G.openViewer(); await T.until(() => G.VW.list.length > 100 && G.VW.b, 20000, 'the viewer'); G.VW.done(); G.showTitle(); G.applySave(s); if (G.state !== 'explore' || G.party.length !== 4) throw new Error('the save did not load'); G.openSkills && G.openSkills(0); await T.sleep(300);
    for (const id of ['tSet', 'tLoad', 'tNew']) { G.showTitle(); document.getElementById(id).click(); await T.sleep(300); } const l = PTF_ok(); if (l) throw new Error(l); function PTF_ok() { return document.querySelectorAll('#stories .card').length ? '' : 'no story in the list'; } },
};
async function check(name) {
  const { page, cx } = await open(name); let bad = '';
  try { await page.evaluate(CHECKS[name]); } catch (e) { bad = String(e.message).slice(0, 400); problems.push(name + ': ' + bad); }
  console.log((bad ? 'BAD ' : 'ok  ') + name); await cx.close();
}

const jobs = [];
for (const s of JSON.parse(await readFile(join(root, 'stories/library.json'), 'utf8')).stories) for (const c of JSON.parse(await readFile(join(root, 'stories', s.id, 'story.json'), 'utf8')).chapters) {
  const l = (c.floors || []).map(f => f.id).filter(f => !only || (s.id + ' ' + c.id + ' ' + f).includes(only)); for (let i = 0; i < l.length; i += 7) jobs.push(() => floorsOf(s.id, c.id, l.slice(i, i + 7))); }
for (const n of Object.keys(CHECKS)) if (!only || n.includes(only)) jobs.push(() => check(n));
await Promise.all([1, 2, 3].map(async () => { while (jobs.length) await jobs.shift()(); }));
await browser.close(); site.close();
if (out) await writeFile(out, JSON.stringify(counts, null, 1));
if (same) { const was = JSON.parse(await readFile(same, 'utf8')); for (const f in counts) if (was[f]) for (const k of new Set([...Object.keys(was[f]), ...Object.keys(counts[f] || {})])) if (k === 'shapes' ? counts[f] && counts[f][k] > was[f][k] + 20 : (was[f][k] || 0) !== ((counts[f] || {})[k] || 0)) problems.push(f + ': ' + k + ' was ' + (was[f][k] || 0) + ' and is ' + ((counts[f] || {})[k] || 0)); }
console.log(problems.length ? '\n' + problems.length + ' problems:\n' + [...new Set(problems)].join('\n') : '\nEverything opened without an error.');
process.exit(problems.length ? 1 : 0);
