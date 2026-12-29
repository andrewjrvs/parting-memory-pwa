// Checks that the saves of one playthrough are one entry under Saved games, with a history, and that none is lost.
//   node tools/test_history.mjs [PICTURES_FOLDER]        (needs playwright)
import { createRequire } from 'module';
const { serve, browse3d, atHome } = createRequire(import.meta.url)('./serve.js');
const out = process.argv[2], site = await serve(), browser = await browse3d();
const cx = await browser.newContext({ viewport: { width: 412, height: 800 }, deviceScaleFactor: out ? 2 : 1, serviceWorkers: 'block' }), page = await cx.newPage(), errors = [];
page.on('pageerror', e => errors.push(String(e.stack || e)));
await atHome(page); await page.goto(site.url); await page.waitForFunction(() => window.__game && __game.state === 'title');
let bad = 0; const check = (what, ok, more = '') => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + what + (ok ? '' : ' ' + more)); };
await page.evaluate(() => { const gl = __game.renderer.getContext(); for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) if (gl[n]) gl[n] = () => {}; });
const pause = ms => page.waitForTimeout(ms * 3), click = s => page.evaluate(s => document.querySelector(s).click(), s);
const cards = () => page.evaluate(() => [...document.querySelectorAll('#loadList .card')].map(c => ({ title: c.querySelector('b').textContent, sub: c.querySelector('small').textContent, keys: [...c.querySelectorAll('button')].map(b => b.getAttribute('aria-label') || b.textContent).join(' ') })));
// Presses a button of a card. What draws the list again is waited for.
const press = async (i, label) => {
  await page.evaluate(([i, l]) => { const c = window.pressed = document.querySelectorAll('#loadList .card')[i]; [...c.querySelectorAll('button')].find(b => (b.getAttribute('aria-label') || b.textContent).startsWith(l)).click(); }, [i, label]);
  if (/^(History|Really|Delete all)/.test(label)) await page.waitForFunction(() => !pressed.isConnected, null, { timeout: 15000 }); await pause(60); };
const saves = () => page.evaluate(async () => (await __game.DB.all('saves')).map(g => ({ id: g.id, credits: g.credits, play: g.play, when: g.when })));
const playing = () => page.waitForFunction(() => __game.state === 'explore' && !__game.busy, null, { timeout: 60000 }), credits = () => page.evaluate(() => __game.credits);
const list = async () => { await page.evaluate(() => __game.showTitle()); await click('#tLoad'); await pause(200); return cards(); };
const auto = n => page.evaluate(async n => { __game.credits = n; await __game.gotoFloor(__game.run.loc.id); }, n).then(() => pause(150));
const save = async (n, name) => { await page.evaluate(n => { __game.credits = n; }, n); await click('#menuBtn'); await click('#mSave'); await pause(250);
  if (name) { await page.fill('#saveAsName', name); await click('#saveAs button'); await pause(150); } const said = await page.textContent('#menuMsg'); await click('#mBack'); return said; };
const start = who => page.evaluate(async who => {
  const G = __game, st = await (await fetch('stories/builtin-port-titan/story.json')).json(); for (const c of st.chapters) { c.events = []; c.intro = ''; }
  G.auto = true; await G.startStory(st, [{ name: who, race: 'terran', gender: 'f', look: 1, weapons: ['pistol'], st: { mig: 12, aim: 14, agi: 12, vig: 14, wit: 12 } }]);
}, who).then(playing);
const shot = n => out ? page.screenshot({ path: `${out}/${n}.png` }) : null;

await start('Nova'); await save(100); check('a save can be named after it is made', (await save(200, 'Before the bay')).includes('Before the bay')); await auto(300);
let l = await list(); check('three saves of one run are one entry', l.length === 1 && /3 saves/.test(l[0].sub), JSON.stringify(l)); await shot('list');
await press(0, 'Load'); await playing(); check('Load opens the newest', await credits() === 300, String(await credits()));
await list(); await press(0, 'History'); l = await cards();
check('the history has all three, newest first', l.length === 3 && /^Autosave/.test(l[0].title) && /^Latest/.test(l[0].sub) && l[1].title === 'Before the bay', JSON.stringify(l)); await shot('history');
await page.goBack(); await pause(300); check('Back goes from the history to the list', (await cards()).length === 1 && await page.evaluate(() => !document.getElementById('loads').hidden));
await press(0, 'History'); await press(2, 'Load'); await playing(); check('an earlier save can be loaded', await credits() === 100);
await auto(110); let s = await saves(); check('playing on from it keeps the later autosave', s.length === 4 && s.some(g => g.credits === 300) && s.some(g => g.credits === 110), JSON.stringify(s));
await auto(120); s = await saves(); check('and has one autosave of its own', s.length === 4 && s.some(g => g.credits === 120), JSON.stringify(s));
await page.reload(); await page.waitForFunction(() => window.__game && __game.state === 'explore' && !__game.busy, null, { timeout: 60000 }); await auto(130);
s = await saves(); check('also after a refresh', s.length === 4 && s.some(g => g.credits === 130) && s.some(g => g.credits === 300), JSON.stringify(s));
await list(); await press(0, 'Load'); await playing(); check('the game that was played last is the newest', await credits() === 130);

await page.evaluate(() => __game.showTitle()); await start('Nova'); await auto(500); l = await list();
check('a new run of the same story and crew is an entry of its own', l.length === 2 && (await saves()).length === 5, JSON.stringify(l));
await press(0, 'Delete'); await press(0, 'Really'); l = await cards(); check('deleting one leaves the other', l.length === 1 && /4 saves/.test(l[0].sub), JSON.stringify(l));
await press(0, 'History'); await press(1, 'Delete'); await press(1, 'Really'); check('one save can be deleted from the history', (await cards()).length === 3 && (await saves()).length === 3);
await click('#loadBack'); await pause(250); await press(0, 'Delete'); await shot('delete'); check('deleting a run says how many saves go', /Delete all 3 saves/.test((await cards())[0].keys), JSON.stringify(await cards())); await press(0, 'Delete all'); check('and deletes them', !(await saves()).length);

// saves as they were before there were runs: no play or slot, and the autosave under the story's id
await start('Rex'); await save(10); await save(20); await auto(30);
await page.evaluate(async () => { const D = __game.DB; for (const g of await D.all('saves')) { await D.del('saves', g.id); delete g.play; delete g.slot; if (g.id.startsWith('auto-')) g.id = 'auto-' + g.story.id; await D.put('saves', g); } });
l = await list(); check('old saves of one story and captain are together', l.length === 1 && /3 saves/.test(l[0].sub), JSON.stringify(l));
await press(0, 'Load'); await playing(); check('the newest old save loads', await credits() === 30); await save(40); await auto(50); s = await saves();
l = await list(); check('new saves join them and none is written over', l.length === 1 && [10, 20, 30, 40, 50].every(n => s.some(g => g.credits === n)), JSON.stringify(s));

// a save that goes out as a zip and comes back
await page.evaluate(async () => { const G = __game, g = (await G.DB.all('saves')).find(g => g.credits === 20); const { zip } = await G.PTF.writeSave(g, async () => null, async () => null); await G.DB.del('saves', g.id); window.zipped = zip; });
await page.evaluate(() => { const t = new DataTransfer(); t.items.add(new File([zipped], 'a.zip')); const i = document.getElementById('gameFile'); i.files = t.files; i.dispatchEvent(new Event('change')); });
await page.waitForFunction(() => /^Added|not added/.test(document.getElementById('loadMsg').textContent)); l = await cards();
check('a downloaded save goes back into its history', l.length === 1 && /5 saves/.test(l[0].sub) && /in its history/.test(await page.textContent('#loadMsg')), JSON.stringify(l) + await page.textContent('#loadMsg'));
// moving to a newer version of the story, from the list and from the menu of the running game
await page.evaluate(async () => { const G = __game, st = JSON.parse(JSON.stringify((await G.DB.all('saves'))[0].story)); Object.assign(st, { version: 'newer', when: Date.now() }); await G.DB.put('stories', st); });
await list(); await shot('update'); await press(0, 'Update story'); await page.waitForFunction(() => /^Updated|not updated/.test(document.getElementById('loadMsg').textContent)); l = await cards();
check('a story update keeps the save from before in the history', l.length === 1 && /6 saves/.test(l[0].sub) && /^Updated/.test(await page.textContent('#loadMsg')), JSON.stringify(l) + await page.textContent('#loadMsg'));
await press(0, 'History'); l = await cards(); check('right under the updated one', / \(before the update\)$/.test(l[1].title) && !/Update/.test(l[0].keys), JSON.stringify(l));
await press(2, 'Load'); await playing(); await click('#menuBtn'); await page.waitForFunction(() => !document.getElementById('mStory').hidden); await click('#mStory');
// the library's version is newer still, so the menu fetches that one
await page.waitForFunction(() => document.getElementById('menu').hidden && __game.STORY.version && __game.STORY.version !== 'newer', null, { timeout: 15000 }); await playing(); l = await list();
check('and so does an update from the menu', l.length === 1 && /8 saves/.test(l[0].sub), JSON.stringify(l));
check('no errors on the page', !errors.length, errors.join('\n'));
await browser.close(); site.close(); console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
