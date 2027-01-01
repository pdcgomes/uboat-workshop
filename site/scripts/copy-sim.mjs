// Puts everything a visitor can try into public/:
//   sim/        the workshop and the animal bench, from this branch
//   try/<set>/  the reef and the other benches, which live on branches of their own, each at the commit named in benches.json
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const open = fileURLToPath(new URL('../public/', import.meta.url));
const { repo, sets } = JSON.parse(readFileSync(new URL('../benches.json', import.meta.url), 'utf8'));

if (!existsSync(root + 'src/main.js')) {
  console.error('The simulation is not beside the site. On Vercel, keep "Include files outside the root directory" on.');
  process.exit(1);
}

// Not copied from anywhere: research/, which holds spoilers and has licences of its own.
const sim = join(open, 'sim');
rmSync(sim, { recursive: true, force: true });
mkdirSync(sim, { recursive: true });
for (const part of ['index.html', 'bench.html', 'style.css', 'src', 'vendor', 'assets']) cpSync(root + part, join(sim, part), { recursive: true });
console.log('sim: this branch');

const here = commit => { try { execFileSync('git', ['cat-file', '-e', `${commit}^{tree}`], { cwd: root, stdio: 'ignore' }); return true; } catch { return false; } };

for (const { id, branch, commit, parts } of sets) {
  const out = join(open, 'try', id), mark = join(out, '.commit'), want = JSON.stringify([commit, parts]);
  if (existsSync(mark) && readFileSync(mark, 'utf8') === want) { console.log(`try/${id}: ${commit.slice(0, 7)}, already here`); continue; }
  const box = mkdtempSync(join(tmpdir(), 'bench-')), tar = join(box, 'all.tar.gz');
  if (here(commit)) execFileSync('git', ['archive', '--format=tar.gz', '--prefix=x/', '-o', tar, commit], { cwd: root });
  else {
    const answer = await fetch(`https://codeload.github.com/${repo}/tar.gz/${commit}`);
    if (!answer.ok) throw new Error(`${id}: GitHub answered ${answer.status} for ${commit}`);
    writeFileSync(tar, Buffer.from(await answer.arrayBuffer()));
  }
  const all = join(box, 'all');
  mkdirSync(all);
  execFileSync('tar', ['-xzf', tar, '-C', all, '--strip-components=1']);
  rmSync(out, { recursive: true, force: true });
  for (const part of parts) {
    if (!existsSync(join(all, part))) throw new Error(`${id}: ${part} is missing at ${commit}`);
    cpSync(join(all, part), join(out, part), { recursive: true });
  }
  writeFileSync(mark, want);
  rmSync(box, { recursive: true, force: true });
  console.log(`try/${id}: ${commit.slice(0, 7)} from ${branch}`);
}
