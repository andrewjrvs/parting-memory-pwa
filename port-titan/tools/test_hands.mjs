// Pictures of any character in any action, close to the hands if wanted. test_hands.js, which runs in the page, says what a job can ask for.
//   echo '[{"h":{"race":"terran","gender":"f","look":3,"weapon":"rifle"},"clip":"aim","v":["front","side"],"z":0.6,"o":"out.jpg"}]' | node tools/test_hands.mjs      (needs playwright)
import { createRequire } from 'module';
import { readFileSync, writeFileSync } from 'fs';
const { openGame } = createRequire(import.meta.url)('./serve.js');
const jobs = JSON.parse(readFileSync(0, 'utf8')), { page, close } = await openGame('buildHero,mixers,ensurePack,WEAPON_MODEL,needChar', { width: 390, height: 844 });
await page.addScriptTag({ content: 'window.__t = __game;' + readFileSync(new URL('test_hands.js', import.meta.url), 'utf8') });
await page.evaluate(() => loadingPacks);
for (const j of jobs) {
  const d = await page.evaluate(j => shoot(j), j);
  if (String(d).startsWith('data:')) { writeFileSync(j.o, Buffer.from(d.split(',')[1], 'base64')); console.log('ok', j.o); } else console.log(d);
}
await close();
