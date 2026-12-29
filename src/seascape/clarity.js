// How far one sees under water, and all that hangs on it. One number, the visibility in metres, sets how much light is lost on the way to the eye, the colour of the open water,
// how much daylight comes down and how many specks float in it: they have one cause, so they are never set apart. Plain sums, no drawing library.
/** Per metre for red, green, blue. a: swallowed, b: turned aside, kd: daylight lost going down. open: colour of the open water. much: specks, against a clear day of 25 m.
 *  Worked out from the visibility (4.8 / (a + b) for green) and a make-up of water, plankton, silt and dissolved matter that is a guess; no reef has been measured this way. */
export const SEAS = {
  crystal: { name: 'Crystal', see: 35, a: [.267, .053, .030], b: [.074, .084, .101], kd: [.316, .065, .040], open: [.008, .200, .480], much: .45, sink: 1, note: 'about 35 m, the best days' },
  clear: { name: 'Clear', see: 20, a: [.270, .061, .057], b: [.166, .179, .206], kd: [.322, .076, .071], open: [.012, .255, .450], much: 1.35, sink: 1, note: 'about 20 m, a good day' },
  hazy: { name: 'Hazy', see: 13, a: [.275, .070, .090], b: [.275, .299, .335], kd: [.330, .090, .115], open: [.026, .310, .365], much: 2.1, sink: 1.1, note: 'about 13 m, an ordinary day' },
  bloom: { name: 'Plankton', see: 8, a: [.288, .094, .182], b: [.469, .506, .558], kd: [.346, .119, .224], open: [.050, .235, .150], much: 7, sink: 1, note: 'about 8 m, green and full of life' },
  silty: { name: 'Silty', see: 4, a: [.280, .078, .108], b: [1.08, 1.12, 1.18], kd: [.361, .126, .163], open: [.150, .460, .390], much: 3, sink: 4, note: 'about 4 m, after strong surge' }
};
/** What the way to the eye takes: all that is swallowed and most of what is turned aside. Light turned by a few degrees only still adds to large shapes: that part is a halo, not a loss. */
export const lost = s => s.a.map((a, i) => a + .65 * s.b[i]);
/** Beyond this nothing stands out from the open water any more, not even in the colour that carries farthest. */
export const farthest = s => Math.min(60, 4.4 / Math.min(...lost(s)));
/** How fast fine drawing goes with distance, on top of the haze: the halo's share. */
export const softens = s => .35 * s.b[1];
/** Specks in a cubic metre larger than d metres, by the law that one ten times larger is a thousand times rarer. */
export const specks = (s, d) => 33000 * s.much * (1e-4 / d) ** 3;
const KEY = 'reef-water';
export const seaOf = asked => { if (SEAS[asked]) return asked; try { const q = localStorage.getItem(KEY); if (SEAS[q]) return q; } catch { /* no memory here */ } return 'clear'; };
export const keepSea = id => { try { localStorage.setItem(KEY, id); } catch { /* no memory here */ } };
