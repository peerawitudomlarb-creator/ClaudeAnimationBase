#!/usr/bin/env python3
"""เจ้าขายาว: place every line from the real recording (out/ll/audio/voices/NN.wav) with short gaps,
so the voice ends early enough to leave room for the ending song. Rewrites at/max in src/scenes/ll_dialogue.js.
Gaps: 0.7 s inside a shot, 1.3 s at a cut, longer before the scary beats."""
import re, subprocess
P = 'src/scenes/ll_dialogue.js'
CUT = {'02','03','04','07','08','09','10','11','12','13','14','15','16','17','18','19','20','21','22','23'}
LONG = {'07': 1.6, '09': 2.0, '10': 1.9, '12': 1.9, '13': 1.8, '16': 1.9, '19': 2.2, '20': 1.6, '23': 2.4}
src = open(P).read()
t = 1.0
def probe(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
def fix(m):
    global t
    i = m.group(1); ln = probe(f'out/ll/audio/voices/{i}.wav')
    if i != '01': t += LONG.get(i, 1.3 if i in CUT else .7)
    at = t; t += ln
    return f"{{ id: '{i}', at: {at:.2f}, max: {ln + .25:.2f},"
src = re.sub(r"\{ id: '(\d+)', at: [\d.]+, max: [\d.]+,", fix, src)
open(P, 'w').write(src)
print(f'voice ends at {t:.2f} s')
