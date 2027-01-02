#!/usr/bin/env python3
"""Cuts shots into one film that loops. Each shot fades into the next, and the last into the first.
tools/cut.py <folder with frames> <public/film/name> name:first:last:x ...
x says where the upright version for phones looks, from 0 (left) to 1 (right).
Writes name.mp4 and name.webm (wide), name-tall.mp4 and name-tall.webm (upright), and the first picture."""
import subprocess, sys
from concurrent.futures import ThreadPoolExecutor
folder, out, *shots = sys.argv[1:]
FADE, FPS, TALL = 12, 24, 560
shots = [(n, int(a), int(b), float(x)) for n, a, b, x in (s.split(':') for s in shots)]

def film(tall):
    args, graph, n = [], [], len(shots)
    for i, (name, a, b, x) in enumerate(shots):
        args += ['-framerate', str(FPS), '-start_number', str(a), '-t', str((b - a) / FPS), '-i', f'{folder}/{name}-%04d.jpg']
        crop = f'crop={TALL}:900:{round((1600 - TALL) * x)}:0,' if tall else ''
        graph.append(f'[{i}]{crop}format=yuv420p,settb=1/{FPS},setpts=PTS-STARTPTS[s{i}]')
    # The film starts inside the first shot; that shot's opening frames are the end of the last fade.
    graph += [f'[s0]split[a][b]', f'[a]trim=start_frame={FADE},setpts=PTS-STARTPTS[v0]', f'[b]trim=end_frame={FADE},setpts=PTS-STARTPTS[s{n}]']
    length = shots[0][2] - shots[0][1] - FADE
    for i in range(1, n + 1):
        graph.append(f'[v{i-1}][s{i}]xfade=transition=fade:duration={FADE / FPS}:offset={(length - FADE) / FPS:.5f}[v{i}]')
        length += (shots[i][2] - shots[i][1] if i < n else FADE) - FADE
    name = out + ('-tall' if tall else '')
    run = lambda *tail: subprocess.run(['ffmpeg', '-v', 'error', '-y', *args, '-filter_complex', ';'.join(graph), '-map', f'[v{n}]', '-an', *tail], check=True)
    run('-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-movflags', '+faststart', name + '.mp4')
    run('-c:v', 'libsvtav1', '-preset', '5', '-crf', '42', name + '.webm')
    if not tall: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', name + '.mp4', '-frames:v', '1', '-q:v', '3', name + '.jpg'], check=True)
    print(name, length, 'frames', f'{length / FPS:.1f} s')

with ThreadPoolExecutor() as pool: list(pool.map(film, (False, True)))
