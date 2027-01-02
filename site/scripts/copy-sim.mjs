// Puts everything a visitor can try into public/:
//   sim/   the submarine and the whales and sharks, from this branch
//   try/   the reef and the experiments, at the commit named in benches.json, so that work in progress cannot break them
// The build stops when a page would ask for a file that was not copied.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const open = fileURLToPath(new URL('../public/', import.meta.url));
const pinned = JSON.parse(readFileSync(new URL('../benches.json', import.meta.url), 'utf8'));

if (!existsSync(root + 'src/main.js')) {
  console.error('The simulation is not beside the site. On Vercel, keep "Include files outside the root directory" on.');
  process.exit(1);
}

function copy(from, to, parts) {
  rmSync(to, { recursive: true, force: true });
  mkdirSync(to, { recursive: true });
  for (const part of parts) {
    if (!existsSync(join(from, part))) throw new Error(`${part} is missing in ${from}`);
    cpSync(join(from, part), join(to, part), { recursive: true });
  }
}

/** Follows the scripts and styles of every page, and every import from there. */
function check(folder) {
  const seen = new Set(), lost = [];
  const look = (file, from) => {
    if (seen.has(file)) return;
    seen.add(file);
    if (!existsSync(file)) return lost.push(`${relative(folder, file)}, asked for by ${relative(folder, from)}`);
    if (!/\.(html|m?js)$/.test(file)) return;
    const text = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    for (const [, path] of text.matchAll(/(?:\bfrom|\bimport)\s*\(?\s*['"](\.{1,2}\/[^'"?#]+)['"?#]/g)) look(resolve(dirname(file), path), file);
    if (file.endsWith('.html')) for (const [, path] of text.matchAll(/<(?:script|link)\b[^>]*?(?:src|href)="([^":?#]+)["?#]/g)) look(resolve(dirname(file), path), file);
  };
  for (const page of readdirSync(folder, { recursive: true })) if (page.endsWith('.html')) look(join(folder, page), folder);
  if (lost.length) throw new Error(`Files are missing in ${folder}:\n  ${lost.join('\n  ')}`);
  return seen.size;
}

// Not copied from anywhere: research/, which holds spoilers and has licences of its own.
const sim = join(open, 'sim');
copy(root, sim, ['index.html', 'bench.html', 'style.css', 'src', 'air/src', 'vendor', 'assets']);
console.log(`sim: this branch, ${check(sim)} files followed`);

const { repo, commit, parts } = pinned, out = join(open, 'try'), mark = join(out, '.commit'), want = JSON.stringify([commit, parts]);
if (existsSync(mark) && readFileSync(mark, 'utf8') === want) console.log(`try: ${commit.slice(0, 7)}, already here`);
else {
  const here = () => { try { execFileSync('git', ['cat-file', '-e', `${commit}^{tree}`], { cwd: root, stdio: 'ignore' }); return true; } catch { return false; } };
  const box = mkdtempSync(join(tmpdir(), 'bench-')), tar = join(box, 'all.tar.gz'), all = join(box, 'all');
  if (here()) execFileSync('git', ['archive', '--format=tar.gz', '--prefix=x/', '-o', tar, commit], { cwd: root });
  else {
    const answer = await fetch(`https://codeload.github.com/${repo}/tar.gz/${commit}`);
    if (!answer.ok) throw new Error(`GitHub answered ${answer.status} for ${commit}`);
    writeFileSync(tar, Buffer.from(await answer.arrayBuffer()));
  }
  mkdirSync(all);
  execFileSync('tar', ['-xzf', tar, '-C', all, '--strip-components=1']);
  copy(all, out, parts);
  rmSync(box, { recursive: true, force: true });
  console.log(`try: ${commit.slice(0, 7)}, ${check(out)} files followed`);
  writeFileSync(mark, want);
}
