// Builds the plain object the Soundscape takes each frame (see soundscape.js for its fields) from the app's state.
// Nothing here makes sound, and the Soundscape knows nothing of the app: tests feed it recorded or written scenes.
const RPM = [0, 295, 383, 470]; /* as dieselroom.js: quarter, half and full rated power on the M 9 V 40/46 */
let ids = 0; const VENTS = [.09, .23, .31, .44, .62, .8, .93];

/** o: the boat view (app.cur), sea: the SeaScene, camera: the three.js camera. Returns the same object each time, refilled. */
export function sceneOf(o, sea, camera, into) {
  const sc = into || { cam: {}, sea: { breakers: [] }, boat: { rpm: [0, 0], drown: [0, 0], exhaust: [[0, 0, 0], [0, 0, 0]], screws: [0, 0, 0], mid: [0, 0, 0], axis: [0, 0, 1], st: null, n: 0 }, animals: [], inside: null, on: false };
  const s = o && o.state; sc.on = !!(o && o.isBoat && s.sea && sea && sea.ocean); if (!sc.on) return sc;
  const b = o.boat, oc = sea.ocean, W = sea.water, e = camera.matrixWorld.elements, c = camera.position, level = b.wl + s.depth, m = o.root.matrixWorld.elements;
  const C = sc.cam; C.x = c.x; C.y = c.y; C.z = c.z; C.rx = e[0]; C.ry = e[1]; C.rz = e[2]; C.surf = level + oc.height(c.x, c.z); C.sub = sea.sub || 0; C.under = !!sea.under;
  sc.inside = s.inside ? s.room : null; sc.open = !!o.open; sc.room = s.room || null; if (sc.inside) { const rs = o.boat?.rooms || [], ix = k => rs.findIndex(q => q[0] === k || q[1] === k), i = ix(s.room), n = k => { const j = ix(k); return i < 0 || j < 0 ? 2 : Math.abs(i - j); }; sc.roomsOff = { diesel: n('diesel'), motor: n('motor') }; sc.machines = !!(s.noise && !s.slow) && ['control', 'diesel', 'motor'].includes(s.room); /* the room's own engine noise is switched on and sounds here (dieselroom.js, motorroom.js): then the layer adds no engine of its own */ { const rd = s.ride, Bq = sc.boat; (Bq.ride ||= [0, 0])[0] = rd ? rd.y : 0; Bq.ride[1] = rd ? rd.p : 0; /* heave (m) and pitch (rad): reckoned inside too */ } /* how many rooms away the engines are */ }
  const S = sc.sea; S.wind = oc.sea.wind; S.Hs = oc.Hs; S.dir = oc.swellDir; S.level = level; S.weather = s.weather || sea.opts.weather;
  { const L = W.breakers.list, scr = oc.uniforms.uScroll.value, B = S.breakers; B.length = 0; for (const q of L) { q.sid ||= ++ids; const x = q.x - scr.x, z = q.z - scr.y; B.push({ id: q.sid, x, z, y: level + oc.height(x, z), W: q.W, k: q.k, ts: q.ts, age: q.age, life: q.life }); } }
  // the sea itself at 12 points round the ear (14 to 80 m off, fixed to the ear): x, z, height over the mean level. The sound finds the high crests in it; in a storm these are the breaking ones
  { const n = 12, P = S.probe && S.probe.length === n * 3 ? S.probe : (S.probe = new Float32Array(n * 3)); for (let j = 0; j < n; j++) { const a = j * 2.39996, r = 14 + 6 * j, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r; P[j * 3] = x; P[j * 3 + 1] = z; P[j * 3 + 2] = oc.height(x, z); } }
  const B = sc.boat, at = (x, y, z, out) => { out[0] = m[0] * x + m[4] * y + m[8] * z + m[12]; out[1] = m[1] * x + m[5] * y + m[9] * z + m[13]; out[2] = m[2] * x + m[6] * y + m[10] * z + m[14]; return out; };
  B.L = b.L; B.beam = o.halfBeam; B.speed = s.speed; B.depth = s.depth; B.wl = b.wl; B.deck = b.wl + 2; B.telegraph = s.telegraph; B.prop = s.prop; B.cyl = b.engine.cyl; B.rpmMax = b.engine.rpm; B.blades = b.props.blades || 3;
  // the engines: direct drive, so their revolutions follow her speed; they lead it by a little when more is ordered. A boat charging at rest turns them with the clutches out
  { const per = b.engine.rpm / b.speed[0], vmax = b.speed[0], ord = [0, .35, .62, 1][s.telegraph] * vmax, r = s.prop !== 'diesels' || (s.target > .5 && s.order !== 'snorkel') ? 0 : /* they stop at the order to dive, not when she is under */ s.telegraph ? (s.rpm ?? Math.max(per * s.speed, .8 * per * ord)) * b.engine.rpm / (b.props.rpm?.[0] || b.engine.rpm) : .5 * b.engine.rpm; /* s.rpm: the shafts as the picture turns them; engine over shaft: the gear */ B.rpm[0] = r; B.rpm[1] = r * 1.012;
    B.shaft = s.rpm ?? (s.telegraph || s.speed > .5 ? (s.prop === 'motors' ? b.engine.rpm * 36 / 26.5 / vmax * s.speed : per * s.speed) : 0); B.motors = s.prop === 'motors'; B.screwR = b.props.R; }
  B.venting = s.venting ? 1 : 0; B.flood = s.flood; B.hp = s.hp; B.blowing = s.depth > .5 && s.order === 'surface' && s.target < s.depth ? 1 : 0; B.order = s.order; B.v = s.v || 0;
  at(b.L / 2, b.wl, 0, B.mid); B.axis[0] = m[8]; B.axis[1] = m[9]; B.axis[2] = m[10];
  { const x = b.rooms.find(q => q[0] === 'diesel'), xe = x ? x[2] - 1.5 : b.L * .3; const ye = o.hull.L.D(xe) - .5; at(xe, ye, o.halfBeam * .8, B.exhaust[1]); at(xe, ye, -o.halfBeam * .8, B.exhaust[0]); B.xe = xe; B.ye = ye; } /* the exhaust outlets: on either side abreast the after end of the engine room, just under the deck edge */
  at(b.props.x, b.props.y, 0, B.screws);
  { const V = B.vents && B.vents.length === 21 ? B.vents : (B.vents = new Float32Array(21)), p = [0, 0, 0]; VENTS.forEach((f, i) => { const x = b.L * f + .6; at(x, o.hull.L.D(x) + .1, 0, p); V[i * 3] = p[0]; V[i * 3 + 1] = p[1]; V[i * 3 + 2] = p[2]; }); } /* the main vents along the casing (as seascene.js) */
  // the sea against the plating: 2 x 48 stations (wake.js meet), starboard first. Per station: x, y, z in the world, side, rise (m/s), hit, over, wet, jet (water pouring from the flood slots)
  const st = W.wake.st, live = !!st && s.depth < 9 && !s.inside; B.live = live;
  if (live) {
    const n = st.length; if (!B.st || B.n !== n) { B.st = new Float32Array(n * 9); B.gap = new Float32Array(n); B.n = n; } const d = B.st, p = [0, 0, 0];
    for (let i = 0; i < n; i++) { const q = st[i], x = q.x || 0, z = q.side * Math.max(.3, o.halfBeam * .8 * Math.sin(Math.PI * Math.min(1, .12 + x / b.L * .8))); at(x, b.wl, z, p); const k = i * 9, drop = q.slot - q.y;
      B.gap[i] = drop; /* how far the sea stands under the flood slots of the casing (m) */ d[k] = p[0]; d[k + 1] = q.wy ?? p[1]; d[k + 2] = p[2]; d[k + 3] = q.side; d[k + 4] = q.rise; d[k + 5] = q.hit; d[k + 6] = q.over; d[k + 7] = q.wet; d[k + 8] = drop > .1 && x > b.L * .1 && x < b.L * .93 ? q.wet * Math.min(1, drop) : 0; }
  }
  if (live) for (let r = 0; r < 2; r++) { const q = st[r * (st.length / 2) + Math.min(st.length / 2 - 1, Math.floor(B.xe / b.L * st.length / 2))], v = (q.y - B.ye + .15) / .4; B.drown[r ? 0 : 1] = v < 0 ? 0 : v > 1 ? 1 : v; } else B.drown[0] = B.drown[1] = 0; /* the sea over an outlet chokes it */
  // animals: the whales and dolphins about (life.visits), each with place, length, whether it blows and whether it is clear of the water
  { const A = sc.animals, L = sea.life; let n = 0; if (L && L.visits) for (const v of L.visits) { if (v.wait || !v.all) continue; for (const q of v.all) { const B = q.body; if (!B || !B.pos || q.breath === undefined) continue; q.sid ||= ++ids; const a = A[n] ||= {}; n++; a.id = q.sid; a.kind = q.name || v.name; a.x = B.pos.x; a.y = B.pos.y; a.z = B.pos.z; a.len = B.len || 2; a.breath = q.breath > 0 ? 1 : 0; a.air = q.br ? q.br.ph === 2 : !!q.air; /* a breaching humpback: in the air only in that part of the breach */ a.mode = q.mode || ''; } } A.length = n; }
  return sc;
}

/** A copy that can be written to a file and played back by the render tool. */
export function freeze(sc) { const c = JSON.parse(JSON.stringify(sc, (k, v) => v instanceof Float32Array ? Array.from(v, x => Math.round(x * 1000) / 1000) : typeof v === 'number' ? Math.round(v * 10000) / 10000 : v)); return c; }
