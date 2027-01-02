// The arms of an anemone as they lie when they have found their places: so that it stands at once and need not grow. Made by tools/seascape/growarms.mjs; whoever changes how arms are planted or how they rest runs that again.
import { DATA } from './armsdata.js';
const bytes = t => { const s = atob(t), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
export const markOf = (len, s, q, k = 1) => { let v = len.length; for (let i = 0; i < len.length; i++) v += (len[i] / k * 9 + s[i] * .7 + q[i] * .4) * (1 + i % 11); return Math.round(v * 4); };
/** seed, part: which one; m: how many arms; k: its size against the one that was grown. Gives { X: all joints, cut: how often each arm was shortened, 255: left out, mark }, or null. */
export function grown(seed, part, m, k) { const d = DATA[`${seed} ${part}`]; if (!d || d.m !== m) return null; const i16 = new Int16Array(bytes(d.x).buffer), X = new Float32Array(i16.length); for (let i = 0; i < X.length; i++) X[i] = i16[i] * 1e-5 * k; return { X, cut: bytes(d.cut), mark: d.mark, k }; }
