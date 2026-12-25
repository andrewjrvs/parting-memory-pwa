// Checks that the browser's Back button closes popups. Build the game with tools/pwa.py, serve it, then:
//   node tools/test_back.mjs http://localhost:8000/        (needs playwright)
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = process.argv[2] || 'http://localhost:8000/';
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 900, height: 700 } }), errors = [];
page.on('pageerror', e => errors.push(String(e)));
let bad = 0;
const pause = ms => page.waitForTimeout(ms);
// what is open: the ids that are showing, and how many layers the game counts
const open = () => page.evaluate(() => ['title', 'loads', 'stories', 'settings', 'teams', 'create', 'edwrap', 'menu', 'sheet', 'skills', 'coder', 'port', 'shop', 'term', 'viewer', 'story'].filter(i => !document.getElementById(i).hidden).join(' '));
const deep = () => page.evaluate(() => [__game.BACK.layers().length, (history.state && history.state.ptBack) | 0].join('/'));
async function is(what, want, n) {
  let got, d;
  for (let i = 0; i < 40; i++) { got = await open(); d = await deep(); if (got === want && d === n + '/' + n) break; await pause(100); }
  const ok = got === want && d === n + '/' + n; if (!ok) bad++;
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (ok ? '' : ': "' + got + '" ' + d + ', expected "' + want + '" ' + n));
}
const back = async () => { await page.evaluate(() => history.back()); await pause(150); };
const tap = async s => { await page.click(s); await pause(150); };

await page.goto('about:blank'); await page.goto(url); await page.waitForFunction(() => window.__game);
await is('title', 'title', 0);
await tap('#tSet'); await is('settings', 'settings', 1); await back(); await is('Back closes settings', 'title', 0);
await tap('#tSet'); await tap('#setBack'); await is('its own button takes the entry away', 'title', 0);
await tap('#tLoad'); await back(); await is('Back closes saved games', 'title', 0);

await page.evaluate(() => { document.getElementById('tNew').click(); });
await page.evaluate(async () => { const g = __game, r = await fetch('stories/library.json'); window.lib = await r.json(); });
await is('stories', 'stories', 1);
await page.waitForSelector('#library button, #storyList button');
await page.locator('#library .card', { hasText: /demo|titan/i }).first().locator('button').first().click();
await page.waitForFunction(() => document.querySelector('#storyList button'), null, { timeout: 60000 });
await tap('#storyList .card button'); await is('crews', 'teams', 2);
await tap('#teamNew'); await is('crew creation', 'create', 3);
await tap('#create .foot .go'); await tap('#create .foot .go'); await is('third step', 'create', 5);
await tap('#create [data-a=full]'); await is('3D view', 'create', 6); await back(); await is('Back closes the 3D view', 'create', 5);
await back(); await is('Back goes one step back', 'create', 4); await back(); await back(); await is('and out to the crews', 'teams', 2);
await tap('#teamNew'); for (let i = 0; i < 5; i++) await tap('#create .foot .go'); await is('crew on deck', 'create', 3);
await tap('#create [data-a=edit]'); await is('change a member', 'create', 4); await back(); await is('Back to the deck', 'create', 3);
await tap('#create .foot [data-a=go]'); await page.waitForFunction(() => __game.state === 'explore' && __game.party.length, null, { timeout: 60000 });
await page.waitForSelector('#story:not([hidden])', { timeout: 60000 }); await pause(500); await is('a scene in the story', 'story', 2);
await back(); await is('a scene that must be answered stays', 'story', 2);
for (let i = 0; i < 30; i++) { if (await page.evaluate(() => !__game.busy && document.getElementById('story').hidden)) break; if (await page.isVisible('#stBtns button')) { await pause(400); await page.click('#stBtns button').catch(() => {}); } await pause(400); }
await is('playing', '', 1);
await tap('#menuBtn'); await is('menu', 'menu', 2); await back(); await is('Back closes the menu', '', 1);
await back(); await is('Back opens the menu when nothing is open', 'menu', 2); await back(); await is('and Back again closes it', '', 1);
await tap('#party button'); await is('character', 'sheet', 2); await tap('#shSk'); await is('skills', 'sheet skills', 3);
await back(); await is('Back from skills to the character', 'sheet', 2); await back(); await is('Back closes the character', '', 1);
await tap('#party button'); await tap('#shSk'); await tap('#skDone'); await tap('#shClose'); await is('closed with buttons', '', 1);

await page.evaluate(() => { __game.STORY.modelViewer = true; __game.inbox.push({ id: 'x', from: 'A', subject: 'Hello', text: 'Hi', read: true }); __game.openTerminal({ name: 'Terminal' }); });
await is('terminal', 'term', 2); await pause(400); await tap('#tmBtns button:nth-child(1)'); await pause(400); await tap('#tmBtns button:nth-child(1)'); await is('a message', 'term', 4);
await back(); await is('Back to the messages', 'term', 3); await back(); await is('Back to the terminal', 'term', 2);
await pause(400); await page.locator('#tmBtns button', { hasText: 'Model viewer' }).click(); await is('model viewer', 'term viewer', 3); await back(); await is('Back closes the viewer', 'term', 2);
await back(); await is('Back logs off', '', 1);

await page.evaluate(() => { const g = __game; g.enterSpace(); g.openPort(g.BODIES.find(b => b.stock && b.stock.length)); }); await is('dock', 'port', 2);
await page.locator('#ptBtns button', { hasText: /^Shop$/ }).click(); await is('shop', 'shop', 3); await back(); await is('Back to the dock', 'port', 2); await back(); await is('Back lifts off', '', 1);

await tap('#menuBtn'); await page.reload(); await page.waitForFunction(() => window.__game && __game.state === 'space'); await is('after a refresh', '', 1);
await back(); await is('Back opens the menu after a refresh', 'menu', 2);
await tap('#mQuit'); await tap('#mQuit'); await is('quit to the title', 'title', 0); await tap('#tEdit'); await is('editor', 'title edwrap', 1);
const ed = page.frame({ url: /editor\.html/ }); await ed.locator('button', { hasText: /^New story$/ }).click(); await is('a story in the editor', 'title edwrap', 2);
await ed.locator('button', { hasText: 'Add an act' }).click(); await is('an act', 'title edwrap', 3);
await back(); await is('Back to the story', 'title edwrap', 2); await back(); await back(); await is('Back closes the editor', 'title', 0);
await tap('#tFloors'); await is('the editor again', 'title edwrap', 1); await tap('#edClose'); await is('closed with its button', 'title', 0);
await page.goBack().catch(() => {}); await pause(300); console.log(page.url() === 'about:blank' ? 'ok   Back leaves the page from the title screen' : (bad++, 'FAIL still on ' + page.url()));
if (errors.length) { bad++; console.log('FAIL page errors:', errors); }
await browser.close(); console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
