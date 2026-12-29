// Checks the page to try out side comments (replies.html), opened from the settings on a screen of the size of a phone:
//   node tools/test_replies.mjs [FOLDER] [--shots OUT]     FOLDER holds the model and the engine, as for test_llm.mjs. Without it nothing is downloaded or written.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import assert from 'assert/strict';
const { serve, browse3d, atHome, GAME } = createRequire(import.meta.url)('./serve.js');
const args = process.argv.slice(2), i = args.indexOf('--shots'), shots = i < 0 ? null : args.splice(i, 2)[1], [folder] = args;
const far = http.createServer((q, r) => { r.writeHead(200, { 'access-control-allow-origin': '*' }); fs.createReadStream(path.join(folder, path.basename(q.url))).pipe(r); });
await new Promise(d => far.listen(0, '127.0.0.1', d));
const site = await serve(GAME, { change: (p, b) => p === '/llm.js' ? String(b).replace(/https:\/\/[^']*\//g, `http://127.0.0.1:${far.address().port}/`) : p === '/game/frame.js' ? String(b).replace('window.__game={', 'window.__game={COMMENTS,gotoFloor,startStory,get run(){return run;},') : b });
const browser = await browse3d(), page = await browser.newPage({ viewport: { width: 400, height: 800 }, deviceScaleFactor: shots ? 2 : 1 }), errors = [];
page.on('pageerror', e => errors.push(e.message)); await atHome(page); await page.goto(site.url); await page.waitForFunction(() => window.__game && __game.state === 'title');
const snap = n => shots && page.screenshot({ path: path.join(shots, n + '.png') }), shown = s => page.evaluate(s => !document.querySelector(s).hidden, s);
try {
  // from the settings, and back to them with the browser's Back and with Close
  await page.click('#tSet'); const open = async () => { await page.click('#llmTry'); await page.waitForFunction(() => { const d = document.querySelector('#edframe').contentDocument; return d && d.querySelector('#opening') && d.querySelector('#opening').value && !/Loading/.test(d.querySelector('#go').textContent); }); return page.frame({ url: /replies\.html/ }); };
  await page.waitForSelector('#llmTry'); let f = await open(); await page.waitForTimeout(300); await page.goBack(); await page.waitForFunction(() => document.querySelector('#edwrap').hidden); assert.ok(await shown('#settings'), 'Back goes to the settings');
  f = await open(); await snap('page');
  assert.equal(await f.$$eval('#scene option', l => l.length), await page.evaluate(async () => (await (await fetch('stories/brotherhood/story.json')).json()).chapters.flatMap(c => c.events).flatMap(e => e.do).filter(s => s.dynamic).length));
  assert.ok(await f.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nothing is wider than the screen');
  // the same text as in the game
  const mine = await f.evaluate(() => { $('scene').value = scenes.findIndex(s => s.step.title === 'The queue' && s.news.length); $('scene').onchange(); return L.prompt(mind()); });
  // a change is used, and is still there on the next visit
  await f.fill('#mood', 'very sleepy'); assert.match(await f.textContent('#prompt'), /Mood: very sleepy/); await f.fill('#crew', 'four Jovians'); await f.selectOption('#fame', { index: 2 }); assert.match(await f.textContent('#prompt'), /four Jovians, known for being selfish/);
  await f.click('#news button'); assert.match(await f.textContent('#prompt'), /this morning.*let in ahead[^]*Mood: jealous/);
  await page.click('#edClose'); assert.ok(await shown('#settings')); f = await open(); assert.match(await f.inputValue('#mood'), /jealous/); await f.click('#reset'); assert.equal(await f.evaluate(() => L.prompt(mind())), mine);
  if (folder) {
    assert.match(await f.textContent('#go'), /Download/); await f.click('#go'); await f.waitForFunction(() => $('go').textContent === 'Write a comment' && !$('go').disabled, null, { timeout: 60000 });
    for (const n of [1, 2]) { await f.click('#go'); await f.waitForFunction(n => $('out').children.length === n && !$('go').disabled, n, { timeout: 80000 }); }
    console.log(await f.innerText('#out')); assert.match(await f.textContent('.reply .ms'), /^[\d,]+ ms$/); await snap('reply');
  }
  await page.click('#edClose'); await page.click('#setBack');
  // the game itself, at the same queue
  const game = await page.evaluate(async () => { const st = PT_STORIES.clean(await (await fetch('stories/brotherhood/story.json')).json()); st.models = st.pictures = []; st.chapters = st.chapters.filter(c => c.id === 'act2'); st.start = 'act2'; st.chapters[0].intro = '';
    __game.startStory(st, [{ name: 'Ada', race: 'martian', gender: 'f', figure: 1 }, { name: 'Bo', race: 'holo', gender: 'm', figure: 1 }], null, ''); while (!__game.run || !__game.run.chapter || !['explore', 'space'].includes(__game.state) || document.querySelector('#fade').classList.contains('on')) await new Promise(r => setTimeout(r, 100));
    __game.run.values.reputation = 90; await __game.gotoFloor('records'); const C = __game.COMMENTS; return PT_LLM.prompt(C.about(C.here().find(s => s.title === 'The queue'))); });
  assert.equal(mine, game, 'the page asks what the game asks');
  assert.deepEqual(errors, []); console.log('Everything is as it should be.');
} catch (e) { console.log(errors.join('\n')); await snap('failed'); console.error(e); process.exitCode = 1; }
await browser.close(); site.close(); far.close();
