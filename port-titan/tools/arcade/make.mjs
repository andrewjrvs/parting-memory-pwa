// Makes the arcade machines and the pictures on them, for packs/props and packs/arcade:
//   node tools/arcade/make.mjs FOLDER        (run in the game's folder; FOLDER is the npm package three@0.128.0; needs playwright)
// cabinets.js holds the shapes and art.js draws the pictures. A new design goes in the list at the end of art.js, and in ARCADE in data.js.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright');
const three = process.argv[2], here = path.dirname(new URL(import.meta.url).pathname), packs = path.join(here, '../../packs');
if (!three) { console.log('Say where three@0.128.0 is.'); process.exit(1); }
const read = f => fs.readFileSync(f, 'utf8'), browser = await chromium.launch(), page = await browser.newPage();
const FONTS = { 'Bungee': 'bungee', 'Racing Sans One': 'racing-sans-one', 'Bangers': 'bangers', 'Russo One': 'russo-one', 'Press Start 2P': 'press-start-2p' };
await page.setContent('<style>' + Object.entries(FONTS).map(([n, f]) => `@font-face{font-family:'${n}';src:url(data:font/woff2;base64,${fs.readFileSync(path.join(here, 'fonts', f + '.woff2'), 'base64')})}`).join('') + '</style>');
for (const f of [path.join(three, 'build/three.min.js'), path.join(three, 'examples/js/utils/BufferGeometryUtils.js'), path.join(here, 'cabinets.js'), path.join(here, 'art.js')]) await page.addScriptTag({ content: read(f) });
await page.evaluate(names => Promise.all(names.map(n => document.fonts.load(`40px "${n}"`))), Object.keys(FONTS));

// The shapes, without pictures. Everything of one colour or without a picture is one mesh called "cabinet"; "side", "sign", "screen" and "edge" get their looks in the game.
const PART = { side_left: 'side', side_right: 'side', marquee: 'sign', screen: 'screen', trim: 'edge', cabinet: 'cabinet', metal: 'cabinet', glow: 'cabinet' };
for (const [kind, file] of Object.entries({ classic: 'arcade', duo: 'arcadeduo', racer: 'arcaderacer', table: 'arcadetable' })) {
  const parts = await page.evaluate(([kind, PART]) => {
    const out = {};
    ARCADE.forFile(ARCADE.build(kind, .5)).traverse(o => {
      if (!o.isMesh) return;
      const g = o.geometry, p = out[PART[o.name]] || (out[PART[o.name]] = { pos: [], nrm: [], uv: [], col: [], idx: [] }), from = p.pos.length / 3, n = g.attributes.position.count;
      p.pos.push(...g.attributes.position.array); p.nrm.push(...g.attributes.normal.array); for (const i of g.index.array) p.idx.push(i + from);
      if (g.attributes.uv) p.uv.push(...g.attributes.uv.array);
      if (PART[o.name] === 'cabinet') for (let i = 0; i < n; i++) {
        const a = g.attributes.color, c = a ? new THREE.Color(a.getX(i), a.getY(i), a.getZ(i)).convertLinearToSRGB() : o.material.color.clone();
        p.col.push(...[c.r, c.g, c.b].map(v => Math.round(Math.min(1, v) * 255)), 255);
      }
    });
    return out;
  }, [kind, PART]);
  const chunks = [], views = [], accs = [], meshes = []; let size = 0;
  const put = (arr, componentType, type, target, more) => {
    const b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength), pad = (4 - b.length % 4) % 4, n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[type];
    views.push({ buffer: 0, byteOffset: size, byteLength: b.length, target }); chunks.push(b, Buffer.alloc(pad)); size += b.length + pad;
    accs.push({ bufferView: views.length - 1, componentType, count: arr.length / n, type, ...more }); return accs.length - 1;
  };
  let tris = 0;
  for (const [name, p] of Object.entries(parts)) {
    const axis = f => [0, 1, 2].map(k => p.pos.reduce((m, v, i) => i % 3 === k ? f(m, v) : m, f === Math.min ? 1e9 : -1e9)), pos = new Float32Array(p.pos); tris += p.idx.length / 3;
    const attributes = { POSITION: put(pos, 5126, 'VEC3', 34962, { min: axis(Math.min).map(Math.fround), max: axis(Math.max).map(Math.fround) }), NORMAL: put(new Float32Array(p.nrm), 5126, 'VEC3', 34962) };
    if (p.uv.length) attributes.TEXCOORD_0 = put(new Float32Array(p.uv), 5126, 'VEC2', 34962);
    if (p.col.length) attributes.COLOR_0 = put(new Uint8Array(p.col), 5121, 'VEC4', 34962, { normalized: true });
    meshes.push({ name, primitives: [{ attributes, indices: put(new Uint16Array(p.idx), 5123, 'SCALAR', 34963), material: meshes.length }] });
  }
  const gltf = { asset: { version: '2.0', generator: 'port-titan arcade' }, scene: 0, scenes: [{ nodes: meshes.map((_, i) => i) }], nodes: meshes.map((m, i) => ({ name: m.name, mesh: i })), meshes, materials: meshes.map(m => ({ name: m.name })), accessors: accs, bufferViews: views, buffers: [{ byteLength: size, uri: 'data:application/octet-stream;base64,' + Buffer.concat(chunks).toString('base64') }] };
  fs.writeFileSync(path.join(packs, 'props', file + '.gltf.json'), JSON.stringify(gltf)); console.log(file, tris, 'triangles');
}

const pics = await page.evaluate(() => {
  const out = {}, small = (c, w) => { const s = document.createElement('canvas'); s.width = w; s.height = Math.round(c.height * w / c.width); const g = s.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, s.width, s.height); return s.toDataURL('image/webp', .86); };
  for (const d of ART.designs) { out[d.id + '-upright'] = small(ART.side(d, 'upright'), 512); out[d.id + '-table'] = small(ART.side(d, 'table'), 512); out[d.id + '-sign'] = small(ART.marquee(d), 512); out[d.id + '-screen'] = small(ART.screen(d), 512); }
  for (const [n, c] of ART.sprites()) out['play-' + n] = c.toDataURL('image/webp', .9);
  return out;
});
fs.mkdirSync(path.join(packs, 'arcade'), { recursive: true });
for (const [n, u] of Object.entries(pics)) fs.writeFileSync(path.join(packs, 'arcade', n + '.webp'), Buffer.from(u.split(',')[1], 'base64'));
await browser.close();
