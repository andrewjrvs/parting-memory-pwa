// Checks on a touch screen that the tap which walks the crew into something does not also press a button of the screen that opens under the finger.
//   node tools/test_taps.mjs        (needs playwright)
import { createRequire } from 'module';
const { serve, browse3d, atHome } = createRequire(import.meta.url)('./serve.js');
const site = await serve(), browser = await browse3d();
const cx = await browser.newContext({ viewport: { width: 412, height: 800 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), page = await cx.newPage(), errors = [];
page.on('pageerror', e => errors.push(String(e.stack || e)));
await atHome(page); await page.goto(site.url); await page.waitForFunction(() => window.__game && __game.state === 'title');
let bad = 0; const check = (what, ok, more = '') => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + what + (ok ? '' : ' ' + more)); };
const pause = ms => page.waitForTimeout(ms), cdp = await cx.newCDPSession(page);
const down = p => cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }), up = () => cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
const tap = async (p, ms = 40) => { await down(p); await pause(ms); await up(); };
const middle = s => page.evaluate(s => { const q = document.querySelector(s).getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; }, s);
const shown = id => page.waitForFunction(id => !document.getElementById(id).hidden, id, { timeout: 60000, polling: 10 });
const money = () => page.evaluate(() => __game.credits + '/' + __game.stash.length + '/' + __game.inv.potions + '/' + __game.inv.grenades);

// Brotherhood's first quartermaster, on a second visit, when the shop opens without a talk before it
await page.evaluate(async () => {
  const G = __game, gl = G.renderer.getContext(); await G.loadPacks(); for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) if (gl[n]) gl[n] = () => {};
  const st = await (await fetch('stories/brotherhood/story.json')).json(), at = st.chapters.find(c => (c.events || []).some(e => (e.do || []).some(s => s.t === 'shop')));
  const ev = at.events.find(e => e.do[0].t === 'shop'); st.start = at.id; for (const c of st.chapters) { c.events = c === at ? [ev] : []; c.attacks = false; c.intro = ''; }
  G.auto = true; await G.startStory(st, [{ name: 'A', race: 'terran', gender: 'f', look: 1, weapons: ['rifle', 'saber'], st: { mig: 14, aim: 14, agi: 12, vig: 14, wit: 12 } }]);
  for (const c of G.STORY.chapters) for (const e of c.events) { delete e.if; delete e.unless; } window.ev = ev;
});
await page.waitForFunction(() => __game.state === 'explore' && !__game.busy, null, { timeout: 60000 });
await page.evaluate(async () => {
  const G = __game; await G.gotoFloor(ev.floor); G.auto = false; G.credits = 5000;
  const W = G.map.W, k = G.map.marks[ev.key][0], x = k % W, z = (k / W) | 0, d = [[0, 1], [-1, 0], [0, -1], [1, 0]].findIndex(([a, b]) => !G.map.props.has((z + b) * W + x + a));
  const [a, b] = [[0, 1], [-1, 0], [0, -1], [1, 0]][d]; Object.assign(G.pos, { x: x + a, z: z + b, dir: d });
});
const arrow = await middle('#bF'), closed = async () => { await page.evaluate(() => document.getElementById('shBack').click()); await page.waitForFunction(() => document.getElementById('shop').hidden && !__game.busy); await pause(100); };
// what is under the finger once the shop is open. The list is moved until it is a button that buys
const under = () => page.evaluate(({ x, y }) => {
  const s = document.getElementById('shop'), at = () => { const b = document.elementFromPoint(x, y).closest('button'); return b && !b.disabled && /^Buy/.test(b.textContent); };
  const L = document.getElementById('shList'), b = [...L.querySelectorAll('button')][3].getBoundingClientRect(); L.style.transform = `translate(${x - b.x - b.width / 2}px,${y - b.y - b.height / 2}px)`; return !!at();
}, arrow);
await tap(arrow); await shown('shop'); check('an item to buy is under the arrow', await under()); await pause(500); await closed();

const start = await money();
for (const [what, ms] of [['a short tap', 30], ['a longer press', 250]]) {
  await down(arrow); await shown('shop'); await pause(ms); await up(); await pause(300);
  check(what + ' that walks into a shop buys nothing', await money() === start, start + ' became ' + await money()); await closed();
}
for (let i = 0; i < 6; i++) { await tap(arrow); await pause(210); }
await shown('shop'); await pause(300); check('tapping on and on into a shop buys nothing', await money() === start, start + ' became ' + await money());

await pause(700); await tap(arrow); await pause(60); const one = await money(); check('a tap once the shop is open buys', one !== start);
await tap(arrow); await pause(60); check('and the next one buys again at once', await money() !== one);
await page.evaluate(() => { document.getElementById('shList').style.transform = ''; document.getElementById('shBack').scrollIntoView({ block: 'center' }); });
await pause(100); await tap(await middle('#shBack')); await pause(300); check('the shop can be left', await page.evaluate(() => document.getElementById('shop').hidden));
check('no errors on the page', !errors.length, errors.join('\n'));
await browser.close(); site.close(); console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
