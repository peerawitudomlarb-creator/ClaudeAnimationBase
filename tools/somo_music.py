#!/usr/bin/env python3
"""ส้มโอกับถ่าน: the score. An original seaside lullaby in 4/4, 76 bpm, D major, synthesised from scratch (numpy only), 180 s.
A soft plucked guitar/marimba, a music-box melody, a warm pad, and the sea breathing underneath.
Mood follows the story: the village at dusk -> the children run (minor) -> night and the falling star (sparkle) ->
the dark forest (sparse, low) -> the idea and the walk back (hope) -> the lighthouse and the leap (build, shimmer) ->
morning -> the bright star and the ending (the theme, warm).
    python3 tools/somo_music.py [out/somo/audio/music.wav]
"""
import sys, os, wave, numpy as np

SR, BPM, DUR = 44100, 76, 180.0
BEAT = 60 / BPM; BAR = 4 * BEAT
N = int(SR * DUR)
out = np.zeros((N, 2))
rng = np.random.default_rng(23)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i < 0: return
    sig = sig[: N - i] * gain
    out[i:i + len(sig), 0] += sig * np.sqrt((1 - pan) / 2)
    out[i:i + len(sig), 1] += sig * np.sqrt((1 + pan) / 2)

def pluck(m, dur=1.4):                    # nylon guitar / marimba: Karplus-Strong-ish via decaying harmonics
    t = np.arange(int(SR * dur)) / SR; f = hz(m); s = np.zeros_like(t)
    for k, a in [(1, 1), (2, .45), (3, .22), (4, .1)]:
        s += a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (2.5 + 2.2 * k))
    return s * np.minimum(1, t / .003)

def bell(m, dur=1.8, bright=1.0):
    t = np.arange(int(SR * dur)) / SR; f = hz(m)
    s = np.sin(2 * np.pi * f * t) + .35 * bright * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3) + .15 * bright * np.sin(2 * np.pi * 4.2 * f * t) * np.exp(-t * 6)
    return s * np.exp(-t * 2.0) * np.minimum(1, t / .004)

def pad(ms, dur):
    t = np.arange(int(SR * dur)) / SR; s = np.zeros_like(t)
    for m in ms:
        for d in (-.06, 0, .06):
            f = hz(m + d); s += np.sin(2 * np.pi * f * t) + .15 * np.sin(2 * np.pi * 2 * f * t)
    return s * np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.2) / (len(ms) * 3)

def bass(m, dur):
    t = np.arange(int(SR * dur)) / SR
    return np.sin(2 * np.pi * hz(m) * t) * np.minimum(1, t / .04) * np.exp(-t * .9)

CH = {'D': (38, [62, 66, 69]), 'Bm': (35, [59, 62, 66]), 'G': (43, [62, 67, 71]), 'A': (45, [61, 64, 69]),
      'Em': (40, [59, 64, 67]), 'F#m': (42, [61, 66, 69]), 'Asus': (45, [62, 64, 69]), 'Gm': (43, [62, 67, 70])}
b = lambda s: int(round(s / BAR))
SECTIONS = [  # start, end, chords, pad, pluck, melody, bass, pattern
    (0, 31, ['D', 'Bm', 'G', 'A'], .45, .55, True, .45, 'rock'),       # the village, Som-O, Than on the roof
    (31, 57, ['Bm', 'G', 'Em', 'F#m'], .45, .35, False, .4, 'sparse'), # the children run / "I'm used to it" / the fish
    (57, 77, ['G', 'D', 'Em', 'A'], .5, .3, False, .35, 'sparse'),     # night on the roof, the falling star, "let's go"
    (77, 108, ['Bm', 'Em', 'Bm', 'F#m'], .5, .12, False, .45, 'low'),  # the dark forest, the crying star
    (108, 124, ['G', 'D', 'Em', 'Asus'], .5, .4, False, .45, 'rock'),  # the lighthouse! the walk back
    (124, 148, ['G', 'A', 'Bm', 'D', 'G', 'A', 'D', 'D'], .55, .55, True, .5, 'rock'),  # the climb, the leap, home
    (148, 180, ['D', 'Bm', 'G', 'A'], .45, .5, True, .4, 'rock'),      # morning, the bright star, the ending
]
THEME = [  # 4 bars: (beat, midi, beats)
    [(0, 74, 1), (1, 76, 1), (2, 78, 2)],
    [(0, 78, 1), (1, 76, 1), (2, 74, 1), (3, 71, 1)],
    [(0, 71, 1.5), (1.5, 74, .5), (2, 76, 2)],
    [(0, 73, 3), (3, 69, 1)],
]
for s0, s1, chords, pg, ag, mel, bg, pat in SECTIONS:
    b0, b1 = b(s0), b(s1)
    for bb in range(b0, b1):
        t0 = bb * BAR; name = chords[(bb - b0) % len(chords)]; root, tri = CH[name]
        add(pad(tri, BAR + 1.4), t0, .2 * pg, 0)
        add(bass(root, BAR * .9), t0, .38 * bg)
        if pat == 'low': add(bass(root, BAR), t0 + 2 * BEAT, .25 * bg)
        notes = {'rock': [(0, 0), (1, 1), (1.5, 2), (2, 3), (3, 1), (3.5, 2)], 'sparse': [(0, 0), (2, 2), (3, 1)], 'low': [(0, 0), (3, 2)]}[pat]
        for beat, p in notes:
            m = (tri + [tri[0] + 12])[p]
            add(pluck(m, 1.4), t0 + beat * BEAT + rng.normal(0, .005), .16 * ag * (1.1 if beat == 0 else .85), -.35 + .2 * beat)
        if mel and (bb - b0) >= 2:
            for beat, m, ln in THEME[(bb - b0) % 4]:
                add(bell(m, max(1.8, ln * BEAT + .9), .9), t0 + beat * BEAT, .17, .15)
# lonely notes: the children run, the dark forest
for t0, m in [(38, 74), (44, 71), (50, 73), (80, 71), (86, 69), (92, 66), (98, 73), (103, 71)]:
    add(bell(m, 2.8, .5), t0, .14, -.2)
# the falling star (~63.5 s): a falling shimmer; the star goes home (~140 s): a rising shimmer
for i, m in enumerate([93, 90, 86, 83, 78, 74]): add(bell(m, 2.0, 1.0), 63.6 + i * .12, .09, .5 - i * .2)
for i, m in enumerate([74, 78, 81, 86, 90, 93, 98]): add(bell(m, 2.6, 1.0), 139.8 + i * .13, .1, -.5 + i * .17)
for i, m in enumerate([74, 78, 81, 86]): add(bell(m, 4.5, .8), 176.0 + i * .16, .15, 0)   # the last chime
# the sea: filtered noise, breathing slowly (quieter in the forest)
noise = rng.normal(0, 1, N); k = np.exp(-np.arange(400) / 80.0); k /= k.sum()
sea = np.convolve(noise, k, mode='same'); tt = np.arange(N) / SR
swell = .55 + .45 * np.sin(2 * np.pi * tt / 7.5) ** 2
place = np.interp(tt, [0, 75, 80, 112, 118, 180], [1, 1, .25, .25, .8, 1])
sea *= swell * place * .05
out[:, 0] += sea; out[:, 1] += np.roll(sea, 900)
# room
ir_t = np.arange(int(SR * 2.2)) / SR
for ch in range(2):
    ir = rng.normal(0, 1, len(ir_t)) * np.exp(-ir_t * 2.8); ir[:int(SR * .012)] = 0; ir /= np.sqrt((ir ** 2).sum()) * 3
    L = 1 << int(np.ceil(np.log2(N + len(ir))))
    wet = np.fft.irfft(np.fft.rfft(out[:, ch], L) * np.fft.rfft(ir, L), L)[:N]
    out[:, ch] = out[:, ch] * .8 + wet * .45
fade = np.ones(N); fi = int(SR * 2); fo = int(SR * 3.5)
fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo) ** 1.5
out *= fade[:, None]; out *= .5 / np.abs(out).max()
path = sys.argv[1] if len(sys.argv) > 1 else 'out/somo/audio/music.wav'
os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
with wave.open(path, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes())
print(path, f'{DUR:.0f} s')
