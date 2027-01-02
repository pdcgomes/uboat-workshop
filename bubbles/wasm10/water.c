// The water of breathwater.js in C, same steps in the same order: forces and turbulence, carried along, made free of sources. Built by build.sh into src/waterwasm.js
#include <wasm_simd128.h>
#define E(n) __attribute__((export_name(n)))
typedef float f; typedef float *restrict F;
struct Q { int nx, ny, NY, lid, it; f dt, hy, vr, vw, lt, want; float *h, *ih, *ihc, *u, *v, *w, *u1, *v1, *w1, *k, *k1, *p, *b, *fy, *al, *pw, *dv, *c, *c1, *v0, *k0, *alpha, *op, *sx, *sz, *foamIn, *xl, *xr, *dg, *dgT; f got, top; int lidOn; };
static inline f mn(f a, f b) { return a < b ? a : b; } static inline f rt(f x) { return __builtin_sqrtf(x); }
static inline f samp(const f *g, f x, f y, f z, f mx, f mz, f my, int S, int A) { x = x < 0 ? 0 : x > mx ? mx : x; z = z < 0 ? 0 : z > mz ? mz : z; y = y < 0 ? 0 : y > my ? my : y; int i = (int)x, j = (int)y, l = (int)z; f a = x - i, b = y - j, c = z - l; const f *o = g + i + S * l + A * j, *q = o + S, *r = o + A, *s = r + S;
  // two and two at once: near and far corner in z, low and high in y
  v128_t lo = wasm_f32x4_make(o[0], q[0], r[0], s[0]), hi = wasm_f32x4_make(o[1], q[1], r[1], s[1]), m = wasm_f32x4_add(lo, wasm_f32x4_mul(wasm_f32x4_sub(hi, lo), wasm_f32x4_splat(a))); f m0 = wasm_f32x4_extract_lane(m, 0), m1 = wasm_f32x4_extract_lane(m, 1), m2 = wasm_f32x4_extract_lane(m, 2), m3 = wasm_f32x4_extract_lane(m, 3); m0 += (m1 - m0) * c; m2 += (m3 - m2) * c; return m0 + (m2 - m0) * b; }
E("half") void half(struct Q *q) {
  const int nx = q->nx, S = nx + 1, A = S * S, ny = q->ny; const f dt = q->dt, hy = q->hy, iy = 1 / hy, G = 9.81f, vr = q->vr, vw = q->vw, want = q->want; F h = q->h, ih = q->ih, ihc = q->ihc; F u = q->u, v = q->v, w = q->w, u1 = q->u1, v1 = q->v1, w1 = q->w1, k = q->k, k1 = q->k1, fy = q->fy, al = q->al, pw = q->pw, C = q->c, C1 = q->c1, alpha = q->alpha, op = q->op; const f *sx = q->sx, *sz = q->sz; const int e0 = A * (ny + 1);
  __builtin_memcpy(q->v0, v, e0 * 4); __builtin_memcpy(q->k0, k, e0 * 4);
  { const f id = 1 / dt; for (int c = 0; c < A * ny; c++) { f a = fy[c] * id; alpha[c] = a > .6f ? .6f : a; op[c] = al[c] * id; al[c] = 0; } }
  for (int c = A; c < A * ny; c++) { f a = fy[c] + fy[c - A]; v[c] += .5f * G * a / (1 - .5f * (alpha[c] + alpha[c - A])); }
  { const f l0 = q->lt, Ce = .93f; for (int j = 1; j < ny - 1; j++) for (int l = 1; l < nx - 1; l++) for (int i = 1, c = S * l + A * j + 1; i < nx - 1; i++, c++) { f z = pw[c] * G, kk = k[c], gx = (v[c + 1] - v[c - 1]) * .5f * ih[i], gz = (v[c + S] - v[c - S]) * .5f * ih[l], gy = (v[c + A] - v[c]) * iy, sh = gx * gx + gz * gz + 2 * gy * gy; if (z == 0 && kk < 1e-7f && sh < 1e-6f) { k[c] = 0; continue; } f r = rt(kk), n = kk + z + .1f * hy * r * sh * dt; k[c] = n / (1 + Ce * (rt(n) + r) * .5f / l0 * dt); } }
  __builtin_memset(fy, 0, e0 * 4); __builtin_memset(pw, 0, e0 * 4);
  const int N = nx; const f eps = 8e-3f, mf = N - .001f, mc = N - 1.001f, my = ny - .001f; f got = 0, top = 0;
  for (int j = 0; j < ny; j++) for (int l = 0; l <= N; l++) for (int i = 0, c = S * l + A * j; i <= N; i++, c++) {
    int L = l < N ? l : N - 1, I = i < N ? i : N - 1, cu = i + S * L + A * j, cv = I + S * L + A * j, cw = I + S * l + A * j; f uc = u[cu], vc = v[cv], wc = w[cw]; if (uc < eps && uc > -eps && vc < eps && vc > -eps && wc < eps && wc > -eps && !(C[c] > 1e-9f)) { u1[c] = uc; v1[c] = vc; w1[c] = wc; k1[c] = k[c]; C1[c] = 0; continue; } f X = sx[j], Z = sz[j]; int il = i > 0, ll = l > 0 ? S : 0, jl = j > 0 ? A : 0;
    if (l < N) { f e = .25f * (v[c - il] + v[cw] + v[c - il + A] + v[cw + A]), g = .25f * (w[c - il] + w[cw] + w[c - il + S] + w[cw + S]); u1[c] = samp(u, i - (uc + X) * dt * ihc[i], j - e * dt * iy, l - (g + Z) * dt * ih[l], mf, mc, my, S, A); }
    if (l < N && i < N) { f a = .25f * (u[c] + u[c + 1] + u[c - jl] + u[c - jl + 1]), g = .25f * (w[c] + w[c + S] + w[c - jl] + w[c - jl + S]); v1[c] = samp(v, i - (a + X) * dt * ih[i], j - vc * dt * iy, l - (g + Z) * dt * ih[l], mc, mc, my, S, A); f ga = .5f * (u[c] + u[c + 1]) + X, gb = .5f * (vc + v[c + A]), gc = .5f * (w[c] + w[c + S]) + Z;
      k1[c] = samp(k, i - ga * dt * ih[i], j - gb * dt * iy, l - gc * dt * ih[l], mc, mc, my, S, A); f rs = vr + vw * alpha[c] / (alpha[c] + .003f), n = want > 0 ? samp(C, i - ga * dt * ih[i], j - (gb + rs) * dt * iy, l - gc * dt * ih[l], mc, mc, my, S, A) : 0; C1[c] = n; if (n > 1e-9f) { f m = n * h[i] * h[l] * hy; got += m; if (q->lid) { if (j == q->NY - 1) { f z = mn(1, rs * dt * iy); top += m * z; q->foamIn[i + nx * l] += m * z; C1[c] = n * (1 - z); } } else if (j > q->NY - 6) { top += m; C1[c] = 0; } } }
    if (i < N) { f a = .25f * (u[cu] + u[cu + 1] + u[c - ll] + u[c - ll + 1]), e = .25f * (v[cv] + v[cv + A] + v[c - ll] + v[c - ll + A]); w1[c] = samp(w, i - (a + X) * dt * ih[i], j - e * dt * iy, l - (wc + Z) * dt * ihc[l], mc, mf, my, S, A); } }
  if (want > 0) { f z = got > 0 ? mn(want / got, 1.5f) : 0; for (int c = 0; c < A * ny; c++) C1[c] *= z; }
  __builtin_memcpy(v, q->v0, e0 * 4); __builtin_memcpy(k, q->k0, e0 * 4); if (q->lid && got > 0) { f z = want / got; for (int c = 0; c < nx * nx; c++) q->foamIn[c] *= z; } q->got = got; q->top = top; }
E("project") void project(struct Q *q) {
  const int nx = q->nx, S = nx + 1, A = S * S, ny = q->ny; const f dt = q->dt, iy = 1 / q->hy, y2 = iy * iy, idt = 1 / dt; const int lid = q->lidOn = q->lid && ny == q->NY; F ih = q->ih, ihc = q->ihc, u = q->u, v = q->v, w = q->w, p = q->p, b = q->b, dv = q->dv, xl = q->xl, xr = q->xr; 
  if (lid) __builtin_memset(v + A * ny, 0, A * 4);
  for (int j = 0; j < ny; j++) for (int l = 0; l < nx; l++) { const f zz = ih[l]; const int c0 = S * l + A * j; for (int i = 0; i < nx; i++) { const int c = c0 + i; b[c] = (u[c + 1] - u[c]) * ih[i] + (v[c + A] - v[c]) * iy + (w[c + S] - w[c]) * zz - dv[c] * idt; } }
  const v128_t om = wasm_f32x4_splat(1.72f), Y2 = wasm_f32x4_splat(y2), M0 = wasm_i32x4_make(-1, 0, -1, 0), M1 = wasm_i32x4_make(0, -1, 0, -1); // nx is a multiple of 4
#define LD(x) wasm_v128_load(x)
#define MU wasm_f32x4_mul
#define AD wasm_f32x4_add
  // black of a layer right after red of the layer above it: the same result as red first and then black, but each layer is still in the near memory
  for (int n = 0; n < q->it; n++) for (int jj = 1; jj <= ny; jj++) for (int col = 0; col < 2; col++) { const int j = jj - col; if (j < 1 || j >= ny) continue; const f *dg = lid && j == ny - 1 ? q->dgT : q->dg; for (int l = 0; l < nx; l++) { const v128_t zl = wasm_f32x4_splat(xl[l]), zr = wasm_f32x4_splat(xr[l]), M = (j + l + col) & 1 ? M1 : M0; f *P = p + S * l + A * j; const f *B = b + S * l + A * j, *D = dg + S * l; v128_t was = wasm_f32x4_splat(0), o = LD(P);
    for (int i = 0; i < nx; i += 4) { v128_t next = i + 4 < nx ? LD(P + i + 4) : wasm_f32x4_splat(0), L = wasm_i32x4_shuffle(was, o, 3, 4, 5, 6), R = wasm_i32x4_shuffle(o, next, 1, 2, 3, 4); /* neighbours are of the other colour, so the values read before are still right */
      v128_t r = AD(AD(MU(LD(xl + i), L), MU(LD(xr + i), R)), AD(MU(zl, LD(P + i - S)), MU(zr, LD(P + i + S)))); r = AD(r, MU(Y2, AD(LD(P + i - A), LD(P + i + A)))); r = wasm_f32x4_sub(MU(wasm_f32x4_sub(r, LD(B + i)), LD(D + i)), o); wasm_v128_store(P + i, AD(o, wasm_v128_and(MU(om, r), M))); was = o; o = next; } } }
  for (int j = 1; j < ny; j++) for (int l = 0; l < nx; l++) { const f zz = ihc[l]; const int c0 = S * l + A * j; for (int i = 0; i < nx; i++) { const int c = c0 + i; const f z = p[c]; u[c] -= (z - p[c - 1]) * ihc[i]; v[c] -= (z - p[c - A]) * iy; w[c] -= (z - p[c - S]) * zz; } u[c0 + nx] += p[c0 + nx - 1] * ihc[nx]; }
  for (int j = 1; j < ny; j++) for (int i = 0, c = S * nx + A * j; i < nx; i++, c++) w[c] += p[c - S] * ihc[nx];
  if (!lid) for (int l = 0; l < nx; l++) for (int i = 0, c = A * ny + S * l; i < nx; i++, c++) v[c] += p[c - A] * iy; }
