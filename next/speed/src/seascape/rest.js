import * as THREE from '../../vendor/three.module.min.js';
/** Rest for what is chosen anew in each picture: which corals and plants are in view and how fine. While the eye holds still, up to the little it rises and sinks with the breath, the last choice still holds. */
const GO = .012, TURN = .003, LATEST = 10; /* metres, radians, pictures */
/** The cone of sight, wider by what the eye may move until the next choice: nothing is missing at the edge meanwhile. */
class Wide extends THREE.Frustum { constructor(cam) { super(); this.cam = cam; } intersectsSphere(s) { const c = s.center, r = s.radius + GO + TURN * c.distanceTo(this.cam.position); for (const p of this.planes) if (p.distanceToPoint(c) < -r) return false; return true; } }
export class Rest {
  constructor(view) { this.v = view; this.on = true; this.ran = this.slept = 0; }
  /** who: has choose(dt). busy: is something still changing? asks: what else the choice hangs on, as a list. */
  take(who, busy, asks) { if (!who || who.rests) return; who.rests = true; who.X = new Wide(this.v.cam); const old = who.choose, at = new THREE.Vector3(1e9), q = new THREE.Quaternion(), w = new THREE.Quaternion(); let last = [], n = 0, moving = true, fine = null; who.choose = dt => {
      const c = this.v.cam, l = asks(); l.push(this.v.hidden.ok, who.on, who.part, this.v.reach, this.v.end, c.projectionMatrix.elements[0], c.projectionMatrix.elements[5]); c.updateMatrixWorld(); w.setFromRotationMatrix(c.matrixWorld);
      if (this.on && who.last /* taken away: somebody wants it chosen anew */ && !moving && ++n < LATEST && at.distanceToSquared(c.position) < GO * GO && w.angleTo(q) < TURN && l.length === last.length && l.every((v, i) => v === last[i])) { who.then = performance.now(); /* the time spent resting is not the length of the next change of level, or that would be over at once */ this.slept++; return; }
      last = l; n = 0; at.copy(c.position); q.copy(w); old.call(who, dt); moving = busy() || who.fine !== fine; fine = who.fine; this.ran++; }; }
}
