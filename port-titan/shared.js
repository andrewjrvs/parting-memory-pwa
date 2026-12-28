// Small things that more than one part of the game needs: index.html, editor.html, blockade.js, arcade.js and poker.js all read this first.
window.PT_SHARED = (() => {
'use strict';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

/* ---------- the browser's own storage: the same database for the game and the editor ---------- */
const STORES = ['stories', 'teams', 'saves', 'packs'];
const openStore = () => new Promise((res, rej) => {
  try {
    const r = indexedDB.open('portTitan', 2); r.onupgradeneeded = () => { for (const n of STORES) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n, {keyPath: 'id'}); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('blocked'));
  } catch (e) { rej(e); }
});
// What fn asks of one store, once it is safely done.
async function inStore(open, name, mode, fn) {
  const db = await open; return new Promise((res, rej) => { const t = db.transaction(name, mode), r = fn(t.objectStore(name)); t.oncomplete = () => res(r && r.result); t.onerror = t.onabort = () => rej(t.error); });
}

/* ---------- sound: made here, no files ----------
   One switch and one player for the whole game, and a voice for each part of it: voice({gain, attack, sweep, floor}).
   gain: how loud. attack: seconds until a tone is at its loudest. floor: where the hiss of a boom ends, in hertz, or 0 to leave it as it is. */
const sound = {
  ctx: null, hiss: null, on: true, changed: null,
  wake() {
    if (!this.ctx) try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  },
  set(on) { this.on = on; if (this.changed) this.changed(on); },
  voice({gain = 1, attack = 0, floor = 80} = {}) {
    let out = null;
    const ready = () => { if (!sound.ctx || !sound.on) return null; if (!out) { out = sound.ctx.createGain(); out.gain.value = gain; out.connect(sound.ctx.destination); } return sound.ctx; };
    const play = (ac, src, last, vol, t, len, rise) => {
      const v = ac.createGain(); if (rise) { v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(vol, t + rise); } else v.gain.setValueAtTime(vol, t);
      v.gain.exponentialRampToValueAtTime(.001, t + len); last.connect(v); v.connect(out); src.start(t); src.stop(t + len + .03);
    };
    return {
      // from one pitch to another, in hertz
      tone(type, from, to, len, vol, late = 0) {
        const ac = ready(); if (!ac) return;
        try { const o = ac.createOscillator(), t = ac.currentTime + late; o.type = type; o.frequency.setValueAtTime(from, t); if (to !== from) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len); play(ac, o, o, vol, t, len, attack); } catch {}
      },
      // a hiss with everything above cut taken out
      noise(len, vol, cut) {
        const ac = ready(); if (!ac) return;
        try {
          if (!sound.hiss) { sound.hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = sound.hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
          const s = ac.createBufferSource(), f = ac.createBiquadFilter(), t = ac.currentTime; s.buffer = sound.hiss; f.type = 'lowpass'; f.frequency.setValueAtTime(cut, t); if (floor) f.frequency.exponentialRampToValueAtTime(floor, t + len);
          s.connect(f); play(ac, s, f, vol, t, len);
        } catch {}
      }
    };
  }
};

/* ---------- fingers ---------- */
// Where two fingers are together: how far apart, at what angle, and the point between them.
const span = pts => { const [a, b] = [...pts.values()]; return {d: Math.max(20, Math.hypot(b[0] - a[0], b[1] - a[1])), a: Math.atan2(b[1] - a[1], b[0] - a[0]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2}; };
// One finger on box turns something, two pinch it: turn(dx, dy, event), pinch(how much further apart, how far down), wheel(event). on says which touches count.
function fingers(box, {on, turn, pinch, wheel}) {
  const pts = new Map(); let was = null;
  box.addEventListener('pointerdown', e => { if (!on(e)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); was = null; try { box.setPointerCapture(e.pointerId); } catch {} });
  box.addEventListener('pointermove', e => {
    const o = pts.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1) turn(dx, dy, e); else if (pts.size === 2) { const n = span(pts); if (was) pinch(n.d / was.d, n.y - was.y); was = n; }
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) box.addEventListener(n, e => { pts.delete(e.pointerId); was = null; });
  box.addEventListener('wheel', e => { if (!on(e)) return; e.preventDefault(); wheel(e); }, {passive: false});
}

/* ---------- skeletons ---------- */
// The name of a bone without what differs from one modelling program to another: 'mixamorig:LeftUpLeg' is 'leftupleg'.
const plainBone = n => String(n).toLowerCase().replace(/^.*mixamorig\d*/, '').replace(/[^a-z0-9]/g, '');
// The bones of a model as it stands in its file: B has them by plain name, R and P how each is turned and where it is in the world, bones and skins are lists.
// moved(names): whether the skin of any of these is at rest somewhere else than where the bone is, so that a pose worked out from the bones would not fit it.
function restOf(root) {
  const T = window.THREE, B = {}, R = new Map(), P = new Map(), bones = [], skins = []; root.updateMatrixWorld(true);
  root.traverse(o => { if (o.isSkinnedMesh) skins.push(o); if (o.isBone) { bones.push(o); R.set(o, o.getWorldQuaternion(new T.Quaternion())); P.set(o, o.getWorldPosition(new T.Vector3())); const n = plainBone(o.name); if (!B[n]) B[n] = o; } });
  return {B, R, P, bones, skins, moved(names) {
    const sk = skins[0].skeleton, inv = o => sk.boneInverses[sk.bones.indexOf(o)], q = new T.Quaternion(), v = new T.Vector3();
    return names.some(n => { const o = B[n], p = o.parent; if (!inv(o) || !inv(p)) return false; inv(p).clone().multiply(inv(o).clone().invert()).decompose(v, q, v); return q.angleTo(o.quaternion) > .05; });
  }};
}
// Smooth movement through rows of numbers at these times: every number runs through its keys and stops where it turns back. Answers with the row at a time.
function curve(times, rows) {
  const n = rows.length, D = (i, c) => (rows[i + 1][c] - rows[i][c]) / (times[i + 1] - times[i]);
  const M = rows.map((r, i) => r.map((_, c) => { if (!i || i === n - 1) return 0; const a = D(i - 1, c), b = D(i, c); return a * b <= 0 ? 0 : 2 * a * b / (a + b); }));
  return t => {
    if (n === 1) return rows[0]; let i = 0; while (i < n - 2 && t > times[i + 1]) i++;
    const h = times[i + 1] - times[i], u = Math.min(1, (t - times[i]) / h), u2 = u * u, u3 = u2 * u;
    return rows[i].map((v, c) => v * (2 * u3 - 3 * u2 + 1) + M[i][c] * h * (u3 - 2 * u2 + u) + rows[i + 1][c] * (3 * u2 - 2 * u3) + M[i + 1][c] * h * (u3 - u2));
  };
}
// How far along the line that starts at a and runs along d the nearest point to p is, 0 to 1.
const along = (p, a, d) => Math.max(0, Math.min(1, ((p.x - a.x) * d.x + (p.y - a.y) * d.y + (p.z - a.z) * d.z) / (d.x * d.x + d.y * d.y + d.z * d.z || 1)));

/* ---------- games on one 2D canvas (arcade.js and blockade.js) ---------- */
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.random() * a.length | 0];
const calm = !!window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
// What such a game needs besides the game itself: a clock, the size of the canvas, a finger or the mouse, the keys and the sound button. $(name) finds a part of its page:
// c (the canvas), snd (the sound button) and wav (the waves on it). The game brings:
//   step(dt), draw(), pause()   dt is in seconds and never more than .034
//   resize(w, h)                the page has another size. The canvas has it already, times dpr
//   down(event)                 a touch or a click on the canvas. True if a drag may begin with it
//   drag(dx, dy)                a finger moved that far, so that it never has to cover what it moves
//   point(x, y)                 the mouse is there. What it moves simply follows
//   key(event)                  a key goes down. True if the game is on, and the key is held for push()
// Keys go to the game and not to the page behind it. open() starts all of it and close() ends it. on(what, event, function) listens until then.
function smallGame({$, step, draw, pause, resize, down, drag, point, key}) {
  const keys = {}; let raf = 0, last = 0, held = false, bin = null, finger = null, dpr = 1;
  const on = (o, n, f, capture = false) => o.addEventListener(n, f, {signal: bin.signal, capture});
  const frame = t => { raf = requestAnimationFrame(frame); if (held) return; const dt = Math.min(.034, Math.max(0, t - last) / 1000); last = t; step(dt); if (bin) draw(); };
  const size = () => { const cv = $('c'); dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); resize(innerWidth, innerHeight); };
  const loose = () => { for (const k in keys) keys[k] = false; }, is = l => l.some(k => keys[k]) ? 1 : 0;
  return {
    on, loose, get dpr() { return dpr; },
    // which way the arrow keys or WASD push, -1 to 1: across and down
    push: () => [is(['ArrowRight', 'KeyD']) - is(['ArrowLeft', 'KeyA']), is(['ArrowDown', 'KeyS']) - is(['ArrowUp', 'KeyW'])],
    // for tests: stops the clock
    hold(v) { held = v; },
    open() {
      const cv = $('c'), snd = $('snd'), waves = () => { $('wav').style.opacity = sound.on ? 1 : 0; }; bin = new AbortController(); finger = null; loose(); waves();
      on(snd, 'click', () => { sound.set(!sound.on); waves(); snd.blur(); });
      on(document, 'visibilitychange', () => document.hidden && pause()); on(window, 'blur', pause); on(window, 'resize', size);
      on(cv, 'pointerdown', e => { sound.wake(); if (!down(e)) return; if (e.pointerType !== 'mouse') finger = {id: e.pointerId, x: e.clientX, y: e.clientY}; try { cv.setPointerCapture(e.pointerId); } catch {} });
      on(cv, 'pointermove', e => { if (e.pointerType === 'mouse') point(e.clientX, e.clientY); else if (finger && finger.id === e.pointerId) { drag(e.clientX - finger.x, e.clientY - finger.y); finger.x = e.clientX; finger.y = e.clientY; } });
      for (const n of ['pointerup', 'pointercancel']) on(cv, n, e => { if (finger && finger.id === e.pointerId) finger = null; });
      on(window, 'keydown', e => { e.stopPropagation(); if (!key(e)) return; keys[e.code] = true; if (/^Arrow|^Space$/.test(e.code)) e.preventDefault(); }, true); on(window, 'keyup', e => { keys[e.code] = false; }, true);
      size(); last = performance.now(); raf = requestAnimationFrame(frame);
    },
    close() { cancelAnimationFrame(raf); if (bin) bin.abort(); bin = null; }
  };
}
return {el, openStore, inStore, sound, span, fingers, plainBone, restOf, curve, along, rnd, clamp, pick, calm, smallGame};
})();
