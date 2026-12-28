// For thinprop.py: takes {P: places, N: normals, I: corners, most} as JSON on stdin, and answers with the corners of at most that many triangles.
import { readFileSync } from 'fs';
import { join } from 'path';
import { createRequire } from 'module';
const { MeshoptSimplifier: S } = createRequire(join(process.cwd(), 'x.js'))('meshoptimizer'); await S.ready;
const { P, N, I, most } = JSON.parse(readFileSync(0, 'utf8'));
console.log(JSON.stringify([...S.simplifyWithAttributes(new Uint32Array(I), new Float32Array(P), 3, new Float32Array(N), 3, [.15, .15, .15], null, most * 3, 1, [])[0]]));
