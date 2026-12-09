#!/usr/bin/env python3
"""Prao: the score. An original music-box lullaby, synthesised from scratch (numpy only), 180 s at 80 bpm in D major.
It follows the film's mood: warm dusk -> lonely -> dark fog -> a swell as Prao lights up -> hopeful -> resolve.
    python3 tools/music.py [out/audio/music.wav]
"""
import sys, wave, numpy as np

SR, BPM, DUR = 44100, 80, 180.0
BEAT = 60 / BPM; BAR = 4 * BEAT                     # 0.75 s, 3 s
N = int(SR * DUR)
out = np.zeros((N, 2))
rng = np.random.default_rng(7)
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
    'D': (50, [62, 66, 69]), 'Bm': (47, [59, 62, 66]), 'G': (43, [55, 59, 62]), 'A': (45, [57, 61, 64]),
    'Em': (40, [55, 59, 64]), 'F#m': (42, [54, 57, 61]), 'C': (48, [60, 64, 67]), 'Asus': (45, [57, 62, 64]),
}
# sections: (first bar, last bar exclusive, chords looped, pad gain, arp gain, melody?, bass gain)
SECTIONS = [
    (0, 14, ['D', 'Bm', 'G', 'A'], .5, .55, True, .5),      # 0-42 s   the valley, warm
    (14, 25, ['Bm', 'G', 'D', 'A'], .45, .3, False, .4),    # 42-75 s  alone, the moon
    (25, 41, ['Em', 'Bm', 'C', 'Bm'], .5, .12, False, .45),  # 75-123 s fog, the lost snail
    (41, 46, ['Asus', 'Asus', 'A', 'A', 'A'], .6, .4, False, .5),   # 123-138 s the deep breath -> light
    (46, 57, ['D', 'A', 'Bm', 'G'], .55, .6, True, .55),    # 138-171 s the moss path, home
    (57, 60, ['G', 'D', 'D'], .5, .3, False, .45),          # 171-180 s resolve
]
THEME = [  # 4 bars: (beat, midi, beats)
    [(0, 78, 1), (1, 81, 1), (2, 83, .5), (2.5, 81, .5), (3, 78, 1)],
    [(0, 74, 1), (1, 76, 1), (2, 78, 2)],
    [(0, 79, 1), (1, 78, .5), (1.5, 76, .5), (2, 74, 1), (3, 71, 1)],
    [(0, 73, 1.5), (1.5, 74, .5), (2, 76, 2)],
]
for b0, b1, chords, pg, ag, mel, bg in SECTIONS:
    for b in range(b0, b1):
        t0 = b * BAR; name = chords[(b - b0) % len(chords)]; root, tri = CH[name]
        k = (b - b0) / max(1, b1 - b0 - 1)
        if b0 == 41: pg2, ag2 = pg * (.6 + .6 * k), ag * (.4 + 1.2 * k)        # the swell into the light
        else: pg2, ag2 = pg, ag
        add(pad(tri, BAR + 1.2), t0, .22 * pg2, 0)
        add(bass(root, BAR), t0, .35 * bg)
        if ag2 > 0:   # music-box arpeggio in eighths, an octave up
            pat = [0, 1, 2, 3, 2, 1, 2, 1] if b0 != 25 else [0, None, None, 2, None, None, 1, None]
            for i, p in enumerate(pat):
                if p is None: continue
                m = (tri + [tri[0] + 12])[p] + 12
                add(bell(m, 1.4, .7), t0 + i * BEAT / 2 + rng.normal(0, .004), .1 * ag2 * (1.1 if i % 2 == 0 else .8), (-.4 + .8 * (i / 7)))
        if mel and (b - b0) >= (4 if b0 == 0 else 0):
            for beat, m, ln in THEME[(b - b0) % 4]:
                add(bell(m, max(1.6, ln * BEAT + .8), 1.0), t0 + beat * BEAT, .2, .1)
# lonely single notes over the dark sections
for t0, m in [(46.5, 78), (52.5, 76), (58.5, 74), (64.5, 71), (79.5, 71), (88.5, 74), (97.5, 71), (106.5, 69), (115.5, 71), (119.5, 73)]:
    add(bell(m, 2.4, .5), t0, .16, -.2)
# the bloom of light (~133.3 s): a rising shimmer
for i, m in enumerate([74, 78, 81, 86, 90, 93, 98]):
    add(bell(m, 2.5, 1.2), 132.6 + i * .09, .12, -.6 + i * .2)
# the last chime, as the iris closes on his light
for i, m in enumerate([86, 90, 93]):
    add(bell(m, 4, .9), 177.6 + i * .12, .16, 0)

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
path = sys.argv[1] if len(sys.argv) > 1 else 'out/audio/music.wav'
import os; os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
with wave.open(path, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype('<i2').tobytes())
print(path, f'{DUR:.0f} s')
