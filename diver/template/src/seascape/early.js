// Programs made ready long before they are needed: built beside the frames, then asked once for what they contain (that waits for the driver), then used once for one unseen triangle. One piece a frame.
import * as THREE from '../../vendor/three.module.min.js';
/** Every program is asked for what it contains as soon as it is ready, one a frame. Else that is done when it is first drawn with, for a dozen of them in the same frame. Those that have been used cost nothing and do not count. */
/* never while others are still being built: the question would wait for all of them */ const building = r => r.info.programs.some(p => !p.isReady());
const told = new WeakSet(); export function ask(r) { if (building(r)) return false; for (const p of r.info.programs) { if (told.has(p) || !p.isReady()) continue; told.add(p); const t = performance.now(); p.getUniforms(); p.getAttributes(); if (performance.now() - t > .4) return true; } return false; }
export class Early {
  constructor() { this.list = []; this.out = null; this.beat = 0; }
  /** mesh: with its material; into: the target it is drawn into later, a function, or null for the picture itself (then nothing is drawn here); done: called when it is ready. */
  add(mesh, into = null, done = null) { this.list.push({ mesh, into, done, step: 0 }); return this; }
  get idle() { return !this.list.length; }
  /** Whose anemone or fish is gone needs nothing more. */
  drop(of) { this.list = this.list.filter(q => q.mesh.material !== of); }
  /** Once a frame. Gives whether something was done. */
  step(r, cam, scene) { this.beat++; const q = this.list.find(q => !q.step) || this.list.find(q => q.step > 1 || r.properties.get(q.mesh.material).currentProgram?.isReady() !== false && this.beat - q.at > 2); if (!q || q.step && building(r)) return false; const was = r.getRenderTarget(), { mesh } = q;
    if (!q.step) { q.step = 1; q.at = this.beat; if (r.properties.get(mesh.material).currentProgram) return true; if (q.into) r.setRenderTarget(q.into(r)); r.compile(mesh, cam, q.into ? null : scene); r.setRenderTarget(was); return true; }
    if (q.step === 1) { q.step = 2; const p = r.properties.get(mesh.material).currentProgram; if (p) { p.getUniforms(); p.getAttributes(); } if (q.into) return true; }
    this.list.splice(this.list.indexOf(q), 1); if (q.into) { const auto = r.autoClear, t = q.into(r), one = this.one ||= new THREE.Mesh(), S = this.stage ||= new THREE.Scene(), g = mesh.geometry, n = g.drawRange.count, m = g.instanceCount; one.frustumCulled = false; one.geometry = g; one.material = mesh.material; if (one.parent !== S) S.add(one); g.setDrawRange(0, 3); if (m !== undefined) g.instanceCount = 1; r.autoClear = false; r.setRenderTarget(t); r.render(S, cam); r.setRenderTarget(was); r.autoClear = auto; g.setDrawRange(0, n); if (m !== undefined) g.instanceCount = m; } q.done?.(); return true; }
}
