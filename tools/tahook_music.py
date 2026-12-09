#!/usr/bin/env python3
"""Ta-Hook: the score. An original music-box waltz lullaby (3/4), synthesised from scratch (numpy only), 180 s at 70 bpm in F major.
Mood: the sleeping forest -> cold wind and the knock -> worries (minor) -> the night's basket -> the lullaby -> sleep.
    python3 tools/tahook_music.py [out/tahook/audio/music.wav]
"""
import sys, wave, numpy as np

SR, BPM, DUR = 44100, 70, 180.0
BEAT = 60 / BPM; BAR = 3 * BEAT                     # 0.857 s, 2.571 s (waltz)
N = int(SR * DUR)
out = np.zeros((N, 2))
rng = np.random.default_rng(11)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    sig = sig[: N - i] * gain
    out[i:i + len(sig), 0] += sig * np.sqrt((1 - pan) / 2)
    out[i:i + len(sig), 1] += sig * np.sqrt((1 + pan) / 2)

def bell(m, dur=1.6, bright=1.0):          # music box / celesta: a few partials, quick decay
    t = np.arange(int(SR * dur)) / SR; f = hz(m)
    s = np.sin(2 * np.pi * f * t) + .35 * bright * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3) + .18 * bright * np.sin(2 * np.pi * 4.2 * f * t) * np.exp(-t * 6)
    return s * np.exp(-t * 2.2) * np.minimum(1, t / .004)

def pad(ms, dur):                          # soft organ-ish pad: detuned sines, slow swell
    t = np.arange(int(SR * dur)) / SR; s = np.zeros_like(t)
    for m in ms:
        for d in (-.07, 0, .07):
            f = hz(m + d); s += np.sin(2 * np.pi * f * t) + .2 * np.sin(2 * np.pi * 2 * f * t)
    env = np.minimum(1, t / 1.0) * np.minimum(1, (dur - t) / 1.0)
    return s * env / (len(ms) * 3)

def bass(m, dur):
    t = np.arange(int(SR * dur)) / SR
    return np.sin(2 * np.pi * hz(m) * t) * np.minimum(1, t / .05) * np.exp(-t * .6)

CH = {   # root (MIDI, bass octave) and triad (pad octave)
    'F': (41, [60, 65, 69]), 'Dm': (38, [57, 62, 65]), 'Bb': (46, [58, 62, 65]), 'C': (48, [60, 64, 67]),
    'Gm': (43, [58, 62, 67]), 'Am': (45, [57, 60, 64]), 'A': (45, [57, 61, 64]), 'Csus': (48, [60, 65, 67]),
}
b = lambda s: int(round(s / BAR))
# sections (start s, end s, chords, pad, arp, melody?, bass, arp pattern)
SECTIONS = [
    (0, 35, ['F', 'Dm', 'Bb', 'C'], .5, .5, True, .45, 'waltz'),     # the forest sleeps, the orange window, warm milk
    (35, 53, ['Dm', 'Bb', 'Gm', 'A'], .45, .18, False, .4, 'sparse'), # cold wind, the knock, Jiw at the door
    (53, 73, ['Bb', 'F', 'Gm', 'C'], .5, .4, False, .45, 'waltz'),    # come in, the sigh, warm milk
    (73, 92, ['Dm', 'Am', 'Bb', 'A'], .45, .15, False, .4, 'sparse'), # the worries
    (92, 135, ['F', 'Am', 'Bb', 'Csus', 'F', 'Dm', 'Bb', 'C'], .5, .45, True, .45, 'waltz'),  # the blanket, the night's basket
    (135, 165, ['Bb', 'F', 'Gm', 'C'], .5, .35, True, .4, 'waltz'),   # the sip, the lullaby, asleep
    (165, 180, ['Bb', 'F', 'F', 'F'], .45, .2, False, .35, 'sparse'), # morning will come
]
THEME = [  # 4 waltz bars: (beat, midi, beats)
    [(0, 72, 1), (1, 77, 1), (2, 76, 1)],
    [(0, 74, 2), (2, 72, 1)],
    [(0, 70, 1), (1, 74, 1), (2, 72, 1)],
    [(0, 69, 3)],
]
for s0, s1, chords, pg, ag, mel, bg, pat in SECTIONS:
    b0, b1 = b(s0), b(s1)
    for bb in range(b0, b1):
        t0 = bb * BAR; name = chords[(bb - b0) % len(chords)]; root, tri = CH[name]
        add(pad(tri, BAR + 1.2), t0, .22 * pg, 0)
        add(bass(root, BAR), t0, .35 * bg)
        notes = [(0, 0), (1, 1), (2, 2), (2.5, 1)] if pat == 'waltz' else [(0, 0), (2, 2)]
        for beat, p in notes:
            m = (tri + [tri[0] + 12])[p] + 12
            add(bell(m, 1.6, .6), t0 + beat * BEAT + rng.normal(0, .004), .1 * ag * (1.1 if beat == 0 else .8), -.3 + .3 * beat)
        if mel and (bb - b0) >= 2:
            for beat, m, ln in THEME[(bb - b0) % 4]:
                add(bell(m, max(1.8, ln * BEAT + .9), .9), t0 + beat * BEAT, .19 if s0 != 135 else .23, .1)
# lonely notes over the cold and the worries
for t0, m in [(37.5, 77), (42.6, 74), (47.4, 72), (75.5, 74), (80.6, 72), (84.6, 69), (88.6, 70)]:
    add(bell(m, 2.6, .5), t0, .15, -.2)
# the night's basket appears (~108 s): a soft rising shimmer
for i, m in enumerate([77, 81, 84, 89, 93]):
    add(bell(m, 2.5, 1.0), 108.2 + i * .11, .1, -.5 + i * .25)
# the last chime
for i, m in enumerate([77, 81, 84, 89]):
    add(bell(m, 4, .8), 176.2 + i * .15, .15, 0)

# room: convolve with a short decaying noise tail
ir_t = np.arange(int(SR * 2.4)) / SR
for ch in range(2):
    ir = rng.normal(0, 1, len(ir_t)) * np.exp(-ir_t * 2.6); ir[:int(SR * .012)] = 0; ir /= np.sqrt((ir ** 2).sum()) * 3
    L = 1 << int(np.ceil(np.log2(N + len(ir))))
    wet = np.fft.irfft(np.fft.rfft(out[:, ch], L) * np.fft.rfft(ir, L), L)[:N]
    out[:, ch] = out[:, ch] * .8 + wet * .5
# fades and level
fade = np.ones(N); fi = int(SR * 2); fo = int(SR * 3.5)
fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo) ** 1.5
out *= fade[:, None]
out *= .5 / np.abs(out).max()
path = sys.argv[1] if len(sys.argv) > 1 else 'out/tahook/audio/music.wav'
import os; os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
with wave.open(path, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype('<i2').tobytes())
print(path, f'{DUR:.0f} s')
