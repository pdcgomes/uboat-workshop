// When sea life shows itself: seldom, and only what belongs to the waters, the light, the weather and the depth. Often there is nothing at all.
import { lerp, clamp } from './geo.js';

/** Waters by boat: north: North Sea and Baltic; atlantic: Western Approaches to mid-ocean; warm: the southern routes; norway: Norwegian and northern North Sea. */
export const WATERS = { iid: ['north'], viic: ['atlantic'], ixc40: ['atlantic', 'warm'], xxi: ['norway', 'north'] };
const ROUGH = { calm: 0, moderate: 1, rough: 2, storm: 3 };
// where: air (birds), top (seen from above the water), deep (seen by a camera under water). Numbers are how often, one against another, in each of the waters.
// fast: speed of the boat in m/s above which they do not come; sea: roughest sea they are seen in; night: share left in the dark; from, to: depth of the boat in metres
const TABLE = {
  fulmar: { where: 'air', north: 5, atlantic: 5, warm: 0, norway: 7, night: 0, sea: 3 },
  shearwater: { where: 'air', north: .3, atlantic: 3, warm: 4, norway: 0, night: 0, sea: 3 },
  petrel: { where: 'air', north: 1, atlantic: 3, warm: 2, norway: 1.5, night: .3, sea: 3 },
  dolphin: { where: 'top', north: .6, atlantic: 5, warm: 5, norway: .4, night: .5, sea: 2, slow: 1.5 },
  porpoise: { where: 'top', north: 5, atlantic: .3, warm: 0, norway: 3, night: 0, sea: 1, fast: 5 },
  pilotWhale: { where: 'top', north: .1, atlantic: 1.6, warm: 1, norway: 1.2, night: .15, sea: 2 },
  finWhale: { where: 'top', north: 0, atlantic: 1.4, warm: .7, norway: 1.2, night: .1, sea: 2 },
  humpback: { where: 'top', north: 0, atlantic: .5, warm: .5, norway: .5, night: .1, sea: 2 },
  spermWhale: { where: 'top', north: 0, atlantic: 1, warm: 1.2, norway: .8, night: .1, sea: 2 },
  blueShark: { where: 'deep', north: .3, atlantic: 4, warm: 4, norway: 0, night: .5, fast: 3, to: 120 },
  greatWhite: { where: 'deep', north: 0, atlantic: .15, warm: .2, norway: 0, night: .3, fast: 3, to: 120 },
  scallopedHammerhead: { where: 'deep', north: 0, atlantic: 0, warm: .8, norway: 0, night: .4, fast: 2.5, from: 10, to: 160 },
  smoothHammerhead: { where: 'deep', north: 0, atlantic: .3, warm: .5, norway: 0, night: .4, fast: 3, to: 100 },
  mackerel: { where: 'deep', north: 5, atlantic: 3, warm: .3, norway: 4, night: .4, fast: 3, to: 90 },
  bluefin: { where: 'deep', north: .8, atlantic: 1.4, warm: 1, norway: 1, night: .3, fast: 5, to: 120 },
  pelagia: { where: 'deep', north: .4, atlantic: 3, warm: 4, norway: .4, night: 1.4, fast: 2.5, to: 200 },
  compass: { where: 'deep', north: 4, atlantic: .7, warm: 0, norway: 1.5, night: 1, fast: 2.5, to: 45 },
  'pilotWhale ': { where: 'deep', north: 0, atlantic: .6, warm: .5, norway: .4, night: .5, fast: 5 },
  'spermWhale ': { where: 'deep', north: 0, atlantic: .4, warm: .5, norway: .3, night: .5, fast: 4 },
  'humpback ': { where: 'deep', north: 0, atlantic: .25, warm: .25, norway: .2, night: .4, fast: 3.5, to: 60 },
  'finWhale ': { where: 'deep', north: 0, atlantic: .3, warm: .2, norway: .3, night: .3, fast: 5 },
};
/** How often a large shark has remoras and pilot fish with it: in warm water mostly, in the open Atlantic often, in the North Sea and off Norway not. */
const COMPANY = w => w.reduce((n, x) => n + ({ warm: .8, atlantic: .5 }[x] || 0), 0) / w.length;
export class Director {
  constructor(life) { this.life = life; this.r = Math.random; this.next = { air: 12 + 25 * this.r(), top: 45 + 60 * this.r(), deep: 25 + 40 * this.r() }; this.quiet = 0; }
  /** What could be met here and now: [name, share]. */
  may(where, s) { const w = this.life.waters || WATERS[s.boat?.id] || ['atlantic'], rough = ROUGH[s.weather] ?? 1, night = s.light === 'night'; return Object.entries(TABLE).map(([k, t]) => { let n = 0; for (const x of w) n += t[x] / w.length; if (t.where !== where || s.flow > (t.fast ?? 99) || s.flow < (t.slow ?? 0) || where !== 'deep' && rough > (t.sea ?? 3) || s.depth < (t.from ?? 0) || s.depth > (t.to ?? 400)) n = 0; return [k.trim(), n * (night ? t.night : 1)]; }).filter(x => x[1] > 0); }
  step(dt, s) {
    const L = this.life, r = this.r, mine = L.visits.filter(v => v.auto), asked = L.visits.length > mine.length, deep = !!s.under, up = s.depth < 3; if (s.off || s.open) return;
    for (const v of mine) { const fits = v.auto === 'deep' ? deep : v.auto === 'top' ? up : s.depth < 14; v.lost = fits ? 0 : (v.lost || 0) + dt; if (v.lost > 8 && !v.leaving) v.leave(); if (v.lost > 40) v.gone = true; }
    if (asked) { this.quiet = 20; for (const v of mine) if (v.auto !== 'air' && !v.leaving) v.leave(); } this.quiet -= dt; if (this.quiet > 0) return;
    for (const where of ['air', 'top', 'deep']) { if (where === 'deep' ? !deep : deep || !up && where === 'top') continue; if (mine.some(v => where === 'air' ? v.auto === 'air' : v.auto !== 'air')) continue; if ((this.next[where] -= dt) > 0) continue;
      const dark = clamp((s.depth - 40) / 120, 0, 1), few = L.level === 'light' ? 1.5 : 1; this.next[where] = few * (where === 'air' ? lerp(20, 90, r()) : where === 'top' ? lerp(110, 330, r()) : lerp(80, 260, r()) * (1 + 2 * dark)); if (r() < (where === 'air' ? .2 : .3)) continue; // nothing this time
      const c = this.may(where, s); let x = r() * c.reduce((a, b) => a + b[1], 0); for (const [name, n] of c) if ((x -= n) < 0) { L.summon(name, { company: r() < COMPANY(L.waters || WATERS[s.boat?.id] || ['atlantic']) }).auto = where; break; } }
  }
}
