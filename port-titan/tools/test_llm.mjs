// Checks the replies that a language model writes for a character (llm.js), with a small story of its own:
//   node tools/test_llm.mjs                 without a model: what is kept of a reply, and that the story's own lines are shown
//   node tools/test_llm.mjs FOLDER          also the download, the settings and real replies. FOLDER holds the model and the engine, named as at the end of their
//                                           addresses in llm.js. For the engine of Safari name its folder second. --shots OUT saves pictures.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import assert from 'assert/strict';
const { serve, browse3d, atHome, GAME } = createRequire(import.meta.url)('./serve.js');
const args = process.argv.slice(2), i = args.indexOf('--shots'), shots = i < 0 ? null : args.splice(i, 2)[1], [folder, compat] = args;
let mode = 'ok';
const far = http.createServer((q, r) => { const f = path.join((compat && /wasm$/.test(q.url) ? compat : folder) || '/nowhere', path.basename(q.url)); if (mode === 'missing' || !fs.existsSync(f)) { r.writeHead(404, { 'access-control-allow-origin': '*' }); return r.end(); }
  r.writeHead(200, { 'access-control-allow-origin': '*' }); if (mode === 'wrong') return r.end('<html>'); fs.createReadStream(f).pipe(r); });
await new Promise(d => far.listen(0, '127.0.0.1', d));
const site = await serve(GAME, { change: (p, b) => p === '/llm.js' ? String(b).replace(/https:\/\/[^']*\//g, `http://127.0.0.1:${far.address().port}/`) : p === '/game/frame.js' ? String(b).replace('window.__game={', 'window.__game={runSteps,mindFor,startStory,showSettings,party:()=>party,get run(){return run;},') : b });
// a graphics chip made of software, for the tick in the settings
const browser = await browse3d(folder ? ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-webgpu-adapter=swiftshader'] : []), page = await browser.newPage({ viewport: { width: 420, height: 800 }, deviceScaleFactor: shots ? 2 : 1 }), errors = [];
page.on('pageerror', e => errors.push(e.message)); await atHome(page); if (compat) await page.addInitScript(() => { delete WebAssembly.Suspending; });
await page.goto(site.url); await page.waitForFunction(() => window.__game && __game.state === 'title');
const text = s => page.textContent(s), snap = n => shots && page.screenshot({ path: path.join(shots, n + '.png') });
try {
  assert.deepEqual(await page.evaluate(() => ['Hm', 'Rhyne: hello there.', 'I am an AI assistant.', 'What do you want?', 'He said a thing and never'].map(t => PT_LLM.tidy(t, { examples: [['What do you want?', 'x']] }))), ['', '', '', '', '']);
  // the leader's scene in Brotherhood, from the library's own file
  await page.evaluate(async () => { const st = PT_STORIES.clean(await (await fetch('stories/brotherhood/story.json')).json());
    st.chapters = st.chapters.filter(c => c.id === 'act3'); st.start = 'act3'; const c = st.chapters[0]; c.intro = ''; window.__cell = c.events.find(e => e.key === 'D' && e.floor === 'cells' && e.once).do.filter(s => s.t === 'choice' || s.reply); c.events = [];
    st.models = st.pictures = []; __game.startStory(st, [{ name: 'Ada', race: 'martian', gender: 'f', figure: 1 }, { name: 'Bo', race: 'terran', gender: 'm', figure: 1 }], null, ''); });
  await page.waitForFunction(() => __game.state === 'explore' && __game.run && !document.querySelector('#fade').classList.contains('on'), null, { timeout: 60000 });
  let n0 = 1; const scene = async n => { await page.evaluate(() => { window.__done = false; __game.run.flags = { pulledHimClear: true }; __game.run.values.reputation = 90; __game.runSteps(__cell).then(() => { window.__done = true; }); }); await page.waitForTimeout(n0 ? 500 : 6000); n0 = 1;
    await page.waitForSelector('#stBtns button:nth-child(3)', { timeout: 20000 }); await page.waitForTimeout(450); await page.click(`#stBtns button:nth-child(${n})`); await page.waitForTimeout(60); const t0 = Date.now(), wait = (await text('#stText')) === '…'; await page.waitForSelector('#stBtns button', { timeout: 20000 });
    const r = { wait, ms: Date.now() - t0, text: await text('#stText p'), by: await page.$$eval('#stText .by', l => l.length) }; return r; };
  const next = async () => { await page.waitForTimeout(450); await page.click('#stBtns button');
    // after a reply of the model the crew can answer once more, and gets one more reply; after a line of the story nothing follows
    await page.waitForFunction(() => window.__done || document.querySelectorAll('#stBtns button').length === 3, null, { timeout: 20000 }); if (await page.evaluate(() => window.__done)) return false;
    const l = await page.$$eval('#stBtns button', b => b.map(x => x.textContent)); console.log('   ' + l.join('   ')); await snap('answers'); const own = ['You could let us go.', 'You sound lonely.', "We're not afraid of you."];
    assert.ok(await page.evaluate(([l, own]) => l.every((t, i) => t === '"' + own[i] + '"' || PT_LLM.keeps(own[i], t.slice(1, -1))), [l, own]), 'each answer still means the same');
    await page.waitForTimeout(450); await page.click('#stBtns button:nth-child(2)'); await page.waitForFunction(() => { const b = document.querySelectorAll('#stBtns button'); return b.length === 1; }, null, { timeout: 20000 }); console.log('   ' + await text('#stText p'));
    await page.waitForTimeout(450); await page.click('#stBtns button'); await page.waitForFunction(() => window.__done); return true; };
  let r = await scene(1); assert.ok(!r.wait && !r.by && r.text.startsWith('"Dinner,"'), 'off: the story\'s own line'); assert.ok(!await next());
  if (folder) { // drawing without a graphics chip would take the time that the model needs
    await page.evaluate(() => { const r = __game.renderer; r.render = () => {}; });
    const open = () => page.evaluate(() => { document.body.classList.remove('game'); return __game.showSettings(); }), press = t => page.locator(`#llmBox button:text-is("${t}")`).first().click();
    await open(); await press('Turn on'); await snap('ask'); mode = 'missing'; await press('Download'); await page.waitForFunction(() => /could not be downloaded/.test(document.querySelector('#llmBox [role=status]').textContent));
    mode = 'wrong'; await press('Turn on'); await press('Download'); await page.waitForFunction(() => /not the one/.test(document.querySelector('#llmBox [role=status]').textContent)); assert.ok(!await page.evaluate(() => PT_LLM.on()));
    mode = 'ok'; await press('Turn on'); await press('Download'); await page.waitForFunction(() => /Ready/.test(document.querySelector('#llmBox [role=status]').textContent), null, { timeout: 60000 }); await page.locator('#llmBox').scrollIntoViewIfNeeded(); await snap('on');
    assert.ok(await page.evaluate(() => PT_LLM.on())); await page.evaluate(() => { document.querySelector('#settings').hidden = true; document.body.classList.add('game'); });
    n0 = 0; for (const n of [1, 2, 1]) { r = await scene(n); console.log(r.ms + ' ms ' + (r.by ? 'model ' : 'story ') + r.text); if (r.by) await snap('reply'); assert.equal(await next(), !!r.by, 'the second round needs a reply'); }
    assert.ok(await page.evaluate(() => __game.run.said.length && Object.keys(__game.run.talk).length), 'at least one reply was kept');
    console.log(await page.evaluate(() => PT_LLM.prompt(__game.mindFor(PT_STORIES.clean(JSON.parse(JSON.stringify({ kind: 'story', chapters: [{ id: 'x' }], characters: [{ id: 'a', context: 'You are somebody.' }], values: [{ id: 'reputation' }] }))).characters[0]))));
    assert.ok(await page.evaluate(() => PT_LLM.prompt(__game.mindFor({ context: 'x' }, { situation: 'It rains.' })).includes('It rains.')));
    assert.equal(await page.evaluate(() => PT_LLM.model().id), 'smollm2-135m'); assert.ok(!await page.evaluate(() => PT_LLM.ready(PT_LLM.MODELS[1])));
    // the graphics chip, and what happens when it fails
    const o = { context: 'You are a calm old man.', cue: 'Who are you?' }, put = async () => { await page.evaluate(() => __game.showSettings()); await page.waitForTimeout(300); await page.uncheck('#llmGpu'); await page.check('#llmGpu'); };
    await open(); assert.ok(!await page.isChecked('#llmGpu'), 'off at first'); await page.locator('#llmGpu').scrollIntoViewIfNeeded(); await snap('gpu');
    const lose = (how, time) => page.evaluate(async ([o, how, time]) => { const l = await PT_LLM.load(), was = l.gpu; if (how) l.w.createCompletion = how === 'fails' ? () => Promise.reject(new Error('lost')) : () => new Promise(() => {}); return [was, !!await PT_LLM.reply(o, time), PT_LLM.onGpu()]; }, [o, how, time]);
    await put(); assert.deepEqual(await lose('', 30000), [true, true, true]);
    await put(); assert.deepEqual(await lose('fails', 30000), [true, true, false], 'a chip that fails: the processor answers');
    await put(); assert.deepEqual(await lose('hangs', 1500), [true, false, false], 'a chip that hangs'); assert.deepEqual(await lose('', 30000), [false, true, false]);
    await open(); await page.waitForFunction(() => /did not work/.test(document.querySelector('#llmBox').textContent) && !document.querySelector('#llmGpu').checked); await snap('gpu-lost');
    await page.evaluate(() => { PT_LLM.rest(); navigator.gpu.requestAdapter = async () => null; }); await open(); await page.waitForFunction(() => document.querySelector('#llmGpu').disabled);
    await page.evaluate(() => { document.querySelector('#settings').hidden = true; document.body.classList.add('game'); });
    await page.evaluate(() => PT_LLM.remove()); assert.ok(!await page.evaluate(() => PT_LLM.ready()));
    r = await scene(2); assert.ok(!r.by, 'deleted: the story\'s own line'); await next();
  }
  assert.deepEqual(await page.evaluate(() => [['Better than most.', 'We do better than most.'], ['Better than most.', 'Better than the rest.'], ['You sound lonely.', 'You are not lonely.'], ['You could let us go.', 'We could let you go.'], ["We're not afraid of you.", 'You are not afraid of me.'], ["We're not afraid of you.", 'No, we are not afraid of you.'], ["What's the drill for?", 'The drill is to get out.']].map(([a, b]) => PT_LLM.keeps(a, b))), [false, true, false, false, false, true, false]);
  assert.deepEqual(errors, []); console.log('Everything is as it should be.');
} catch (e) { console.log(errors.join('\n')); await snap('failed'); console.error(e); process.exitCode = 1; }
await browser.close(); site.close(); far.close();
