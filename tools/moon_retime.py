#!/usr/bin/env python3
"""ทะเลที่หลงรักพระจันทร์: place every line from the real recording (out/moon/audio/voices/NN.wav) with short gaps,
so the voice ends early enough to leave room for the ending song. Rewrites at/max in src/scenes/moon_dialogue.js.
Gaps: 0.4 s inside a shot, 0.75 s at a cut (the shot opens .5 s before its first line), longer before the turning points."""
import re, subprocess
P = 'src/scenes/moon_dialogue.js'
CUT = {'02', '04', '05', '07', '08', '09', '10', '11', '12', '13', '14', '15', '17', '19', '21', '22', '23', '24', '26', '27', '28'}
LONG = {'05': 1.1, '07': 1.1, '19': 1.5, '21': 1.0, '28': 1.3}
src = open(P).read()
t = 1.0
def probe(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
def fix(m):
    global t
    i = m.group(1); ln = probe(f'out/moon/audio/voices/{i}.wav')
    if i != '01': t += LONG.get(i, .75 if i in CUT else .4)
    at = t; t += ln
    return f"{{ id: '{i}', at: {at:.2f}, max: {ln + .25:.2f},"
src = re.sub(r"\{ id: '(\d+)', at: [\d.]+, max: [\d.]+,", fix, src)
open(P, 'w').write(src)
print(f'voice ends at {t:.2f} s')
