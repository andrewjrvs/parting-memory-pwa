// The games on the arcade machines: six small ones, each with one level that takes about a minute.
// PT_ARCADE.play({game, ctx, sound, onSound}) opens one over the whole page and resolves when the player walks away, with {game, won, score}.
// game is a design from ARCADE in data.js. It needs nothing else from the page but the empty element #arc.
// Everything is drawn on one 2D canvas, W by H, that is scaled to the screen. The pictures are packs/arcade/play-*.webp, made by tools/arcade/make.mjs.
//
// A game in GAMES has: how (one line, by touch and by keyboard), pics, start(), step(dt), draw(), and any of these for the controls:
//   drag: true      the player moves G.x from side to side, by dragging, with the mouse or with the arrow keys. G.x stays between G.lo and G.hi
//   tap(x, y)       a finger or the mouse goes down on the picture
//   key(code)       a key goes down
// G holds everything about the game that is being played. finish(won, line) ends it.
window.PT_ARCADE = (() => {
'use strict';
const TAU = Math.PI * 2, W = 360, H = 520, FILES = 'packs/arcade/', BEST = 'portTitanArcade';
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.random() * a.length | 0], mix = (a, b, t) => a + (b - a) * clamp(t, 0, 1);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(pointer: fine)').matches;
let root, cv, g, opt = {}, id = '', game = null, G = null, mode = 'closed', done = null, K = 1, OX = 0, OY = 0, dpr = 1, raf = 0, last = 0, held = false, bin = null, shown = 0, result = null, T = 0;
const $ = n => root.querySelector('#arc-' + n), keys = {};

/* ---------- pictures ---------- */
const IMG = {};
// One that does not come is drawn as a plain disc, so that a bad connection cannot stop a game.
const load = names => Promise.all(names.map(k => IMG[k] && IMG[k].naturalWidth ? 0 : new Promise(res => { const i = IMG[k] = new Image(); i.onload = i.onerror = res; i.src = FILES + 'play-' + k + '.webp'; })));
function pic(k, x, y, size, a = 0, alpha = 1) {
  const i = IMG[k]; g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha *= alpha;
  if (i && i.naturalWidth) g.drawImage(i, -size / 2, -size / 2, size, size); else { g.fillStyle = PT_DATA.ARCADE[id].edge; g.beginPath(); g.arc(0, 0, size * .3, 0, TAU); g.fill(); } g.restore();
}
function text(t, x, y, size, col = '#fff', align = 'center') { g.font = `700 ${size}px "Chakra Petch",Barlow,sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * .22; g.strokeStyle = 'rgba(8,4,20,.85)'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); }
const fill = (...stops) => { const q = g.createLinearGradient(0, 0, 0, H); stops.forEach(([p, c]) => q.addColorStop(p, c)); g.fillStyle = q; g.fillRect(-20, -20, W + 40, H + 40); };
const disc = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const shape = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
function bar(x, y, w, v, col) { g.fillStyle = 'rgba(8,4,20,.7)'; g.beginPath(); g.roundRect(x - 2, y - 2, w + 4, 12, 6); g.fill(); if (v > 0) { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, Math.max(8, w * clamp(v, 0, 1)), 8, 4); g.fill(); } }
const SKY = Array.from({length: 70}, () => [Math.random() * W, Math.random() * H, rnd(.3, 1)]);
function stars(v) { for (const [x, y, z] of SKY) { g.fillStyle = `rgba(210,225,255,${z * .8})`; const s = z * 2; g.fillRect(x, (y + T * v * z) % H, s, s + v * z * .02); } }

/* ---------- sound: made here, no files ---------- */
let ac = null, out = null, muted = false, hiss = null;
function wake() { if (opt.ctx && ac !== opt.ctx) { ac = opt.ctx; out = null; hiss = null; } if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } if (!out) { out = ac.createGain(); out.gain.value = .4; out.connect(ac.destination); } if (ac.state === 'suspended') ac.resume().catch(() => {}); }
function tone(f, to, len, type = 'square', vol = .1, late = 0) { if (!ac || !out || muted) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + late; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(vol, t + .005); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len); }
function boom(len = .3, vol = .35, cut = 900) { if (!ac || !out || muted) return; if (!hiss) { hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime; s.buffer = hiss; f.type = 'lowpass'; f.frequency.value = cut; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(v).connect(out); s.start(t); s.stop(t + len); }
const tune = l => l.forEach((f, i) => tone(f, f, .16, 'square', .09, i * .11));

/* ---------- what every game uses ---------- */
const say = (t, x, y, c = '#fff') => G.pops.push({t, x, y, c, age: 0});
const burst = (x, y, c, n = 12) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(40, 190); G.bits.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c, age: 0, s: rnd(2, 5)}); } };
const shake = v => { if (!calm) G.shake = Math.max(G.shake, v); };
function hurt(x, y) { G.lives--; G.safe = 1.6; shake(9); boom(.4); burst(x, y, '#ffb01a', 20); return G.lives <= 0; }
const blink = () => G.safe > 0 && (G.safe * 9 | 0) % 2 ? .3 : 1;
const lives = () => { for (let i = 0; i < G.lives; i++) shape('#ff5a7a', ...[[0, 5], [-7, -2], [-4, -6], [0, -3], [4, -6], [7, -2]].map(([x, y]) => [18 + i * 20 + x, 20 + y])); };
function finish(won, line) { if (G.over) return; G.over = 1.1; G.won = won; G.line = line; if (won) tune([523, 659, 784, 1047]); else tune([330, 262, 196]); }

/* ---------- the games ---------- */
const GAMES = {
'comet-run': {
  how: ['Drag to steer. Dodge the rocks and pick up stars until you are home.', 'Steer with the mouse or the arrow keys. Dodge the rocks and pick up stars until you are home.'], pics: ['ship', 'comet'], drag: true,
  start() { Object.assign(G, {lives: 3, len: 35, rocks: [], next: .8, star: 2}); },
  step(dt) {
    const p = G.t / G.len; if ((G.next -= dt) < 0 && p < .95) { G.next = mix(.78, .48, p); const r = rnd(13, 27), x = Math.random() < .22 ? clamp(G.x + rnd(-30, 30), 20, W - 20) : rnd(20, W - 20); G.rocks.push({x, y: -30, r, v: mix(160, 245, p) * rnd(.85, 1.2), a: rnd(0, 6), s: rnd(-2, 2), n: Array.from({length: 9}, () => rnd(.78, 1.1))}); }
    if ((G.star -= dt) < 0) { G.star = 1.7; G.rocks.push({star: 1, x: rnd(30, W - 30), y: -20, r: 14, v: 160, a: 0, s: 2}); }
    for (const r of G.rocks) { r.y += r.v * dt; r.a += r.s * dt; const d = Math.hypot(r.x - G.x, (r.y - 385) * .8); if (r.star) { if (d < 32) { r.y = 999; G.score += 100; tone(880, 1320, .12); say('+100', r.x, 360, '#ffe27a'); } } else if (d < r.r + 9 && G.safe <= 0) { r.y = 999; if (hurt(G.x, 385)) finish(false, 'The comet always wins.'); } }
    G.rocks = G.rocks.filter(r => r.y < H + 40); G.score += dt * 20; if (G.t >= G.len) { G.score += G.lives * 500; finish(true, 'Home, with the tail still on.'); }
  },
  draw() {
    fill([0, '#120a3a'], [.6, '#2a1470'], [1, '#5a1a8a']); stars(120); const p = G.t / G.len; if (p > .8) { disc(W / 2, mix(-150, -70, (p - .8) * 5), 150, '#2f8fd8'); disc(W / 2 - 40, mix(-130, -50, (p - .8) * 5), 60, '#58c878'); }
    for (const r of G.rocks) { g.save(); g.translate(r.x, r.y); g.rotate(r.a); if (r.star) shape('#ffe27a', ...Array.from({length: 10}, (_, i) => [Math.cos(i * TAU / 10) * (i % 2 ? 6 : 14), Math.sin(i * TAU / 10) * (i % 2 ? 6 : 14)])); else { const o = k => r.n.map((n, i) => [Math.cos(i * TAU / 9) * r.r * n * k, Math.sin(i * TAU / 9) * r.r * n * k]); shape('#160b33', ...o(1.18)); shape('#a08cb8', ...o(1)); disc(-r.r * .3, -r.r * .2, r.r * .25, '#7a6796'); disc(r.r * .3, r.r * .3, r.r * .18, '#7a6796'); } g.restore(); }
    G.near = mix(G.near == null ? 0 : G.near, 3 - G.lives, .04); pic('comet', mix(W / 2, G.x, .35), 560 - G.near * 26 + Math.sin(T * 7) * 3, 330, Math.PI * .75); pic('ship', G.x, 385, 118, Math.sin(T * 5) * .04 + clamp(G.vx * .0012, -.35, .35), blink());
    lives(); bar(W / 2 - 60, 16, 120, p, '#ffc21a');
  }
},
'saturn-rally': {
  how: ['Drag to steer. Pass everybody and reach the flag before the clock runs out.', 'Steer with the mouse or the arrow keys. Pass everybody and reach the flag before the clock runs out.'], pics: ['racer', 'rival1', 'rival2'], drag: true,
  start() { Object.assign(G, {len: 2400, d: 0, v: 0, clock: 52, cars: [], next: 60, bend: 0, lo: 50, hi: W - 50, passed: 0}); },
  // where something is on the screen: x across the road, -1 to 1, and z ahead
  at(x, z) { const s = 1 / (1 + z * .085), y = 170 + 290 * s; return {s, y, x: W / 2 + x * 150 * s + G.bend * (1 - s) * (1 - s) * 120}; },
  step(dt) {
    G.v = Math.min(60, G.v + dt * 30); const go = G.v * dt, me = (G.x - W / 2) / 130; G.d += go; G.clock -= dt; G.bend = Math.sin(G.d * .0035) * Math.min(1, G.d / 400); G.x = clamp(G.x - G.bend * G.v * .35 * dt, G.lo, G.hi);
    if ((G.next -= go) < 0 && G.d < G.len - 120) { G.next = mix(34, 21, G.d / G.len); G.cars.push({x: pick([-.68, 0, .68]), z: 90, k: pick(['rival1', 'rival2'])}); }
    for (const c of G.cars) { const was = c.z; c.z -= go * .8; if (was > 0 && c.z <= 0) { if (Math.abs(c.x - me) < .44) { G.v = 12; shake(9); boom(.3); burst(G.x, 430, '#ffb01a', 14); c.hit = 1; say('Bump', G.x, 370, '#ff8a6a'); } else { G.passed++; G.score += 50; tone(300, 180, .1, 'triangle', .12); } } }
    G.cars = G.cars.filter(c => c.z > -4 && !c.hit); if ((G.hum = (G.hum || 0) - dt) < 0) { G.hum = .12; tone(50 + G.v, 48 + G.v, .13, 'sawtooth', .03); }
    if (G.d >= G.len) { G.score += Math.ceil(G.clock) * 100; finish(true, Math.ceil(G.clock) + ' seconds to spare.'); } else if (G.clock <= 0) finish(false, 'The clock got there first.');
  },
  draw() {
    fill([0, '#0d3b5c'], [.17, '#14808a'], [.27, '#ffb347'], [.33, '#ff6a3a']); disc(W * .72 - G.bend * 40, 82, 34, '#ffc870'); g.save(); g.translate(W * .72 - G.bend * 40, 82); g.rotate(-.25); g.strokeStyle = '#ffe2a0'; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, 62, 12, 0, -.35, Math.PI + .35); g.stroke(); g.restore();
    // one layer after another, so that the seams between the pieces of road do not show
    const n = 46, bits = Array.from({length: n}, (_, i) => { const z = (n - i) ** 2 * .055, z2 = (n - i - 1) ** 2 * .055; return {z, z2, a: this.at(0, z), b: this.at(0, z2), odd: Math.floor((G.d + z) / 9) % 2}; });
    const q = ({a, b}, l, r, c) => shape(c, [a.x + l * 150 * a.s, a.y - 1], [a.x + r * 150 * a.s, a.y - 1], [b.x + r * 150 * b.s, b.y + 1], [b.x + l * 150 * b.s, b.y + 1]);
    for (const e of bits) q(e, -30, 30, e.odd ? '#6a2a6a' : '#5a2160'); for (const e of bits) q(e, -1.22, 1.22, e.odd ? '#fff3df' : '#ff4a30'); for (const e of bits) q(e, -1.08, 1.08, '#2a1a3c');
    for (const e of bits) { if (e.odd) { q(e, -.36, -.32, '#ffe2a0'); q(e, .32, .36, '#ffe2a0'); } if (G.len - G.d > e.z2 && G.len - G.d <= e.z) for (let k = 0; k < 12; k++) q(e, -1.08 + k * .18, -.9 + k * .18, k % 2 ? '#fff' : '#111'); }
    g.fillStyle = '#5a2160'; g.fillRect(0, 459, W, H - 459); shape('#2a1a3c', [W / 2 - 162, 459], [W / 2 + 162, 459], [W / 2 + 200, H], [W / 2 - 200, H]);
    for (const c of [...G.cars].sort((a, b) => b.z - a.z)) if (c.z > -3) { const p = this.at(c.x, c.z); pic(c.k, p.x, p.y - 24 * p.s, 118 * p.s); }
    pic('racer', G.x, 440 + Math.sin(T * 20) * G.v * .012, 124, clamp(G.vx * .0006, -.14, .14)); bar(W / 2 - 60, 16, 120, G.d / G.len, '#ff4a30'); text(Math.max(0, Math.ceil(G.clock)) + ' s', 14, 21, 20, G.clock < 10 ? '#ff8a6a' : '#fff', 'left');
  }
},
'moon-moles': {
  how: ['Tap 25 moles before the time is up. Leave the ones in blue helmets alone. They pay rent.', 'Click 25 moles before the time is up, or use Q W E, A S D and Z X C. Leave the ones in blue helmets alone. They pay rent.'], pics: ['mole', 'tenant'],
  start() { Object.assign(G, {clock: 40, hits: 0, next: .6, holes: Array.from({length: 9}, (_, i) => ({x: 66 + i % 3 * 114, y: 206 + (i / 3 | 0) * 118, up: 0, t: 0}))}); },
  step(dt) {
    const p = 1 - G.clock / 40; G.clock -= dt; if ((G.next -= dt) < 0) { G.next = mix(.75, .45, p); const l = G.holes.filter(h => h.t <= 0 && h.up <= 0); if (l.length) { const h = pick(l); h.t = mix(1.35, .85, p); h.rent = Math.random() < .22; h.hit = 0; } }
    for (const h of G.holes) { if (h.t > 0) { h.t -= dt; h.up = Math.min(1, h.up + dt * 7); } else h.up = Math.max(0, h.up - dt * (h.hit ? 5 : 8)); }
    if (G.clock <= 0) finish(false, G.hits + ' of 25. The moon is still theirs.');
  },
  whack(h) {
    if (!h || h.up < .3 || h.hit) { boom(.06, .15, 500); return; } h.hit = 1; h.t = 0; const y = h.y - 50; if (h.rent) { G.hits = Math.max(0, G.hits - 2); G.score = Math.max(0, G.score - 200); shake(7); tone(200, 90, .3, 'sawtooth'); say('He pays rent', clamp(h.x, 80, W - 80), y - 20, '#8fe8ff'); }
    else { G.hits++; G.score += 100; tone(220, 520, .1); boom(.08, .3, 1500); burst(h.x, y, '#ffe27a'); say('+1', h.x, y - 20, '#ffe27a'); if (G.hits >= 25) { G.score += Math.ceil(G.clock) * 50; finish(true, 'Not one of them was paying rent.'); } }
  },
  tap(x, y) { this.whack(G.holes.find(h => Math.abs(x - h.x) < 56 && y > h.y - 88 && y < h.y + 28)); },
  key(c) { const i = ['KeyQ', 'KeyW', 'KeyE', 'KeyA', 'KeyS', 'KeyD', 'KeyZ', 'KeyX', 'KeyC'].indexOf(c), n = [7, 8, 9, 4, 5, 6, 1, 2, 3].findIndex(d => c === 'Numpad' + d), k = i < 0 ? n : i; if (k >= 0) this.whack(G.holes[k]); },
  draw() {
    fill([0, '#1a1040'], [.2, '#3a1d6a'], [.21, '#c58ac6'], [1, '#8a559a']); for (const [x, y, z] of SKY) if (y < 100) disc(x, y, z * 1.4, '#fff'); for (const [x, y, r] of [[30, 140, 22], [330, 124, 14], [120, 262, 12], [236, 380, 16], [14, 330, 14], [344, 480, 24]]) { g.fillStyle = 'rgba(80,40,100,.3)'; g.beginPath(); g.ellipse(x, y, r, r * .4, 0, 0, TAU); g.fill(); }
    for (const h of G.holes) {
      g.fillStyle = '#6a3f7a'; g.beginPath(); g.ellipse(h.x, h.y, 51, 18, 0, 0, TAU); g.fill(); g.fillStyle = '#2b1420'; g.beginPath(); g.ellipse(h.x, h.y - 1, 42, 12, 0, 0, TAU); g.fill(); if (h.up <= 0) continue;
      g.save(); g.beginPath(); g.rect(h.x - 60, h.y - 140, 120, 140); g.ellipse(h.x, h.y - 1, 42, 12, 0, 0, TAU); g.clip(); pic(h.rent ? 'tenant' : 'mole', h.x, h.y - 34 + (1 - h.up) * 100, 106 * (h.hit ? .94 : 1), h.hit ? Math.sin(T * 40) * .08 : 0); g.restore();
      if (h.rent && !h.hit && h.up > .8) text('RENT', h.x, h.y + 4, 13, '#8fe8ff');
    }
    text(G.hits + ' / 25', 14, 22, 22, '#ffe27a', 'left'); text(Math.max(0, Math.ceil(G.clock)) + ' s', W / 2 + 10, 22, 22, G.clock < 10 ? '#ff8a6a' : '#fff');
  }
},
'titan-fists': {
  how: ['When a fist lights up, dodge to the other side. Then punch while he is dizzy.', 'When a fist lights up, dodge to the other side with the left or right arrow. Then punch with Space while he is dizzy.'], pics: ['titan', 'titan-hit', 'glove'],
  start() { Object.assign(G, {lives: 4, hp: 18, act: 'guard', at: 1.4, side: 1, lean: 0, dodge: 0, rest: 0, jab: 0, flash: 0, x: 0, hand: 1}); },
  step(dt) {
    for (const k of ['dodge', 'rest', 'jab', 'flash']) G[k] = Math.max(0, G[k] - dt); G.lean += ((G.dodge > 0 ? G.dir : 0) - G.lean) * Math.min(1, dt * 16); const p = 1 - G.hp / 18; if ((G.at -= dt) > 0) return;
    if (G.act === 'guard') { G.act = 'wind'; G.at = mix(.85, .55, p); G.side = Math.random() < .5 ? -1 : 1; tone(180, 360, .25, 'triangle', .16); }
    else if (G.act === 'wind') { G.act = 'swing'; G.at = .22; }
    // his fist lands on the side it came from, so the other side is safe
    else if (G.act === 'swing') { if (G.dodge > 0 && G.dir === -G.side) { G.act = 'dizzy'; G.at = mix(1.7, 1.25, p); boom(.12, .15, 2500); say('Missed', W / 2, 110, '#ffe27a'); } else { G.act = 'guard'; G.at = 1; if (hurt(W / 2 + G.lean * 60, 430)) finish(false, 'The bell rings. Some of it is inside your head.'); } }
    else { G.act = 'guard'; G.at = mix(1, .5, p) * rnd(.8, 1.2); }
  },
  move(d) { if (G.dodge > 0 || G.rest > 0) return; G.dir = d; G.dodge = .55; G.rest = .7; tone(500, 300, .08, 'triangle', .1); },
  punch() {
    if (G.jab > 0 || G.dodge > .3) return; G.jab = .2; G.hand = -G.hand; if (G.act !== 'dizzy') { boom(.05, .2, 3000); tone(900, 700, .05, 'square', .04); say('Blocked', W / 2, 190, '#b8c4d8'); return; }
    G.hp--; G.flash = .14; G.score += 100; shake(4); boom(.12, .45, 1200); tone(160, 60, .12); burst(W / 2 + rnd(-30, 30), 190, '#ffe27a', 7); if (G.hp <= 0) { G.score += G.lives * 500; finish(true, 'He goes down like a filing cabinet.'); }
  },
  tap(x) { if (x < W * .32) this.move(-1); else if (x > W * .68) this.move(1); else this.punch(); },
  key(c) { if (/^(ArrowLeft|KeyA)$/.test(c)) this.move(-1); else if (/^(ArrowRight|KeyD)$/.test(c)) this.move(1); else if (/^(Space|ArrowUp|KeyW|Enter)$/.test(c)) this.punch(); },
  draw() {
    fill([0, '#5c0812'], [.55, '#b80f1c'], [.56, '#3a2230'], [1, '#1c1018']); for (let i = 0; i < 26; i++) disc(i * 15 - 6, 238 + (i * 37 % 11), 13, i % 2 ? '#3a060e' : '#4a0812'); for (const y of [262, 286]) { g.fillStyle = '#ffc832'; g.fillRect(0, y, W, 5); }
    const dz = G.act === 'dizzy', down = G.over && G.won, sway = dz ? Math.sin(T * 9) * 10 : Math.sin(T * 3) * 5, y = 210 + (down ? (1.1 - G.over) * 300 : 0); pic(dz || down ? 'titan-hit' : 'titan', W / 2 + sway + (G.flash > 0 ? 6 : 0), y, 270, (dz ? Math.sin(T * 7) * .06 : 0) + (down ? (1.1 - G.over) * 1.2 : 0));
    for (const s of [-1, 1]) {
      const me = s === G.side, w = G.act === 'wind' && me, u = G.act === 'swing' && me ? 1 - G.at / .22 : 0, x = W / 2 + s * (dz || down ? 130 : 88 + (w ? 26 : 0)) - s * u * 40, yy = dz || down ? y + 90 : 230 - (w ? 62 : 0) + u * 190; if (w) { g.fillStyle = `rgba(255,230,90,${.35 + .3 * Math.sin(T * 22)})`; g.beginPath(); g.arc(x, yy - 8, 60, 0, TAU); g.fill(); }
      g.save(); g.translate(x, yy); g.scale(s, 1); pic('glove', 0, 0, 104 * (1 + u * .75), 0); g.restore();
    }
    // the player's own gloves, seen from behind
    const X = W / 2 + G.lean * 96; g.globalAlpha = blink(); for (const s of [-1, 1]) { const j = G.jab > 0 && s === G.hand ? Math.sin(G.jab / .2 * Math.PI) : 0; g.save(); g.translate(X + s * (66 - j * 44), 430 - j * 175); g.scale(s, 1); g.rotate(-.12 + G.lean * s * .2); const r = 40 - j * 12; g.fillStyle = '#19060a'; g.beginPath(); g.roundRect(-r * .7 - 4, r * .4, r * 1.4 + 8, 90, 10); g.fill(); g.fillStyle = '#e8eef6'; g.beginPath(); g.roundRect(-r * .7, r * .5, r * 1.4, 90, 8); g.fill(); disc(0, 0, r + 5, '#19060a'); disc(0, 0, r, '#1f98b0'); disc(-r * .72, r * .35, r * .42 + 4, '#19060a'); disc(-r * .72, r * .35, r * .42, '#3ec8d8'); disc(r * .2, -r * .4, r * .3, '#8fe8ff'); g.restore(); } g.globalAlpha = 1;
    lives(); bar(W / 2 - 60, 48, 120, G.hp / 18, '#ff5a4a'); text('TITAN', W / 2, 36, 13, '#ffc832');
    for (const [x, w, t] of [[6, 106, '◀ Dodge'], [120, 120, 'Punch'], [248, 106, 'Dodge ▶']]) { g.fillStyle = 'rgba(20,8,16,.78)'; g.strokeStyle = t === 'Punch' && dz ? '#ffe27a' : 'rgba(255,200,50,.5)'; g.lineWidth = 2; g.beginPath(); g.roundRect(x, 466, w, 46, 10); g.fill(); g.stroke(); text(t, x + w / 2, 490, 17); }
  }
},
'crystal-vault': {
  how: ['Tap two or more touching crystals of one colour. Clear 90 before the time is up to open the vault.', 'Click two or more touching crystals of one colour, or use the arrow keys and Space. Clear 90 before the time is up to open the vault.'], pics: ['gem0', 'gem1', 'gem2', 'gem3', 'gem4'],
  start() { Object.assign(G, {clock: 60, got: 0, at: [2, 3], cell: 56, bx: 12, by: 72, b: []}); do { G.b = Array.from({length: 42}, () => ({c: Math.random() * 5 | 0, dy: -rnd(200, 420)})); } while (!this.any()); },
  // every crystal that touches this one and has its colour. The board is six wide and seven high
  same(i) { const c = G.b[i].c, seen = new Set([i]); for (const k of seen) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = k % 6 + dx, y = (k / 6 | 0) + dy; if (x >= 0 && x < 6 && y >= 0 && y < 7 && G.b[y * 6 + x].c === c) seen.add(y * 6 + x); } return seen; },
  any() { return G.b.some((_, i) => this.same(i).size > 1); },
  step(dt) { G.clock -= dt; for (const c of G.b) { if (c.dy < 0) c.dy = Math.min(0, c.dy + dt * 620); c.no = Math.max(0, (c.no || 0) - dt); } if (G.clock <= 0) finish(false, G.got + ' of 90. The vault stays shut.'); },
  take(x, y) {
    if (x < 0 || x > 5 || y < 0 || y > 6) return; const i = y * 6 + x, l = this.same(i); if (l.size < 2) { G.b[i].no = .3; tone(160, 120, .1, 'triangle', .12); return; }
    for (const k of l) burst(G.bx + (k % 6 + .5) * G.cell, G.by + ((k / 6 | 0) + .5) * G.cell, ['#5ff0e0', '#ff7ab8', '#ffd24a', '#93a4ff', '#9cf05e'][G.b[k].c], 4);
    G.got += l.size; G.score += l.size * l.size * 10; say('+' + l.size, G.bx + (x + .5) * G.cell, G.by + y * G.cell, '#fff'); tone(400 + l.size * 60, 800 + l.size * 90, .14, 'triangle', .16);
    for (let c = 0; c < 6; c++) { const keep = []; for (let r = 6; r >= 0; r--) if (!l.has(r * 6 + c)) keep.push([G.b[r * 6 + c], r]); for (let r = 6; r >= 0; r--) { const old = keep[6 - r], n = old ? old[0] : {c: Math.random() * 5 | 0, dy: 0}; n.dy = (old ? old[1] - r : -(7 - keep.length)) * G.cell; G.b[r * 6 + c] = n; } }
    if (G.got >= 90) { G.score += Math.ceil(G.clock) * 50; finish(true, 'It opens. There is another vault inside.'); } else while (!this.any()) G.b.forEach(c => { c.c = Math.random() * 5 | 0; });
  },
  tap(x, y) { this.take(Math.floor((x - G.bx) / G.cell), Math.floor((y - G.by) / G.cell)); G.cursor = false; },
  key(c) { const d = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[c]; if (d) { G.cursor = true; G.at = [clamp(G.at[0] + d[0], 0, 5), clamp(G.at[1] + d[1], 0, 6)]; } else if (c === 'Space' || c === 'Enter') { G.cursor = true; this.take(...G.at); } },
  draw() {
    fill([0, '#04323a'], [.6, '#076a68'], [1, '#03262e']); g.fillStyle = 'rgba(2,20,26,.72)'; g.beginPath(); g.roundRect(G.bx - 6, G.by - 6, G.cell * 6 + 12, G.cell * 7 + 12, 12); g.fill(); g.save(); g.clip();
    G.b.forEach((c, i) => pic('gem' + c.c, G.bx + (i % 6 + .5) * G.cell + (c.no > 0 ? Math.sin(T * 60) * 3 : 0), G.by + ((i / 6 | 0) + .5) * G.cell + c.dy, 52)); g.restore();
    if (G.cursor) { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.roundRect(G.bx + G.at[0] * G.cell + 1, G.by + G.at[1] * G.cell + 1, G.cell - 2, G.cell - 2, 8); g.stroke(); }
    text(Math.max(0, Math.ceil(G.clock)) + ' s', 14, 22, 22, G.clock < 10 ? '#ff8a6a' : '#fff', 'left'); bar(W / 2 - 60, 16, 120, G.got / 90, '#5ff0e0'); text(Math.min(90, G.got) + ' of 90 crystals', W / 2, 46, 15, '#c8fff8'); text('CRYSTAL VAULT', W / 2, 496, 15, 'rgba(95,240,224,.6)');
  }
},
'drone-swarm': {
  how: ['Drag to move. Your guns fire by themselves. Shoot down the whole swarm.', 'Move with the mouse or the arrow keys. Your guns fire by themselves. Shoot down the whole swarm.'], pics: ['ship', 'drone1', 'drone2'], drag: true,
  start() { Object.assign(G, {lives: 3, shots: [], bombs: [], cool: .5, drop: 1.5, dir: 1, sx: 0, sy: 0, foes: Array.from({length: 24}, (_, i) => ({x: 55 + i % 6 * 50, y: 78 + (i / 6 | 0) * 44, hp: i < 6 ? 2 : 1, k: i < 6 ? 'drone2' : 'drone1', f: 0}))}); },
  step(dt) {
    const n = G.foes.length, v = mix(130, 34, n / 24); G.sx += G.dir * v * dt; const xs = G.foes.map(f => f.x + G.sx); if (G.dir > 0 ? Math.max(...xs) > W - 24 : Math.min(...xs) < 24) { G.dir = -G.dir; G.sy += 13; tone(90, 70, .1, 'square', .07); }
    if ((G.cool -= dt) < 0) { G.cool = .34; G.shots.push({x: G.x, y: 408}); tone(900, 300, .07, 'square', .035); } if ((G.drop -= dt) < 0) { G.drop = mix(.9, 1.4, n / 24); const f = pick(G.foes); G.bombs.push({x: f.x + G.sx, y: f.y + G.sy + 14, v: rnd(130, 180)}); }
    for (const s of G.shots) { s.y -= 430 * dt; const f = G.foes.find(f => Math.abs(f.x + G.sx - s.x) < 21 && Math.abs(f.y + G.sy - s.y) < 17); if (f) { s.y = -99; f.f = .1; if (--f.hp <= 0) { G.score += f.k === 'drone2' ? 200 : 100; burst(f.x + G.sx, f.y + G.sy, f.k === 'drone2' ? '#b48cff' : '#7dff5a'); boom(.15, .22, 1400); } else tone(500, 400, .05); } }
    G.foes = G.foes.filter(f => f.hp > 0); for (const f of G.foes) f.f = Math.max(0, f.f - dt); G.shots = G.shots.filter(s => s.y > -20);
    for (const b of G.bombs) { b.y += b.v * dt; if (Math.abs(b.x - G.x) < 17 && Math.abs(b.y - 430) < 24 && G.safe <= 0) { b.y = 999; if (hurt(G.x, 430)) finish(false, 'The swarm goes home for lunch.'); } } G.bombs = G.bombs.filter(b => b.y < H + 20);
    if (!G.foes.length) { G.score += G.lives * 500 + Math.max(0, 60 - G.t | 0) * 20; finish(true, 'Not a buzz.'); } else if (Math.max(...G.foes.map(f => f.y)) + G.sy > 392) finish(false, 'They got past you.');
  },
  draw() {
    fill([0, '#050410'], [1, '#1a0a3c']); stars(24); g.strokeStyle = 'rgba(255,46,224,.45)'; g.lineWidth = 1.5; g.beginPath(); for (let i = -8; i <= 8; i++) { g.moveTo(W / 2 + i * 22, 470); g.lineTo(W / 2 + i * 60, H); } for (const y of [470, 482, 500]) { g.moveTo(0, y); g.lineTo(W, y); } g.stroke();
    for (const s of G.shots) { g.fillStyle = '#38e0ff'; g.fillRect(s.x - 2, s.y - 8, 4, 16); g.fillStyle = '#fff'; g.fillRect(s.x - 1, s.y - 7, 2, 14); } for (const b of G.bombs) { disc(b.x, b.y, 8, 'rgba(255,35,72,.4)'); disc(b.x, b.y, 5, '#ff2348'); disc(b.x, b.y, 2, '#fff'); }
    G.foes.forEach((f, i) => pic(f.k, f.x + G.sx, f.y + G.sy + Math.sin(T * 5 + i) * 2, f.f > 0 ? 58 : 50)); if (G.lives > 0) pic('ship', G.x, 432, 104, clamp(G.vx * .001, -.25, .25), blink()); lives(); text(G.foes.length + ' left', W / 2, 20, 17, '#ffc8f6');
  }
}};

/* ---------- the page ---------- */
const HTML = `<style>
#arc{--t:env(safe-area-inset-top,0px);--b:env(safe-area-inset-bottom,0px);--l:env(safe-area-inset-left,0px);--r:env(safe-area-inset-right,0px);position:fixed;inset:0;z-index:12;overflow:hidden;background:#07040f;color:#f4f0ff;font:500 17px/1.4 Barlow,system-ui,sans-serif;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#arc *{box-sizing:border-box}#arc [hidden]{display:none!important}#arc-c{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
#arc button{font:700 18px/1.2 "Chakra Petch",Barlow,sans-serif;color:inherit;border:1px solid rgba(200,180,255,.4);background:rgba(16,10,34,.88);border-radius:8px;min-height:48px;cursor:pointer;touch-action:manipulation}
#arc button:focus-visible{outline:2px solid #fff;outline-offset:2px}
#arc-top{position:absolute;top:calc(8px + var(--t));right:calc(8px + var(--r));display:flex;gap:8px}#arc #arc-top button{width:44px;min-height:44px;padding:0;display:grid;place-items:center}
#arc-top svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#arc-end{position:absolute;inset:0;display:grid;place-items:center;overflow:auto;background:rgba(7,4,15,.6);padding:calc(12px + var(--t)) calc(16px + var(--r)) calc(12px + var(--b)) calc(16px + var(--l))}
#arc-end>div{width:min(100%,360px);display:grid;gap:12px;padding:16px;border-radius:14px;border:2px solid var(--edge);background:rgba(12,7,28,.95);text-align:center}
#arc-end img{width:100%;border-radius:8px;display:block}#arc h2{margin:0;font:700 28px/1.1 "Chakra Petch",Barlow,sans-serif;text-wrap:balance}#arc p{margin:0;text-wrap:pretty}#arc-score{font-variant-numeric:tabular-nums;color:#d8ccf4}
#arc #arc-go{background:var(--edge);border-color:var(--edge);color:#0c071c;font-size:20px;min-height:54px}
@media(max-height:480px){#arc-end>div{width:min(100%,440px);gap:8px;padding:12px}#arc-end img{width:62%;margin:auto}#arc h2{font-size:22px}#arc-row{display:grid;grid-template-columns:1fr 1fr;gap:8px}#arc #arc-go{min-height:48px}}
#arc-row{display:grid;gap:8px}
</style><canvas id="arc-c"></canvas>
<div id="arc-top"><button id="arc-snd" aria-label="Sound"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path id="arc-wav" d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg></button><button id="arc-pau" aria-label="Pause"><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button></div>
<section id="arc-end"><div><img id="arc-sign" alt=""><h2 id="arc-h"></h2><p id="arc-p"></p><p id="arc-score"></p><div id="arc-row"><button id="arc-go"></button><button id="arc-off">Walk away</button></div></div></section>`;
const bests = () => { try { return JSON.parse(localStorage.getItem(BEST)) || {}; } catch (e) { return {}; } };
const num = n => Math.round(n).toLocaleString('en');
function panel(h, p, go, score) { $('h').textContent = h; $('h').hidden = !h; $('p').textContent = p; $('score').textContent = score || ''; $('score').hidden = !score; $('go').textContent = go; $('end').hidden = false; $('pau').hidden = true; shown = performance.now(); if (fine) $('go').focus({preventScroll: true}); }
function resize() { const w = innerWidth, h = innerHeight, top = w < h ? 60 : 0; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); K = Math.min(w / W, (h - top) / H); OX = (w - W * K) / 2; OY = top + (h - top - H * K) / (top ? 3 : 2); }
function ready() { G = {t: 0, score: 0, shake: 0, safe: 0, x: W / 2, vx: 0, lo: 22, hi: W - 22, pops: [], bits: [], over: 0}; G.want = G.x; game.start(); }
function go() { wake(); if (mode === 'paused') mode = 'play'; else { ready(); mode = 'play'; tune([392, 523]); } $('end').hidden = true; $('pau').hidden = false; hold = null; if (document.activeElement) document.activeElement.blur(); }
function pause() { if (mode !== 'play' || G.over) return; mode = 'paused'; for (const k in keys) keys[k] = false; panel('Paused', game.how[fine ? 1 : 0], 'Carry on'); }
function end() {
  mode = 'end'; const b = bests(), old = b[id] || 0, s = Math.round(G.score), top = s > old; result = {game: id, won: G.won || !!(result && result.won), score: Math.max(s, result ? result.score : 0)};
  if (top) { b[id] = s; try { localStorage.setItem(BEST, JSON.stringify(b)); } catch (e) {} } panel(G.won ? 'You win' : 'Game over', G.line, 'Play again', top && s ? `Score ${num(s)}, your best` : `Score ${num(s)}. Best ${num(old)}`);
}
function step(dt) {
  T += dt; if (mode !== 'play') return; G.shake = Math.max(0, G.shake - dt * 24); for (const b of G.bits) { b.age += dt; b.x += b.vx * dt; b.y += b.vy * dt; } G.bits = G.bits.filter(b => b.age < .5); for (const p of G.pops) p.age += dt; G.pops = G.pops.filter(p => p.age < .8);
  if (G.over) { if ((G.over -= dt) <= 0) { G.over = 0; end(); } return; }
  G.t += dt; G.safe = Math.max(0, G.safe - dt);
  if (game.drag) { const d = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0), was = G.x; if (d) G.want = G.x + d * 330 * dt; G.want = clamp(G.want, G.lo, G.hi); G.x = d ? G.want : G.x + clamp(G.want - G.x, -900 * dt, 900 * dt); G.vx += ((G.x - was) / Math.max(dt, .001) - G.vx) * Math.min(1, dt * 12); const mid = G.x; game.step(dt); G.want += G.x - mid; }
  else game.step(dt);
}
function draw() {
  const edge = PT_DATA.ARCADE[id].edge; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#07040f'; g.fillRect(0, 0, innerWidth, innerHeight); if (!G) return; g.save(); g.translate(OX, OY); g.scale(K, K); g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); if (G.shake > 0) g.translate(rnd(-1, 1) * G.shake, rnd(-1, 1) * G.shake); game.draw();
  for (const b of G.bits) { g.globalAlpha = 1 - b.age * 2; g.fillStyle = b.c; g.fillRect(b.x - b.s / 2, b.y - b.s / 2, b.s, b.s); } g.globalAlpha = 1; for (const p of G.pops) { g.globalAlpha = Math.min(1, 3 - p.age * 3.6); text(p.t, p.x, p.y - p.age * 40, 20, p.c); } g.globalAlpha = 1; text(num(G.score), W - 12, 21, 20, '#fff', 'right'); g.restore();
  g.strokeStyle = edge; g.lineWidth = 3; g.strokeRect(-1, -1, W + 2, H + 2); g.restore();
}
function frame(t) { raf = requestAnimationFrame(frame); if (held) return; const dt = Math.min(.034, Math.max(0, t - last) / 1000); last = t; step(dt); if (root) draw(); }

/* ---------- opening and closing ---------- */
let hold = null;
function open() {
  root = document.getElementById('arc'); root.innerHTML = HTML; root.style.setProperty('--edge', PT_DATA.ARCADE[id].edge); root.hidden = false; cv = $('c'); g = cv.getContext('2d'); cv.setAttribute('aria-label', PT_DATA.ARCADE[id].name); result = null; hold = null; for (const k in keys) keys[k] = false;
  bin = new AbortController(); const on = (o, n, f, c) => o.addEventListener(n, f, {signal: bin.signal, capture: !!c}), X = e => (e.clientX - OX) / K, Y = e => (e.clientY - OY) / K;
  $('sign').src = FILES + id + '-sign.webp';
  // the last tap of a game, or the one that opened it, must not press a button that appears under the finger
  const tap = (n, f) => { let armed = false; on($(n), 'pointerdown', () => { armed = performance.now() - shown > 400; }); on($(n), 'click', e => { if (armed || e.detail === 0 && performance.now() - shown > 400) f(); armed = false; }); };
  tap('go', go); tap('off', leave); on($('pau'), 'click', pause); on($('snd'), 'click', () => { muted = !muted; $('wav').style.opacity = muted ? 0 : 1; if (opt.onSound) opt.onSound(!muted); $('snd').blur(); }); $('wav').style.opacity = muted ? 0 : 1;
  on(document, 'visibilitychange', () => document.hidden && pause()); on(window, 'blur', pause); on(window, 'resize', resize);
  // a finger moves the player from wherever it lands, so that it never covers the ship. A mouse is simply followed
  on(cv, 'pointerdown', e => { wake(); if (mode !== 'play' || G.over) return; if (game.drag) { if (e.pointerType !== 'mouse') hold = {id: e.pointerId, x: e.clientX}; try { cv.setPointerCapture(e.pointerId); } catch (x) {} } else game.tap(X(e), Y(e)); });
  on(cv, 'pointermove', e => { if (mode !== 'play' || !game.drag) return; if (e.pointerType === 'mouse') G.want = clamp(X(e), G.lo, G.hi); else if (hold && hold.id === e.pointerId) { G.want = clamp(G.want + (e.clientX - hold.x) / K * 1.4, G.lo, G.hi); hold.x = e.clientX; } });
  for (const n of ['pointerup', 'pointercancel']) on(cv, n, e => { if (hold && hold.id === e.pointerId) hold = null; });
  // keys go to the game that is open and not to the page behind it
  on(window, 'keydown', e => { e.stopPropagation(); if (mode !== 'play') { if (e.code === 'Escape' && !e.repeat) leave(); return; } if (/^Arrow|^Space$/.test(e.code)) e.preventDefault(); keys[e.code] = true; if (e.repeat) return; if (e.code === 'KeyP' || e.code === 'Escape') pause(); else if (game.key && !G.over) game.key(e.code); }, true); on(window, 'keyup', e => { keys[e.code] = false; }, true);
  resize(); last = performance.now(); raf = requestAnimationFrame(frame);
}
function leave() { if (mode === 'closed') return; const f = done, r = result || {game: id, won: false, score: 0}; cancelAnimationFrame(raf); bin.abort(); root.hidden = true; root.textContent = ''; root = null; G = null; mode = 'closed'; done = null; if (f) f(r); }
async function play(o) {
  if (mode !== 'closed' || !GAMES[o.game]) return null; opt = o; id = o.game; game = GAMES[id]; muted = o.sound === false; mode = 'wait'; const over = new Promise(res => { done = res; }); open(); wake(); $('end').hidden = true; $('pau').hidden = true;
  await Promise.race([load(game.pics), new Promise(r => setTimeout(r, 6000))]); if (mode === 'wait') { ready(); mode = 'title'; const b = bests()[id]; panel('', game.how[fine ? 1 : 0], 'Start', b ? 'Best ' + num(b) : ''); } return over;
}

// test is for tests: stop the clock, step it by hand, look inside
return {play, leave, has: k => Object.prototype.hasOwnProperty.call(GAMES, k), GAMES, test: {hold: v => { held = v; }, step, draw, get G() { return G; }, get mode() { return mode; }}};
})();
