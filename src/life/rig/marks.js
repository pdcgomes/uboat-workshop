// Marks for a body on the shared engine (tree.js, drive.js): what the skeleton itself must keep to, whatever kind it is. Same shape as the marks of measure.js.
const mk = (key, label, value, unit, range, say, src = 'skeleton') => ({ key, label, value: Number.isFinite(value) ? +value.toFixed(3) : null, unit, range, ok: Number.isFinite(value) ? value >= range[0] && value <= range[1] : null, say, src });
const DEG = 180 / Math.PI;
/** F: frames with f.rig; rig: the swimmer; dt: seconds a frame; act: what it was asked to do. */
export function swimMarks(F, rig, dt, act) {
  const out = [], B = rig.bones, L = rig.len, n = B.length; let worst = 0, who = '', load = 0;
  for (const f of F) for (let i = 1; i < n; i++) { const x = Math.abs(f.rig.side[i]) / B[i].hi; if (x > worst) { worst = x; who = B[i].name; } if (B[i].muscle) load = Math.max(load, Math.abs(f.rig.load[i])); }
  out.push(mk('range', 'Joints within their range' + (who ? ' (' + who + ')' : ''), worst, 'of the range', [0, 1.06], 'No joint bends further than the animal can.'));
  out.push(mk('effort', 'Hardest pull of a muscle', load, 'of what is at work', [0, 1.001], 'No muscle gives more than it has.'));
  if (act === 'cruise') { // steady swimming: the steady muscle alone must do, with room to spare, and its work must be what such a muscle can keep up
    let p = 0, call = 0; for (const f of F) { p += f.rig.power.muscle / F.length; call = Math.max(call, f.rig.call || 0); } const red = rig.mass * 2 * rig.K.muscle.share * rig.K.muscle.steady * .9 /* kg of steady muscle: its share of the section, taken as its share of the weight (estimate) */;
    out.push(mk('steady', 'Work of the steady muscle', p / red, 'W a kg', [0, 15], 'Cruising costs no more than red muscle gives for hours (estimate: 10 to 20 W a kg).')); out.push(mk('idle', 'Fast muscle at work in cruising', call, '', [0, .01], 'The fast muscle lies idle.'));
    // push and drag explain the speed: over whole beats the change of its momentum is the sum of what the water did along its way
    let imp = 0, dr = 0; for (const f of F) { imp += (f.rig.thrust - f.rig.drag) * dt; dr += f.rig.drag * dt; } const dv = F[F.length - 1].v - F[0].v; out.push(mk('account', 'Push and drag explain its speed', Math.abs(imp - rig.mass * 1.06 * dv) / dr, 'of the drag', [0, .15], 'Speed changes by what thrust and drag leave over, and by nothing else.'));
    // recoil of the head: nothing asks the snout to swing; it swings because the tail does
    const a = Math.floor(F.length / 2), f0 = F[a], yaw = f0.rig ? Math.atan2(-(F[F.length - 1].z - f0.z), F[F.length - 1].x - f0.x) : 0, sx = -Math.sin(yaw) * -1, sz = -Math.cos(yaw) * -1; let lo = 1e9, hi = -1e9, tl = 1e9, th = -1e9; const win = Math.round(1 / (F[a].rig.hz * dt));
    for (let i = a; i < Math.min(F.length, a + win); i++) { const f = F[i], h = (f.P[0] - f.x) * sx + (f.P[2] - f.z) * sz, t = (f.P[76] - f.x) * sx + (f.P[78] - f.z) * sz; lo = Math.min(lo, h); hi = Math.max(hi, h); tl = Math.min(tl, t); th = Math.max(th, t); }
    out.push(mk('recoil', 'Sweep of the snout (recoil)', (hi - lo) / L, 'lengths', [.008, .045], 'The head swings against the tail by itself: sheet .025, an estimate.', 'sheet 6')); out.push(mk('tailSweep', 'Sweep of the tail tip', (th - tl) / L, 'lengths', [.13, .21], 'Sheet: .17 to .19, an estimate.', 'sheet 6'));
    let dy = 0; for (const f of F) dy = Math.max(dy, Math.abs(f.y - F[0].y)); out.push(mk('depth', 'Holds its depth by lift', dy, 'm', [0, .25], 'Heavier than water, carried by fins and body.')); }
  if (act === 'glide') { let sink = 0, m = 0; for (const f of F) if (f.rig.glide) { m++; } out.push(mk('glides', 'Time without a beat', m / F.length, 'of the time', [.25, .7], 'It rests between runs of strokes.')); }
  if (act === 'snap') out.push(...snapMarks(F, rig, dt));
  return out;
}
/** The burst: from the moment the fast muscle is called. */
export function snapMarks(F, rig, dt) {
  const out = [], L = rig.len, n = rig.bones.length; let a = -1; for (let i = 1; i < F.length; i++) if (F[i].rig.urge > 0 && !(F[i - 1].rig.urge > 0)) { a = i; break; } if (a < 2) return [mk('snapAt', 'A burst', NaN, '', [0, 1], '')];
  let b = a; while (b < F.length && F[b].rig.urge > 0) b++;
  const bend = f => { let s = 0; for (let i = 1; i < n - 1; i++) s += Math.abs(f.rig.side[i]); return s; }; let top = 0; for (let i = a; i < b; i++) top = Math.max(top, bend(F[i])); let base = 0; for (let i = Math.max(0, a - 120); i < a; i++) base = Math.max(base, bend(F[i]));
  let tHalf = NaN; for (let i = a; i < b; i++) if (bend(F[i]) > base + .5 * (top - base)) { tHalf = (i - a) * dt; break; } out.push(mk('snapBend', 'From the wish to half the greatest bend', tHalf, 's', [0, .5], 'The bend is there at once: little mass has to move.'));
  let t3 = NaN, t6 = NaN, vt = 0; for (let i = a; i < F.length && (i < a + 30 || F[i].rig.urge > 0 || F[i - 30].rig.urge > 0); i++) { /* the first burst only, and half a second after it */ vt = Math.max(vt, F[i].v); if (isNaN(t3) && F[i].v > 3) t3 = (i - a) * dt; if (isNaN(t6) && F[i].v > 6) t6 = (i - a) * dt; }
  out.push(mk('snapV', 'Fastest in the burst', vt, 'm/s', [2, 7], 'A tonne takes beats to get going; never above 6.5 to 7 (hunt sheet).', 'hunt sheet')); out.push(mk('snap3', 'Time to 3 m/s', t3, 's', [1, 16], 'Tagged attacks: 7 to 16 s of run-up to 6.5 m/s (three animals).', 'hunt sheet'));
  // no jump: the bend's rate and the push change from one frame to the next no more than in the frames before, by a fair factor
  const rate = (f, g) => { let s = 0; for (let i = 1; i < n - 1; i++) s = Math.max(s, Math.abs(f.rig.rate[i] - g.rig.rate[i])); return s / dt; }; let jerk = 0; for (let i = a; i < Math.min(b, a + 30); i++) jerk = Math.max(jerk, rate(F[i], F[i - 1]));
  let amax = 0; for (let i = a; i < b; i++) for (let k = 1; k < n - 1; k++) amax = Math.max(amax, Math.abs(F[i].rig.rate[k])); out.push(mk('snapJump', 'Greatest change of a joint\'s rate in one frame', jerk * dt / (amax || 1), 'of its fastest', [0, .35], 'No jump in the bend: the burst grows out of the stroke that is under way.'));
  return out;
}
