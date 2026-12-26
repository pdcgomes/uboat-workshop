// Layer K of the simulated water: the water on the deck, as shallow water with wetting and drying on a grid fixed to the boat. See docs/water-sim.md;
// the same sums in plain arithmetic are in ref.js (class Deck). In: the height of the sea around the deck edge and the boat's attitude.
// Out: one texture with depth, velocity along and across, and foam, and one with how wet the planks are.
import * as THREE from '../../vendor/three.module.min.js';

const F = v => ({ value: v });
/** Deck water at a point given in boat coordinates: r depth (m), g, b velocity along and across (m/s), a foam. uKBox: x0, z0, 1/length, 1/width of the grid. */
export const DECK_GLSL = `uniform sampler2D uKT, uKBed, uKSea, uKWet; uniform vec4 uKBox; uniform float uKOn;
vec4 deckAt(vec2 b){ vec2 t=(b-uKBox.xy)*uKBox.zw; if(uKOn<.5||t.x<0.||t.x>1.||t.y<0.||t.y>1.) return vec4(0.); return textureLod(uKT,t,0.); }
float deckWet(vec2 b){ vec2 t=(b-uKBox.xy)*uKBox.zw; if(uKOn<.5||t.x<0.||t.x>1.||t.y<0.||t.y>1.) return 0.; return textureLod(uKWet,t,0.).r; }`;

const VS = 'precision highp float; in vec3 position; out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
const HEAD = `precision highp float; precision highp int; precision highp sampler2D; in vec2 vUv; out vec4 o; uniform sampler2D uS, uBed, uSea; uniform ivec2 N; uniform float dt, dx, uDrain, uCf; uniform vec3 uG;
ivec2 cl(ivec2 c){ return clamp(c,ivec2(0),N-1); }
vec2 B(ivec2 c){ return texelFetch(uBed,cl(c),0).xy; } // bed height; kind: 0 deck, 1 wall, 2 sea
float H(ivec2 c, vec2 b){ return b.y>1.5?clamp(texelFetch(uSea,cl(c),0).x-b.x,0.,6.):b.y>.5?0.:texelFetch(uS,cl(c),0).x; }
// depths at a face by hydrostatic reconstruction: only water standing above the higher of the two beds can cross
vec2 face(ivec2 a, ivec2 b, out float dz, out bool shut){ vec2 A=B(a), C=B(b); float ha=H(a,A), hb=H(b,C), top=max(A.x,C.x); vec2 f=max(vec2(A.x+ha,C.x+hb)-top,0.); dz=clamp(C.x+hb-A.x-ha,-f.x,f.y); shut=A.y>.5&&A.y<1.5||C.y>.5&&C.y<1.5||A.y>1.5&&C.y>1.5||(f.x<=1e-5&&f.y<=1e-5); return f; }
`;
const VEL = `float vel(int ch, ivec2 c, ivec2 d, float gt, float cross){ float dz; bool shut; vec2 f=face(c,c+d,dz,shut); if(shut||any(greaterThanEqual(c+d,N))) return 0.; ivec2 e=d.yx;
 float v=texelFetch(uS,c,0)[ch], up=texelFetch(uS,cl(c-d),0)[ch], dn=texelFetch(uS,cl(c+d),0)[ch]; if(f.y<=1e-4&&up>v) v=up; else if(f.x<=1e-4&&dn<v) v=dn; // a face the front has just reached takes the speed of the water arriving
 float a=v>0.?v-up:dn-v, b=cross>0.?v-texelFetch(uS,cl(c-e),0)[ch]:texelFetch(uS,cl(c+e),0)[ch]-v;
 float n=v-dt*(v*a+cross*b)/dx-dt*uG.y*dz/dx+dt*gt; n/=1.+dt*uCf*abs(n)/max(n>0.?f.x:f.y,1e-3); float vm=.45*dx/dt; n=clamp(n,-vm,vm); if((n>0.?f.x:f.y)<=1e-5) n=0.; return n; }
void main(){ ivec2 c=ivec2(gl_FragCoord.xy); vec4 s=texelFetch(uS,c,0); ivec2 X=ivec2(1,0), Z=ivec2(0,1);
 float wc=.25*(s.z+texelFetch(uS,cl(c+X),0).z+texelFetch(uS,cl(c-Z),0).z+texelFetch(uS,cl(c+X-Z),0).z), uc=.25*(s.y+texelFetch(uS,cl(c+Z),0).y+texelFetch(uS,cl(c-X),0).y+texelFetch(uS,cl(c-X+Z),0).y);
 o=vec4(s.x,vel(1,c,X,uG.x,wc),vel(2,c,Z,uG.z,uc),s.w); }`;
// volume through each face, taken from the cell upstream; a cell never gives more than it holds. Foam rides with the water.
const HGT = `uniform float uFoamKeep, uAge;
float flx(ivec2 c, ivec2 d){ if(any(lessThan(c,ivec2(0)))||any(greaterThanEqual(c+d,N))) return 0.; float dz; bool shut; vec2 f=face(c,c+d,dz,shut); float v=texelFetch(uS,c,0)[d.x>0?1:2]; return v>0.?v*f.x:v*f.y; }
float give(ivec2 c){ if(any(lessThan(c,ivec2(0)))||any(greaterThanEqual(c,N))) return 1.; if(B(c).y>.5) return 1.; ivec2 X=ivec2(1,0), Z=ivec2(0,1); float out_=(max(0.,flx(c,X))+max(0.,-flx(c-X,X))+max(0.,flx(c,Z))+max(0.,-flx(c-Z,Z)))*dt/dx, h=texelFetch(uS,c,0).x; return out_>h?h/out_:1.; }
void main(){ ivec2 c=ivec2(gl_FragCoord.xy), X=ivec2(1,0), Z=ivec2(0,1); vec4 s=texelFetch(uS,c,0); vec2 b=B(c); if(b.y>.5){ o=vec4(0.,s.yz,0.); return; }
 float g=give(c), e=flx(c,X), w=flx(c-X,X), n=flx(c,Z), q=flx(c-Z,Z); e*=e>0.?g:give(c+X); w*=w<0.?g:give(c-X); n*=n>0.?g:give(c+Z); q*=q<0.?g:give(c-Z);
 float h=max(0.,s.x-(e-w+n-q)*dt/dx); h-=min(h,dt*uDrain*sqrt(2.*uG.y*h)); { float hs=texelFetch(uSea,c,0).x-b.x; if(hs>h) h+=(1.-exp(-8.*dt))*smoothstep(.15,.6,hs)*(hs-h); } // a deck that lies under the sea's own level is closed over from above, not only filled from its edges
 // foam: what the water brings with it; the sea comes aboard white, a fast thin front churns, and it dies away on the planks
 float in_=max(0.,-e)+max(0.,w)+max(0.,-n)+max(0.,q), fo=s.w*s.x; fo+=dt/dx*(max(0.,w)*(B(c-X).y>1.5?.45:texelFetch(uS,cl(c-X),0).w)+max(0.,-e)*(B(c+X).y>1.5?.45:texelFetch(uS,cl(c+X),0).w)+max(0.,q)*(B(c-Z).y>1.5?.45:texelFetch(uS,cl(c-Z),0).w)+max(0.,-n)*(B(c+Z).y>1.5?.45:texelFetch(uS,cl(c+Z),0).w));
 fo-=dt/dx*(max(0.,e)+max(0.,-w)+max(0.,n)+max(0.,-q))*s.w; float sp=length(s.yz), f=h>1e-4?clamp(fo/h,0.,1.):0.; f=max(f,smoothstep(1.2,3.5,sp)*smoothstep(.25,.02,h)*step(1e-3,h)); f*=exp(-dt*uFoamKeep);
 if(uAge>.5) f=max(s.w*exp(-dt*.25),smoothstep(.002,.02,h)); /* for the draining water drawn on the planks: 1 while water stands, then falling off over some seconds, as the film left behind thins */
 o=vec4(h,s.yz,f); }`;
// how wet the planks are: soaked at once, drying slowly; g: foam left lying when the water has gone
const WET = `uniform sampler2D uP; void main(){ ivec2 c=ivec2(gl_FragCoord.xy); if(B(c).y>1.5) c.y+=c.y*2<N.y?1:-1; /* the cells just outside the edge repeat the planks beside them, so that the edge reads clean */ vec4 s=texelFetch(uS,c,0), p=texelFetch(uP,c,0); float on=smoothstep(.001,.006,s.x); o=vec4(max(p.r*exp(-dt*.04),on),max(p.g*exp(-dt*1.2),s.w*on),0.,1.); }`;

export class Deck {
  /** seaGLSL must define float seaY(vec2 worldXZ, vec2 edgeXZ), the height of the sea in the world at a point, with the boat's own waves taken at edgeXZ: over the deck that is the deck's edge to port and to starboard in turn
   * (the two are blended across the deck), because inside the hull's footprint the boat's own waves mean nothing; seaU are its uniforms.
   * It may also set vec2 gSeaOff, how far the chop has carried the water now at that point (where it came from minus where it is): the sea texture hands it on in g and b for whoever shades the deck's water as sea. */
  constructor(renderer, U, { dx = .15, half = 3.6, seaGLSL, seaU = {}, age = false } = {}) {
    this.r = renderer; this.U = U; this.dx = dx; this.half = half; this.seaGLSL = seaGLSL; this.seaU = seaU; this.age = age; this.fresh = true;
    this.scene = new THREE.Scene(); this.cam = new THREE.Camera(); this.quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), null); this.quad.frustumCulled = false; this.scene.add(this.quad);
    Object.assign(U, { uKT: F(null), uKBed: F(null), uKSea: F(null), uKWet: F(null), uKBox: { value: new THREE.Vector4(0, -half, 1, 1 / (2 * half)) }, uKOn: F(0), uKDx: F(dx) });
  }
  /** deck: for each of n stations along the boat [height, half-width]; tower: { x: [from, to], w } or null. */
  setBoat({ L, deck, tower }) {
    this.free(); const dx = this.dx, nx = this.nx = Math.round(L / dx), nz = this.nz = Math.round(2 * this.half / dx), n = deck.length / 2, d = new Uint16Array(nx * nz * 4), hf = THREE.DataUtils.toHalfFloat;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = (i + .5) * dx, z = (j + .5) * dx - this.half, f = Math.min(n - 1.001, Math.max(0, x / L * n - .5)), k = Math.floor(f), D = deck[k * 2] + (deck[k * 2 + 2] - deck[k * 2]) * (f - k), w = deck[k * 2 + 1] + (deck[k * 2 + 3] - deck[k * 2 + 1]) * (f - k), o = (j * nx + i) * 4;
      let kind = Math.abs(z) < w ? 0 : 2; if (kind === 0 && tower && x > tower.x[0] && x < tower.x[1] && Math.abs(z) < tower.w / 2 * .85 * Math.sqrt(Math.max(0, 1 - ((2 * x - tower.x[0] - tower.x[1]) / (tower.x[1] - tower.x[0])) ** 4))) kind = 1; if (i === 0 || i === nx - 1) kind = 2;
      d[o] = hf(kind === 2 ? D - 3 : D - .012 * z * z); d[o + 1] = hf(kind); d[o + 2] = hf(D); d[o + 3] = hf(w); }
    const r = this.r, rt = (type, lin) => new THREE.WebGLRenderTarget(nx, nz, { type, format: THREE.RGBAFormat, depthBuffer: false, minFilter: lin ? THREE.LinearFilter : THREE.NearestFilter, magFilter: lin ? THREE.LinearFilter : THREE.NearestFilter, colorSpace: THREE.NoColorSpace });
    this.bed = new THREE.DataTexture(d, nx, nz, THREE.RGBAFormat, THREE.HalfFloatType); this.bed.minFilter = this.bed.magFilter = THREE.LinearFilter; this.bed.needsUpdate = true; this.s = [rt(THREE.HalfFloatType, true), rt(THREE.HalfFloatType, true)]; this.si = 0; this.sea = rt(THREE.HalfFloatType, true); this.wet = [rt(THREE.UnsignedByteType, true), rt(THREE.UnsignedByteType, true)]; this.wi = 0;
    const own = this.own = { uS: F(null), uBed: F(this.bed), uSea: F(this.sea.texture), N: { value: new THREE.Vector2(nx, nz) }, dt: F(.004), dx: F(dx), uAge: F(this.age ? 1 : 0), uDrain: F(.12) /* the casing's deck is slatted: about an eighth of it is open, and water standing on it falls through into the free-flooding space below */, uCf: F(.01), uG: { value: new THREE.Vector3(0, 9.81, 0) } }, raw = (fs, u) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { ...own, ...u }, vertexShader: VS, fragmentShader: HEAD + fs });
    this.mVel = raw(VEL); this.mHgt = raw(HGT, { uFoamKeep: F(.5) }); this.mWet = raw(WET, { uP: F(null) }); this.uBoat = { value: new THREE.Matrix4() };
    this.mSea = raw(`vec2 gSeaOff; ${this.seaGLSL} uniform mat4 uBoat; uniform float uHalf; void main(){ gSeaOff=vec2(0.); ivec2 c=ivec2(gl_FragCoord.xy); vec4 b=texelFetch(uBed,c,0); float D=b.z; vec3 p=vec3((float(c.x)+.5)*dx,D,(float(c.y)+.5)*dx-uHalf); vec3 w=(uBoat*vec4(p,1.)).xyz, wa=(uBoat*vec4(p.x,D,min(p.z,-b.a),1.)).xyz, wb=(uBoat*vec4(p.x,D,max(p.z,b.a),1.)).xyz; o=vec4(D+(mix(seaY(w.xz,wa.xz),seaY(w.xz,wb.xz),clamp(.5+.5*p.z/max(b.a,.05),0.,1.))-w.y)/uBoat[1][1],gSeaOff,1.); }`, { ...this.seaU, uBoat: this.uBoat, uHalf: F(this.half) });
    const U = this.U; U.uKBed.value = this.bed; U.uKSea.value = this.sea.texture; U.uKBox.value.set(0, -this.half, 1 / (nx * dx), 1 / (nz * dx)); this.fresh = true;
  }
  pass(m, t) { this.quad.material = m; this.r.setRenderTarget(t); this.r.render(this.scene, this.cam); }
  /** One frame. boat: the boat's matrix in the world; lift: extra upward acceleration of the deck (m/s2); side: a further acceleration
   *  felt by the water in the boat's own axes ({ x: along, z: across }, m/s2), for instance from a turn. The state is kept in boat coordinates throughout; the sea is only asked for its height at world points. */
  step(dt, boat, lift = 0, side = null) {
    const r = this.r, old = r.getRenderTarget(), ac = r.autoClear, o = this.own, U = this.U, e = boat.elements; r.autoClear = false; this.uBoat.value.copy(boat);
    if (this.fresh) { const c = r.getClearColor(new THREE.Color()), a = r.getClearAlpha(); r.setClearColor(0, 0); for (const t of [...this.s, ...this.wet]) { r.setRenderTarget(t); r.clear(true, false, false); } r.setClearColor(c, a); this.fresh = false; }
    const g = 9.81 + lift; o.uG.value.set(-g * e[1] + (side ? side.x : 0), g * e[5], -g * e[9] + (side ? side.z : 0)); // gravity seen from the deck: along it, across it, athwart
    this.pass(this.mSea, this.sea); dt = Math.min(dt, .05); const n = Math.min(6, Math.max(1, Math.ceil(dt / (.0567 * this.dx)))); o.dt.value = dt / n;
    for (let i = 0; i < n; i++) { o.uS.value = this.s[this.si].texture; this.pass(this.mVel, this.s[this.si ^ 1]); o.uS.value = this.s[this.si ^ 1].texture; this.pass(this.mHgt, this.s[this.si]); }
    o.dt.value = dt; o.uS.value = this.s[this.si].texture; this.mWet.uniforms.uP.value = this.wet[this.wi].texture; this.wi ^= 1; this.pass(this.mWet, this.wet[this.wi]);
    U.uKT.value = this.s[this.si].texture; U.uKWet.value = this.wet[this.wi].texture; U.uKOn.value = 1; r.setRenderTarget(old); r.autoClear = ac; return n;
  }
  rest() { this.fresh = true; this.U.uKOn.value = 0; }
  /** Reads depth, velocities and foam back (tests only). */
  read() { const h = new Uint16Array(this.nx * this.nz * 4), a = new Float32Array(h.length); this.r.readRenderTargetPixels(this.s[this.si], 0, 0, this.nx, this.nz, h); for (let i = 0; i < a.length; i++) a[i] = THREE.DataUtils.fromHalfFloat(h[i]); return a; }
  free() { if (!this.bed) return; [...this.s, this.sea, ...this.wet].forEach(t => t.dispose()); this.bed.dispose(); [this.mVel, this.mHgt, this.mWet, this.mSea].forEach(m => m.dispose()); this.bed = null; }
  dispose() { this.free(); this.quad.geometry.dispose(); }
}
