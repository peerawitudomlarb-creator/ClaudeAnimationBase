#!/usr/bin/env python3
"""เงาใจดี: place every line from the real recording (out/sh/audio/voices/NN.wav) with short gaps,
so the voice ends early enough to leave room for the ending song. Rewrites at/max in src/scenes/sh_dialogue.js.
Gaps: 0.7 s inside a shot, 1.3 s at a cut, longer before the action beats."""
import re, subprocess
P = 'src/scenes/sh_dialogue.js'
CUT = {f'{i:02d}' for i in range(2, 24)}
LONG = {'03': 1.6, '07': 1.4, '08': 1.9, '10': 1.5, '11': 1.6, '13': 1.5, '15': 1.7, '16': 1.8, '18': 1.7, '21': 2.0, '23': 1.8}
src = open(P).read()
t = 1.0
def probe(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
def fix(m):
    global t
    i = m.group(1); ln = probe(f'out/sh/audio/voices/{i}.wav')
    if i != '01': t += LONG.get(i, 1.3 if i in CUT else .7)
    at = t; t += ln
    return f"{{ id: '{i}', at: {at:.2f}, max: {ln + .25:.2f},"
src = re.sub(r"\{ id: '(\d+)', at: [\d.]+, max: [\d.]+,", fix, src)
open(P, 'w').write(src)
print(f'voice ends at {t:.2f} s')
