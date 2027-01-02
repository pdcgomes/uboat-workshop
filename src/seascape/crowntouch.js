// The body of the anemones (disc and column, not the arms) as something the diver cannot swim into: a source for Solids in solid.js. The arms give way to the mask on their own.
import { Shape } from './solid.js';
const made = new WeakMap();
export class CrownTouch {
  /** list(): the anemones of the reef, each with a: its Anemone once it is there. */
  constructor(list) { this.list = list; }
  /** Its skin at rest, set down where it stands. open: nobody is ever held to be inside it. */
  item(a) { let o = made.get(a); if (!o) { const p = a.skin.pos, n = p.length, w = new Float32Array(n), { u, n: up, w: v } = a; for (let i = 0; i < n; i += 3) for (let c = 0; c < 3; c++) w[i + c] = u[c] * p[i] + up[c] * p[i + 1] + v[c] * p[i + 2]; const shape = new Shape(w, a.skin.idx); o = { shape, x: a.at[0], y: a.at[1], z: a.at[2], q: null, s: 1, R: shape.r, open: true }; made.set(a, o); } return o; }
  gather(x, y, z, r, out) { for (const l of this.list() || []) if (l.a?.skin) { const i = this.item(l.a), R = i.R + r; if ((x - i.x) ** 2 + (y - i.y) ** 2 + (z - i.z) ** 2 < R * R) out.push(i); } return out; }
  along(p, d, far, out) { for (const l of this.list() || []) if (l.a?.skin) { const i = this.item(l.a), u = i.x - p[0], v = i.y - p[1], w = i.z - p[2], t = u * d[0] + v * d[1] + w * d[2]; if (t > -i.R && t < far + i.R && u * u + v * v + w * w - t * t < i.R * i.R) out.push(i); } return out; }
}
