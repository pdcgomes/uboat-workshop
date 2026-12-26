// A screw at full speed turns eight times a second: drawn sharp in each frame, its blades would flicker or seem to run backwards.
// The eye sees them drawn out into a shimmering disc. So the screw is drawn as N copies spread over the angle it passes while the eye
// still holds the picture (about 1/20 s), and each pixel shows one of them by chance: solid at the hub, thin where a blade is only passing.
import * as THREE from '../vendor/three.module.min.js';

const N = 8, HOLD = 1 / 20;

/** Prepares a screw made by kit.propeller(). Returns set(rpm), to be called once a frame. */
export function smear(screw, blades) {
  const u = { uSmear: { value: 0 }, uTick: { value: 0 } }, own = [], gap = Math.PI * 2 / blades;
  screw.traverse(m => {
    if (!m.isMesh) return; const g = m.geometry, n = g.attributes.position.count, ix = g.index ? [...g.index.array] : Array.from({ length: n }, (_, i) => i), geo = new THREE.BufferGeometry();
    for (const [name, a] of Object.entries(g.attributes)) { const src = a.array, dst = new src.constructor(src.length * N); for (let c = 0; c < N; c++) dst.set(src, c * src.length); geo.setAttribute(name, new THREE.BufferAttribute(dst, a.itemSize, a.normalized)); }
    geo.setAttribute('aCopy', new THREE.BufferAttribute(Float32Array.from({ length: n * N }, (_, i) => Math.floor(i / n)), 1)); const all = []; for (let c = 0; c < N; c++) for (const i of ix) all.push(i + c * n); geo.setIndex(all); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3);
    const was = m.material, mt = was.clone(); mt.onBeforeCompile = (s, r) => {
      was.onBeforeCompile?.(s, r); Object.assign(s.uniforms, u);
      s.vertexShader = `attribute float aCopy; uniform float uSmear; flat varying float vCopy; vec3 turned(vec3 v){ float a=(aCopy+.5)/${N}.*uSmear-uSmear*.5, c=cos(a), s=sin(a); return vec3(v.x,c*v.y-s*v.z,s*v.y+c*v.z); }\nvec3 gPos, gNor; vec3 rawP(){ return turned(position); } vec3 rawN(){ return turned(normal); }\n#define position gPos\n#define normal gNor\n` + s.vertexShader.replace('void main() {', 'void main() { gPos=rawP(); gNor=rawN(); vCopy=aCopy;');
      s.fragmentShader = `uniform float uSmear, uTick; flat varying float vCopy;\n` + s.fragmentShader.replace('void main() {', `void main() { if(uSmear>.0){ float h=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+.61803399*uTick); if(abs(floor(h*${N}.)-vCopy)>.5) discard; }`);
    };
    mt.customProgramCacheKey = () => 'smear-' + (was.customProgramCacheKey?.() || ''); m.geometry = geo; m.material = mt; own.push([geo, ix.length]);
  });
  return rpm => { const a = Math.min(gap, rpm / 60 * Math.PI * 2 * HOLD), on = a > .08; u.uSmear.value = on ? a : 0; u.uTick.value = (u.uTick.value + 1) % 64; for (const [g, n] of own) g.setDrawRange(0, on ? n * N : n); };
}
