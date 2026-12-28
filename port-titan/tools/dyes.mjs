// Works out ahead of time which parts of the game's own models are hair, shirt, pants and shoes: packs/<origin>/<model>.dye.json.
//   node tools/dyes.mjs [--check] [WORD]        (needs playwright; WORD: only models with it in their path)
// The game itself does the work (study() in outfit.js), in a browser, for every look that uses a model. Run this again when a model, LOOKS, SLIME or anything
// that study() calls changes. --check writes nothing and says which files no longer fit.
import { createRequire } from 'module';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { deflateRawSync, inflateRawSync } from 'zlib';
const { GAME, openGame } = createRequire(import.meta.url)('./serve.js');
const args = process.argv.slice(2), check = args.includes('--check'), word = args.find(a => !a.startsWith('--')) || '';

const start = async () => { const g = await openGame('dressUp'); await g.page.evaluate(async () => { requestAnimationFrame = () => 0; dyeAnswers = async () => null; await loadPacks(); await loadingPacks; }); return g; };
let one = await start();
// every person the game can draw, by the model that draws them. Two looks that ask the same of a model share an answer
const jobs = await one.page.evaluate(word => {
  const by = {}; for (const race in MODEL_PACK) for (const gender of ['f', 'm']) for (let look = 0; look <= LAST_LOOK; look++) {
    const h = { race, gender, look }; ensurePack(h); const c = packPick(h); if (!c) throw new Error('no model for ' + JSON.stringify(h));
    const file = c.url.replace(/^.*packs\//, 'packs/'), way = PT_OUTFIT.way(dyeOf(h)); if (file.includes(word)) ((by[file] = by[file] || {})[way] = by[file][way] || h);
  } return Object.entries(by); }, word);

let bytes = 0, bad = 0, n = 0;
async function work() {
  let game = one; one = null; if (!game) game = await start();
  for (let k = 0; jobs.length; k++) {
    const [file, ways] = jobs.shift(), list = [];
    for (const [way, h] of Object.entries(ways)) {
      const meshes = await game.page.evaluate(async h => {
        const c = packPick(h); if (!await needChar(h)) throw new Error(c.failed); const at = []; c.gltf.scene.traverse(o => { if (o.isSkinnedMesh) at.push(o.geometry); });
        dressUp(THREE.SkeletonUtils.clone(c.gltf.scene), h);
        const out = at.map(g => { const found = PT_OUTFIT.found(g), a = g.attributes.outfit; return { points: g.attributes.position.count, found, zone: found && a ? btoa(Array.from(PT_OUTFIT.squeeze(a.array), b => String.fromCharCode(b)).join('')) : '' }; });
        freeParts(c.gltf.scene); c.gltf = null; return out;
      }, h);
      meshes.forEach((m, i) => { list[i] = list[i] || { points: m.points, ways: {} }; if (m.zone) list[i].ways[way] = { zone: deflateRawSync(Buffer.from(m.zone, 'base64'), { level: 9 }).toString('base64'), found: m.found }; });
    }
    const out = join(GAME, file.replace('.gltf.json', '.dye.json')), text = JSON.stringify(list); n++; bytes += text.length;
    // compared once unpacked, since another version of zlib may pack the same thing differently
    const plain = t => JSON.stringify(JSON.parse(t), (k, v) => k === 'zone' ? inflateRawSync(Buffer.from(v, 'base64')).toString('base64') : v);
    if (check) { if (!existsSync(out) || plain(readFileSync(out, 'utf8')) !== plain(text)) { bad++; console.log('no longer fits: ' + file); } } else writeFileSync(out, text);
  }
  await game.close();
}
await Promise.all([work(), work(), work()]);
console.log(n + ' models, ' + (bytes / 1e6).toFixed(1) + ' MB' + (check ? ', ' + bad + ' to make again' : '')); process.exit(bad ? 1 : 0);
