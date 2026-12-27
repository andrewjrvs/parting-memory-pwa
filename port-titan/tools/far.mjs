// Makes the list of triangles that a character model is drawn with from a distance: packs/<origin>/<model>.far.json, for every model over 15000 triangles.
//   npm i meshoptimizer && node tools/far.mjs [WORD]      (only models with WORD in their path)
// It picks some of the corners that the model already has, so the skeleton, the picture and the colors of an outfit fit without any change.
// Run it again for a model whose file changes: the game leaves out a list that does not match its model.
import { readFileSync, writeFileSync, readdirSync, rmSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const { MeshoptSimplifier: S } = createRequire(join(process.cwd(), 'x.js'))('meshoptimizer'); await S.ready;
const packs = join(dirname(fileURLToPath(import.meta.url)), '../packs'), word = process.argv[2] || '', MANY = 15000, FEW = 6000;
const NUM = { 5120: ['readInt8', 1, 127], 5121: ['readUInt8', 1, 255], 5122: ['readInt16LE', 2, 32767], 5123: ['readUInt16LE', 2, 65535], 5125: ['readUInt32LE', 4, 1], 5126: ['readFloatLE', 4, 1] }, SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
for (const pack of readdirSync(packs)) {
  if (['anims', 'props', 'ships', 'weapons', 'blockade'].includes(pack)) continue;
  for (const name of readdirSync(join(packs, pack))) {
    if (!name.endsWith('.gltf.json') || !(pack + '/' + name).includes(word)) continue;
    const j = JSON.parse(readFileSync(join(packs, pack, name), 'utf8')), out = join(packs, pack, name.replace('.gltf.json', '.far.json')), bins = j.buffers.map(b => Buffer.from(b.uri.slice(b.uri.indexOf(',') + 1), 'base64'));
    const read = i => {
      const a = j.accessors[i], v = j.bufferViews[a.bufferView], [how, size, top] = NUM[a.componentType], k = SIZE[a.type], step = v.byteStride || size * k, at = (v.byteOffset || 0) + (a.byteOffset || 0), b = bins[v.buffer], to = new (a.type === 'SCALAR' ? Uint32Array : Float32Array)(a.count * k);
      for (let n = 0; n < a.count; n++) for (let c = 0; c < k; c++) to[n * k + c] = b[how](at + n * step + c * size) / (a.normalized ? top : 1); return to;
    };
    const parts = j.meshes.flatMap(m => m.primitives), all = parts.reduce((n, p) => n + j.accessors[p.indices].count / 3, 0); if (all <= MANY) { rmSync(out, { force: true }); continue; }
    const far = [], log = [];
    for (const p of parts) {
      const I = read(p.indices), P = read(p.attributes.POSITION), N = read(p.attributes.NORMAL), U = read(p.attributes.TEXCOORD_0), n = P.length / 3, A = new Float32Array(n * 5), most = Math.max(400, Math.floor(I.length / 3 / all * FEW)) * 3;
      for (let i = 0; i < n; i++) { A.set(N.subarray(i * 3, i * 3 + 3), i * 5); A.set(U.subarray(i * 2, i * 2 + 2), i * 5 + 3); }
      let [J] = S.simplifyWithAttributes(I, P, 3, A, 5, [.2, .2, .2, .5, .5], null, Math.min(most, I.length), .1, []);
      if (J.length > most * 1.6) [J] = S.simplifyWithAttributes(I, P, 3, A, 5, [.05, .05, .05, .2, .2], null, Math.min(most, I.length), .3, ['Permissive']);
      const T = n > 65535 ? Uint32Array : Uint16Array; far.push({ points: n, corners: I.length, wide: T === Uint32Array, list: Buffer.from(new T(J).buffer).toString('base64') }); log.push(I.length / 3 + '>' + J.length / 3);
    }
    writeFileSync(out, JSON.stringify(far)); console.log(pack + '/' + name, log.join(' '));
  }
}
