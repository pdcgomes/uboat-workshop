// Do visibility, haze and specks hang together? Sums only. node tools/seascape/claritytest.mjs
import { SEAS, lost, farthest, softens, specks } from '../../src/seascape/clarity.js'; import { least } from '../../src/seascape/bits.js';
let bad = 0; const say = (n, ok, t) => { if (!ok) bad++; console.log(ok ? 'ok ' : 'BAD', n, t); }, L = Object.values(SEAS);
for (const s of L) { const see = 4.8 / (s.a[1] + s.b[1]); say(s.name, Math.abs(see / s.see - 1) < .08, `asked ${s.see} m, from its numbers ${see.toFixed(1)} m; at 5 m ${Math.round(100 * Math.exp(-5 * lost(s)[1]))} % is left of large shapes; nothing drawn beyond ${farthest(s).toFixed(0)} m`); say('  haze where drawing ends', Math.exp(-farthest(s) * Math.min(...lost(s))) < .035, (100 * Math.exp(-farthest(s) * Math.min(...lost(s)))).toFixed(1) + ' % left'); }
for (let i = 1; i < L.length; i++) { say(`${L[i].name} after ${L[i - 1].name}`, L[i].see < L[i - 1].see && L[i].b[1] > L[i - 1].b[1] && softens(L[i]) > softens(L[i - 1]), 'less far, more haze, softer'); }
say('more haze, more specks', SEAS.crystal.much < SEAS.clear.much && SEAS.clear.much < SEAS.hazy.much && SEAS.hazy.much < SEAS.bloom.much, 'silty water has more haze for its specks: fine mud');
say('ten times larger, a thousand times rarer', Math.abs(specks(SEAS.clear, 1e-4) / specks(SEAS.clear, 1e-3) / 1000 - 1) < 1e-6, `${Math.round(specks(SEAS.clear, 1e-4) / 1000)} over 0.1 mm in a litre on a clear day`);
for (const s of L) { const d = least(s, 9000, .7); say(`least speck drawn, ${s.name}`, d > 4e-5 && d < 4e-4, (d * 1000).toFixed(3) + ' mm half a metre away'); }
console.log(bad ? 'NOT MET' : 'met'); process.exitCode = bad ? 1 : 0;
