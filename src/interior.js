// Interior fit-out, generated room by room from each boat's compartment table.
import { buildZentrale } from './zentrale.js';
import { buildDieselRoom } from './dieselroom.js';
import { buildMotorRoom } from './motorroom.js';
import { buildQuarters } from './quarters.js';
import { buildCabins } from './cabins.js';
import { buildTorpedoRooms } from './torpedorooms.js';
import { lighting } from './fitout.js';
import { THREE, M, Kit, mesh, latheX, canvasTex, lerp, rng, TAU } from './kit.js';

export function torpedoShell(k, x, y, z, warm = M.bright) { // nose to +x, x is the tail
  k.add(warm, latheX([[0, .02], [.35, .07], [1.0, .2], [1.5, .2665], [5.9, .2665], [6.0, .2665]], 20), x, y, z);
  k.add(M.brass, latheX([[6.0, .2665], [6.75, .262], [7.0, .21], [7.12, .1], [7.16, 0]], 20), x, y, z);
  k.box(M.dark, .5, .5, .015, x + .5, y, z); k.box(M.dark, .5, .015, .5, x + .5, y, z); k.ring(M.dark, .2665, .008, 'x', x + 4.8, y, z); k.ring(M.dark, .2665, .008, 'x', x + 1.5, y, z);
}
function bulkhead(k, L, x, dished) {
  const r = L.r(x) - .07, y = L.y(x), s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU); const h = new THREE.Path(); 
  if (dished) h.absarc(0, -.15, .42, 0, TAU, true); else { h.moveTo(-.33, -.85); h.lineTo(-.33, .6); h.absarc(0, .6, .33, Math.PI, 0, true); h.lineTo(.33, -.85); h.lineTo(-.33, -.85); }
  s.holes.push(h); k.add(M.pale, new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false, curveSegments: 24 }), x - .025, y, 0, 0, Math.PI / 2, 0);
  if (dished) k.ring(M.steel, .45, .035, 'x', x, y - .15, 0);
}
function bunk(k, x, y, z, side, cloth) { k.box(M.oak, 1.85, .05, .68, x, y, z); k.box(cloth, 1.78, .12, .6, x, y + .08, z); k.box(M.linen, .3, .1, .5, x + .7, y + .17, z); k.box(M.oak, 1.85, .16, .03, x, y + .08, z - side * .34); for (const o of [-.9, .9]) k.rod(M.steel, .012, [x + o, y, z - side * .33], [x + o, y + .75, z - side * .33]); }

export function engineBlock(k, x0, len, y, z, cyl, side) { // simplified engine for the ship's interior
  const p = (len - 1.1) / cyl; k.box(M.green, len - .5, .75, .95, x0 + len / 2, y + .35, z); k.box(M.grey, len - .8, .8, .78, x0 + len / 2 - .1, y + 1.1, z); k.box(M.dark, len, .18, 1.05, x0 + len / 2, y - .06, z);
  for (let i = 0; i < cyl; i++) { const x = x0 + .55 + p * (i + .5); k.box(M.grey, p * .8, .26, .66, x, y + 1.62, z); k.cyl(M.steel, .05, .26, 'y', x, y + 1.86, z); k.box(M.steel, .07, .06, .5, x - .1, y + 1.82, z); k.box(M.steel, .07, .06, .5, x + .1, y + 1.82, z); k.cyl(M.green, p * .32, .05, 'z', x, y + .42, z - side * .49); k.pipe(M.copper, .014, [[x, y + 1.95, z], [x, y + 2.02, z - side * .2], [x, y + 1.35, z - side * .42]]); k.box(M.dark, .1, .1, .12, x, y + 1.32, z - side * .44); }
  k.cyl(M.iron, .17, len - .9, 'x', x0 + len / 2, y + 1.55, z + side * .5); k.cyl(M.steel, .025, len - .9, 'x', x0 + len / 2, y + 1.24, z - side * .45);
  k.cyl(M.iron, .38, .4, 'x', x0 + len - .1, y + .75, z); k.cyl(M.dark, .45, .22, 'x', x0 + .1, y + .35, z); for (let i = 0; i < 3; i++) k.gauge(.1, 'z', x0 + len - .9 + i * .24, y + 1.45, z - side * .45, -side);
}

export function buildInterior(b, out) {
  const g = new THREE.Group(), L = out.L, k = new Kit(), R = rng(7), wide = b.phD, fl = -.95, anim = out.anim; anim.spin = []; out.roomBoxes = {}; out.ticks = []; const cells = new THREE.Group();
  const cellPos = [], [hm] = [Math.max(...b.ph.map(p => p[1]))];
  b.rooms.forEach(([id, kind, x0, x1], ri) => {
    const fl = b.floor?.[id] ?? -.95; const cx = (x0 + x1) / 2, len = x1 - x0, r = Math.min(L.r(x0 + .3), L.r(x1 - .3)), y0 = L.y(cx); out.roomBoxes[id] = [x0, x1, cx, L.y(cx)];
    const own = b.form === 'ixc', nextTo = own && (kind === 'control' || kind === 'emotor' || kind === 'diesel' || kind === 'bow' || kind === 'galley' || kind === 'quarters' || kind === 'radio' || kind === 'officers' || ['control', 'sterntubes'].includes(b.rooms[ri - 1]?.[1]));
    if (ri && !nextTo) bulkhead(k, L, x0, kind === 'control' || b.rooms[ri - 1][1] === 'control');
    if (own && kind === 'control') { buildZentrale(b, out, g); return; } if (own && kind === 'emotor') { buildMotorRoom(b, out, g); return; } if (own && kind === 'diesel') { buildDieselRoom(b, out, g); return; } if (own && kind === 'sterntubes') { buildTorpedoRooms(b, out, g); return; } if (own && kind === 'galley') { buildQuarters(b, out, g); return; } if (own && kind === 'radio') { buildCabins(b, out, g); return; } if (own && ['bow', 'quarters', 'officers'].includes(kind)) return;
    const fw = Math.sqrt(Math.max(.3, r * r - (fl - y0) ** 2)) - .1; // floor half-width
    if (kind !== 'diesel') k.box(M.dark, len - .06, .03, fw * 2, cx, fl, 0); else k.box(M.dark, len - .06, .03, .7, cx, fl, 0);
    // services overhead
    for (let i = 0; i < 7; i++) { const a = Math.PI / 2 + (i - 3) * .19, rr = r - .17; k.cyl([M.copper, M.grey, M.red, M.blue, M.grey, M.brass, M.grey][i], .022 + (i % 3) * .012, len - .1, 'x', cx, y0 + Math.sin(a) * rr, Math.cos(a) * rr, undefined, 8); }
    for (let x = x0 + .8; x < x1 - .3; x += 1.7) { k.ball(M.white, .07, x, y0 + r - .3, .12); k.cyl(M.dark, .09, .04, 'y', x, y0 + r - .24, .12); }
    if (own) k.at(0, fl + .95, 0); // the simplified rooms are drawn for a floor at -.95
    const hasCells = !b.cellPlan && ['galley', 'quarters', 'radio', 'officers'].includes(kind);
    if (hasCells && !b.lobe) for (let x = x0 + .3; x < x1 - .25; x += .42) for (const z of [-1.05, -.63, -.21, .21, .63, 1.05]) if (Math.hypot(z + Math.sign(z) * .18, 1.95) < r) cellPos.push([x, fl - .52, z, .8]);
    if (hasCells && b.lobe) for (let x = x0 + .3; x < x1 - .25; x += .46) for (const y of [-1.75, -2.75]) for (const z of [-1.05, -.63, -.21, .21, .63, 1.05]) cellPos.push([x, y - .05, z, .88]);

    if (kind === 'diesel') for (const s of [-1, 1]) engineBlock(k, x0 + .5, len - 1.1, b.lobe ? -1.15 : fl - .45, s * Math.min(1.18, r - .98), b.engine.cyl, s);
    if (kind === 'emotor') { for (const s of [-1, 1]) { const mx = x0 + len * .62, z = s * Math.min(.95, r * .48), y = -.72, mr = b.id === 'iid' ? .42 : .56, ml = Math.min(2.5, len * .42); k.cyl(M.grey, mr, ml, 'x', mx, y, z, undefined, 32); k.cyl(M.dark, mr * .82, .25, 'x', mx + ml / 2 + .1, y, z); k.cyl(M.dark, mr * .82, .25, 'x', mx - ml / 2 - .1, y, z); k.cyl(M.steel, .1, len * .9, 'x', cx, y, z); for (let i = 0; i < 4; i++) k.ring(M.iron, mr + .01, .025, 'x', mx - ml / 2 + ml * (i + .5) / 4, y, z); 
        k.box(M.pale, len * .5, 1.25, .16, mx, .35, s * (r - .55)); for (let i = 0; i < 6; i++) k.gauge(.1, 'z', mx - len * .2 + i * len * .08, .72, s * (r - .65), -s); for (let i = 0; i < 8; i++) { k.rod(M.steel, .016, [mx - len * .2 + i * len * .057, .1, s * (r - .64)], [mx - len * .2 + i * len * .057, .36, s * (r - .85)]); k.ball(M.black, .035, mx - len * .2 + i * len * .057, .38, s * (r - .86)); }
        const sp = new THREE.Mesh(new THREE.TorusGeometry(.13, .035, 6, 5), M.red); sp.rotation.y = Math.PI / 2; sp.position.set(mx - ml / 2 - .4, y, z); g.add(sp); anim.spin.push(sp); } k.cyl(M.iron, .3, .8, 'x', x0 + 1, .4, r - .5); }
    if (kind === 'control') {
      for (const [i, x] of [[0, cx - .9], [1, cx + .6]]) k.cyl(M.steel, .13, 5.2, 'y', x + 0, y0 + .2, 0);
      const zs = r - .62; for (const x of [cx + .8, cx + 1.7]) { k.handwheel(M.steel, .3, 'z', x, -.25, zs - .15); k.box(M.dark, .4, .5, .2, x, -.4, zs + .05); k.box(M.oak, .34, .06, .34, x, -.45, zs - .75); k.cyl(M.steel, .03, .45, 'y', x, -.7, zs - .75); k.gauge(.24, 'z', x, .45, zs + .02, -1); } k.gauge(.36, 'z', cx + 1.25, .95, zs - .05, -1); k.box(M.brass, .08, .75, .06, cx + .32, .5, zs);
      for (let i = 0; i < 12; i++) { const x = x0 + .4 + (i % 6) * .3, y = -.2 + Math.floor(i / 6) * .5; k.handwheel(i % 3 ? M.red : M.blue, .11, 'z', x, y, zs); k.rod(M.steel, .018, [x, y, zs], [x, y, zs + .3]); k.cyl(M.copper, .035, .5, 'y', x, y + .25, zs + .22); }
      k.box(M.oak, 1.3, .06, .8, cx + .2, -.05, -zs + .15); k.box(M.linen, 1.0, .01, .6, cx + .2, -.012, -zs + .15); k.box(M.oak, 1.3, .8, .06, cx + .2, -.5, -zs - .1); k.cyl(M.dark, .22, .55, 'y', x1 - .5, -.5, -.4); k.ball(M.brass, .2, x1 - .5, -.16, -.4, 1, .5, 1); // chart table, gyro repeater
      for (let i = 0; i < 4; i++) k.handwheel(M.red, .13, 'x', x0 + .3, .2 + (i % 2) * .4, -zs + .3 + Math.floor(i / 2) * .4); k.gauge(.16, 'x', x0 + .2, .9, -.6); k.gauge(.16, 'x', x0 + .2, .9, .6);
      k.rod(M.steel, .025, [cx - .15, fl, .32], [cx - .15, 3.6, .32]); k.rod(M.steel, .025, [cx - .15, fl, .72], [cx - .15, 3.6, .72]); for (let y = fl + .3; y < 3.5; y += .3) k.rod(M.steel, .014, [cx - .15, y, .32], [cx - .15, y, .72]); k.box(M.green, 1.1, .5, .6, x0 + 1, fl + .3, -.9);
      k.cyl(M.dark, .62, 1.9, 'y', cx, r + .95, 0, undefined, 32, true); // lower conning tower trunk
    }
    if (kind === 'radio') { for (let i = 0; i < 3; i++) { const x = x0 + .5 + i * .62; k.box(M.grey, .56, .5, .35, x, .35, r - .55); for (let j = 0; j < 3; j++) k.cyl(M.black, .045, .04, 'z', x - .16 + j * .16, .25, r - .75); k.gauge(.08, 'z', x, .47, r - .73, -1); k.box(M.grey, .56, .42, .35, x, .84, r - .68); } k.box(M.oak, 2, .05, .6, x0 + 1.1, .02, r - .8); k.box(M.oak, .34, .14, .3, x0 + 1.0, .12, r - .85); k.box(M.black, .3, .03, .26, x0 + 1.0, .2, r - .85); k.cyl(M.leather, .17, .07, 'y', x0 + 1, -.45, r - 1.35); k.cyl(M.steel, .03, .45, 'y', x0 + 1, -.7, r - 1.35); if (len > 2.6) { k.box(M.grey, .5, .7, .4, x1 - .45, .3, r - .6); k.handwheel(M.brass, .2, 'z', x1 - .45, .35, r - .84); }
      bunk(k, cx - .1, -.5, -r + .68, -1, M.leather); k.box(M.oak, .6, .55, .3, x1 - .4, .1, -r + .6); k.box(M.green, 2.1, 1.5, .02, cx - .1, .25, -.42); for (let i = 0; i < 9; i++) k.cyl(M.green, .03, 1.5, 'y', cx - 1.1 + i * .25, .25, -.42); }
    if (kind === 'officers' || kind === 'quarters' || kind === 'galley') {
      const g0 = kind === 'galley' ? Math.min(1.9, len * .85) : 0; const qx0 = x0 + g0;
      if (g0) { k.box(M.dark, 1.1, .85, .6, x0 + .75, fl + .43, r - .72); for (let i = 0; i < 3; i++) k.cyl(M.black, .13, .03, 'y', x0 + .4 + i * .33, fl + .87, r - .72); k.cyl(M.steel, .13, .22, 'y', x0 + .4, fl + .99, r - .72); k.cyl(M.copper, .11, .16, 'y', x0 + .75, fl + .96, r - .72); k.box(M.bright, 1.1, .8, .5, x0 + .75, fl + .4, -r + .7); k.box(M.oak, 1.2, .5, .3, x0 + .75, .75, -r + .75); for (let i = 0; i < 6; i++) k.add(M.oak, new THREE.CapsuleGeometry(.06, .28, 3, 8), x0 + .3 + i * .24, .95 - (i % 2) * .1, .5); }
      const n = Math.floor((x1 - qx0 - .1) / 1.95); for (let i = 0; i < n; i++) for (const s of [-1, 1]) for (const y of [-.5, .3]) bunk(k, qx0 + .1 + (i + .5) * (x1 - qx0 - .2) / n, y, s * (r - (y > 0 ? .62 : .66)), s, kind === 'officers' ? M.leather : M.cloth);
      if (kind === 'officers') { k.box(M.wood, 1.4, .04, .6, cx, -.12, .35); k.cyl(M.steel, .03, .8, 'y', cx, -.5, .35); for (let i = 0; i < 4; i++) k.cyl(M.white, .05, .06, 'y', cx - .5 + i * .33, -.07, .3 + (i % 2) * .14); } }
    if (kind === 'bow') { // reload torpedoes, chain hoist, bunks above
      const n = b.id === 'xxi' ? 6 : b.id === 'iid' ? 2 : 4, tx = Math.min(x0 + .3, x1 - 7.6); if (len > 7.6) { const ys = n === 6 ? [-.55, .1, .75] : n === 2 ? [-.62] : [-.62, .02]; for (const y of ys) for (const s of [-1, 1]) { const z = s * (r - .82 - (y > .4 ? .2 : 0)); torpedoShell(k, tx + .2, y, z, M.steel); for (const o of [1.4, 5]) k.box(M.iron, .12, .1, .7, tx + o, y - .32, z); } if (n !== 6 && len > 9) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) bunk(k, tx + 1.2 + i * 2.1, .72, s * (r - .85), s, M.cloth); }
      k.box(M.steel, len - .8, .1, .08, cx, y0 + r - .42, 0); k.box(M.red, .3, .24, .2, cx + 1, y0 + r - .58, 0); k.rod(M.dark, .012, [cx + 1, y0 + r - .7, 0], [cx + 1, .4, 0]); }
    if (kind === 'sterntubes') { for (const s of [-1, 1]) for (const [i, y] of [[0, -.4], [1, .35], [2, -.4]]) if (i || 1) bunk(k, x0 + 5 + (i === 2 ? 2.1 : 0) + (i === 1 ? 1 : 0), y, s * (r + .1), s, M.cloth); k.handwheel(M.steel, .42, 'x', x0 + 3.2, .1, .9); torpedoShell(k, x0 + 3.1, fl - .35, 0, M.steel); }
    k.at();
  });
  if (b.cellPlan) { const { pitch, rows, x } = b.cellPlan; for (const [xa, n] of x) for (let i = 0; i < n; i++) for (const [z, y] of rows) for (const s of z ? [-1, 1] : [1]) cellPos.push([xa + i * pitch, y, s * z, .98, 1.55]); }
  if (b.form !== 'ixc') bulkhead(k, L, b.rooms.at(-1)[3] - .05, false);
  // torpedo tubes
  for (const [end, T] of Object.entries(b.tubes)) { if (out.trp) { const [a, c] = [end === 'bow' ? 66.35 : 9.6, T.x[1]]; for (const [y, z] of T.at) { k.cyl(M.steel, .3, Math.abs(c - a), 'x', (a + c) / 2, y, z, undefined, 28, true); for (let i = 0; i < 4; i++) k.ring(M.iron, .3, .03, 'x', lerp(a, c, (i + .5) / 4), y, z); } continue; } const [a, c] = T.x, s = Math.sign(c - a), len = Math.abs(c - a); for (const [y, z] of T.at) { k.cyl(M.steel, .3, len, 'x', (a + c) / 2, y, z, undefined, 28, true); for (let i = 0; i < 6; i++) k.ring(M.iron, .3, .03, 'x', lerp(a, c, (i + .5) / 6), y, z); k.cyl(M.brass, .35, .12, 'x', a, y, z, undefined, 28); k.ring(M.steel, .33, .035, 'x', a + s * .12, y, z); k.handwheel(M.bright, .14, 'x', a - s * .12, y, z); k.box(M.steel, .1, .1, .22, a, y, z + .36); k.cyl(M.dark, .33, .05, 'x', c, y, z, undefined, 28); } }
  k.build(g);
  // battery cells with charge-dependent colour
  if (cellPos.length) { const geo = new THREE.BoxGeometry(.38, 1, .39), im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .6 }), cellPos.length), m = new THREE.Matrix4(); cellPos.forEach(([x, y, z, h, w = 1], i) => { im.setMatrixAt(i, m.makeScale(w, h, 1).setPosition(x, y, z)); im.setColorAt(i, new THREE.Color(0x6f7d58)); }); im.castShadow = im.receiveShadow = true; g.add(im); out.cells = im; const t = new Kit(); cellPos.forEach(([x, y, z, h]) => { t.box(M.copper, .3, .03, .05, x, y + h / 2 + .02, z); }); t.build(g); }
  if (out.ticks.length) out.ticks.push(lighting(out, g)); out.tick = (...a) => out.ticks.forEach(f => f(...a));
  out.interior = g; out.root.add(g); return g;
}
