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
return {el, openStore, inStore, sound, span, fingers, plainBone, curve, along};
})();
