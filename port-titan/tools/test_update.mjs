// Checks that every visit to the title screen looks for a new version of the installable game. Build it with tools/pwa.py, then:
//   node tools/test_update.mjs OUT_FOLDER        (needs playwright; it serves the folder itself and does not change it)
import { createRequire } from 'module';
import { createServer } from 'http';
import { readFile } from 'fs/promises';
import { join, normalize, extname } from 'path';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = process.argv[2]; if (!root) { console.log('Name the folder that tools/pwa.py built.'); process.exit(2); }
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webmanifest': 'application/manifest+json' };
let asked = 0, release = 1;
// Like GitHub Pages, it lets the browser keep every file for 10 minutes.
const server = createServer(async (q, a) => {
  const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^\/$/, '/index.html');
  try {
    let d = await readFile(join(root, p));
    if (p === '/sw.js') d = d + '\n// release ' + release;
    a.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream', 'cache-control': 'max-age=600' }); a.end(d);
  } catch (e) { a.writeHead(404); a.end(); }
});
await new Promise(r => server.listen(0, r));
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 700, height: 500 } }), errors = [];
page.on('pageerror', e => errors.push(String(e)));
let bad = 0;
const say = (what, ok, more = '') => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + what + (ok ? '' : ' ' + more)); };
// does something, then expects that many more checks
async function looks(what, n, act) {
  const from = asked; await act();
  for (let i = 0; i < 80 && asked - from < n; i++) await page.waitForTimeout(100);
  await page.waitForTimeout(1200); say(what, asked - from === n, 'looked ' + (asked - from) + ' times, expected ' + n);
}
const press = id => page.evaluate(i => document.getElementById(i).click(), id);
const front = () => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
const offered = () => page.evaluate(() => [...document.querySelectorAll('#appBox button')].some(b => b.textContent === 'Update and restart' && !b.hidden));

// Only what the game asks for counts: the browser also looks by itself now and then, a while after a page opens.
await page.exposeFunction('gameLooked', () => { asked++; });
await page.addInitScript(() => { const own = ServiceWorkerRegistration.prototype.update; ServiceWorkerRegistration.prototype.update = function () { window.gameLooked(); return own.call(this); }; });
const url = 'http://localhost:' + server.address().port + '/';
await page.goto(url); await page.waitForFunction(() => window.__game && navigator.serviceWorker.controller, null, { timeout: 60000 });
await page.waitForTimeout(1500);
await looks('opening the game', 1, () => page.reload());
await looks('leaving the title screen does not look', 0, () => press('tSet'));
await looks('coming to the front on another screen does not look', 0, front);
await looks('coming back from settings', 1, () => press('setBack'));
await looks('coming to the front on the title screen', 1, front);
await looks('opening the story editor does not look', 0, () => page.evaluate(() => { document.getElementById('edwrap').hidden = false; }));
await looks('closing the story editor', 1, () => press('edClose'));
say('no update is offered yet', !await offered());
await press('tSet'); release = 2;
await press('setBack');
for (let i = 0; i < 100 && !await offered(); i++) await page.waitForTimeout(100);
say('a new version is offered on the next visit', await offered());
await page.waitForTimeout(500); say('the backdrop moves again', !await page.evaluate(() => window.ptQuiet));
await looks('it still looks while an update waits', 1, async () => { await press('tSet'); await page.waitForTimeout(100); await press('setBack'); });
await Promise.all([page.waitForEvent('load', { timeout: 20000 }), page.evaluate(() => [...document.querySelectorAll('#appBox button')].find(b => b.textContent === 'Update and restart').click())]);
await page.waitForTimeout(2500); say('after the restart nothing is offered', !await offered());
say('no page errors', !errors.length, errors.join('; '));
await browser.close(); server.close(); process.exit(bad ? 1 : 0);
