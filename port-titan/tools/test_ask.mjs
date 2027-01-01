// Checks the page to ask the model anything (ask.html), opened from the settings on a screen of the size of a phone:
//   node tools/test_ask.mjs [FOLDER] [--shots OUT]     FOLDER holds the model and the engine, as for test_llm.mjs. Without it nothing is downloaded or written.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import assert from 'assert/strict';
const { serve, browse3d, atHome, GAME } = createRequire(import.meta.url)('./serve.js');
const args = process.argv.slice(2), i = args.indexOf('--shots'), shots = i < 0 ? null : args.splice(i, 2)[1], [folder] = args;
const far = http.createServer((q, r) => { r.writeHead(200, { 'access-control-allow-origin': '*' }); fs.createReadStream(path.join(folder, path.basename(q.url))).pipe(r); });
await new Promise(d => far.listen(0, '127.0.0.1', d));
const site = await serve(GAME, { change: (p, b) => p === '/llm.js' ? String(b).replace(/https:\/\/[^']*\//g, `http://127.0.0.1:${far.address().port}/`) : b });
const browser = await browse3d(), page = await browser.newPage({ viewport: { width: 400, height: 800 }, deviceScaleFactor: shots ? 2 : 1 }), errors = [];
page.on('pageerror', e => errors.push(e.message)); await atHome(page); await page.goto(site.url); await page.waitForFunction(() => window.__game && __game.state === 'title');
const snap = n => shots && page.screenshot({ path: path.join(shots, n + '.png') }), shown = s => page.evaluate(s => !document.querySelector(s).hidden, s);
try {
  const open = async () => { await page.click('#llmAsk'); await page.waitForFunction(() => { const d = document.querySelector('#edframe').contentDocument; return d && d.querySelector('#go') && !/Loading/.test(d.querySelector('#go').textContent); }); return page.frame({ url: /ask\.html/ }); };
  await page.click('#tSet'); await page.waitForSelector('#llmAsk'); await page.locator('#llmAsk').scrollIntoViewIfNeeded(); await snap('ask-settings'); let f = await open(); await snap('ask');
  assert.ok(await f.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nothing is wider than the screen');
  // the three boxes make the prompt, an empty one is left out, and they are still there on the next visit
  await f.fill('#system', 'You are Oskar.'); await f.fill('#user', 'Hello'); await f.fill('#assistant', 'I have been ');
  const want = '<|im_start|>system\nYou are Oskar.<|im_end|>\n<|im_start|>user\nHello<|im_end|>\n<|im_start|>assistant\nI have been'; assert.equal(await f.textContent('#prompt'), want);
  await f.click('summary'); await f.fill('#seed', '7'); await f.fill('#temperature', '9'); assert.deepEqual(await f.evaluate(() => how()), { ...await f.evaluate(() => L.HOW), temperature: 2, seed: 7 }); await f.fill('#temperature', '0.7'); await snap('ask-options');
  await page.click('#edClose'); assert.ok(await shown('#settings'), 'Close goes to the settings'); await page.waitForFunction(() => document.querySelector('#edframe').contentWindow.location.href === 'about:blank'); f = await open(); assert.equal(await f.textContent('#prompt'), want);
  // a sample exchange comes between the system message and the user's, and can be taken away
  await f.click('#more'); await f.fill('#samples textarea >> nth=0', 'Are you well?'); await f.fill('#samples textarea >> nth=1', 'No.'); await snap('ask-sample');
  assert.equal(await f.textContent('#prompt'), want.replace('<|im_start|>user', '<|im_start|>user\nAre you well?<|im_end|>\n<|im_start|>assistant\nNo.<|im_end|>\n<|im_start|>user'));
  await f.click('#more'); await f.click('#samples button >> nth=1'); assert.equal(await f.$$eval('#samples fieldset', l => l.length), 1); await f.click('#samples button'); assert.equal(await f.textContent('#prompt'), want);
  await f.fill('#system', ''); assert.doesNotMatch(await f.textContent('#prompt'), /system/); await f.fill('#system', 'You are Oskar.');
  if (folder) {
    const idle = () => f.waitForFunction(() => $('go').textContent === 'Send' && !busy, null, { timeout: 60000 }), texts = () => f.$$eval('.reply .t', l => l.map(x => x.textContent));
    await f.click('#go'); await idle(); for (const n of [1, 2]) { await f.click('#go'); await f.waitForFunction(n => $('out').children.length === n, n, { timeout: 60000 }); await idle(); }
    let l = await texts(); console.log(l); assert.match(l[0], /^I have been\W+\w/); assert.equal(l[0], l[1], 'the same seed gives the same reply'); assert.match(await f.textContent('.reply .ms'), /^[\d,]+ ms$/); await snap('ask-reply');
    // Stop keeps what there is, and the next one still works
    await f.click('summary'); await f.fill('#seed', ''); await f.fill('#max_tokens', '400'); await f.fill('#user', 'Tell me a very long story about a ship.'); await f.click('#go'); await f.waitForFunction(() => $('out').children.length === 3 && $('out').firstChild.firstChild.textContent.length > 30, null, { timeout: 60000 }); await f.click('#go'); await idle(); assert.match(await f.textContent('.reply'), /Stopped by you/);
    // too much text is said so, and it goes on working
    await f.fill('#user', 'ship '.repeat(1500)); await f.click('#go'); await idle(); assert.match(await f.textContent('#say'), /too long/); await f.fill('#user', 'Hello'); await f.fill('#max_tokens', '10'); await f.click('#go'); await idle(); assert.equal((await texts()).length, 4);
    // another model is chosen on the page, if its file is in FOLDER: it says its size, comes down, and answers
    const at = await f.evaluate(() => L.MODELS.map(m => [m.id, m.url.split('/').pop(), m.bytes])), more = at.slice(1).find(m => fs.existsSync(path.join(folder, m[1])));
    if (more) { await f.selectOption('#model', more[0]); await f.waitForFunction(() => /^Download/.test($('go').textContent)); await snap('ask-model'); assert.match(await f.textContent('#go'), new RegExp(Math.round((more[2] + 10126184) / 1e6) + ' MB')); await f.click('#go'); await idle(); await f.click('#go'); await f.waitForFunction(() => $('out').children.length === 5, null, { timeout: 60000 }); await idle(); console.log(await f.textContent('.reply')); await snap('ask-answer'); }
  }
  assert.deepEqual(errors, []); console.log('Everything is as it should be.');
} catch (e) { console.log(errors.join('\n')); await snap('failed'); console.error(e); process.exitCode = 1; }
await browser.close(); site.close(); far.close();
