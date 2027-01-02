// What the learned shark comes for: a tuna hung in the water, as long and thick as its teeth will meet it. Plain on purpose: the shark is what is looked at. What has been bitten off is gone, and the cut shows flesh.
import * as THREE from '../../vendor/three.module.min.js';
const V = `varying vec3 vN, vP, vW; varying float vX; uniform vec2 uS; void main(){ vec3 p=position; vX=p.x; p=vec3(p.x*uS.y,p.y*uS.x,p.z*uS.x); vP=position; vec3 n=normal/vec3(uS.y,uS.x,uS.x); vN=normalize(mat3(modelMatrix)*n); vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const P = `varying vec3 vN, vP, vW; varying float vX; uniform float uLeft, uSea; uniform vec3 uSun; void main(){ if(vX<.5-uLeft+.02*sin(vP.y*9.)*sin(vP.z*7.)) discard; vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; float b=smoothstep(-.15,.45,vP.y); vec3 c=mix(vec3(.50,.53,.54),vec3(.030,.045,.075),b); c=mix(c,vec3(.34,.38,.42),.5*smoothstep(.5,.0,abs(vP.y-.12))); if(!gl_FrontFacing) c=vec3(.24,.045,.040); float l=.45+.35*N.y+.75*max(dot(N,uSun),0.); c*=l; float d=distance(vW,cameraPosition); if(uSea>.5){ c*=vec3(.30,.78,.84); c=mix(vec3(.010,.150,.185),c,exp(-d*.055)); } gl_FragColor=vec4(c,1.); }`;
/** A body of turns about x from -.5 (tail) to .5 (snout), girth 1, with a tail fin and two small ones. */
function fish() {
  const R = [[-.5, .05], [-.46, .10], [-.40, .18], [-.30, .46], [-.15, .80], [.02, 1], [.18, .98], [.32, .74], [.42, .44], [.48, .18], [.5, .02]], n = 18, p = [], x = [];
  for (const [u, r] of R) for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2; p.push(u, Math.sin(a) * r, Math.cos(a) * r * .82); }
  for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < n; k++) { const a = i * (n + 1) + k, b = a + n + 1; x.push(a, b, a + 1, b, b + 1, a + 1); }
  const fin = pts => { const o = p.length / 3; for (const z of [.02, -.02]) for (const [u, y] of pts) p.push(u, y, z); const m = pts.length; for (let i = 1; i < m - 1; i++) { x.push(o, o + i, o + i + 1); x.push(o + m, o + m + i + 1, o + m + i); } };
  fin([[-.46, 0], [-.60, 1.25], [-.545, .30], [-.53, 0]]); fin([[-.46, 0], [-.53, 0], [-.545, -.30], [-.60, -1.25]]); fin([[.02, .92], [-.10, 1.65], [-.07, .88]]); fin([[-.04, -.90], [-.11, -.84], [-.16, -1.55]]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(x); g.computeVertexNormals(); return g;
}
export class Bait {
  constructor() { this.u = { uS: { value: new THREE.Vector2() }, uLeft: { value: 1 }, uSea: { value: 0 }, uSun: { value: new THREE.Vector3() } }; this.m = new THREE.Mesh(fish(), new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: P, uniforms: this.u, side: THREE.DoubleSide })); this.m.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.m); }
  draw(r, cam, rt, f, sea, sun) { const b = f.bait; if (!b || b[10] < .5) return; this.m.position.set(b[0], b[1], b[2]); this.m.quaternion.set(b[3], b[4], b[5], b[6]).normalize(); this.u.uS.value.set(b[7], b[8]); this.u.uLeft.value = Math.min(1, b[9] + .01); this.u.uSea.value = sea ? 1 : 0; this.u.uSun.value.copy(sun).normalize(); r.setRenderTarget(rt); r.render(this.s, cam); }
}
