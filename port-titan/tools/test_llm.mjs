// Checks the language model in the settings (llm.js, drawMind in game/saves.js), and that the game does not use it:
//   node tools/test_llm.mjs                 without a model: stories from when the game had side comments still work, and people say the lines of the story
//   node tools/test_llm.mjs FOLDER          also the download, the graphics chip and deleting it. FOLDER holds the model and the engine, named as at the end of their
//                                           addresses in llm.js. For the engine of Safari name its folder second. --shots OUT saves pictures.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import assert from 'assert/strict';
const { serve, browse3d, atHome, GAME } = createRequire(import.meta.url)('./serve.js');
const args = process.argv.slice(2), i = args.indexOf('--shots'), shots = i < 0 ? null : args.splice(i, 2)[1], [folder, compat] = args;
let mode = 'ok';
const far = http.createServer((q, r) => { const f = path.join((compat && /wasm$/.test(q.url) ? compat : folder) || '/nowhere', path.basename(q.url)); if (mode === 'missing' || !fs.existsSync(f)) { r.writeHead(404, { 'access-control-allow-origin': '*' }); return r.end(); }
  r.writeHead(200, { 'access-control-allow-origin': '*' }); if (mode === 'wrong') return r.end('<html>'); fs.createReadStream(f).pipe(r); });
await new Promise(d => far.listen(0, '127.0.0.1', d));
const site = await serve(GAME, { change: (p, b) => p === '/llm.js' ? String(b).replace(/https:\/\/[^']*\//g, `http://127.0.0.1:${far.address().port}/`) : p === '/game/frame.js' ? String(b).replace('window.__game={', 'window.__game={gotoFloor,trigger,startStory,showSettings,get run(){return run;},') : b });
// a graphics chip made of software, for the tick in the settings
const browser = await browse3d(folder ? ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-webgpu-adapter=swiftshader'] : []), page = await browser.newPage({ viewport: { width: 420, height: 800 }, deviceScaleFactor: shots ? 2 : 1 }), errors = [];
page.on('pageerror', e => errors.push(e.message)); await atHome(page); if (compat) await page.addInitScript(() => { delete WebAssembly.Suspending; });
await page.goto(site.url); await page.waitForFunction(() => window.__game && __game.state === 'title');
const text = s => page.textContent(s), snap = n => shots && page.screenshot({ path: path.join(shots, n + '.png') });
try {
  // a story from before: the step "comments" and the fields of a side comment are let through and dropped
  assert.deepEqual(await page.evaluate(async () => { const st = await (await fetch('stories/brotherhood/story.json')).json(), all = st.chapters.flatMap(c => c.events).flatMap(e => e.do); Object.assign(all.find(s => s.t === 'say'), { dynamic: true, opening: 'I', mood: 'sad', speaker: 'x', situation: 'y' }); st.chapters[0].events[0].do.push({ t: 'comments', mood: 'sad' });
    PT_STORIES.mustKnow(st); return PT_STORIES.clean(st).chapters.flatMap(c => c.events).flatMap(e => e.do).filter(s => s.t === 'comments' || 'dynamic' in s || 'opening' in s); }), []);
  if (folder) {
    // drawing without a graphics chip would take the time that the model needs
    await page.evaluate(() => { const r = __game.renderer; r.render = () => {}; });
    const open = () => page.evaluate(() => { document.body.classList.remove('game'); return __game.showSettings(); }), press = t => page.locator(`#llmBox button:text-is("${t}")`).first().click(), says = r => page.waitForFunction(r => new RegExp(r).test(document.querySelector('#llmBox [role=status]').textContent), r, { timeout: 60000 });
    const here = () => page.evaluate(() => PT_LLM.ready());
    await open(); await press('Download'); await snap('llm-ask'); mode = 'missing'; await press('Download'); await says('could not be downloaded'); mode = 'wrong'; await press('Download'); await press('Download'); await says('not the one'); assert.ok(!await here());
    mode = 'ok'; await press('Download'); await press('Download'); await says('Ready'); assert.ok(await here()); await page.locator('#llmAsk').scrollIntoViewIfNeeded(); await snap('llm-on');
    // the graphics chip, and what happens when it fails
    const put = async () => { await open(); await page.waitForTimeout(300); await page.uncheck('#llmGpu'); await page.check('#llmGpu'); };
    assert.ok(!await page.isChecked('#llmGpu'), 'off at first');
    const lose = (how, time) => page.evaluate(async ([how, time]) => { const l = await PT_LLM.load(), was = l.gpu, stop = new AbortController(); setTimeout(() => stop.abort(), time); if (how) l.w.createCompletion = how === 'fails' ? () => Promise.reject(new Error('lost')) : () => new Promise(() => {}); return [was, !!await PT_LLM.raw('<|im_start|>user\nHello<|im_end|>\n<|im_start|>assistant\n', { max_tokens: 8 }, () => {}, stop.signal), PT_LLM.onGpu()]; }, [how, time]);
    await put(); assert.deepEqual(await lose('', 30000), [true, true, true]);
    await put(); assert.deepEqual(await lose('fails', 30000), [true, true, false], 'a chip that fails: the processor answers');
    await put(); assert.deepEqual(await lose('hangs', 1500), [true, false, false], 'a chip that hangs'); assert.deepEqual(await lose('', 30000), [false, true, false]);
    await open(); await page.waitForFunction(() => /did not work/.test(document.querySelector('#llmBox').textContent) && !document.querySelector('#llmGpu').checked);
    await page.evaluate(() => { PT_LLM.rest(); document.querySelector('#settings').hidden = true; });
  }
  // in the game, with the model here or not: the story's own line, and the model is never touched
  await page.evaluate(async () => { localStorage.setItem('portTitan.llm', JSON.stringify({ ...JSON.parse(localStorage.getItem('portTitan.llm') || '{}'), on: true })); window.__used = 0; for (const k of ['load', 'raw']) { const f = PT_LLM[k]; PT_LLM[k] = (...a) => { window.__used++; return f(...a); }; }
    const st = PT_STORIES.clean(await (await fetch('stories/brotherhood/story.json')).json()); st.chapters = st.chapters.filter(c => c.id === 'act2'); st.start = 'act2'; st.chapters[0].intro = ''; st.models = st.pictures = [];
    st.chapters[0].events.find(e => e.key === 'q').do.push({ t: 'comments', mood: 'sad' }); // as in a saved game from before
    __game.startStory(st, [{ name: 'Ada', race: 'martian', gender: 'f', figure: 1 }, { name: 'Bo', race: 'holo', gender: 'm', figure: 1 }], null, ''); });
  await page.waitForFunction(() => ['explore', 'space'].includes(__game.state) && __game.run && !document.querySelector('#fade').classList.contains('on'), null, { timeout: 60000 });
  await page.evaluate(() => __game.gotoFloor('records')); await page.evaluate(() => { window.__done = false; __game.trigger('bump', 'q').then(() => { window.__done = true; }); });
  await page.waitForSelector('#stBtns button'); assert.match(await text('#stText p'), /^The queue is sitting down/); await page.waitForTimeout(450); await page.click('#stBtns button'); await page.waitForFunction(() => window.__done);
  assert.equal(await page.evaluate(() => window.__used), 0);
  if (folder) { await page.evaluate(() => PT_LLM.remove()); assert.ok(!await page.evaluate(() => PT_LLM.ready())); }
  assert.deepEqual(errors, []); console.log('Everything is as it should be.');
} catch (e) { console.log(errors.join('\n')); await snap('failed'); console.error(e); process.exitCode = 1; }
await browser.close(); site.close(); far.close();
