// The haze over the sand and the far sand clouds: plain numbers. node tools/seascape/murktest.mjs
import { sheet, milk, puffs } from '../../src/seascape/murk.js'; import { SEAS } from '../../src/seascape/clarity.js'; import { waves } from '../../src/seascape/sunnet.js';
let bad = 0; const say = (ok, t) => { console.log(ok ? 'ok  ' : 'MISS', t); if (!ok) bad++; };
const P = [], floor = (x, z) => 2.3 - .08 * x + .02 * z + .003 * x * x; for (let x = -22; x <= 22; x += 2.2) for (let z = -22; z <= 22; z += 2.2) P.push([x, floor(x, z) + (Math.hypot(x + 6, z - 4) < 7 ? 3.5 : 0) + .05 * Math.sin(x * 3 + z * 5), z]);
const k = sheet(P); let worst = 0; for (const [x, , z] of P) worst = Math.max(worst, Math.abs(k[0] + k[1] * x + k[2] * z + k[3] * x * x + k[4] * x * z + k[5] * z * z - floor(x, z))); say(worst < .25, `the floor is found although a rock of 3.5 m stands on it: off by ${worst.toFixed(2)} m at most`);
const s = SEAS.clear, m = [0, .2, .4, .8].map(v => milk(v, s)); say(m.every((v, i) => !i || v >= m[i - 1]) && m[0] < .02, `still water is clear at the floor, moved water milky: ${m.map(v => v.toFixed(3)).join(' ')} a metre`);
say(m[3] < .2, `even in a strong sea one sees ${(3 / m[3]).toFixed(0)} m through the layer`); say(milk(.4, SEAS.bloom) > m[2], 'cloudier water has the thicker layer');
say(puffs(.2) === 0 && puffs(.75) > 1, `far clouds only when the water is fast enough to lift sand: ${[.2, .4, .75].map(v => puffs(v).toFixed(2)).join(' ')}`);
const W = waves(), a = W.map(w => Math.atan2(w.z, w.x)), r = Math.hypot(a.reduce((s, v) => s + Math.cos(v), 0), a.reduce((s, v) => s + Math.sin(v), 0)) / a.length; say(r < .6 && W.every(w => Number.isInteger(w.x) && Number.isInteger(w.z)), `the light's waves run many ways (${r.toFixed(2)}, 1 would be one way) and repeat without a seam`);
process.exit(bad ? 1 : 0);
