// Checks the side comments that a language model writes (llm.js, COMMENTS in game/story.js), in Brotherhood's Hall of Records:
//   node tools/test_llm.mjs                 without a model: what is kept of a comment, and that the story's own lines are shown
//   node tools/test_llm.mjs FOLDER          also the download, the settings and real comments. FOLDER holds the model and the engine, named as at the end of their
//                                           addresses in llm.js. For the engine of Safari name its folder second. --shots OUT saves pictures.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import assert from 'assert/strict';
const { serve, browse3d, atHome, GAME } = createRequire(import.meta.url)('./serve.js');
const args = process.argv.slice(2), i = args.indexOf('--shots'), shots = i < 0 ? null : args.splice(i, 2)[1], [folder, compat] = args;
let mode = 'ok';
const far = http.createServer((q, r) => { const f = path.join((compat && /wasm$/.test(q.url) ? compat : folder) || '/nowhere', path.basename(q.url)); if (mode === 'missing' || !fs.existsSync(f)) { r.writeHead(404, { 'access-control-allow-origin': '*' }); return r.end(); }
  r.writeHead(200, { 'access-control-allow-origin': '*' }); if (mode === 'wrong') return r.end('<html>'); fs.createReadStream(f).pipe(r); });
await new Promise(d => far.listen(0, '127.0.0.1', d));
const site = await serve(GAME, { change: (p, b) => p === '/llm.js' ? String(b).replace(/https:\/\/[^']*\//g, `http://127.0.0.1:${far.address().port}/`) : p === '/game/frame.js' ? String(b).replace('window.__game={', 'window.__game={COMMENTS,PT_STORY:()=>STORY,gotoFloor,trigger,startStory,showSettings,get map(){return map;},get run(){return run;},') : b });
// a graphics chip made of software, for the tick in the settings
const browser = await browse3d(folder ? ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-webgpu-adapter=swiftshader'] : []), page = await browser.newPage({ viewport: { width: 420, height: 800 }, deviceScaleFactor: shots ? 2 : 1 }), errors = [];
page.on('pageerror', e => errors.push(e.message)); await atHome(page); if (compat) await page.addInitScript(() => { delete WebAssembly.Suspending; });
await page.goto(site.url); await page.waitForFunction(() => window.__game && __game.state === 'title');
const text = s => page.textContent(s), snap = n => shots && page.screenshot({ path: path.join(shots, n + '.png') });
try {
  assert.deepEqual(await page.evaluate(() => ['Hm.', 'Rhyne: hello there.', 'I am an AI assistant.', 'That will be ten dollars, please.', 'He said a thing and never', 'Our ship is.', 'Our ship came all the way just to...', "Please don't stand there, I'm nervous enough already."].map(t => PT_LLM.tidy(t, { opening: 'Our ship' }))), Array(8).fill(''));
  assert.equal(await page.evaluate(() => PT_LLM.tidy('Our ship to Triton is late again. And then', { opening: 'Our ship' })), 'Our ship to Triton is late again.');
  await page.evaluate(async () => { const st = PT_STORIES.clean(await (await fetch('stories/brotherhood/story.json')).json()); if (PT_STORIES.problems(st).some(x => /comment/.test(x))) throw new Error('problems');
    st.chapters = st.chapters.filter(c => c.id === 'act2'); st.start = 'act2'; st.chapters[0].intro = ''; st.models = st.pictures = []; __game.startStory(st, [{ name: 'Ada', race: 'martian', gender: 'f', figure: 1 }, { name: 'Bo', race: 'holo', gender: 'm', figure: 1 }], null, ''); });
  await page.waitForFunction(() => ['explore', 'space'].includes(__game.state) && __game.run && !document.querySelector('#fade').classList.contains('on'), null, { timeout: 60000 });
  const go = () => page.evaluate(async () => { __game.run.values.reputation = 90; await __game.gotoFloor('records'); });
  // walks up to somebody: what is shown, and whether the model wrote it
  const meet = async k => { await page.evaluate(k => { window.__done = false; __game.trigger('bump', k).then(() => { window.__done = true; }); }, k); await page.waitForSelector('#stBtns button'); const r = { text: await text('#stText p'), by: await page.$$eval('#stText .by', l => l.length) }; await page.waitForTimeout(450); return r; };
  const next = async () => { await page.click('#stBtns button'); await page.waitForFunction(() => window.__done); };
  const count = () => page.evaluate(() => __game.COMMENTS.ready.size);
  await go(); let r = await meet('q'); assert.ok(!r.by && r.text.startsWith('The queue is sitting down'), 'off: the story\'s own line'); await next(); assert.equal(await count(), 0);
  assert.deepEqual(await page.evaluate(() => { const C = __game.COMMENTS, s = C.here().find(s => s.title === 'The queue'); return C.about(s); }), { speaker: 'the man at the front of a long queue', place: 'Hall of Public Records', situation: 'The queue has not moved since this morning, and nobody knows what it is for.', crew: 'a Martian and a Holo, known for being kind', mood: 'getting frustrated about the wait', opening: "We've been in this queue since" });
  if (folder) { // drawing without a graphics chip would take the time that the model needs
    await page.evaluate(() => { const r = __game.renderer; r.render = () => {}; });
    const open = () => page.evaluate(() => { __game.COMMENTS.stop(); document.body.classList.remove('game'); return __game.showSettings(); }), press = t => page.locator(`#llmBox button:text-is("${t}")`).first().click();
    await open(); await press('Turn on'); await snap('ask'); mode = 'missing'; await press('Download'); await page.waitForFunction(() => /could not be downloaded/.test(document.querySelector('#llmBox [role=status]').textContent));
    mode = 'wrong'; await press('Turn on'); await press('Download'); await page.waitForFunction(() => /not the one/.test(document.querySelector('#llmBox [role=status]').textContent)); assert.ok(!await page.evaluate(() => PT_LLM.on()));
    mode = 'ok'; await press('Turn on'); await press('Download'); await page.waitForFunction(() => /Ready/.test(document.querySelector('#llmBox [role=status]').textContent), null, { timeout: 60000 }); await page.locator('#llmBox').scrollIntoViewIfNeeded(); await snap('on');
    assert.ok(await page.evaluate(() => PT_LLM.on())); await page.evaluate(() => { document.querySelector('#settings').hidden = true; document.body.classList.add('game'); });
    await go(); const all = n => page.waitForFunction(n => __game.COMMENTS.ready.size === n, n, { timeout: 60000 }); await all(2);
    r = await meet('q'); console.log(r.text); assert.ok(r.by && r.text.startsWith('"We\'ve been in this queue since '), r.text); await snap('comment'); await next();
    await all(2); console.log((await page.evaluate(() => [...__game.COMMENTS.ready.values()])).join('\n')); // another one is written for the next time
    // the crew is let in: everybody has something to say about that
    const upd = await page.evaluate(() => { const s = __game.PT_STORY().chapters[0].events.flatMap(e => e.do).find(s => s.t === 'comments'); __game.COMMENTS.update(s); return [__game.COMMENTS.ready.size, __game.COMMENTS.about(__game.COMMENTS.here().find(s => s.title === 'The queue'))]; });
    assert.equal(upd[0], 0); assert.match(upd[1].situation, /let in ahead/); assert.match(upd[1].mood, /jealous/); await all(2); console.log((await page.evaluate(() => [...__game.COMMENTS.ready.values()])).join('\n'));
    await page.evaluate(() => __game.COMMENTS.stop());
    // the graphics chip, and what happens when it fails
    const o = { speaker: 'an old man', place: 'a park', situation: 'It is raining.', crew: 'a Terran, not known yet', mood: 'calm', opening: 'This rain' }, put = async () => { await page.evaluate(() => __game.showSettings()); await page.waitForTimeout(300); await page.uncheck('#llmGpu'); await page.check('#llmGpu'); };
    await open(); assert.ok(!await page.isChecked('#llmGpu'), 'off at first'); await page.locator('#llmGpu').scrollIntoViewIfNeeded(); await snap('gpu');
    const lose = (how, time) => page.evaluate(async ([o, how, time]) => { const l = await PT_LLM.load(), was = l.gpu; if (how) l.w.createCompletion = how === 'fails' ? () => Promise.reject(new Error('lost')) : () => new Promise(() => {}); return [was, !!await PT_LLM.comment(o, time), PT_LLM.onGpu()]; }, [o, how, time]);
    await put(); assert.deepEqual(await lose('', 30000), [true, true, true]);
    await put(); assert.deepEqual(await lose('fails', 30000), [true, true, false], 'a chip that fails: the processor answers');
    await put(); assert.deepEqual(await lose('hangs', 1500), [true, false, false], 'a chip that hangs'); assert.deepEqual(await lose('', 30000), [false, true, false]);
    await open(); await page.waitForFunction(() => /did not work/.test(document.querySelector('#llmBox').textContent) && !document.querySelector('#llmGpu').checked); await snap('gpu-lost');
    await page.evaluate(() => { PT_LLM.rest(); navigator.gpu.requestAdapter = async () => null; }); await open(); await page.waitForFunction(() => document.querySelector('#llmGpu').disabled);
    await page.evaluate(() => { document.querySelector('#settings').hidden = true; document.body.classList.add('game'); });
    await page.evaluate(() => PT_LLM.remove()); assert.ok(!await page.evaluate(() => PT_LLM.ready()));
    await go(); r = await meet('q'); assert.ok(!r.by, 'deleted: the story\'s own line'); await next();
  }
  assert.deepEqual(errors, []); console.log('Everything is as it should be.');
} catch (e) { console.log(errors.join('\n')); await snap('failed'); console.error(e); process.exitCode = 1; }
await browser.close(); site.close(); far.close();
