// Running a blockade: an arcade shooter in the style of Galaga, for the story step "blockade" (runBlockade() in index.html).
// PT_BLOCKADE.play({hull, max, friends, boss, gun, pilot, ship, name, power, ctx, sound, onSound}) opens it over the whole page and answers, when it is over,
// {won, skipped, hull, downed, score}. won is false if the player slipped past any part. It needs nothing else from the game.
// ship is the crew's own ship ('wren' or 'kestrel'), name is what she is called, and power multiplies her shots.
// Everything is drawn on one 2D canvas. The ships are the game's own models, drawn from above once and saved in packs/blockade/.
window.PT_BLOCKADE = (() => {
'use strict';
const TAU = Math.PI * 2, FILES = 'packs/blockade/';
let root = null, cv, g, opt = {}, done = null;
const $ = id => root.querySelector('#bk-' + id);
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.random() * a.length | 0];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- what can be tuned ---------- */
const SHOT = 25, CRASH = 14, KETTLE = 12, PAL_TIME = 9, JAM = 8, SHIELD = 64; // SHIELD: how far round the Wren the hauler from Jupiter stops everything
const BOSS = {gun: 80, core: 430, beam: 35, rage: .45}; // strength of each gun and of the engine room, damage of the big beam, and the share of the engine room left when she starts to shoot faster
// hp: shots it takes. size: drawn size. v: flying speed. pts: score. Raiders from Mars, Venus and Jupiter fly only as friends, so that nobody shoots at the wrong ship.
const KIND = {
  mercurian: {hp: 4, size: 42, v: 170, pts: 100}, terran: {hp: 3, size: 42, v: 165, pts: 100}, neptunian: {hp: 6, size: 44, v: 175, pts: 140},
  uranian: {hp: 3, size: 44, v: 225, pts: 160}, saturnian: {hp: 11, size: 46, v: 135, pts: 220}, gunboat: {hp: 130, size: 92, v: 95, pts: 900}
};
const WAVES = [
  {name: 'The picket line', line: 'Eighteen raiders, and they have seen you.'},
  {name: 'In the tail', line: 'Mind the ice. It stops their shots too.'},
  {name: 'The gunboats', line: 'Two big ones. Shoot between the volleys.'},
  {name: 'The minefield', line: 'Hit a mine and it bursts. Do it from far away.'},
  {name: 'The nets', line: 'Shoot the ship at either end, and the net goes out.'},
  {name: 'The wheel', line: 'They circle round their leader. Now and then one lets go.'},
  {name: '', line: 'She lies right across the way. Take out her guns.'}
], LAST = WAVES.length - 1;
// Friends who can be called once each. Every one of them flies in, with their name on the ship, for as long as they help.
const PALS = {
  mercury: {name: 'Mercury', ship: 'raider-mercurian', what: 'Miners come alongside and mend the whole hull'},
  venus: {name: 'Venus', ship: 'raider-venusian', what: 'Three yachts ram everything in the way'},
  earth: {name: 'Earth', ship: 'raider-terran', what: 'Jams their guns for eight seconds'},
  mars: {name: 'Mars', ship: 'raider-martian', what: 'Two wingmen fly beside you and shoot'},
  jupiter: {name: 'Jupiter', ship: 'raider-jovian', what: 'A hauler takes every shot meant for you'},
  neptune: {name: 'Neptune', ship: 'raider-neptunian', what: 'One great blast hits everything at once'}
};

/* ---------- pictures ---------- */
const IMG = {}; let ready = null;
// Loads every picture. One that does not come is left out, so that a bad connection cannot stop the story.
function load() {
  const names = ['corvette', 'comet', 'earth', 'ice0', 'ice1', 'ice2', 'wren0', 'wren1', 'wren2', 'wren3', 'wren4', 'kestrel0', 'kestrel1', 'kestrel2', 'kestrel3', 'kestrel4', 'gunboat', ...Object.values(PALS).map(p => p.ship), 'raider-uranian', 'raider-saturnian'];
  return ready || (ready = Promise.all(names.map(k => new Promise(res => { const i = new Image(); i.onload = res; i.onerror = () => { ready = null; res(); }; i.src = FILES + k + '.webp'; IMG[k] = i; }))));
}
const pic = k => IMG[k === 'gunboat' ? k : 'raider-' + k];
const ok = i => i && i.complete && i.naturalWidth;
// a picture that is painted once. A phone can restart its graphics process, which empties every canvas, so it is painted again then
function painted(w, h, draw) { const c = document.createElement('canvas'), x = c.getContext('2d'), go = () => draw(x); c.width = w; c.height = h; go(); c.addEventListener('contextrestored', go); return c; }
const dot = (size, stops) => painted(size, size, x => { const r = size / 2, q = x.createRadialGradient(r, r, 0, r, r, r); stops.forEach(([p, col]) => q.addColorStop(p, col)); x.fillStyle = q; x.fillRect(0, 0, size, size); });
const GLOW = {
  red: dot(64, [[0, '#fff'], [.22, '#ffd0b0'], [.36, '#ff3a2c'], [.55, 'rgba(229,38,46,.4)'], [1, 'rgba(229,38,46,0)']]),
  blue: dot(64, [[0, 'rgba(230,250,255,1)'], [.3, 'rgba(120,215,250,.8)'], [1, 'rgba(60,150,230,0)']]),
  fire: dot(64, [[0, 'rgba(255,250,225,1)'], [.3, 'rgba(255,180,80,.9)'], [.65, 'rgba(230,70,30,.4)'], [1, 'rgba(120,20,10,0)']]),
  halo: dot(256, [[0, 'rgba(190,235,255,.75)'], [.35, 'rgba(110,190,235,.32)'], [1, 'rgba(40,100,160,0)']])
};
// the tail of the comet: a beam that widens and fades, with soft edges
const TAIL = painted(200, 260, x => { for (let y = 0; y < 260; y++) { const u = 1 - y / 260, w = 34 + 66 * u, a = (1 - u) ** 1.3 * .75, q = x.createLinearGradient(100 - w, 0, 100 + w, 0); for (const [p, k] of [[0, 0], [.25, .25], [.5, 1], [.75, .25], [1, 0]]) q.addColorStop(p, `rgba(${215 - 90 * u | 0},${243 - 50 * u | 0},255,${a * k})`); x.fillStyle = q; x.fillRect(0, y, 200, 1); } });
// drawn nose up; a is the way it is heading
function sprite(i, x, y, size, a = -Math.PI / 2, alpha = 1) {
  if (!ok(i)) return; g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); g.globalAlpha *= alpha; g.drawImage(i, -size / 2, -size / 2, size, size); g.restore();
}
const glow = (i, x, y, s, a = 1) => { g.globalAlpha = a; g.drawImage(i, x - s / 2, y - s / 2, s, s); g.globalAlpha = 1; };

/* ---------- the size of the sky: W by H is where ships fly, OX is the empty sky at each side ---------- */
let W = 360, H = 640, K = 1, OX = 0, dpr = 1;
function resize() {
  const w = innerWidth, h = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  if (w < h) { H = clamp(360 * h / w, 540, 800); } else H = h < 500 ? 470 : 640;
  K = h / H; W = Math.min(w / K, 620); OX = (w / K - W) / 2;
  if (me) { me.x = me.tx = clamp(me.x, 20, W - 20); me.y = me.ty = clamp(me.y, H * .45, floorY()); }
}
const floorY = () => H - 32 - (innerWidth > innerHeight && innerHeight <= 480 ? 0 : 66 / K); // above the friends' buttons

/* ---------- sound: made here, no files ---------- */
let ac, out, muted = false, beat = 0, note = 0;
function wake() { if (!ac) try { ac = opt.ctx || new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } if (!out) { out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); } if (ac.state === 'suspended') ac.resume().catch(() => {}); }
function tone(f, to, len, type = 'square', vol = .1) { if (!ac || muted) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len); }
let hiss;
function boom(len = .3, vol = .3, cut = 900) { if (!ac || muted) return; if (!hiss) { hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime; s.buffer = hiss; f.type = 'lowpass'; f.frequency.setValueAtTime(cut, t); f.frequency.exponentialRampToValueAtTime(60, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(v).connect(out); s.start(t); s.stop(t + len); }
const BASS = [55, 55, 82, 55, 65, 65, 98, 49];
function music(dt) { beat -= dt; if (beat > 0) return; beat = wave === LAST ? .19 : .25 - wave * .006; const f = BASS[(note >> 2) % 8]; tone(note % 4 === 3 ? f * 2 : f, f, .18, 'triangle', .2); if (note % 8 === 4) boom(.05, .06, 6000); note++; }

/* ---------- the state of a run ---------- */
let mode = 'closed', T = 0, me, foes = [], shots = [], hits = [], ice = [], bits = [], drops = [], pops = [], boss = null, pals = {}, helpers = [], script = [];
let wave = 0, wt = 0, shake = 0, score = 0, downed = 0, kills = 0, gun = 1, zoom = 0, bannerT = 0, waveScore = 0, waveDowned = 0, waveGun = 1, skipped = 0, tries = 0, slow = 0, wavePals = {}, mines = [], nets = [], jam = 0, HULL = 60, raf = 0;
const stars = Array.from({length: 130}, () => ({x: Math.random(), y: Math.random(), z: rnd(.2, 1)}));
const flakes = Array.from({length: 34}, () => ({x: Math.random(), y: Math.random(), z: rnd(.5, 1.4), a: rnd(0, 6)}));
let best = 0; try { best = +localStorage.getItem('portTitanBlockadeBest') || 0; } catch {}

function newRun() {
  score = downed = kills = skipped = 0; gun = 1; tries = 0; pals = {}; for (const k in PALS) if ((opt.friends || []).includes(k)) pals[k] = 'ready';
  helpers = []; jam = 0; HULL = Math.max(20, opt.max | 0 || 60); me = {x: W / 2, y: floorY(), tx: W / 2, ty: floorY(), hull: Math.min(HULL, Math.max(HULL / 2, opt.hull || HULL)), vx: 0, cool: 0, safe: 0}; startWave(0);
}
function startWave(n, retry) {
    wave = n; wt = 0; foes = []; shots = []; hits = []; ice = []; drops = []; script = []; boss = null; slow = 0; mines = []; nets = []; bits = []; pops = []; diveT = 2; mode = 'play';
  waveScore = score; waveDowned = downed; waveGun = gun; if (!retry) { tries = 0; wavePals = {...pals}; for (const k in wavePals) if (wavePals[k] === 'on') wavePals[k] = 'used'; } me.safe = 1.5;
  show('hud', 'pals'); $('foe').hidden = true; drawPals(); hud(); banner(n === LAST ? bossName() : WAVES[n].name, WAVES[n].line); BUILD[n](); tone(220, 440, .25, 'triangle', .15);
}
const bossName = () => opt.boss || 'The Elder Brother';
function banner(h, p, len = 2.6) { const b = $('ban'); b.children[0].textContent = h; b.children[1].textContent = p; b.hidden = false; b.style.animation = 'none'; b.offsetWidth; b.style.animation = ''; bannerT = len; }

/* ---------- enemies ---------- */
// Ships fly by steering at one point after another, then take their place in the formation. Points are parts of the sky, 0 to 1.
const SWOOP = {
  left: [[-.1, .3], [.35, .55], [.75, .5], [.7, .25]], right: [[1.1, .3], [.65, .55], [.25, .5], [.3, .25]],
  mid: [[.5, -.1], [.5, .35], [.15, .5], [.2, .2]], midR: [[.5, -.1], [.5, .35], [.85, .5], [.8, .2]],
  crossL: [[-.1, .1], [.5, .4], [1.15, .55]], crossR: [[1.1, .1], [.5, .4], [-.15, .55]],
  weave: [[.25, -.1], [.75, .25], [.25, .45], [.8, .7], [.5, 1.2]], weaveR: [[.75, -.1], [.25, .25], [.75, .45], [.2, .7], [.5, 1.2]]
};
function foe(k, path, slot, then = 'join') { const p = SWOOP[path], s = p[0], q = p[1], d = KIND[k]; foes.push({k, d, hp: d.hp, x: s[0] * W, y: s[1] * H, a: Math.atan2((q[1] - s[1]) * H, (q[0] - s[0]) * W), way: p.slice(1).map(v => [v[0] * W, v[1] * H]), wT: 0, slot, then, mode: 'fly', cool: rnd(1.5, 4), flash: 0, r: d.size * .36}); if (slot && slot[3] === 'hub') foes[foes.length - 1].hp = 230; }
const later = (t, f) => script.push({t, f});
function string(t, n, path, make, gap = .29) { for (let i = 0; i < n; i++) later(t + i * gap, () => { const [k, slot, then] = make(i); foe(k, path, slot, then); }); }
const BUILD = [
  () => {
    string(1.6, 6, 'left', i => ['terran', [i, 2, 6]]); string(4, 6, 'right', i => ['mercurian', [5 - i, 1, 6]]); string(6.6, 3, 'mid', i => ['neptunian', [i, 0, 6]]); string(6.6, 3, 'midR', i => ['neptunian', [5 - i, 0, 6]]);
  },
  () => {
    for (let t = 1; t < 25; t += rnd(.55, .85)) later(t, () => ice.push(rock(rnd(.04, .96) * W, -40, Math.random() < .35 ? 30 : 20)));
    string(3, 5, 'crossL', () => ['uranian', null, 'gone'], .28); string(7, 5, 'crossR', () => ['uranian', null, 'gone'], .28);
    string(11, 5, 'weave', () => ['neptunian', null, 'gone'], .32); string(15, 5, 'weaveR', () => ['neptunian', null, 'gone'], .32);
    string(19.5, 4, 'crossL', () => ['uranian', null, 'gone'], .28); string(19.5, 4, 'crossR', () => ['uranian', null, 'gone'], .28); string(22.5, 2, 'weave', () => ['saturnian', null, 'gone'], .8);
  },
  () => {
    later(1.6, () => { foe('gunboat', 'mid', [0, 0, 2, 'big']); foe('gunboat', 'midR', [1, 0, 2, 'big']); });
    string(4, 6, 'left', i => ['mercurian', [i, 3, 6]]); string(6.5, 6, 'right', i => [i % 2 ? 'saturnian' : 'uranian', [5 - i, 2.2, 6]]);
  },
  () => {
    for (let i = 0; i < 20; i++) later(1 + i * 1.15, () => mines.push({x: rnd(.07, .93) * W, y: -24, vy: rnd(42, 66), a: rnd(0, 6), hp: 3, fuse: -1}));
    string(3, 4, 'crossR', () => ['uranian', null, 'gone'], .3); string(6.5, 5, 'weave', () => ['terran', null, 'gone'], .34); string(10.5, 5, 'weaveR', () => ['mercurian', null, 'gone'], .34);
    string(14.5, 5, 'crossL', () => ['uranian', null, 'gone'], .28); string(18, 4, 'weave', () => ['neptunian', null, 'gone'], .36); string(18, 4, 'weaveR', () => ['neptunian', null, 'gone'], .36);
  },
  () => {
    // each net leaves a way round on one side, a little narrower each time
    [[1.4, 0.07, .7], [6, .3, .93], [10.5, 0.07, .76], [14, .24, .93], [18, 0.07, .5], [18, .5, .93], [22, .1, .9]].forEach(([t, a, b]) => later(t, () => net(a, b)));
    string(3.5, 4, 'crossL', () => ['uranian', null, 'gone'], .3); string(9, 4, 'crossR', () => ['mercurian', null, 'gone'], .32); string(16, 4, 'weave', () => ['uranian', null, 'gone'], .34); string(20.5, 5, 'crossL', () => ['neptunian', null, 'gone'], .32);
  },
  () => {
    later(1.4, () => foe('gunboat', 'mid', [0, 0, 1, 'hub']));
    string(3, 9, 'left', i => [i % 3 ? 'terran' : 'saturnian', [i, 0, 9, 'ring']], .3); string(6, 6, 'right', i => ['uranian', [i, 1, 6, 'ring']], .3);
    string(15, 9, 'right', i => ['mercurian', [i + .5, 0, 9, 'ring']], .3);
  },
  () => later(1.2, () => {
    const L = Math.min(W * .94, 440, H * .75);
    boss = {x: -L * .7, y: Math.max(H * .235, 104 / K + L * .17), L, t: 0, open: false, hp: BOSS.core, max: BOSS.core, flash: 0, dead: 0, guns: [-.36, -.15, .13, .33].map((f, i) => ({f, hp: BOSS.gun, i, flash: 0, a: Math.PI / 2}))};
    $('foe').hidden = false; tone(70, 45, 1.2, 'sawtooth', .16);
  })
];
function slotAt(s) {
  if (s[3] === 'hub') return [W / 2 + Math.sin(T * .6) * W * .1, H * .27];
  if (s[3] === 'ring') { const [x, y] = slotAt([0, 0, 1, 'hub']), a = (s[1] ? -1 : 1) * wt * (s[1] ? .8 : .55) + s[0] / s[2] * TAU, R = s[1] ? 82 : Math.min(W * .4, 158) + Math.sin(wt * .7) * 10; return [x + Math.cos(a) * R, y + Math.sin(a) * R * .8]; }
  if (s[3] === 'big') return [W / 2 + (s[0] ? 1 : -1) * W * .24 + Math.sin(T * .7) * 10, H * .2];
  const gap = Math.min(52, (W - 36) / s[2]); return [W / 2 + (s[0] - (s[2] - 1) / 2) * gap + Math.sin(T * .9) * Math.min(16, W * .03), H * .155 + s[1] * 46 + Math.sin(T * 1.7 + s[0]) * 3];
}
function rock(x, y, r) { return {x, y, r, vx: rnd(-14, 14), vy: rnd(70, 125) * (r < 16 ? 1.25 : 1), a: rnd(0, 6), va: rnd(-1.2, 1.2), hp: r > 25 ? 7 : r > 15 ? 4 : 1, i: 'ice' + (Math.random() * 3 | 0), flash: 0}; }
function net(a, b) { const n = {y: -30, x1: a * W, x2: b * W, ends: []}; for (const x of [n.x1, n.x2]) { const d = KIND.saturnian; const e = {k: 'saturnian', d, hp: 13, x, y: -30, a: Math.PI / 2, way: [], wT: 0, mode: 'net', cool: rnd(1, 2.5), flash: 0, r: d.size * .4}; n.ends.push(e); foes.push(e); } nets.push(n); }
function bad(x, y, a, v) { if (jam > 0) return; v *= 1 + wave * .025; shots.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v}); }
const aim = (x, y) => Math.atan2(me.y - y, me.x - x);

function steer(e, tx, ty, dt) {
  e.wT += dt; let d = Math.atan2(ty - e.y, tx - e.x) - e.a; d = Math.atan2(Math.sin(d), Math.cos(d));
  const turn = (3.4 + e.wT * 2.5) * dt; e.a += clamp(d, -turn, turn); const v = e.d.v * (.95 + wave * .03); e.x += Math.cos(e.a) * v * dt; e.y += Math.sin(e.a) * v * dt; return Math.hypot(tx - e.x, ty - e.y);
}
function moveFoe(e, dt) {
  e.flash -= dt; const big = e.k === 'gunboat';
  if (e.mode === 'net') { e.y += 47 * dt; if (e.y > 40 && e.y < H * .5 && (e.cool -= dt) < 0) { e.cool = rnd(2, 3.2); bad(e.x, e.y + 14, aim(e.x, e.y), 160); } return e.y < H + 40; }
  if (e.mode === 'fly' || e.mode === 'dive') {
    const w = e.way[0]; if (w && steer(e, w[0], w[1], dt) < 30) { e.way.shift(); e.wT = 0; }
    if (e.mode === 'dive' && e.burst > 0 && e.y > H * .3 && e.y < H * .66 && (e.cool -= dt) < 0) { e.cool = .28; e.burst--; bad(e.x, e.y, aim(e.x, e.y) + rnd(-.08, .08), 190); tone(520, 180, .1, 'square', .03); }
    if (e.mode === 'fly' && e.then === 'gone' && e.y > 0 && e.y < H * .55 && (e.cool -= dt) < 0) { e.cool = rnd(1.3, 2.5); bad(e.x, e.y, aim(e.x, e.y), 165); }
    if (!e.way.length) { if (e.then === 'gone') return false; if (e.mode === 'dive') { e.x = clamp(e.x, 20, W - 20); e.y = -40; e.a = Math.PI / 2; } e.mode = 'join'; e.wT = 0; }
  } else if (e.mode === 'join') {
    const [x, y] = slotAt(e.slot); if (steer(e, x, y, dt) < (e.slot[3] === 'ring' ? 34 : 14) || e.wT > 4) { e.mode = 'hold'; e.cool = rnd(1, 4); }
  } else {
    const [x, y] = slotAt(e.slot), m = Math.min(1, dt * (e.slot[3] === 'ring' ? 9 : 6)); e.x += (x - e.x) * m; e.y += (y - e.y) * m; let d = Math.PI / 2 - e.a; e.a += Math.atan2(Math.sin(d), Math.cos(d)) * m;
    if (e.slot[3] === 'ring' && (e.cool -= dt) < 0) { e.cool = rnd(3, 6); bad(e.x, e.y, aim(e.x, e.y), 150); }
    if (big && (e.cool -= dt) < 0) { e.n = (e.n || 0) + 1; const a = aim(e.x, e.y + 30); if (e.n % 3) { for (let i = -2; i <= 2; i++) bad(e.x, e.y + 34, a + i * .2, 150); e.cool = 1.5; } else { for (let i = 0; i < 3; i++) for (const s of [-27, 27]) bad(e.x + s, e.y + 10 - i * 20, Math.PI / 2, 215); e.cool = 1.9; } if (e.slot[3] === 'hub' && e.n % 4 === 0) for (let i = 0; i < 16; i++) bad(e.x, e.y, i / 16 * TAU, 120); tone(200, 70, .2, 'sawtooth', .07); }
  }
  return true;
}
let diveT = 0;
function dives(dt) {
  if ((diveT -= dt) > 0) return; const line = foes.filter(e => e.mode === 'hold' && e.k !== 'gunboat'); if (!line.length) { diveT = .5; return; }
  const left = foes.length; diveT = left < 5 ? .85 : wave ? 1.5 : 1.8; const n = wave && left > 6 ? 2 : Math.random() < .3 ? 2 : 1;
  for (let i = 0; i < n; i++) { const e = pick(line); if (e.mode !== 'hold') continue; const s = e.x < W / 2 ? -1 : 1; e.mode = 'dive'; e.wT = 0; e.burst = 2; e.cool = 0; e.way = [[clamp(e.x + s * 46, 16, W - 16), e.y - 8], [clamp(me.x + rnd(-60, 60), 24, W - 24), H * .6], [clamp(me.x + rnd(-30, 30), 24, W - 24), H + 60]]; }
  tone(900, 300, .5, 'sine', .05);
}

function moveBoss(b, dt) {
  b.t += dt; b.flash -= dt;
  if (b.dead) { b.beam = null; b.dead += dt; if (b.dead < 1.6 && Math.random() < dt * 16) { blast(b.x + rnd(-.45, .45) * b.L, b.y + rnd(-14, 14), rnd(.8, 1.7)); boom(.3, .2); } if (b.dead > 1.6 && !b.split) { b.split = 1; blast(b.x, b.y, 4); boom(1.4, .6, 1600); shake = 14; } if (b.dead > 3) win(); return; }
  const tx = W / 2 + Math.sin(b.t * .5) * Math.max(8, (W - b.L) / 2); b.x += (tx - b.x) * Math.min(1, dt * 1.3); if (b.t < 2.4) return;
  const live = b.guns.filter(q => q.hp > 0), rage = b.open && b.hp < b.max * BOSS.rage;
  for (const q of b.guns) { q.flash -= dt; q.x = b.x + q.f * b.L; q.y = b.y + b.L * .055; if (q.hp <= 0) continue; const d = aim(q.x, q.y) - q.a; q.a += clamp(d, -dt * 2.5, dt * 2.5); }
  // the big beam: a thin line shows where it is going to be, a second before it comes
  if (b.beam) { const m = b.beam; m.t += dt; if (m.t > 1 && !m.on) { m.on = true; shake = 9; boom(.8, .5, 2400); tone(140, 60, .7, 'sawtooth', .16); } if (m.t > 1 && m.t < 1.65 && Math.abs(me.x - m.x) < 25) hurtMe(BOSS.beam); if (m.t > 1.7) b.beam = null; }
  else if (jam <= 0 && (b.next = (b.next === undefined ? 7 : b.next) - dt) < 0) { b.beam = {x: clamp(me.x, 24, W - 24), t: 0}; b.next = rage ? 3.2 : b.open ? 5 : 7.5; tone(300, 1500, .95, 'sine', .07); }
  b.cool = (b.cool || 0) - dt; if (b.cool > 0) return;
  if (live.length) {
    if (b.t % 10 < 6.5) { b.turn = (b.turn || 0) + 1; const q = live[b.turn % live.length], fan = live.length < 3 ? [-.4, -.2, 0, .2, .4] : [-.2, 0, .2]; for (const o of fan) bad(q.x + Math.cos(q.a) * 16, q.y + Math.sin(q.a) * 16, q.a + o, 170); b.cool = .36 + live.length * .05; tone(300, 90, .14, 'sawtooth', .05); }
    else { const gap = clamp((b.gap || W / 2) + rnd(-.42, .42) * W, .12 * W, .88 * W), n = Math.round(W / 26); b.gap = gap; for (let i = 0; i <= n; i++) { const x = i / n * W; if (Math.abs(x - gap) > 42) bad(x, b.y + 26 + Math.abs(x - gap) * .1, Math.PI / 2, 135); } b.cool = 1.35; tone(120, 50, .4, 'sawtooth', .1); }
  } else {
    if (!b.open) { b.open = true; b.cool = 1.6; b.next = 3; banner('Her guns are gone', 'Now the engine room, in the middle.'); drops.push({x: b.x, y: b.y, k: 'kettle'}); return; }
    if (rage && !b.mad) { b.mad = true; b.cool = 1; banner('She is burning', 'And she has stopped being careful.'); return; }
    b.turn = (b.turn || 0) + 1; if (b.turn % 5 === 0) { for (let i = 0; i < 20; i++) bad(b.x, b.y + 14, i / 20 * TAU + b.turn, 122); b.cool = rage ? .7 : .95; } else { const a = Math.PI / 2 + Math.sin(b.turn * .9) * .8; for (const o of [-.3, -.15, 0, .15, .3]) bad(b.x, b.y + 16, a + o, 172); b.cool = rage ? .33 : .44; } tone(260, 80, .15, 'sawtooth', .05);
    if (foes.length < (rage ? 5 : 3) && Math.random() < .2) foe('uranian', Math.random() < .5 ? 'crossL' : 'crossR', null, 'gone');
  }
}
const bossLife = b => (b.guns.reduce((s, q) => s + Math.max(0, q.hp), 0) + Math.max(0, b.hp)) / (4 * BOSS.gun + b.max);

/* ---------- damage ---------- */
function blast(x, y, s = 1) { pops.push({x, y, s, t: 0}); const n = Math.min(24, 9 * s | 0); for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(30, 150) * Math.sqrt(s); bits.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: rnd(.3, .8), c: Math.random() < .5 ? '#ffb050' : '#9aa6b2'}); } }
function hurtFoe(e, n) {
  e.hp -= n; e.flash = .07; if (e.hp > 0 || e.gone) return; e.gone = true; downed++; kills++; score += e.d.pts * (e.mode === 'dive' ? 2 : 1); blast(e.x, e.y, e.k === 'gunboat' ? 3 : 1); boom(e.k === 'gunboat' ? .8 : .28, e.k === 'gunboat' ? .5 : .24); if (e.k === 'gunboat') { shake = 9; drops.push({x: e.x, y: e.y, k: 'kettle'}); }
  else if (kills % 20 === 0) drops.push({x: e.x, y: e.y, k: 'kettle'}); else if (kills % 10 === 0 && gun < 3) drops.push({x: e.x, y: e.y, k: 'gun'});
}
function hurtIce(o, n) { o.hp -= n; o.flash = .06; if (o.hp > 0 || o.gone) return; o.gone = true; score += 20; tone(1400, 500, .12, 'triangle', .07); for (let i = 0; i < 8; i++) bits.push({x: o.x, y: o.y, vx: rnd(-90, 90), vy: rnd(-60, 120), t: rnd(.3, .8), c: '#c9f0ff'}); if (o.r > 15) for (const s of [-1, 1]) { const q = rock(o.x + s * o.r * .5, o.y, o.r * .55); q.vx = s * rnd(20, 50); ice.push(q); } }
const guarded = () => helpers.some(h => h.k === 'jupiter' && h.here);
// Each new try at the same part is a little kinder.
function hurtMe(n) { if (me.safe > 0 || mode !== 'play' || (boss && boss.dead) || guarded()) return; me.hull = Math.max(0, me.hull - n * Math.max(.4, 1 - tries * .15));  me.safe = .9 + Math.min(.6, (opt.pilot || 0) / 100); shake = 8; boom(.35, .4, 600); hud(); try { navigator.vibrate && navigator.vibrate(40); } catch {} if (!me.hull) lose(); }
function hurtMine(m, n) { m.hp -= n; if (m.hp <= 0) pop(m); }
function pop(m) { if (m.gone) return; m.gone = true; score += 40; blast(m.x, m.y, 1.4); boom(.35, .3); for (let i = 0; i < 8; i++) bad(m.x, m.y, i / 8 * TAU + m.a, 105); }
function clearShots(x, y, r) { shots = shots.filter(s => { if (Math.hypot(s.x - x, s.y - y) > r) return true; bits.push({x: s.x, y: s.y, vx: 0, vy: 0, t: .25, c: '#ffd0b0'}); return false; }); }

/* ---------- friends ---------- */
function wave1(x, y, text) { pops.push({x, y, s: 1, t: 0, ring: true}); if (text) pops.push({x: W / 2, y: H * .56, t: -1, text}); }
const inView = e => e.y > -10 && e.y < H && e.x > -10 && e.x < W + 10;
// Seconds that each friend stays. Venus and Neptune leave when they are done.
const STAY = {mercury: 4, venus: 9, earth: JAM, mars: PAL_TIME, jupiter: PAL_TIME, neptune: 9};
function call(k) {
  if (mode !== 'play' || pals[k] !== 'ready') return;
  // help that would be wasted is not used up
  const wait = k === 'mercury' && me.hull >= HULL ? 'The hull is whole. Keep them for later.' : (k === 'venus' || k === 'neptune') && !foes.some(inView) && !mines.some(inView) && !(boss && !boss.dead && boss.t > 2.4) ? 'There is nothing to hit yet.' : '';
  if (wait) { banner(PALS[k].name, wait, 1.6); tone(200, 150, .15, 'square', .06); return; }
  pals[k] = 'on'; tone(440, 880, .2, 'triangle', .15); banner(PALS[k].name, PALS[k].what, 2.2);
  const add = (x, y, more) => helpers.push({k, x, y, t: STAY[k], cool: 0, ...more});
  if (k === 'mars') for (const s of [-1, 1]) add(me.x + s * 60, H + 40, {s});
  if (k === 'venus') for (const s of [-1, 0, 1]) add(W / 2 + s * W * .3, H + 50 + Math.abs(s) * 50, {s, hit: new Set()});
  if (k === 'jupiter') add(me.x, H + 60, {here: true}); // his shield is there before he is
  if (k === 'mercury') add(me.x < W / 2 ? W + 40 : -40, me.y, {s: me.x < W / 2 ? 1 : -1, from: me.hull});
  if (k === 'neptune') add(W / 2, H + 50);
  if (k === 'earth') { add(W * .5, H + 50); jam = JAM; if (boss) boss.beam = null; for (const q of shots) spark(q, '#8fdcf5'); shots = []; }
  drawPals();
}
function spark(q, c, n = 1) { for (let i = 0; i < n; i++) bits.push({x: q.x, y: q.y, vx: rnd(-70, 70), vy: rnd(-70, 70), t: rnd(.2, .45), c}); }
// Neptune's one great blast.
function charge(h) {
  shake = 14; boom(1.4, .6, 1800); wave1(h.x, h.y, ''); pops.push({x: h.x, y: h.y, s: 1, t: -.18, ring: true}, {x: h.x, y: h.y, s: 7, t: 0}); clearShots(0, 0, 1e4);
  for (const e of foes) if (inView(e)) hurtFoe(e, e.k === 'gunboat' ? 80 : 40); for (const m of mines) if (inView(m)) { m.gone = true; blast(m.x, m.y); } for (const o of ice.slice()) hurtIce(o, 9);
  if (boss && !boss.dead && boss.t > 2.4) { if (boss.open) hurtBoss(90); else for (const q of boss.guns) if (q.hp > 0) hurtGun(q, 35); }
}
function moveHelper(h, dt) {
  h.t -= dt; const leave = h.t < 0, go = (x, y, v) => { const m = Math.min(1, dt * v); h.x += (x - h.x) * m; h.y += (y - h.y) * m; };
  if (h.k === 'mars') { if (leave) h.y -= 420 * dt; else { go(clamp(me.x + h.s * 46, 14, W - 14), me.y + 16, 7); if ((h.cool -= dt) < 0) { h.cool = .15; for (const s of [-5, 5]) hits.push({x: h.x + s, y: h.y - 18, vx: 0, n: .75}); } } }
  if (h.k === 'venus') {
    h.y -= 330 * dt; clearShots(h.x, h.y, 58); for (const m of mines) if (!m.gone && Math.hypot(m.x - h.x, m.y - h.y) < 50) { m.gone = true; blast(m.x, m.y); } for (const e of foes) if (!h.hit.has(e) && Math.hypot(e.x - h.x, e.y - h.y) < 52) { h.hit.add(e); hurtFoe(e, 30); } for (const o of ice) if (Math.hypot(o.x - h.x, o.y - h.y) < 50) hurtIce(o, 9);
    if (boss && !boss.dead && !h.hit.has(boss) && Math.abs(h.y - boss.y) < 34) { h.hit.add(boss); shake = 8; blast(h.x, boss.y + 10, 1.6); boom(.5, .4); const q = boss.guns.filter(q => q.hp > 0 && Math.abs(q.x - h.x) < 70)[0]; if (q) hurtGun(q, 40); else if (boss.open) hurtBoss(30); }
  }
  if (h.k === 'jupiter') {
    if (leave) { h.here = false; h.y -= 260 * dt; }
    else { go(me.x, me.y - 60, 6); h.flash = (h.flash || 0) - dt; }
    if (h.here) { shots = shots.filter(q => { if (Math.hypot(q.x - me.x, q.y - me.y) > SHIELD && Math.hypot(q.x - h.x, q.y - h.y) > 44) return true; h.flash = .12; spark(q, '#ffd0b0', 5); tone(180, 90, .06, 'square', .04); return false; }); }
    for (const e of foes) if (Math.hypot(e.x - h.x, e.y - h.y) < 50) hurtFoe(e, 40 * dt); for (const m of mines) if (!m.gone && Math.hypot(m.x - h.x, m.y - h.y) < 50) { m.gone = true; blast(m.x, m.y); } for (const o of ice) if (Math.hypot(o.x - h.x, o.y - h.y) < 36 + o.r) hurtIce(o, 9);
  }
  if (h.k === 'mercury') {
    if (leave) { h.x += h.s * 260 * dt; if (h.x < -50 || h.x > W + 50) h.y = -99; }
    else { go(clamp(me.x + h.s * 48, 16, W - 16), me.y, 6); if (h.t < STAY.mercury - .6) { me.hull = Math.min(HULL, me.hull + HULL / 3 * dt); hud(); spark({x: me.x + h.s * 14, y: me.y + rnd(-18, 18)}, Math.random() < .5 ? '#ffe9a0' : '#7dffb0'); if (me.hull >= HULL && h.from >= 0) { pops.push({x: me.x, y: me.y - 36, t: -.7, text: 'Hull +' + Math.round(HULL - h.from)}); h.from = -1; h.t = .4; } } }
  }
  if (h.k === 'earth') { if (leave) h.y -= 380 * dt; else { go(W / 2, H * .56, 3.5); if ((h.cool -= dt) < 0) { h.cool = 1; pops.push({x: h.x, y: h.y, s: 1, t: 0, ring: true}); tone(1500, 700, .25, 'sine', .03); } } }
  if (h.k === 'neptune') { if (h.fired) h.y -= 380 * dt; else { h.y -= Math.max(120, (h.y - H * .5) * 2.4) * dt; if (h.y < H * .52) { h.fired = true; charge(h); } } }
  if (h.y > -80) return true; if (!helpers.some(o => o !== h && o.k === h.k && o.y > -80)) { pals[h.k] = 'used'; drawPals(); } return false;
}
function hurtGun(q, n) { q.hp -= n; q.flash = .07; if (q.hp <= 0 && !q.gone) { q.gone = true; score += 400; blast(q.x, q.y, 2); boom(.5, .4); shake = 7; if (q.i % 2) drops.push({x: q.x, y: q.y, k: gun < 3 ? 'gun' : 'kettle'}); } }
function hurtBoss(n) { if (boss.dead) return; boss.hp -= n; boss.flash = .06; if (boss.hp <= 0) { boss.dead = .01; score += 3000; downed++; shots = []; foes.forEach(e => blast(e.x, e.y)); foes = []; $('foe').hidden = true; } }

/* ---------- one step of time ---------- */
function step(dt) {
  if (!(dt > 0)) return; // speeds are worked out by dividing by it
  T += dt; shake = Math.max(0, shake - dt * 24); if (bannerT > 0 && (bannerT -= dt) <= 0) $('ban').hidden = true;
  const want = mode === 'title' ? .75 : mode === 'won' ? 1.7 : .3 + wave * .11; zoom += (want - zoom) * Math.min(1, dt * (mode === 'won' ? 1.1 : 1.6));
  for (const s of stars) { s.y += dt * .012 * s.z; if (s.y > 1) { s.y = 0; s.x = Math.random(); } }
  for (const f of flakes) { f.y += dt * (wave === 1 && mode === 'play' ? .34 : .13) * f.z; f.x += dt * .012 * Math.sin(T + f.a); if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); } }
  for (const b of bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; } bits = bits.filter(b => b.t > 0);
  for (const p of pops) p.t += dt; pops = pops.filter(p => p.t < .5);
  if (mode === 'won') { me.y -= (120 + (H - me.y)) * dt; me.x += (W / 2 - me.x) * dt * 2; return; }
  if (mode !== 'play') return;
  wt += dt; music(dt);
  // the Wren
  const kx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0), ky = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
  me.tx = clamp(me.tx + kx * 330 * dt, 18, W - 18); me.ty = clamp(me.ty + ky * 280 * dt, H * .45, floorY());
  const ox = me.x, m = Math.min(1, dt * 20); me.x += (me.tx - me.x) * m; me.y += (me.ty - me.y) * m; me.vx += ((me.x - ox) / dt - me.vx) * Math.min(1, dt * 12); me.safe -= dt;
  if ((me.cool -= dt) < 0) { me.cool = .155 * (1 - Math.min(.2, (opt.gun || 0) / 200)); const n = opt.power || 1; for (const s of [-6, 6]) hits.push({x: me.x + s, y: me.y - 24, vx: 0, n}); if (gun > 1) hits.push({x: me.x, y: me.y - 30, vx: 0, n}); if (gun > 2) for (const s of [-1, 1]) hits.push({x: me.x + s * 16, y: me.y - 8, vx: s * 95, n}); tone(980, 420, .06, 'square', .018); }
  jam = Math.max(0, jam - dt);
  for (const b of $('pals').querySelectorAll('.on')) { const h = helpers.find(o => o.k === b.dataset.k); b.lastElementChild.style.width = h ? clamp(h.t / STAY[h.k], 0, 1) * 100 + '%' : 0; }
  // what is on its way
  for (const s of script) if (!s.done && wt >= s.t) { s.done = true; s.f(); }
  foes = foes.filter(e => !e.gone && moveFoe(e, dt)); if ((wave === 0 || wave === 2 || wave === 5) && wt > 9) dives(dt);
  for (const o of ice) { o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.va * dt; o.flash -= dt; } ice = ice.filter(o => !o.gone && o.y < H + 50);
  for (const m of mines) { m.y += m.vy * dt; m.a += dt * .7; if (m.fuse < 0 && Math.hypot(m.x - me.x, m.y - me.y) < 62) { m.fuse = .55; tone(1200, 1200, .4, 'square', .04); } if (m.fuse >= 0 && (m.fuse -= dt) < 0) pop(m); } mines = mines.filter(m => !m.gone && m.y < H + 30);
  nets = nets.filter(n => { n.y = n.ends[0].y; if (n.ends.some(e => e.gone || e.y > H + 30)) return false; if (Math.abs(me.y - n.y) < 12 && me.x > n.x1 && me.x < n.x2) hurtMe(CRASH); return true; });
  if (boss) moveBoss(boss, dt); if (mode !== 'play') return;
  helpers = helpers.filter(h => moveHelper(h, dt));
  // our shots
  for (const h of hits) {
    h.y -= 620 * dt; h.x += h.vx * dt; let hit = h.y < -10;
    if (!hit) for (const e of foes) if (!e.gone && Math.hypot(e.x - h.x, e.y - h.y) < e.r + 4) { hurtFoe(e, h.n); hit = true; break; }
    if (!hit) for (const m of mines) if (!m.gone && Math.hypot(m.x - h.x, m.y - h.y) < 16) { hurtMine(m, h.n); hit = true; break; }
    if (!hit) for (const o of ice) if (!o.gone && Math.hypot(o.x - h.x, o.y - h.y) < o.r) { hurtIce(o, h.n); hit = true; break; }
    if (!hit && boss && !boss.dead && boss.t > 2.4) {
      for (const q of boss.guns) if (q.hp > 0 && Math.hypot(q.x - h.x, q.y - h.y) < 20) { hurtGun(q, h.n); hit = true; break; }
      if (!hit && h.y < boss.y + 8 && Math.abs(h.x - boss.x) < boss.L * .47) { hit = true; if (boss.open && Math.abs(h.x - boss.x) < 34) hurtBoss(h.n); else bits.push({x: h.x, y: h.y, vx: rnd(-40, 40), vy: rnd(20, 70), t: .2, c: '#8fdcf5'}); }
    }
    if (hit) { h.dead = true; if (h.y > 0) bits.push({x: h.x, y: h.y, vx: rnd(-50, 50), vy: rnd(-20, 60), t: .16, c: '#d8f6ff'}); }
  }
  hits = hits.filter(h => !h.dead);
  // their shots
  shots = shots.filter(s => {
    s.x += s.vx * dt; s.y += s.vy * dt; if (s.y > H + 20 || s.y < -30 || s.x < -30 || s.x > W + 30) return false;
    for (const o of ice) if (Math.hypot(o.x - s.x, o.y - s.y) < o.r) { o.flash = .05; return false; }
    if (Math.hypot(s.x - me.x, s.y - me.y) < 12 && me.safe <= 0) { hurtMe(SHOT); return false; } return true;
  });
  for (const e of foes) if (!e.gone && Math.hypot(e.x - me.x, e.y - me.y) < e.r + 11 && me.safe <= 0) { hurtMe(CRASH); hurtFoe(e, 6); }
  for (const o of ice) if (!o.gone && Math.hypot(o.x - me.x, o.y - me.y) < o.r + 9 && me.safe <= 0) { hurtMe(CRASH - 4); hurtIce(o, 9); }
  drops = drops.filter(d => {
    d.y += 95 * dt; if (Math.hypot(d.x - me.x, d.y - me.y) > 32) return d.y < H + 20;
    if (d.k === 'gun') { gun = Math.min(3, gun + 1); tone(500, 1200, .2, 'triangle', .16); } else { me.hull = Math.min(HULL, me.hull + KETTLE); tone(1300, 1900, .5, 'sine', .09); hud(); } score += 50; pops.push({x: me.x, y: me.y - 34, t: -.5, text: d.k === 'gun' ? 'More guns' : 'Hull +' + KETTLE}); return false;
  });
  if (boss) { const f = $('foe'); f.querySelector('i').style.width = bossLife(boss) * 100 + '%'; $('foeT').textContent = boss.open ? bossName() + ': engine room' : bossName() + ': guns'; }
  if (mode === 'play' && !boss && wave < LAST && script.every(s => s.done) && !foes.length && !ice.length && !mines.length && !shots.length && (slow += dt) > 1.1) { startWave(wave + 1); }
}

/* ---------- drawing ---------- */
function draw() {
  g.setTransform(dpr * K, 0, 0, dpr * K, 0, 0); const FW = W + OX * 2; g.globalAlpha = 1; g.fillStyle = '#03060c'; g.fillRect(0, 0, FW, H);
  for (const s of stars) { g.globalAlpha = .25 + s.z * .6; g.fillStyle = s.z > .8 ? '#fff' : '#a8c8e0'; const q = s.z * 1.7; g.fillRect(s.x * FW, s.y * H, q, q); } g.globalAlpha = 1;
  if (shake > .5 && !calm) g.translate(rnd(-1, 1) * shake * .4, rnd(-1, 1) * shake * .4);
  // the comet, with the Earth behind it. It grows as the crew gets nearer.
  const wide = innerWidth > innerHeight, title = mode === 'title', size = Math.min(W, 420) * zoom, cx = title && wide ? FW * .75 : FW / 2, cy = title ? H * (wide ? .42 : .2) : mode === 'won' ? H * .36 : H * (.2 + .016 * wave);
  g.globalAlpha = title || mode === 'won' ? 1 : .45;
  if (ok(IMG.earth)) { const e = 26 + 16 * Math.min(1, zoom); g.drawImage(IMG.earth, cx - size * .62 - e * .7, cy + size * .22, e, e); }
  g.save(); g.translate(cx, cy); g.rotate(.62); g.drawImage(TAIL, -size * 1.15, -size * 2.5, size * 2.3, size * 2.6); g.restore();
  g.drawImage(GLOW.halo, cx - size * 1.1, cy - size * 1.1, size * 2.2, size * 2.2);
  if (ok(IMG.comet)) { const w = size, h = size * IMG.comet.naturalHeight / IMG.comet.naturalWidth; g.drawImage(IMG.comet, cx - w / 2, cy - h / 2, w, h); }
  g.globalAlpha = 1; for (const f of flakes) { g.globalAlpha = .5; g.fillStyle = '#c9f0ff'; const q = f.z * 1.8; g.fillRect(f.x * FW, f.y * H, q, q * (wave === 1 && mode === 'play' ? 5 : 1.6)); } g.globalAlpha = 1;
  if (title) { // the line of ships that waits in front of it
    const L = ['mercurian', 'saturnian', 'neptunian', 'gunboat', 'terran', 'uranian', 'mercurian'], span = Math.min(wide ? FW * .46 : FW * .96, 440), y = cy + size * .47;
    L.forEach((k, i) => { const f = i / 6 - .5, big = k === 'gunboat', x = cx + f * span, yy = y + (big ? 14 : Math.abs(f) * -26) + Math.sin(T * 1.2 + i) * 3; glow(GLOW.red, x, yy - (big ? 34 : 16), 22, .7); sprite(pic(k), x, yy, big ? 84 : 46, Math.PI / 2); });
    return;
  }
  g.translate(OX, 0);
  if (OX > 4) { g.fillStyle = 'rgba(143,220,245,.13)'; g.fillRect(-1, 0, 1, H); g.fillRect(W, 0, 1, H); }
  for (const o of ice) { sprite(IMG[o.i], o.x, o.y, o.r * 2.9, o.a); if (o.flash > 0) glow(GLOW.blue, o.x, o.y, o.r * 2, .6); }
  if (boss) drawBoss(boss);
  for (const n of nets) drawNet(n); for (const m of mines) drawMine(m);
  for (const e of foes) { const s = e.d.size; glow(GLOW.red, e.x - Math.cos(e.a) * s * .42, e.y - Math.sin(e.a) * s * .42, s * .42, .8); sprite(pic(e.k), e.x, e.y, s, e.a); if (e.flash > 0) glow(GLOW.fire, e.x, e.y, s * .8, .75); if (jam > 0) drawStatic(e.x, e.y, s * .5); }
  if (boss && jam > 0) for (const q of boss.guns) if (q.hp > 0 && q.x !== undefined) drawStatic(q.x, q.y, 20);
  for (const h of helpers) drawHelper(h);
  for (const d of drops) drawDrop(d);
  g.fillStyle = '#bff0ff'; for (const h of hits) { g.save(); g.translate(h.x, h.y); if (h.vx) g.rotate(h.vx / 620); g.fillRect(-1.4, -8, 2.8, 14); g.restore(); }
  if (me && mode !== 'lost' && !(mode === 'won' && me.y < H * .34)) {
    const far = mode === 'won' ? clamp((me.y - H * .3) / (H * .5), .15, 1) : 1, s = (opt.ship === 'kestrel' ? 74 : 56) * far, blink = me.safe > 0 && mode === 'play' && (T * 14 | 0) % 2;
    for (const o of [-.1, .1]) glow(GLOW.blue, me.x + o * s, me.y + s * .52, s * (.3 + Math.random() * .1), .95); sprite(IMG[(opt.ship || 'wren') + clamp(Math.round(2 + me.vx / 130), 0, 4)], me.x, me.y, s, -Math.PI / 2, blink ? .35 : 1);
  }
  if (boss && boss.beam) drawBeam(boss);
  for (const s of shots) g.drawImage(GLOW.red, s.x - 11, s.y - 11, 22, 22);
  for (const b of bits) { g.globalAlpha = clamp(b.t * 3, 0, 1); g.fillStyle = b.c; g.fillRect(b.x - 1.2, b.y - 1.2, 2.4, 2.4); } g.globalAlpha = 1;
  g.textAlign = 'center'; g.font = '700 15px Barlow,sans-serif';
  for (const p of pops) if (p.ring) { if (p.t < 0) continue; const u = p.t / .5; g.strokeStyle = `rgba(143,220,245,${1 - u})`; g.lineWidth = 7 * (1 - u) + 1; g.beginPath(); g.arc(p.x, p.y, 20 + u * H * .7, 0, TAU); g.stroke(); } else if (p.text) { g.globalAlpha = clamp((.5 - p.t) * 2, 0, 1); g.fillStyle = '#eaf6fb'; g.fillText(p.text, clamp(p.x, 46, W - 46), p.y - (p.t + .5) * 26); g.globalAlpha = 1; } else { const u = p.t / .5; glow(GLOW.fire, p.x, p.y, (28 + 60 * u) * p.s, (1 - u) ** 1.4); }
}
function drawBoss(b) {
  const s = b.L / .96, i = IMG.corvette; if (!ok(i)) return; const cut = b.split ? (b.dead - 1.6) : 0;
  for (const side of [-1, 1]) { // in two halves, so that it can break
    g.save(); g.translate(b.x + side * cut * 130, b.y + cut * cut * 30); g.rotate(side * cut * .22); g.beginPath(); g.rect(side < 0 ? -s : 0, -s, s, s * 2); g.clip(); g.globalAlpha = clamp(1.5 - cut, 0, 1);
    g.rotate(Math.PI / 2); g.drawImage(i, -s / 2 * 1.5, -s / 2, s * 1.5, s); g.restore();
  }
  if (cut) return;
  g.fillStyle = '#ffd9a0'; for (let n = -9; n < 10; n++) if (n % 4) g.fillRect(b.x + n * b.L * .045, b.y - 2, 2, 2);
  if (b.open && !b.dead) { const p = .6 + .4 * Math.sin(T * 9); glow(GLOW.fire, b.x, b.y + 6, 62 + p * 14, .95); } if (b.flash > 0) glow(GLOW.fire, b.x, b.y + 6, 100, .8);
  for (const q of b.guns) if (q.x !== undefined) {
    if (q.hp <= 0) { glow(GLOW.fire, q.x, q.y, 20 + Math.random() * 6, .55); continue; }
    g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.fillStyle = '#c3ccd6'; g.fillRect(2, -6, 19, 4); g.fillRect(2, 2, 19, 4); g.fillStyle = '#2a323c'; g.strokeStyle = '#e5262e'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill(); g.stroke(); g.restore(); if (q.flash > 0) glow(GLOW.fire, q.x, q.y, 40, .8);
  }
}
// a friend: blue engines, a blue ring round the ship and a name under it, since some of the enemies fly the same ships
const PAL_SIZE = {jupiter: 74, venus: 62, mars: 38, mercury: 48, earth: 58, neptune: 62};
function drawHelper(h) {
  const s = PAL_SIZE[h.k], side = h.k === 'mercury' ? h.s * 9 : 0;
  if (h.here) { const f = h.flash > 0; g.beginPath(); g.arc(me.x, me.y, SHIELD, 0, TAU); g.fillStyle = `rgba(143,220,245,${f ? .3 : .1})`; g.fill(); g.strokeStyle = `rgba(190,240,255,${f ? 1 : .6})`; g.lineWidth = f ? 4 : 2; g.stroke(); }
  if (h.k !== 'mars') { g.fillStyle = 'rgba(40,120,170,.3)'; g.strokeStyle = 'rgba(143,220,245,.8)'; g.lineWidth = 1.5; g.beginPath(); g.arc(h.x, h.y, s * .6, 0, TAU); g.fill(); g.stroke(); }
  glow(GLOW.blue, h.x, h.y + s * .45, s * .6, .9); sprite(IMG[PALS[h.k].ship], h.x, h.y, s);
  if (h.k === 'venus' && h.s || h.k === 'mars') return;
  g.font = '700 13px Barlow,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#c8f1ff'; g.fillText(PALS[h.k].name, h.x + side, h.y + (h.k === 'jupiter' || h.k === 'mercury' ? -s * .6 - 6 : s * .6 + 14));
}
function drawStatic(x, y, r) { g.strokeStyle = 'rgba(150,225,255,.9)'; g.lineWidth = 1.5; g.beginPath(); for (let n = 0; n < 2; n++) { let a = rnd(0, TAU); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); for (let i = 0; i < 3; i++) { a += rnd(.3, .8); const q = r * rnd(.7, 1.2); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } } g.stroke(); }
function drawNet(n) {
  const y = n.y, f = .65 + .35 * Math.sin(T * 30); for (const [w, c] of [[11, `rgba(229,38,46,${.3 * f})`], [3.5, '#ff6a5c'], [1.2, '#fff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(n.x1, y); for (let i = 1; i < 14; i++) g.lineTo(n.x1 + (n.x2 - n.x1) * i / 14, y + Math.sin(i * 2.3 + T * 22) * 2.6); g.lineTo(n.x2, y); g.stroke(); }
}
function drawMine(m) {
  const hot = m.fuse >= 0; g.save(); g.translate(m.x, m.y); g.rotate(m.a); g.strokeStyle = '#8b98a6'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.moveTo(Math.cos(a) * 9, Math.sin(a) * 9); g.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); } g.stroke(); g.fillStyle = '#39434f'; g.strokeStyle = '#aab6c2'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill(); g.stroke(); g.restore();
  glow(GLOW.red, m.x, m.y, hot ? 46 : 20, hot ? .5 + .5 * Math.sin(T * 50) : .45 + .4 * Math.sin(T * 5 + m.a)); if (hot) { g.strokeStyle = 'rgba(255,90,70,.7)'; g.lineWidth = 1.5; g.beginPath(); g.arc(m.x, m.y, 16 + m.fuse * 60, 0, TAU); g.stroke(); }
}
function drawBeam(b) {
  const m = b.beam, y = b.y + 14; if (m.t < 1) { g.fillStyle = `rgba(255,80,70,${.25 + .35 * Math.abs(Math.sin(m.t * 14))})`; g.fillRect(m.x - 1, y, 2, H); g.fillStyle = `rgba(229,38,46,${.13 * m.t})`; g.fillRect(m.x - 19, y, 38, H); glow(GLOW.fire, m.x, y, 14 + m.t * 40, m.t); return; }
  const a = clamp((1.7 - m.t) * 5, 0, 1); for (const [w, c] of [[52, `rgba(229,38,46,${.35 * a})`], [34, `rgba(255,120,80,${.75 * a})`], [15, `rgba(255,250,235,${a})`]]) { g.fillStyle = c; g.fillRect(m.x - w / 2, y, w, H); } glow(GLOW.fire, m.x, y, 100, a);
}
function drawDrop(d) {
  glow(GLOW.blue, d.x, d.y, 52, .55); g.save(); g.translate(d.x, d.y); g.lineWidth = 2; g.strokeStyle = '#04202e'; g.fillStyle = '#eaf6fb';
  if (d.k === 'kettle') { g.beginPath(); g.arc(0, 2, 9, 0, TAU); g.fill(); g.beginPath(); g.moveTo(7, 0); g.lineTo(15, -6); g.lineTo(13, 4); g.fill(); g.strokeStyle = '#eaf6fb'; g.beginPath(); g.arc(0, -4, 8, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); g.fillStyle = '#e5262e'; g.fillRect(-2, -9, 4, 3); }
  else { g.fillRect(-9, -7, 4, 15); g.fillRect(-2, -12, 4, 20); g.fillRect(5, -7, 4, 15); } g.restore();
}

/* ---------- the page ---------- */
const HTML = `<style>
#bk{--ice:#8fdcf5;--hot:#e5262e;--pane:rgba(6,16,28,.86);--edge:rgba(143,220,245,.3);--t:env(safe-area-inset-top,0px);--b:env(safe-area-inset-bottom,0px);--l:env(safe-area-inset-left,0px);--r:env(safe-area-inset-right,0px);
position:fixed;inset:0;z-index:6;overflow:hidden;background:#03060c;color:#eaf6fb;font:500 16px/1.4 Barlow,system-ui,sans-serif;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#bk *{box-sizing:border-box;min-width:0}#bk [hidden]{display:none!important}
#bk-c{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
#bk h2,#bk b,#bk-again{font-family:"Chakra Petch",Barlow,sans-serif}#bk h2,#bk p{margin:0}
#bk button{font:inherit;color:inherit;border:1px solid var(--edge);background:var(--pane);border-radius:8px;min-height:44px;cursor:pointer;touch-action:manipulation}
#bk button:focus-visible{outline:2px solid #fff;outline-offset:2px}
#bk-hud{position:absolute;inset:calc(8px + var(--t)) calc(10px + var(--r)) auto calc(10px + var(--l));max-width:640px;margin:auto;display:grid;grid-template-columns:minmax(0,1fr) 44px 44px;gap:8px;align-items:center;pointer-events:none}
#bk #bk-hud button{pointer-events:auto;padding:0;width:44px;height:44px;display:grid;place-items:center}
#bk-hud svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#bk-lab{display:flex;justify-content:space-between;gap:8px;font-size:14px;line-height:1.2;text-shadow:0 1px 3px #000;font-variant-numeric:tabular-nums}
#bk .bar{height:9px;border-radius:5px;background:rgba(143,220,245,.18);overflow:hidden;margin-top:5px}
#bk .bar i{display:block;height:100%;width:100%;background:var(--ice);transition:width .15s}#bk .low i{background:#ff8a3a}
#bk-foe{position:absolute;top:calc(62px + var(--t));left:50%;transform:translateX(-50%);width:min(calc(100% - 20px),640px);font-size:14px;pointer-events:none;text-shadow:0 1px 3px #000}
#bk #bk-foe .bar{background:rgba(229,38,46,.25);height:7px;margin-top:3px}#bk #bk-foe i{background:var(--hot)}
#bk-pals{position:absolute;bottom:calc(8px + var(--b));left:50%;transform:translateX(-50%);display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px;width:min(calc(100% - 16px),440px)}
#bk #bk-pals button{display:flex;align-items:center;justify-content:center;gap:8px;height:52px;padding:4px 8px;font-weight:700}
#bk-pals img{width:34px;height:34px;object-fit:contain}
#bk-pals.many{gap:5px}#bk #bk-pals.many button{flex-direction:column;gap:0;padding:2px 0;font-size:13px;line-height:1.15}#bk-pals.many img{width:28px;height:28px}
@media(max-width:374px){#bk-pals.many{gap:4px}#bk #bk-pals.many button{font-size:12px}}
#bk #bk-pals .used{opacity:.32}#bk #bk-pals .on{border-color:var(--ice);background:rgba(20,80,110,.9)}#bk #bk-pals button{position:relative;overflow:hidden}#bk-pals i{position:absolute;left:0;bottom:0;height:5px;width:0;background:var(--ice)}
#bk-ban{position:absolute;left:16px;right:16px;top:44%;text-align:center;pointer-events:none;text-shadow:0 2px 12px #000,0 0 3px #000;animation:bk-in .3s}
#bk-ban h2{font-size:clamp(30px,8vw,46px);line-height:1.05}#bk-ban p{margin-top:6px;font-size:18px}
@keyframes bk-in{from{opacity:0;transform:translateY(8px)}}
#bk-end{position:absolute;inset:auto 0 0;padding:70px calc(18px + var(--r)) calc(18px + var(--b)) calc(18px + var(--l));background:linear-gradient(transparent,rgba(3,8,16,.9) 70px,#030810)}
#bk-end>div{max-width:480px;margin:auto;display:grid;gap:12px}#bk-end h2{font-size:clamp(34px,9.5vw,50px);line-height:1.02}#bk-end p{font-size:17px;max-width:46ch}
#bk #bk-again{background:var(--hot);border-color:var(--hot);color:#fff;font-weight:700;font-size:20px;min-height:54px}#bk #bk-skip{font-weight:700}
#bk-tally{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;font-size:14px;color:#a9c6d4}#bk-tally b{display:block;font-size:28px;line-height:1.1;color:#eaf6fb}#bk-tally:empty{display:none}
@media(min-aspect-ratio:1/1){#bk-end{inset:0 auto 0 0;width:min(54%,600px);display:grid;align-items:center;overflow:auto;padding:16px 90px 16px calc(28px + var(--l));background:linear-gradient(90deg,#030810 60%,transparent)}#bk-end>div{margin:0;width:100%}}
@media(min-aspect-ratio:1/1) and (max-height:480px){#bk-end>div{gap:8px}#bk-end h2{font-size:28px}#bk-end p{font-size:15px}#bk-tally b{font-size:22px}#bk #bk-again{min-height:46px}#bk-pals{left:auto;right:calc(10px + var(--r));transform:none;width:112px;grid-auto-flow:row}#bk-pals.many{width:132px;grid-template-columns:1fr 1fr}#bk #bk-pals:not(.many) button{justify-content:flex-start}}
</style>
<canvas id="bk-c" aria-label="Your ship at the bottom, enemy ships above"></canvas>
<div id="bk-hud" hidden><div><div id="bk-lab"><span id="bk-hullT"></span><span id="bk-part"></span></div><div class="bar" id="bk-hull"><i></i></div></div>
<button id="bk-snd" aria-label="Sound"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path id="bk-wav" d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg></button>
<button id="bk-pau" aria-label="Pause"><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button></div>
<div id="bk-foe" hidden><span id="bk-foeT"></span><div class="bar"><i></i></div></div><div id="bk-pals" hidden></div><div id="bk-ban" hidden><h2></h2><p></p></div>
<section id="bk-end" hidden><div><h2 id="bk-endH"></h2><p id="bk-endP"></p><div id="bk-tally"></div><button id="bk-again"></button><button id="bk-skip"></button></div></section>`;
const mouse = matchMedia('(pointer: fine)').matches, HOW = mouse ? 'Move the mouse to fly, or use the arrow keys. The guns fire by themselves. The number keys call your friends.' : 'Drag anywhere to fly. The guns fire by themselves.';
function show(...on) { for (const p of ['hud', 'pals', 'end']) $(p).hidden = !on.includes(p); if (!Object.keys(pals).length) $('pals').hidden = true; }
function hud() { const h = Math.ceil(me.hull); $('hullT').textContent = `Hull ${h} / ${HULL}`; $('part').textContent = `Part ${wave + 1} of ${WAVES.length}`; $('hull').firstElementChild.style.width = me.hull / HULL * 100 + '%'; $('hull').classList.toggle('low', me.hull <= HULL / 3); }
function drawPals() { const l = Object.keys(pals); $('pals').classList.toggle('many', l.length > 3); $('pals').innerHTML = l.map((k, i) => `<button data-k="${k}" class="${pals[k] === 'ready' ? '' : pals[k]}" ${pals[k] === 'ready' ? '' : 'disabled'} aria-label="${PALS[k].name}, key ${i + 1}. ${PALS[k].what}"><img src="${FILES + PALS[k].ship}.webp" alt="">${PALS[k].name}<i></i></button>`).join(''); }
function tally(...a) { $('tally').innerHTML = a.map(([n, t]) => `<div><b>${n}</b>${t}</div>`).join(''); }
function endScreen(h, p, go, skip) { $('endH').textContent = h; $('endP').textContent = p; $('again').textContent = go; $('skip').hidden = !skip; $('skip').textContent = skip || ''; $('ban').hidden = true; $('foe').hidden = true; show('end'); }
function lose() {
  mode = 'lost'; tries++; blast(me.x, me.y, 2.4); boom(1, .5); const left = boss ? [Math.round(bossLife(boss) * 100) + '%', 'of her left'] : [foes.length, 'ships still here'];
  setTimeout(() => { if (mode !== 'lost') return; endScreen('The ' + (opt.name || 'Wren') + ' is hit', 'She spins out of the line, with smoke in the galley. Somebody finds the fire blanket. Somebody else finds the throttle.', 'Try this part again', wave < LAST ? 'Slip past in the ice, and go on' : 'Slip past in the ice'); tally([wave + 1 + ' / ' + WAVES.length, 'part reached'], [downed, 'ships downed'], left); }, 900);
}
function win() {
  mode = 'won'; hits = []; shots = []; mines = []; nets = []; show(); $('foe').hidden = true; tone(330, 660, .5, 'triangle', .2); setTimeout(() => tone(440, 880, .8, 'triangle', .2), 260);
  const first = score > best && !skipped; if (first) { best = score; try { localStorage.setItem('portTitanBlockadeBest', best); } catch {} }
  setTimeout(() => { if (mode !== 'won') return; endScreen('Through', skipped ? 'Some of them are still out there, looking for you in the wrong place.' : 'Behind you the line has come apart. In front there is nothing but ice.', 'Carry on'); tally([downed, 'ships downed'], [Math.ceil(me.hull) + ' / ' + HULL, 'hull left'], [score.toLocaleString('en'), skipped ? 'score' : first ? 'score, your best' : 'score. Best ' + best.toLocaleString('en')]); }, calm ? 600 : 2600);
}
function pause() { if (mode !== 'play') return; mode = 'paused'; endScreen('Paused', HOW, 'Carry on'); tally(); }
// Puts the crew back at the start of a part. A friend who was in the middle of helping has helped.
function fresh() { helpers = []; jam = 0; for (const k in pals) if (pals[k] === 'on') pals[k] = 'used'; me.x = me.tx = W / 2; me.y = me.ty = floorY(); }
function again() {
  wake(); if (mode === 'paused') { mode = 'play'; show('hud', 'pals'); $('foe').hidden = !boss || !!boss.dead; if (bannerT > 0) $('ban').hidden = false; }
  else if (mode === 'lost') { score = waveScore; downed = waveDowned; gun = tries > 1 ? Math.min(3, waveGun + 1) : waveGun; me.hull = HULL; fresh(); pals = {...wavePals}; startWave(wave, true); }
  else if (mode === 'won') { const f = done, r = {won: !skipped, skipped, hull: Math.ceil(me.hull), downed, score}; close(); if (f) f(r); }
}
function slip() { wake(); skipped++; tries = 0; me.hull = Math.round(HULL / 2); fresh(); if (wave < LAST) startWave(wave + 1); else { foes = []; boss = null; win(); } }

/* ---------- opening and closing ---------- */
const keys = {}; let hold = null, bin = null, last = 0, held = false;
function frame(t) { raf = requestAnimationFrame(frame); if (held) return; const dt = Math.min(.034, Math.max(0, t - last) / 1000); last = t; if (mode !== 'paused') step(dt); if (root) draw(); }
function open() {
  if (root) return; root = document.createElement('div'); root.id = 'bk'; root.innerHTML = HTML; document.body.append(root); cv = $('c'); g = cv.getContext('2d'); mode = 'title'; foes = []; bits = []; pops = []; me = null; zoom = .3; for (const k in keys) keys[k] = false;
  bin = new AbortController(); const on = (o, n, f) => o.addEventListener(n, f, {signal: bin.signal});
  $('again').onclick = again; $('skip').onclick = slip; $('pau').onclick = pause;
  $('snd').onclick = () => { muted = !muted; $('wav').style.opacity = muted ? 0 : 1; if (opt.onSound) opt.onSound(!muted); };
  for (const n of ['pointerdown', 'click']) on($('pals'), n, e => { const b = e.target.closest('button'); if (b) call(b.dataset.k); });
  on(document, 'visibilitychange', () => document.hidden && pause()); on(window, 'blur', pause); on(window, 'resize', resize);
  // a finger drags the ship from wherever it lands, so that it never covers the ship; a mouse is simply followed
  on(cv, 'pointerdown', e => { wake(); if (!me || e.pointerType === 'mouse') return; hold = {id: e.pointerId, x: e.clientX, y: e.clientY, sx: me.tx, sy: me.ty}; try { cv.setPointerCapture(e.pointerId); } catch {} });
  on(cv, 'pointermove', e => {
    if (mode !== 'play') return; if (e.pointerType === 'mouse') { me.tx = clamp(e.clientX / K - OX, 18, W - 18); me.ty = clamp(e.clientY / K, H * .45, floorY()); return; }
    if (!hold || hold.id !== e.pointerId) return; const x = hold.sx + (e.clientX - hold.x) / K * 1.3, y = hold.sy + (e.clientY - hold.y) / K * 1.3; me.tx = clamp(x, 18, W - 18); me.ty = clamp(y, H * .45, floorY()); hold.sx += me.tx - x; hold.sy += me.ty - y;
  });
  for (const n of ['pointerup', 'pointercancel']) on(cv, n, e => { if (hold && hold.id === e.pointerId) hold = null; });
  on(window, 'keydown', e => { if (mode === 'title') return; keys[e.code] = true; if (/^Arrow|Space/.test(e.code) && mode === 'play') e.preventDefault(); if (e.repeat) return; if (e.code === 'KeyP' || e.code === 'Escape') mode === 'paused' ? again() : pause(); const k = Object.keys(pals)[+e.key - 1]; if (k) call(k); });
  on(window, 'keyup', e => { keys[e.code] = false; });
  resize(); last = performance.now(); raf = requestAnimationFrame(frame);
}
function close() { if (!root) return; cancelAnimationFrame(raf); bin.abort(); root.remove(); root = null; mode = 'closed'; hold = null; done = null; }
function play(o) { opt = o || {}; muted = opt.sound === false; open(); $('wav').style.opacity = muted ? 0 : 1; if (ac !== opt.ctx && opt.ctx) { ac = null; out = null; } wake(); return new Promise(res => { done = res; newRun(); }); }

// open() alone shows the comet with the line of ships in front of it, for a title page. test is for tests: stop the clock, step it by hand, look inside.
return {play, open, close, load, PALS, WAVES, test: {hold: v => { held = v; }, step, draw, call, startWave, get s() { return {mode, wave, wt, me, foes, shots, boss, score, downed, gun, ice, mines, nets, drops, W, H}; }}};
})();
