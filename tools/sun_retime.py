#!/usr/bin/env python3
"""ตะวันกับโลกน้อย: place every line from the real recording (out/sun/audio/voices/NN.wav) with short gaps,
so the voice ends early enough to leave room for the ending song. Rewrites at/max in src/scenes/sun_dialogue.js.
Gaps: 0.7 s inside a shot, 1.3 s at a cut, longer before the scary beats."""
import re, subprocess
P = 'src/scenes/sun_dialogue.js'
CUT = {f'{i:02d}' for i in range(2, 24)}
LONG = {'06': 1.7, '08': 1.8, '12': 1.8, '13': 1.6, '14': 1.6, '16': 1.7, '18': 1.7, '20': 1.8, '22': 2.2, '23': 1.8}
src = open(P).read()
t = 1.0
def probe(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
def fix(m):
    global t
    i = m.group(1); ln = probe(f'out/sun/audio/voices/{i}.wav')
    if i != '01': t += LONG.get(i, 1.3 if i in CUT else .7)
    at = t; t += ln
    return f"{{ id: '{i}', at: {at:.2f}, max: {ln + .25:.2f},"
src = re.sub(r"\{ id: '(\d+)', at: [\d.]+, max: [\d.]+,", fix, src)
open(P, 'w').write(src)
print(f'voice ends at {t:.2f} s')
