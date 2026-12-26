// Writes docs/glossary/README.md from the list in docs/glossary/index.html, so that the glossary can be read on GitHub.
import { readFileSync, writeFileSync } from 'node:fs';
const dir = new URL('../docs/glossary/', import.meta.url), html = readFileSync(new URL('index.html', dir), 'utf8');
const { S } = new Function(html.slice(html.indexOf('const pic='), html.indexOf('const esc=')) + '; return { S };')();
const how = [...html.matchAll(/<li><b>(.*?)<\/b>(.*?)<\/li>/g)].map(m => `- **${m[1]}:** ${m[2]}`).join('\n');
const slug = s => s.toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-');
let o = `# Glossary\n\nThe right words for the water, the boat, the animals and the picture itself, each with a plain explanation and what one might say instead. [\`index.html\`](index.html) is the same glossary as a page with a search and labelled pictures: run the app as the [main readme](../../README.md) says and open \`/docs/glossary/\`.\n\n${S.map(s => `- [${s[1]}](#${slug(s[1])})`).join('\n')}\n- [How to point at a fault](#how-to-point-at-a-fault)\n`;
for (const [, name, intro, pics, terms] of S) {
  o += `\n## ${name}\n\n${intro}\n`;
  for (const p of pics) o += `\n![${p.alt}](img/${p.f}.jpg)\n*${p.cap}*\n`;
  o += `\n| Term | What it is | You might say |\n|---|---|---|\n` + terms.map(([t, also, what, say]) => `| **${t}**${also ? `<br>${also}` : ''} | ${what} | ${say} |`).join('\n') + '\n';
}
o += `\n## How to point at a fault\n\nThe proper term is never needed. These five things find a fault faster than any vocabulary:\n\n${how}\n`;
writeFileSync(new URL('README.md', dir), o);
console.log(`${S.reduce((n, s) => n + s[4].length, 0)} terms written`);
