// The camera. Two still views, two that glide after the leading big bubble, and a free one that swims.
// Nothing here ever jumps: a new leader, a new breath or another view is always reached by a glide.
import { NL } from './breath.js';
const sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (6 * x - 15) + 10); }, cl = (x, a, b) => Math.min(b, Math.max(a, x));
const VIEWS = { // turn, height angle, distance; y: height looked at, or how far from the leader; follow: glides after it
  beside: { a: .4, e: .02, r: 3.9, y: 1.3 }, below: { a: .4, e: -.72, r: 2.6, y: 1.65 },
  close: { a: .4, e: -.12, r: .85, y: -.05, follow: 1 }, domes: { a: .4, e: -.35, r: 1.6, y: -.12, follow: 1 }, mouth: { a: .4, e: .02, r: .9, y: .17 },
  surface: { a: .4, e: -.72, r: 2.2, top: -.02, fov: 60 }, above: { a: .4, e: .66, r: 2.3, top: 0, fov: 55 } }; // top: height looked at against the surface
const FOV = 38, FREE = 56, GLIDE = 1.5, TOP = 3; // m: here the leader is let go and the next breath waited for

export class Camera {
  constructor(v, el) {
    this.v = v; this.view = 'beside'; this.id = -1; this.lim = 9; this.p = [0, .5, 0]; this.pv = [0, 0, 0]; this.c0 = [0, 0, 0]; this.ct = 1; this.cd = 1; this.t = [0, 1.3, 0]; this.tv = [0, 0, 0]; this.g = null; this.fov = FOV; this.pan = [0, 0, 0]; /* how far two fingers have slid the view aside */
    this.pos = [0, 0, 0]; this.vel = [0, 0, 0]; this.yaw = 0; this.pit = 0; this.dy = 0; this.dp = 0; this.wy = 0; this.wp = 0; this.stick = [0, 0]; this.lift = 0; this.keys = {}; this.touch = new Map();
    this.S = v.s ? v.s.y : 3.5; this.high = v.s ? v.s.y + 2.5 : 5; for (const k in VIEWS) if (VIEWS[k].top !== undefined) VIEWS[k].y = this.S + VIEWS[k].top; this.hands(el);
  }
  get free() { return this.view === 'free'; }
  // the bubble to follow: stay with one till it is gone or clearly passed; the way to the next is spread over time
  leader(B, rate, dt) {
    const ok = (k) => B.on[k] && !B.Lhold[k] && B.LV[k] > 1.2e-5, s = (k) => B.Ly[k] + 4 * B.La[k]; let i = this.id; if (i >= 0 && (!ok(i) || B.Ly[i] > TOP)) { this.lim = B.Ly[i] > TOP - .5 ? 1.3 : Math.min(TOP, this.p[1] + .4); i = -1; }
    let b = -1, y = -9; for (let k = 0; k < NL; k++) if (ok(k) && B.Ly[k] < (i >= 0 ? Math.min(TOP, B.Ly[i] + .8) : this.lim) && s(k) > y) { y = s(k); b = k; } if (b >= 0 && (i < 0 || (b !== i && y > s(i) + .3))) i = b;
    const p = this.p, c = this.c0, f = this.ct < 1 ? 1 - sm(this.ct) : 0;
    if (i >= 0 && i !== this.id) { const q = [B.Lx[i], B.Ly[i], B.Lz[i]]; let d = 0; for (let k = 0; k < 3; k++) { c[k] = p[k] - q[k]; d += c[k] * c[k]; } this.cd = cl(Math.sqrt(d) * .8, .5, 1.7); this.ct = 0; }
    else if (i >= 0) { const q = [B.Lx[i], B.Ly[i], B.Lz[i]]; for (let k = 0; k < 3; k++) p[k] = q[k] + c[k] * f; this.ct += dt / this.cd; }
    this.id = i; const u = i >= 0 ? [B.Lxv ? B.Lxv[i] * .5 : 0, B.Lyv[i], 0] : [0, 0, 0], w = 1 - Math.exp(-dt * 3); for (let k = 0; k < 3; k++) this.pv[k] += (u[k] * rate - this.pv[k]) * w;
  }
  want() { const s = VIEWS[this.view]; const q = this.pan; const o = s.top !== undefined && this.v.s ? this.v.s : null; return s.follow ? [this.p[0] + q[0], Math.max(.25, this.p[1] + s.y) + q[1], this.p[2] + q[2]] : [q[0] + (o ? o.ox : 0), s.y + q[1], q[2] + (o ? o.oz : 0)]; }
  set(name, now) {
    const was = this.free, c = this.v.cam.position; this.pan = [0, 0, 0]; if (name === 'free') { if (!was) { const t = this.v.tg, d = [t.x - c.x, t.y - c.y, t.z - c.z], l = Math.hypot(...d); this.pos = [c.x, c.y, c.z]; this.vel = [0, 0, 0]; this.yaw = Math.atan2(d[0], d[2]); this.pit = Math.asin(cl(d[1] / l, -1, 1)); this.dy = this.dp = this.wy = this.wp = 0; } this.view = name; this.g = null; this.v.ctl.enabled = false; return; }
    if (was) { const l = cl(Math.hypot(c.x, c.z), .6, 3), d = this.dir(); for (let k = 0; k < 3; k++) { this.t[k] = this.pos[k] + d[k] * l; this.tv[k] = 0; } }
    this.view = name; const s = VIEWS[name], o = [c.x - this.t[0], c.y - this.t[1], c.z - this.t[2]], r = Math.hypot(...o); const w = this.want();
    if (now) { this.fov = s.fov || FOV; this.t = w; this.tv = [0, 0, 0]; this.put(s.a, s.e, s.r); this.g = null; this.v.ctl.enabled = true; this.sync(); return; }
    const a = Math.atan2(o[0], o[2]); let da = s.a - a; da -= 2 * Math.PI * Math.round(da / (2 * Math.PI)); this.g = { t: 0, a, e: Math.asin(cl(o[1] / r, -1, 1)), r, da, s, t0: this.t.slice() }; this.v.ctl.enabled = false;
  }
  put(a, e, r) { const k = Math.cos(e), t = this.t; this.v.cam.position.set(t[0] + r * k * Math.sin(a), t[1] + r * Math.sin(e), t[2] + r * k * Math.cos(a)); }
  sync() { this.v.tg.set(...this.t); this.v.ctl.target.copy(this.v.tg); }
  dir() { const k = Math.cos(this.pit); return [k * Math.sin(this.yaw), Math.sin(this.pit), k * Math.cos(this.yaw)]; }
  step(B, rate, dt) {
    if (dt <= 0) return; this.leader(B, rate, rate > 0 ? dt : 0); const F = this.free ? FREE : VIEWS[this.view].fov || FOV, cam = this.v.cam; this.fov += (F - this.fov) * (1 - Math.exp(-dt * 3)); cam.fov = this.fov; if (this.free) return this.swim(dt);
    // the point looked at: a damped spring that knows how fast the leader rises
    if (!this.g) { const a = this.v.ctl.target, b = this.v.tg, d = [a.x - b.x, a.y - b.y, a.z - b.z]; for (let k = 0; k < 3; k++) { const q = cl(this.pan[k] + d[k], -4, 4), e = q - this.pan[k]; this.pan[k] = q; this.t[k] += e; if (e !== d[k]) this.v.cam.position.setComponent(k, this.v.cam.position.getComponent(k) + e - d[k]); } }
    const n = Math.ceil(dt * 120), h = dt / n, K = 3, t = this.t, o = [...t], w = this.want(), fol = VIEWS[this.view].follow ? 1 : 0;
    if (this.g) { const g = this.g; g.t += dt / GLIDE; const x = sm(g.t); for (let k = 0; k < 3; k++) { t[k] = g.t0[k] + (w[k] - g.t0[k]) * x; this.tv[k] = this.pv[k] * fol * x; } this.put(g.a + g.da * x, g.e + (g.s.e - g.e) * x, g.r + (g.s.r - g.r) * x); if (g.t >= 1) { this.g = null; this.v.ctl.enabled = true; } return this.sync(); }
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { this.tv[k] += (K * K * (w[k] - t[k]) + 2 * K * (this.pv[k] * fol - this.tv[k])) * h; t[k] += this.tv[k] * h; }
    cam.position.x += t[0] - o[0]; cam.position.y += t[1] - o[1]; cam.position.z += t[2] - o[2]; this.sync();
  }
  // a diver's own way of moving: gathers way, glides on, looks round softly
  swim(dt) {
    const k = this.keys, on = (...a) => a.some(x => k[x]) ? 1 : 0, sx = cl(this.stick[0] + on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft'), -1, 1), sy = cl(this.stick[1] + on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown'), -1, 1), up = cl(this.lift + on('KeyE', 'Space') - on('KeyQ', 'ShiftLeft'), -1, 1);
    const f = 1 - Math.exp(-dt * 16), held = this.touch.size > 0; if (held) { const a = this.dy * f, b = this.dp * f; this.dy -= a; this.dp -= b; this.yaw += a; this.pit += b; const m = 1 - Math.exp(-dt * 20); this.wy += (a / dt - this.wy) * m; this.wp += (b / dt - this.wp) * m; } else { const a = this.dy * f, b = this.dp * f; this.dy -= a; this.dp -= b; this.yaw += a + this.wy * dt * (1 - f); this.pit += b + this.wp * dt * (1 - f); const m = Math.exp(-dt * 4.5); this.wy *= m; this.wp *= m; }
    this.pit = cl(this.pit, -1.5, 1.5); const d = this.dir(), r = [-Math.cos(this.yaw), 0, Math.sin(this.yaw)], V = 1.1, p = this.pos, v = this.vel; let q = 1 - Math.exp(-dt * (sx || sy || up ? 3.2 : 1.9));
    for (let i = 0; i < 3; i++) { v[i] += ((d[i] * sy + r[i] * sx + (i === 1 ? up * .8 : 0)) * V - v[i]) * q; p[i] += v[i] * dt; }
    // the edge of the water that is calculated for the eye: it slows softly before it
    const R = Math.hypot(p[0], p[2]), out = Math.max(0, R - 6); if (out) { const s = 1 - Math.exp(-dt * 4), g = out / R * s; p[0] -= p[0] * g; p[2] -= p[2] * g; } if (p[1] < -1.5) p[1] += (-1.5 - p[1]) * (1 - Math.exp(-dt * 6)); if (p[1] > this.high) p[1] += (this.high - p[1]) * (1 - Math.exp(-dt * 6));
    const c = this.v.cam; c.position.set(...p); this.v.tg.set(p[0] + d[0], p[1] + d[1], p[2] + d[2]); c.up.set(0, 1, 0); this.v.ctl.target.copy(this.v.tg); c.lookAt(this.v.tg);
  }
  hands(el) {
    const T = this.touch; el.addEventListener('pointerdown', e => { if (!this.free) return; T.set(e.pointerId, [e.clientX, e.clientY]); this.wy = this.wp = 0; try { el.setPointerCapture(e.pointerId); } catch { /* gone already */ } });
    el.addEventListener('pointermove', e => { const a = T.get(e.pointerId); if (!a || !this.free) return; const x = e.clientX - a[0], y = e.clientY - a[1], s = this.fov * Math.PI / 180 / innerHeight * 1.5;
      if (T.size === 1) { this.dy += x * s; this.dp += y * s; } else { let o = null; for (const [i, b] of T) if (i !== e.pointerId) o = b; const g = Math.hypot(a[0] - o[0], a[1] - o[1]), h = Math.hypot(e.clientX - o[0], e.clientY - o[1]), m = .008, d = this.dir(), z = (h - g) * m, k = [-Math.cos(this.yaw), 0, Math.sin(this.yaw)], w = 5; for (let i = 0; i < 3; i++) this.vel[i] += (d[i] * z - k[i] * x * m * .4 + (i === 1 ? y * m * .4 : 0)) * w * .5; const l = Math.hypot(...this.vel); if (l > 1.6) for (let i = 0; i < 3; i++) this.vel[i] *= 1.6 / l; } a[0] = e.clientX; a[1] = e.clientY; });
    const end = e => T.delete(e.pointerId); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, end); el.addEventListener('wheel', e => { if (!this.free) return; e.preventDefault(); const d = this.dir(); for (let i = 0; i < 3; i++) this.vel[i] -= d[i] * cl(e.deltaY, -60, 60) * .008; }, { passive: false });
    addEventListener('keydown', e => { if (this.free && !e.metaKey && !e.ctrlKey) { this.keys[e.code] = 1; if (/^(Space|Arrow)/.test(e.code)) e.preventDefault(); } }); addEventListener('keyup', e => { this.keys[e.code] = 0; }); addEventListener('blur', () => { this.keys = {}; T.clear(); this.stick = [0, 0]; this.lift = 0; });
  }
  // the round pad for the thumb and the two buttons for up and down
  pad(pad, knob, up, down) {
    let id = null; const mv = e => { if (e.pointerId !== id) return; const b = pad.getBoundingClientRect(), R = b.width / 2, k = R * .62; let x = (e.clientX - b.left - R) / k, y = (e.clientY - b.top - R) / k; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } const g = l < .12 ? 0 : 1, m = Math.min(l, 1); this.stick = [x * m * g, -y * m * g]; knob.style.transform = `translate(${x * k}px,${y * k}px)`; };
    const off = e => { if (e.pointerId !== id) return; id = null; this.stick = [0, 0]; knob.style.transform = ''; }; pad.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; pad.setPointerCapture(id); mv(e); }); pad.addEventListener('pointermove', mv); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, off);
    for (const [b, s] of [[up, 1], [down, -1]]) { b.addEventListener('pointerdown', e => { e.preventDefault(); this.lift = s; b.setPointerCapture(e.pointerId); b.classList.add('on'); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => { if (this.lift === s) this.lift = 0; b.classList.remove('on'); }); }
  }
}
