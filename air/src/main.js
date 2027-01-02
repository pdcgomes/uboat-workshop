// The page: one drain in the hull's side over a moving sea. ?fall=1&flow=1&view=above|line|below&q=light|medium|high&hand (no clock of its own: bench.run(seconds), bench.draw()).
import { OrbitControls } from '../../vendor/OrbitControls.js';
import { Air, Stream } from './air.js';
import { Drops } from './fall.js';
import { View } from './view.js';
import { G } from './nature.js';
const $ = i => document.getElementById(i), P = new URLSearchParams(location.search), num = (k, d) => P.has(k) ? +P.get(k) : d, most = { light: 1500, medium: 2600, high: 4000 }[P.get('q')] || 2600;
const air = new Air({ most, grains: 56 }), s = air.add(new Stream({ flow: 0, wall: [0, 1, 0] })), drops = new Drops(), view = new View($('c'), air, s, drops, { fine: P.get('q') === 'high', light: P.get('light') || 'day' }), cam = view.cam, orb = new OrbitControls(cam, $('c')); orb.enableDamping = true; orb.enablePan = false; orb.minDistance = .25; orb.maxDistance = 6;
let fall = num('fall', 1), flow = num('flow', 1), on = true, slow = num('slow', 1), which = P.get('view') || 'above', acc = 0;
// litres a second on the slider: from single drips to a thick stream
const Q = u => u < .12 ? .0001 * 10 ** (u / .12 * .7) : .006 * 10 ** ((u - .12) / .88 * 3.222), Qi = q => q < .003 ? Math.log10(q / .0001) / .7 * .12 : .12 + .88 * Math.log10(q / .006) / 3.222, say = q => q < .004 ? 'drips' : q < 1 ? q.toFixed(q < .1 ? 3 : 2) + ' l/s' : q.toFixed(1) + ' l/s';
function look(v) { which = v; const z = foot(), D = Math.max(.1, Math.min(1, s.deep)); if (v === 'above') { orb.target.set(0, .05 + .30 * fall, z * .7); cam.position.set(.5 + .35 * fall, .55 + .42 * fall, 1.45 + .95 * fall + .2 * D); } else if (v === 'line') { orb.target.set(0, 0, z); cam.position.set(.25, .02, 1.0 + 1.1 * D); } else { orb.target.set(0, -.42 * D - .05, z); cam.position.set(-.45 - .4 * D, -.75 * D - .28, .85 + 1.15 * D); } orb.update(); document.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); }
const foot = () => .02 + s.v0 * Math.sqrt(2 * Math.max(.02, view.lip - view.level(0, .2)) / G);
function set() { s.flow = on ? flow / 1000 : 0; view.lip = fall; $('fo').textContent = fall.toFixed(2) + ' m'; $('wo').textContent = say(flow); }
function step(dt) { s.fall = Math.max(.03, fall - view.level(0, s.at[1])); s.at[1] = foot(); air.sun = [view.u.uSunDir.value.x * .6, view.u.uSunDir.value.y * 1.25, view.u.uSunDir.value.z * .6]; air.eye = [cam.position.x, cam.position.y - view.u.uLevel.value, cam.position.z]; drops.step(dt, { lip: fall, foot: s.at, level: (x, z) => view.level(x, z), air, s, width: 1 }); air.step(dt); view.step(dt); }
// at the waterline the eye floats with the swell, a little behind it
let ride = null; function show(dt = 1 / 60) { orb.update(); const to = which === 'line' ? .5 * (view.level(cam.position.x, cam.position.z) + view.level(0, s.at[1])) + .01 : 0; ride = ride === null ? to : ride + (to - ride) * (1 - Math.exp(-dt / .045)); /* by time, not by picture: at a few fps it hung behind and looked through the swell */ cam.position.y += ride; view.draw(); cam.position.y -= ride; }
function fit() { const c = $('c'), w = c.clientWidth, h = c.clientHeight; if (w && h) view.size(w, h, Math.min(devicePixelRatio || 1, num('dpr', 2))); }
addEventListener('resize', fit); document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => look(b.dataset.v));
$('fall').oninput = e => { fall = .2 * 15 ** +e.target.value; set(); }; $('flow').oninput = e => { flow = Q(+e.target.value); set(); }; $('run').onclick = e => { on = !on; e.target.setAttribute('aria-pressed', on); e.target.textContent = on ? 'Flowing' : 'Stopped'; set(); }; $('slow').onclick = e => { slow = slow < 1 ? 1 : .2; e.target.setAttribute('aria-pressed', slow < 1); };
$('fall').value = Math.log(fall / .2) / Math.log(15); $('flow').value = Qi(flow); set(); s.learn(); s.fall = fall; s.now = s.flow; s.learn(); fit(); look(which);
window.bench = { air, s, drops, view, cam, orb, look, set: o => { if ('fall' in o) fall = o.fall; if ('flow' in o) flow = o.flow; if ('on' in o) on = o.on; set(); }, run: (sec, dt = 1 / 60) => { for (let i = Math.round(sec / dt); i--;) step(dt); }, draw: show };
if (P.has('scale')) { view.scale = num('scale', 1); fit(); }
air.drift[0] = .02; // the water by the hull is never quite at rest
let last = 0, fps = 60, t1 = 0, wait = 3;
function tick(t) { requestAnimationFrame(tick); const d = Math.min(.05, (t - (last || t)) / 1000); const real = (t - (last || t)) / 1000; last = t; if (document.hidden || d <= 0) return; fps += (1 / Math.max(real, .001) - fps) * .05; view.u.uShut.value = slow / 110; step(d * slow); show(d); wait -= real;
  // when the phone cannot keep up the picture gets a little coarser, and finer again when it can
  if (wait < 0) { const S = view.scale; if (fps < 33 && S > .5) { view.scale = Math.max(.5, S * .85); fit(); wait = 2; } else if (fps > 56 && S < 1) { view.scale = Math.min(1, S * 1.08); fit(); wait = 5; } }
  if (t - t1 > 500) { t1 = t; const o = air.sum(); $('note').textContent = `${fps.toFixed(0)} fps · air ${air.ms.toFixed(1)} ms · cloud ${(o.deep * 100).toFixed(0)} cm deep · foam ${o.area.toFixed(2)} m²`; } }
if (!P.has('hand')) requestAnimationFrame(tick);
