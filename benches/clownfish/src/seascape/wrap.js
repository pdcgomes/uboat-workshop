// Small tools for shaders written elsewhere: take one function out, put another in its place. If a name is not found, the text stays as it is and a line goes to the console, so a page never goes dark over it.
/** Text of one function: from its type to its closing brace. */
export function part(src, name) { const m = new RegExp(`\\b(?:float|vec2|vec3|vec4|void)\\s+${name}\\s*\\(`).exec(src); if (!m) { console.warn('shader part not found: ' + name); return null; } let i = src.indexOf('{', m.index), d = 0; for (; i < src.length; i++) { if (src[i] === '{') d++; else if (src[i] === '}' && --d === 0) return { from: m.index, to: i + 1, text: src.slice(m.index, i + 1) }; } return null; }
/** Keeps the old function under the name old_<name> and puts new text right behind it. */
export function instead(src, name, text) { const p = part(src, name); if (!p) return src; return src.slice(0, p.from) + p.text.replace(new RegExp(`\\b${name}(\\s*\\()`), `old_${name}$1`) + '\n' + text + '\n' + src.slice(p.to); }
export const swap = (src, a, b) => { if (!(a instanceof RegExp ? a.test(src) : src.includes(a))) console.warn('shader text not found: ' + a); return src.replace(a, b); };
