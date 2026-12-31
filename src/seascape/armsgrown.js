// The arms of an anemone as they lie when they have found their places: so that it stands at once and need not grow. Made by tools/seascape/growarms.mjs; whoever changes how arms are planted or how they rest runs that again.
import { DATA } from './armsdata.js';
const bytes = t => { const s = atob(t), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
export const markOf = (len, s, q, k = 1) => { let v = len.length; for (let i = 0; i < len.length; i++) v += (len[i] / k * 9 + s[i] * .7 + q[i] * .4) * (1 + i % 11); return Math.round(v * 4); };
/* arms that lay free while they grew, but which a strong sea, or a fish turning beside them, folds again and again: they too are left out */
const LEAVE = { '0.23 1': [216, 529, 305, 326], '0.46 1': [517, 521], '0.69 1': [509, 85, 93, 106, 174, 203, 292, 507], '0.23 0.7': [195, 216, 182], '0.46 0.7': [257], '0.69 0.7': [85, 203, 114] };
/** seed, part: which one; m: how many arms; k: its size against the one that was grown. Gives { X: all joints, cut: how often each arm was shortened, 255: left out, mark }, or null. */
export function grown(seed, part, m, k) { const d = DATA[`${seed} ${part}`]; if (!d || d.m !== m) return null; const i16 = new Int16Array(bytes(d.x).buffer), X = new Float32Array(i16.length); for (let i = 0; i < X.length; i++) X[i] = i16[i] * 1e-5 * k; const cut = bytes(d.cut); for (const i of LEAVE[`${seed} ${part}`] || []) cut[i] = 255; return { X, cut, mark: d.mark, k }; }
