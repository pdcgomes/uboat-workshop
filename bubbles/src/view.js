import * as T from '../../vendor/three.module.min.js';
import { OrbitControls } from '../../vendor/OrbitControls.js';
import { ROWS, COLS } from './bubble.js';

/* light of the sea by direction: a broad glow from above, the window of the sky (48.3 degrees) blurred by the water between, dark below */
export const SEA = /* glsl */`
uniform float uT; uniform vec3 uSun;
vec3 stop3(vec3 a, vec3 b, float t){ return mix(a, b, t*t*(3.-2.*t)); }
float wav(vec2 p){ float s=0.,a=1.; mat2 m=mat2(1.6,1.2,-1.2,1.6); float n=0.; for(int i=0;i<4;i++){ p+=.35*sin(p.yx*1.3+uT*(.5+.25*float(i))); s+=a*sin(p.x+uT*.7)*cos(p.y*1.1-uT*.5); n+=a; a*=.62; p=m*p; } return s/n; }
vec3 sea(vec3 d){
  float y=d.y;
  vec3 c=mix(vec3(.0009,.010,.022), vec3(.0022,.030,.066), smoothstep(-1.,-.45,y));
  c=mix(c, vec3(.0048,.062,.140), smoothstep(-.60,.02,y));
  c=mix(c, vec3(.014,.165,.350), smoothstep(-.12,.42,y));
  c=mix(c, vec3(.045,.285,.500), smoothstep(.28,.66,y));
  float win=smoothstep(.60,.74,y);
  c=mix(c, vec3(.120,.500,.760), win);
  vec2 q=d.xz/max(y,.2);
  float r=wav(q*5.5);
  r*=smoothstep(.12,.5,y); c*=1.+r*(.10+.24*smoothstep(.45,.70,y));
  float s=max(dot(d,uSun),0.);
  /* the sun through a rough surface and metres of water: red is gone from it, a faint wide glow and near its middle many small flashes */ float g=smoothstep(.10,.55,wav(q*17.+3.));
  c+=(vec3(.10,.46,.60)*pow(s,10.)*.55+vec3(.62,1.,1.05)*(2.6*g*pow(s,22.)+7.*pow(s,260.)))*smoothstep(.45,.75,y);
  return c;
}
vec3 show(vec3 c){ c=1.-exp(-c*1.18); return mix(c*12.92, 1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055, step(.0031308,c)); }
`;
const VS = /* glsl */`varying vec3 vP,vN; void main(){
#ifdef USE_INSTANCING
  mat4 m=modelMatrix*instanceMatrix; vec3 s=vec3(dot(m[0].xyz,m[0].xyz),dot(m[1].xyz,m[1].xyz),dot(m[2].xyz,m[2].xyz)); vN=mat3(m)*(normal/s);
#else
  mat4 m=modelMatrix; vN=mat3(m)*normal;
#endif
  vec4 p=m*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`;
/* air seen from water. Entry: Fresnel with total reflection. Exit: the back of the same body, found in a picture of its back faces (Wyman 2005) */
const FS = /* glsl */`
varying vec3 vP,vN; uniform sampler2D tBack; uniform mat4 uVP; uniform float uSize;
${SEA}
const float N=1.34;
float fres(float ci, float n){ float s2=n*n*(1.-ci*ci); if(s2>=1.) return 1.; float ct=sqrt(1.-s2); float a=(n*ci-ct)/(n*ci+ct), b=(ci-n*ct)/(ci+n*ct); return .5*(a*a+b*b); }
float gap(vec3 q, vec4 c){ vec4 b=texture2D(tBack,c.xy/c.w*.5+.5); float l=length(b.xyz); return l<.35 ? -1. : b.w/l-distance(q,cameraPosition); }
void main(){
  vec3 I=normalize(vP-cameraPosition), n=normalize(vN); float ci=-dot(I,n); if(ci<.02){ n=normalize(n-I*(.02+dot(I,n))); ci=max(-dot(I,n),.001); }
  float F=fres(ci,N); vec3 refl=sea(reflect(I,n)), col=refl*F;
  if(F<.999){
    vec3 t=refract(I,n,N), nb; 
#ifdef BEAD
    nb=normalize(n-2.*dot(t,n)*t);
#else
    /* walk along the ray inside until it is behind the back face, then halve; edges of the picture are blended with nothing, so its length is the coverage */
    float a=0., z=0., ok=0., st=2.2*uSize*max(.12,abs(t.y)<.9?1.:.5)/10.; nb=t; vec4 k0=uVP*vec4(vP,1.), k1=uVP*vec4(t,0.);
    for(int i=0;i<10;i++){ z=a+st; float f=gap(vP+t*z,k0+k1*z); if(f<0.) break; a=z; st*=1.12; }
    for(int i=0;i<9;i++){ float m=.5*(a+z); if(gap(vP+t*m,k0+k1*m)<0.) z=m; else a=m; }
    { vec4 c=k0+k1*a, b=vec4(0.); vec2 u=c.xy/c.w*.5+.5, h=1.4/vec2(textureSize(tBack,0)); for(int i=0;i<5;i++){ vec2 g=i==0?vec2(0.):i<3?vec2(float(i)*2.-3.,0.):vec2(0.,float(i)*2.-7.); b+=texture2D(tBack,u+g*h); } float l=length(b.xyz); /* at thin edges the picture of the back is torn: its five points are averaged, and where they do not agree the back counts as parallel to the front */ nb=mix(-n,b.xyz/max(l,.01),smoothstep(.9,3.6,l)); ok=1.; }
    nb=normalize(nb); float cc=dot(nb,t); nb=normalize(mix(t,nb,ok*smoothstep(-.05,.12,cc))+t*.02);
#endif
    float co=max(dot(t,nb),.001), F2=fres(co,1./N); vec3 o=refract(t,-nb,1./N);
    vec3 inner=reflect(t,-nb); /* once round inside, then out */
    col+=(1.-F)*((1.-F2)*sea(o)+F2*sea(inner));
  }
  gl_FragColor=vec4(show(col),1.); }`;
const BACK = /* glsl */`varying vec3 vP,vN; void main(){ gl_FragColor=vec4(normalize(vN), length(vP-cameraPosition)); }`;

export class View {
  constructor(canvas) {
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.outputColorSpace = T.LinearSRGBColorSpace; r.autoClear = false;
    this.cam = new T.PerspectiveCamera(38, 1, .01, 100); this.ctl = new OrbitControls(this.cam, canvas); Object.assign(this.ctl, { enableDamping: true, enablePan: false, minPolarAngle: .05, maxPolarAngle: Math.PI - .05 });
    this.back = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
    const sun = new T.Vector3(.28, .93, -.22).normalize(), sh = this.sh = { uT: { value: 0 }, uSun: { value: sun }, tBack: { value: this.back.texture }, uVP: { value: new T.Matrix4() }, uSize: { value: .01 } };
    const geo = this.geo = new T.BufferGeometry(), N = (ROWS + 1) * (COLS + 1); this.p = new T.BufferAttribute(new Float32Array(N * 3), 3).setUsage(T.DynamicDrawUsage); this.n = new T.BufferAttribute(new Float32Array(N * 3), 3).setUsage(T.DynamicDrawUsage); geo.setAttribute('position', this.p); geo.setAttribute('normal', this.n);
    const ix = []; for (let i = 0; i < ROWS; i++) for (let j = 0; j < COLS; j++) { const a = i * (COLS + 1) + j, b = a + COLS + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } geo.setIndex(ix);
    this.mat = new T.ShaderMaterial({ uniforms: sh, vertexShader: VS, fragmentShader: FS }); this.bmat = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: BACK, side: T.BackSide });
    this.mesh = new T.Mesh(geo, this.mat); this.mesh.frustumCulled = false; this.scene = new T.Scene(); this.scene.add(this.mesh); this.sb = new T.Scene(); this.mb = new T.Mesh(geo, this.bmat); this.mb.frustumCulled = false; this.sb.add(this.mb);
    this.max = 500; this.beads = new T.InstancedMesh(new T.SphereGeometry(1, 22, 14), new T.ShaderMaterial({ uniforms: sh, vertexShader: VS, fragmentShader: FS, defines: { BEAD: 1 } }), this.max); this.beads.frustumCulled = false; this.scene.add(this.beads);
    this.bg = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { ...sh, uInv: { value: new T.Matrix4() } }, depthTest: false, depthWrite: false, vertexShader: 'varying vec4 d; uniform mat4 uInv; void main(){ d=uInv*vec4(position.xy,1.,1.); gl_Position=vec4(position.xy,1.,1.); }', fragmentShader: `varying vec4 d; ${SEA} void main(){ vec3 c=show(sea(normalize(d.xyz/d.w-cameraPosition))); float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); gl_FragColor=vec4(c+(n-.5)/255.,1.); }` })); this.bg.frustumCulled = false; this.bg.renderOrder = -10; this.scene.add(this.bg);
    // drifting specks, so that the rise can be seen; they wrap round in a box about the camera's target
    const M = 420, a = new Float32Array(M * 3); let s = 7; const rn = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < M * 3; i++) a[i] = rn(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3));
    this.mo = { uC: { value: new T.Vector3() }, uB: { value: 1 }, uPx: { value: 1 } }; this.motes = new T.Points(g, new T.ShaderMaterial({ uniforms: this.mo, transparent: true, depthWrite: false, vertexShader: 'uniform vec3 uC; uniform float uB,uPx; varying float vA; void main(){ vec3 q=(fract(position-uC/uB+.5)-.5); vec3 p=uC+q*uB; vec4 e=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*e; float k=fract(position.x*57.3+position.y*91.7); float z=-e.z/uB; gl_PointSize=clamp(uPx*(.0011+.0016*k*k)/max(z,.05),1.,uPx*.012); vec3 w=smoothstep(.5,.38,abs(q)); vA=(.05+.20*k)*w.x*w.y*w.z*smoothstep(.06,.25,z)*smoothstep(1.2,.5,z); }', fragmentShader: 'varying float vA; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(.55,.78,.88,vA*smoothstep(1.,.1,r)); }' })); this.motes.frustumCulled = false; this.scene.add(this.motes);
    this.tg = new T.Vector3(); this.m4 = new T.Matrix4();
  }
  size(w, h, pr) { this.r.setPixelRatio(pr); this.r.setSize(w, h, false); this.back.setSize(Math.round(w * pr), Math.round(h * pr)); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.px = h * pr; }
  look(d, az = .5, el = -.12, dist = 5.2, at = [0, 0, 0]) { const R = d * dist * Math.max(1, .8 / this.cam.aspect), y = Math.sin(el), c = Math.cos(el); this.tg.set(...at); this.ctl.target.copy(this.tg); this.cam.position.set(at[0] + R * c * Math.sin(az), at[1] + R * y, at[2] + R * c * Math.cos(az)); this.ctl.minDistance = d * .9; this.ctl.maxDistance = d * 40; this.ctl.update(); }
  follow(x, y, z) { const t = this.tg, c = this.cam.position; c.x += x - t.x; c.y += y - t.y; c.z += z - t.z; t.set(x, y, z); this.ctl.target.copy(t); }
  draw(b, time) {
    if (b.dirty) b.shape(); const c = this.cam; this.ctl.update(); const D = c.position.distanceTo(this.tg); c.near = D * .02; c.far = D * 30; c.updateProjectionMatrix(); c.updateMatrixWorld();
    this.p.array.set(b.pos); this.n.array.set(b.nor); this.p.needsUpdate = this.n.needsUpdate = true; for (const m of [this.mesh, this.mb]) m.position.set(...b.x);
    const sh = this.sh; sh.uT.value = time; sh.uSize.value = b.wide; sh.uVP.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); this.bg.material.uniforms.uInv.value.copy(sh.uVP.value).invert(); this.mo.uC.value.copy(this.tg); this.mo.uB.value = D * 2; this.mo.uPx.value = this.px;
    let n = 0; const m = this.m4; for (const q of b.beads) { if (n >= this.max) break; const g = Math.min(1, (9 - q.t) / 1.5), s = q.r * (.55 + .45 * (q.g || 0)) * g, we = 1025 * q.sp ** 2 * 2 * q.r / .073, E = 1 - .6 * Math.tanh(.16 * we), w = 1 /* beads this small hold their shape */, a = s * (E * w) ** (-1 / 3), h = a * E * w, tx = .25 * (q.n?.[0] || 0) * Math.min(1, we), tz = .25 * (q.n?.[2] || 0) * Math.min(1, we); /* flat, a little tilted */
      const l = Math.hypot(1, tx, tz), ny = [tx / l, 1 / l, tz / l], k = Math.hypot(ny[1], ny[0]), ex = [ny[1] / k, -ny[0] / k, 0], ez = [ex[1] * ny[2] - ex[2] * ny[1], ex[2] * ny[0] - ex[0] * ny[2], ex[0] * ny[1] - ex[1] * ny[0]]; m.set(...[ex[0] * a, ex[1] * a, ex[2] * a, 0, ny[0] * h, ny[1] * h, ny[2] * h, 0, ez[0] * a, ez[1] * a, ez[2] * a, 0, q.x[0], q.x[1], q.x[2], 1]).transpose(); this.beads.setMatrixAt(n++, m); }
    this.beads.count = n; this.beads.instanceMatrix.needsUpdate = true;
    const r = this.r; r.setRenderTarget(this.back); r.setClearColor(0, 0); r.clear(); r.render(this.sb, c); r.setRenderTarget(null); r.clear(); r.render(this.scene, c);
  }
}
