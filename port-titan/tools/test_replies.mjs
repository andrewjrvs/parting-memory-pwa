// Checks the page to try out character replies (replies.html), opened from the settings on a screen of the size of a phone:
//   node tools/test_replies.mjs [FOLDER] [--shots OUT]     FOLDER holds the model and the engine, as for test_llm.mjs. Without it nothing is downloaded or written.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import assert from 'assert/strict';
const { serve, browse3d, atHome, GAME } = createRequire(import.meta.url)('./serve.js');
const args = process.argv.slice(2), i = args.indexOf('--shots'), shots = i < 0 ? null : args.splice(i, 2)[1], [folder] = args;
const far = http.createServer((q, r) => { r.writeHead(200, { 'access-control-allow-origin': '*' }); fs.createReadStream(path.join(folder, path.basename(q.url))).pipe(r); });
await new Promise(d => far.listen(0, '127.0.0.1', d));
const site = await serve(GAME, { change: (p, b) => p === '/llm.js' ? String(b).replace(/https:\/\/[^']*\//g, `http://127.0.0.1:${far.address().port}/`) : p === '/game/frame.js' ? String(b).replace('window.__game={', 'window.__game={mindFor,startStory,get run(){return run;},') : b });
const browser = await browse3d(), page = await browser.newPage({ viewport: { width: 400, height: 800 }, deviceScaleFactor: shots ? 2 : 1 }), errors = [];
page.on('pageerror', e => errors.push(e.message)); await atHome(page); await page.goto(site.url); await page.waitForFunction(() => window.__game && __game.state === 'title');
const snap = n => shots && page.screenshot({ path: path.join(shots, n + '.png') }), shown = s => page.evaluate(s => !document.querySelector(s).hidden, s);
try {
  // from the settings, and back to them with the browser's Back and with Close
  await page.click('#tSet'); const open = async () => { await page.click('#llmTry'); await page.waitForFunction(() => { const d = document.querySelector('#edframe').contentDocument; return d && d.querySelector('#cue') && d.querySelector('#cue').value && !/Loading/.test(d.querySelector('#go').textContent); }); return page.frame({ url: /replies\.html/ }); };
  await page.waitForSelector('#llmTry'); let f = await open(); await page.waitForTimeout(300); await page.goBack(); await page.waitForFunction(() => document.querySelector('#edwrap').hidden); assert.ok(await shown('#settings'), 'Back goes to the settings');
  f = await open(); await snap('page');
  assert.equal(await f.$$eval('#scene option', l => l.length), await page.evaluate(async () => (await (await fetch('stories/brotherhood/story.json')).json()).chapters.flatMap(c => c.events).flatMap(e => e.do).filter(s => s.reply).length));
  assert.ok(await f.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nothing is wider than the screen');
  // the same text as in the game
  const mine = await f.evaluate(() => { $('size').value = 'many'; draw(); return L.prompt(mind()); });
  // a change is used and stays for the other scenes of the character and the next visit
  await f.fill('#context', 'You are a very cheerful baker.'); assert.match(await f.textContent('#prompt'), /cheerful baker/); await f.selectOption('#scene', { index: await f.evaluate(() => scenes.length - 1) }); assert.equal(await f.inputValue('#context'), 'You are a very cheerful baker.');
  await f.uncheck('#knows [type=checkbox] >> nth=0'); await f.click('#addKnow'); await f.fill('#knows .line:last-child textarea', 'The crew likes bread.'); assert.match(await f.textContent('#prompt'), /likes bread/); assert.doesNotMatch(await f.textContent('#prompt'), /live wire/);
  await page.click('#edClose'); assert.ok(await shown('#settings')); f = await open(); assert.equal(await f.inputValue('#context'), 'You are a very cheerful baker.'); await f.click('#reset'); assert.match(await f.inputValue('#context'), /Councillor Rhyne/); assert.equal(await f.evaluate(() => L.prompt(mind())), mine);
  if (folder) {
    assert.match(await f.textContent('#go'), /Download/); await f.click('#go'); await f.waitForFunction(() => $('go').textContent === 'Get a reply' && !$('go').disabled, null, { timeout: 60000 });
    for (const n of [1, 2]) { await f.click('#go'); await f.waitForFunction(n => $('out').children.length === n && !$('go').disabled, n, { timeout: 80000 }); }
    console.log(await f.innerText('#out')); assert.match(await f.textContent('.reply .ms'), /^[\d,]+ ms$/); await snap('reply');
    await f.click('.reply button'); assert.ok(await f.evaluate(() => mind().past.length === 1)); await f.fill('#cue', 'Are you sure?'); assert.match(await f.textContent('#prompt'), /Are you sure\?<\|im_end\|>/);
  }
  await page.click('#edClose'); await page.click('#setBack');
  // the game itself, in the cell, with the same past
  const game = await page.evaluate(async () => { const st = PT_STORIES.clean(await (await fetch('stories/brotherhood/story.json')).json()); st.models = st.pictures = []; st.chapters = st.chapters.filter(c => c.id === 'act3'); st.start = 'act3'; st.chapters[0].intro = '';
    const s = st.chapters[0].events.find(e => e.key === 'D' && e.floor === 'cells' && e.once).do.find(s => s.reply); st.chapters[0].events = []; __game.startStory(st, [{ name: 'Ada', race: 'martian', gender: 'f', figure: 1 }, { name: 'Bo', race: 'terran', gender: 'm', figure: 1 }], null, '');
    while (!__game.run || __game.state !== 'explore') await new Promise(r => setTimeout(r, 100)); __game.run.flags = { pulledHimClear: true }; __game.run.values.reputation = 90; __game.run.said = ['"Dinner, mostly."']; return PT_LLM.prompt(__game.mindFor(st.characters.find(c => c.id === 'leader'), s)); });
  assert.equal(mine, game, 'the page asks what the game asks');
  assert.deepEqual(errors, []); console.log('Everything is as it should be.');
} catch (e) { console.log(errors.join('\n')); await snap('failed'); console.error(e); process.exitCode = 1; }
await browser.close(); site.close(); far.close();
