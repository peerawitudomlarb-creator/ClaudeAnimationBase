#!/usr/bin/env python3
"""ทะเลที่หลงรักพระจันทร์: the score, and its ending song. An original waltz-lullaby in 3/4, 76 bpm, F major,
synthesised from scratch (numpy only), 180 s. Plucked harp, a music box, a warm string pad, the sea underneath,
and for the ending song a soft singing lead (a breathy flute-like voice with vibrato) carrying the full theme.
Sections follow the lines in src/scenes/moon_dialogue.js, so the score moves with the re-timed voice:
  day (playful) -> dusk, the lonely moon -> love and reaching (the theme, softly) -> giggling stars -> struggle (minor) ->
  sorrow and understanding -> stillness (almost nothing) -> she sees herself (the theme, tender) -> the moon bridge ->
  the ending song: the whole theme, 8 bars, under the last line and after it, final chord ringing out to 3:00.
    python3 tools/moon_music.py [out/moon/audio/music.wav]
"""
import sys, os, wave, json, subprocess, numpy as np

SR, BPM, DUR = 44100, 76, 180.0
BEAT = 60 / BPM; BAR = 3 * BEAT
N = int(SR * DUR)
out = np.zeros((N, 2))
rng = np.random.default_rng(31)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
D = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(require("./src/scenes/moon_dialogue.js").DIALOGUE))']))
AT = {d['id']: d['at'] for d in D}
VOICE_END = D[-1]['at'] + D[-1]['max']

def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i < 0: return
    sig = sig[: N - i] * gain
    out[i:i + len(sig), 0] += sig * np.sqrt((1 - pan) / 2)
    out[i:i + len(sig), 1] += sig * np.sqrt((1 + pan) / 2)

def harp(m, dur=2.0):
    t = np.arange(int(SR * dur)) / SR; f = hz(m); s = np.zeros_like(t)
    for k, a in [(1, 1), (2, .4), (3, .18), (4, .07)]:
        s += a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.6 + 1.6 * k))
    return s * np.minimum(1, t / .004)

def bell(m, dur=2.2, bright=1.0):
    t = np.arange(int(SR * dur)) / SR; f = hz(m)
    s = np.sin(2 * np.pi * f * t) + .35 * bright * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3) + .15 * bright * np.sin(2 * np.pi * 4.2 * f * t) * np.exp(-t * 6)
    return s * np.exp(-t * 1.7) * np.minimum(1, t / .004)

def pad(ms, dur):
    t = np.arange(int(SR * dur)) / SR; s = np.zeros_like(t)
    for m in ms:
        for d in (-.07, 0, .07):
            f = hz(m + d); s += np.sin(2 * np.pi * f * t) + .18 * np.sin(2 * np.pi * 2 * f * t) + .06 * np.sin(2 * np.pi * 3 * f * t)
    return s * np.minimum(1, t / 1.3) * np.minimum(1, (dur - t) / 1.3) / (len(ms) * 3)

def bass(m, dur):
    t = np.arange(int(SR * dur)) / SR
    return (np.sin(2 * np.pi * hz(m) * t) + .2 * np.sin(4 * np.pi * hz(m) * t)) * np.minimum(1, t / .05) * np.exp(-t * .7)

def lead(m, dur):   # the singing voice of the ending song: breathy, soft attack, gentle vibrato after a moment
    t = np.arange(int(SR * dur)) / SR
    vib = .0045 * np.minimum(1, t / .5) * np.sin(2 * np.pi * 5.2 * t)
    ph = 2 * np.pi * np.cumsum(hz(m) * (1 + vib)) / SR
    s = np.sin(ph) + .28 * np.sin(2 * ph) + .08 * np.sin(3 * ph)
    breath = np.convolve(rng.normal(0, 1, len(t)), np.ones(30) / 30, 'same') * .05
    env = np.minimum(1, t / .09) * np.minimum(1, (dur - t) / .25).clip(0) * (1 - .15 * t / dur)
    return (s + breath) * env

CH = {'F': (41, [65, 69, 72]), 'C': (36, [64, 67, 72]), 'Dm': (38, [62, 65, 69]), 'Bb': (34, [62, 65, 70]),
      'Am': (33, [64, 69, 72]), 'Gm': (31, [62, 67, 70]), 'A': (33, [61, 64, 69]), 'C7': (36, [64, 70, 72]), 'F/A': (33, [65, 69, 72])}
THEME = [  # 8 bars of 3/4: (beat, midi, beats)
    [(0, 69, 1), (1, 72, 1), (2, 77, 1)],
    [(0, 76, 2), (2, 74, 1)],
    [(0, 74, 1), (1, 72, 1), (2, 69, 1)],
    [(0, 70, 2), (2, 72, 1)],
    [(0, 69, 1), (1, 72, 1), (2, 77, 1)],
    [(0, 79, 2), (2, 77, 1)],
    [(0, 76, 1.5), (1.5, 74, .5), (2, 76, 1)],
    [(0, 77, 3)],
]
THEME_CH = ['F', 'C', 'Dm', 'Bb', 'F/A', 'Gm', 'C7', 'F']

# the ending song is laid on its own grid: the last bar (F) starts so it can ring out by 180 s
E_LAST = 176.3; E0 = E_LAST - 7 * BAR           # theme bar 1
E_INTRO = E0 - 2 * BAR                           # two bars of harp before the singing starts
OFF = E_INTRO % BAR                              # the whole score shares that bar grid
bar_at = lambda s: OFF + round((s - OFF) / BAR) * BAR

SECTIONS = [  # start, end, chords, pad, harp, theme-on-bell, bass, pattern
    (0, AT['05'] - .3, ['F', 'C', 'Dm', 'Bb'], .35, .6, False, .4, 'waltz'),           # the sea that never sits still
    (AT['05'] - .3, AT['09'] - .4, ['Dm', 'Bb', 'F', 'C'], .55, .3, False, .3, 'sparse'),  # dusk; the lonely moon
    (AT['09'] - .4, AT['12'] - .4, ['F', 'Am', 'Bb', 'C'], .5, .45, True, .35, 'waltz'),   # "เธอสวยจัง"; reaching up
    (AT['12'] - .4, AT['13'] - .4, ['Bb', 'C'], .35, .25, False, .2, 'sparse'),           # the stars giggle
    (AT['13'] - .4, AT['15'] - .4, ['Dm', 'Bb', 'Gm', 'A'], .5, .55, False, .5, 'drive'),  # harder and harder; shattered
    (AT['15'] - .4, AT['19'] - .4, ['Dm', 'Gm', 'Bb', 'A'], .55, .15, False, .35, 'low'),  # her sigh; he understands
    (AT['19'] - .4, AT['21'] - .4, ['F', 'F', 'Bb', 'F'], .4, 0, False, .0, 'none'),      # stillness: almost nothing
    (AT['21'] - .4, AT['24'] - .4, ['F', 'Bb', 'Dm', 'C'], .5, .3, True, .3, 'sparse'),   # she sees herself whole
    (AT['24'] - .4, E_INTRO, ['F', 'C', 'Dm', 'Bb'], .5, .5, True, .4, 'waltz'),          # the moon bridge, the full moon
]
for s0, s1, chords, pg, ag, mel, bg, pat in SECTIONS:
    t0 = bar_at(s0) if s0 > 0 else 0; k = 0
    while t0 < bar_at(s1) - .01:
        name = chords[k % len(chords)]; root, tri = CH[name]
        add(pad(tri, BAR + 1.5), t0, .2 * pg)
        if bg: add(bass(root, BAR * .95), t0, .36 * bg)
        notes = {'waltz': [(0, 0), (1, 1), (1.5, 2), (2, 3)], 'sparse': [(0, 0), (1.5, 2)], 'low': [(0, 0)],
                 'drive': [(0, 0), (.5, 1), (1, 2), (1.5, 3), (2, 2), (2.5, 1)], 'none': []}[pat]
        for beat, p in notes:
            add(harp((tri + [tri[0] + 12])[p], 2.0), t0 + beat * BEAT + rng.normal(0, .005), .17 * ag * (1.1 if beat == 0 else .85), -.35 + .25 * beat)
        if mel and k >= 2:
            for beat, m, ln in THEME[(k - 2) % 8]:
                add(bell(m + 12, max(2.0, ln * BEAT + 1.0), .8), t0 + beat * BEAT, .12, .2)
        t0 += BAR; k += 1
# stillness: one held F, very quiet; lonely notes in the sorrow
add(pad([53, 60, 65], AT['21'] - AT['19']), AT['19'] - .4, .07)
for t0, m in [(AT['15'] + 1, 77), (AT['16'], 74), (AT['17'] + .5, 72), (AT['18'] + 1, 70), (AT['07'] + .5, 81), (AT['08'] + 2, 79)]:
    add(bell(m, 3.0, .5), t0, .12, -.25)
# the moon rises: a slow rising shimmer; the stars giggle: little twinkles; her reflection shatters: a falling shimmer
for i, m in enumerate([77, 81, 84, 89]): add(bell(m, 3.0, .8), AT['06'] - .2 + i * .35, .08, -.4 + i * .25)
for i in range(10): add(bell([89, 93, 96, 91, 98][i % 5], 1.2, 1.0), AT['12'] - .3 + i * .42 + rng.normal(0, .05), .07, rng.uniform(-.7, .7))
for i, m in enumerate([96, 93, 89, 86, 84, 81, 77, 74]): add(bell(m, 2.0, 1.0), AT['14'] + 2.5 + i * .11, .08, .6 - i * .17)
for i, m in enumerate([77, 81, 84, 89, 93]): add(bell(m, 3.5, .9), AT['21'] + 1.5 + i * .22, .09, -.5 + i * .25)   # she sees herself

# ---------- the ending song ----------
FMAJ = sorted({(5 + x) % 12 for x in [0, 2, 4, 5, 7, 9, 11]})
def third_below(m):
    for d in range(3, 5):
        if (m - d) % 12 in FMAJ and d in (3, 4): return m - d
    return m - 3
for k in range(10):
    t0 = E_INTRO + k * BAR
    if k < 2: name = ['F', 'Bb'][k]
    else: name = THEME_CH[k - 2]
    root, tri = CH[name]
    last = k == 9
    add(pad(tri + [tri[0] + 12], BAR + (3.5 if last else 1.5)), t0, .2 if k >= 2 else .15)
    add(bass(root, BAR * (1.6 if last else .95)), t0, .3)
    arp = [(0, 0), (.5, 1), (1, 2), (1.5, 3), (2, 2), (2.5, 1)] if not last else [(0, 0), (.33, 1), (.66, 2), (1, 3)]
    for beat, p in arp:
        add(harp((tri + [tri[0] + 12])[p], 2.4), t0 + beat * BEAT + rng.normal(0, .004), .11, -.4 + .25 * beat)
    if k >= 2:
        for beat, m, ln in THEME[k - 2]:
            dur = ln * BEAT + (2.8 if last else .15)
            add(lead(m, dur), t0 + beat * BEAT, .16, -.05)
            add(bell(m + 12, max(2.0, ln * BEAT + 1.0), .6), t0 + beat * BEAT, .07, .3)
        if k >= 6:   # the second half: a counter-line a sixth below, like a second voice joining in
            for beat, m, ln in THEME[k - 2]:
                add(lead(third_below(m), ln * BEAT + (2.8 if last else .15)), t0 + beat * BEAT, .1, .3)
for i, m in enumerate([77, 81, 84, 89, 93]): add(bell(m, 4.0, .8), E_LAST + .4 + i * .18, .1, -.3 + i * .15)   # the last chime

# the sea: filtered noise, breathing; lively by day, then calmer, almost still when Khram stops
noise = rng.normal(0, 1, N); kk = np.exp(-np.arange(400) / 80.0); kk /= kk.sum()
sea = np.convolve(noise, kk, mode='same'); tt = np.arange(N) / SR
swell = .55 + .45 * np.sin(2 * np.pi * tt / 7.0) ** 2
place = np.interp(tt, [0, AT['05'], AT['07'], AT['13'], AT['15'], AT['19'], AT['19'] + 3, AT['24'], 180], [1, 1, .6, .7, 1, .9, .15, .3, .4])
sea *= swell * place * .05
out[:, 0] += sea; out[:, 1] += np.roll(sea, 900)
# room
ir_t = np.arange(int(SR * 2.6)) / SR
for ch in range(2):
    ir = rng.normal(0, 1, len(ir_t)) * np.exp(-ir_t * 2.4); ir[:int(SR * .014)] = 0; ir /= np.sqrt((ir ** 2).sum()) * 3
    L = 1 << int(np.ceil(np.log2(N + len(ir))))
    wet = np.fft.irfft(np.fft.rfft(out[:, ch], L) * np.fft.rfft(ir, L), L)[:N]
    out[:, ch] = out[:, ch] * .8 + wet * .5
fade = np.ones(N); fi = int(SR * 2); fo = int(SR * 2.0)
fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo) ** 1.5
out *= fade[:, None]; out *= .5 / np.abs(out).max()
path = sys.argv[1] if len(sys.argv) > 1 else 'out/moon/audio/music.wav'
os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
with wave.open(path, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes())
print(path, f'{DUR:.0f} s; ending song {E_INTRO:.1f}-180 (theme from {E0:.1f}), voice ends {VOICE_END:.1f}')
