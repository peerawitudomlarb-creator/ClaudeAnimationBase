#!/usr/bin/env python3
"""เงาใจดี: the score, the sound effects and the ending song, synthesised from scratch (numpy only), 180 s.
A lullaby waltz in C major, 3/4, 80 bpm (harp, bells, a string pad) for the night; D minor with drums and a plucked
ostinato for the fight. Sections and effects follow src/scenes/sh_dialogue.js, so everything moves with the voice:
  night lullaby -> Glare flashes in (sly pizzicato, a zap) -> the fight (drums: the boom on the cloak, beams, the swarm) ->
  the blaze (a rising roar) -> the shadow grows (deep, hopeful) -> the sparkles fly home -> sorry, gentle ->
  the night-light (the lullaby returns) -> the ending song: the lullaby, 8 bars, ringing out to 3:00.
    python3 tools/sh_music.py [out/sh/audio/music.wav]
"""
import sys, os, wave, json, subprocess, numpy as np

SR, BPM, DUR = 44100, 80, 180.0
BEAT = 60 / BPM; BAR = 3 * BEAT
N = int(SR * DUR)
out = np.zeros((N, 2))
rng = np.random.default_rng(11)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
D = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(require("./src/scenes/sh_dialogue.js").DIALOGUE))']))
AT = {d['id']: d['at'] for d in D}
EN = {d['id']: d['at'] + d['max'] - .25 for d in D}
VOICE_END = EN[D[-1]['id']]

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

def tt(dur): return np.arange(int(SR * dur)) / SR
def band(sig, lo, hi):
    F = np.fft.rfft(sig); f = np.fft.rfftfreq(len(sig), 1 / SR)
    F *= np.clip((f - lo * .7) / (lo * .3 + 1e-9), 0, 1) * np.clip((hi * 1.4 - f) / (hi * .4), 0, 1)
    return np.fft.irfft(F, len(sig))
def pluck(m, dur=.5):   # pizzicato: short and round
    t = tt(dur); f = hz(m)
    return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t) * np.exp(-t * 20)) * np.exp(-t * 9) * np.minimum(1, t / .003)

# ---------- sound effects ----------
def whoosh(t0, dur=1.4, g=.35, pan0=.8, pan1=-.6):
    t = tt(dur); s = rng.normal(0, 1, len(t)); env = np.sin(np.pi * t / dur) ** 2
    lo = band(s, 300, 1200); hi = band(s, 1500, 6000)
    sig = lo * env * (1 - t / dur) + hi * env * (t / dur)
    for k in range(4):   # pan by quarters
        a, b = int(len(t) * k / 4), int(len(t) * (k + 1) / 4); add(sig[a:b], t0 + a / SR, g, pan0 + (pan1 - pan0) * (k + .5) / 4)
def hiss(t0, dur=2.5, g=.22):
    t = tt(dur); add(band(rng.normal(0, 1, len(t)), 3000, 9000) * np.minimum(1, t / .4) * np.minimum(1, (dur - t) / .6).clip(0) * (.7 + .3 * np.sin(2 * np.pi * 6 * t)), t0, g)
def zip_away(t0, g=.3):
    t = tt(.7); ph = 2 * np.pi * np.cumsum(500 + 1800 * t / .7) / SR
    add(np.sin(ph) * np.exp(-t * 4) * .6 + band(rng.normal(0, 1, len(t)), 2000, 7000) * np.exp(-t * 5) * .5, t0, g, .5)
def bubbles(t0, dur=2.5, g=.25):
    for i in range(int(dur * 9)):
        t = tt(.08); f = rng.uniform(300, 900); ph = 2 * np.pi * np.cumsum(f * (1 + 2 * t / .08)) / SR
        add(np.sin(ph) * np.sin(np.pi * t / .08), t0 + rng.uniform(0, dur), g * rng.uniform(.4, 1), rng.uniform(-.5, .5))
def ice(t0, g=.12):
    for i, m in enumerate([96, 100, 103, 108, 103]): add(bell(m, 1.5, 1.0), t0 + i * .09, g, .3 - .15 * i)
def chirp(t0, g=.08, pan=0):   # a little bird
    for k in range(2):
        t = tt(.09); ph = 2 * np.pi * np.cumsum(3000 + 1500 * np.sin(np.pi * t / .09)) / SR
        add(np.sin(ph) * np.sin(np.pi * t / .09), t0 + k * .13, g, pan)
def shimmer(t0, ms, g=.08, step=.22):
    for i, m in enumerate(ms): add(bell(m, 3.0, .8), t0 + i * step, g, -.5 + i / max(1, len(ms) - 1))

def kick(t0, g=.5, f0=120, f1=42, pan=0):
    t = tt(.5); ph = 2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * 18)) / SR
    add(np.sin(ph) * np.exp(-t * 7) + band(rng.normal(0, 1, len(t)), 800, 3000) * np.exp(-t * 60) * .3, t0, g, pan)
def tom(t0, m=45, g=.3, pan=0):
    t = tt(.4); f = hz(m); ph = 2 * np.pi * np.cumsum(f * (1 + .5 * np.exp(-t * 25))) / SR
    add(np.sin(ph) * np.exp(-t * 9), t0, g, pan)
def boom(t0, g=.7):   # the crash on the cloak
    kick(t0, g, 150, 32); t = tt(2.2)
    add(band(rng.normal(0, 1, len(t)), 60, 600) * np.exp(-t * 2.2), t0, g * .5)
    add(band(rng.normal(0, 1, len(t)), 2000, 9000) * np.exp(-t * 5), t0, g * .25, .2)
    for i in range(10): add(bell(rng.integers(88, 101), 1.2, 1), t0 + .1 + rng.uniform(0, 1.2), .05, rng.uniform(-.8, .8))
def zap(t0, g=.18, pan=0):   # a beam: "ฉิว"
    t = tt(.45); ph = 2 * np.pi * np.cumsum(2600 * np.exp(-t * 6) + 300) / SR
    add((np.sin(ph) + .3 * np.sign(np.sin(ph))) * np.exp(-t * 6) * np.minimum(1, t / .005), t0, g, pan)
def roar(t0, dur, g=.3):   # the blaze: noise and a pad swelling up
    t = tt(dur); env = (t / dur) ** 2 * np.minimum(1, (dur - t) / .3).clip(0)
    add(band(rng.normal(0, 1, len(t)), 300, 6000) * env, t0, g)
    add(pad([74, 78, 81, 86], dur) * env * 3, t0, g * .5)

CH = {'C': (36, [64, 67, 72]), 'G': (31, [62, 67, 71]), 'Am': (33, [64, 69, 72]), 'F': (29, [65, 69, 72]), 'Dm': (38, [62, 65, 69]),
      'E': (40, [64, 68, 71]), 'G7': (31, [65, 67, 71]), 'A': (33, [64, 69, 73]), 'Bb': (34, [65, 70, 74]), 'Gm': (31, [62, 67, 70])}
THEME = [  # 8 bars of 3/4: (beat, midi, beats) - a rocking lullaby
    [(0, 67, 1), (1, 72, 1), (2, 71, 1)],
    [(0, 69, 2), (2, 67, 1)],
    [(0, 65, 1), (1, 67, 1), (2, 69, 1)],
    [(0, 67, 3)],
    [(0, 67, 1), (1, 72, 1), (2, 74, 1)],
    [(0, 76, 1.5), (1.5, 74, .5), (2, 72, 1)],
    [(0, 71, 1), (1, 69, 1), (2, 71, 1)],
    [(0, 72, 3)],
]
THEME_CH = ['C', 'F', 'F', 'C', 'C', 'Am', 'G', 'C']

E_LAST = 177.0; E0 = E_LAST - 7 * BAR; E_INTRO = E0 - BAR
OFF = E_INTRO % BAR
bar_at = lambda s: OFF + round((s - OFF) / BAR) * BAR

SECTIONS = [  # start, end, chords, pad, harp, theme-on-bell, bass, pattern
    (0, AT['03'] - .4, ['C', 'Am', 'F', 'G'], .45, .5, True, .3, 'waltz'),              # the night, Nil on guard
    (AT['03'] - .4, AT['07'] - .4, ['Dm', 'Bb', 'Gm', 'A'], .4, 0, False, .3, 'pizz'),   # Glare flashes in, steals sparkle
    (AT['07'] - .4, AT['15'] - .4, ['Dm', 'Bb', 'C', 'A'], .3, 0, False, .4, 'drive'),   # the fight
    (AT['15'] - .4, AT['16'] - .4, ['Dm', 'A'], .2, 0, False, .3, 'low'),                # the blaze
    (AT['16'] - .4, AT['19'] - .4, ['Bb', 'F', 'C', 'Dm'], .55, .3, False, .35, 'sparse'), # the shadow grows, the wrap
    (AT['19'] - .4, AT['21'] - .4, ['Gm', 'C', 'F', 'Dm'], .5, .3, False, .25, 'sparse'), # sorry; "shine for them"
    (AT['21'] - .4, E_INTRO, ['C', 'Am', 'F', 'G'], .5, .5, True, .3, 'waltz'),          # the night-light
]
for s0, s1, chords, pg, ag, mel, bg, pat in SECTIONS:
    t0 = bar_at(s0) if s0 > 0 else 0; k = 0
    while t0 < bar_at(s1) - .01:
        root, tri = CH[chords[k % len(chords)]]
        add(pad(tri, BAR + 1.5), t0, .2 * pg)
        if bg: add(bass(root, BAR * .95), t0, .34 * bg)
        if pat == 'pizz':
            for beat, p in [(0, 0), (1, 2), (2, 1), (2.5, 3)]:
                add(pluck((tri + [tri[0] + 12])[p], .5), t0 + beat * BEAT, .2, -.3 + .2 * beat)
        elif pat == 'drive':
            for beat in (0, 1, 2): kick(t0 + beat * BEAT, .32 if beat == 0 else .2)
            tom(t0 + 2.5 * BEAT, 47, .22, .3); tom(t0 + 2.75 * BEAT, 43, .22, -.3)
            for i in range(6): add(pluck((tri + [tri[0] + 12])[[0, 2, 1, 3, 2, 1][i]], .35), t0 + i * BEAT / 2, .16, -.4 + .16 * i)
        else:
            notes = {'waltz': [(0, 0), (1, 1), (1.5, 2), (2, 3)], 'sparse': [(0, 0), (1.5, 2)], 'low': [(0, 0)]}[pat]
            for beat, p in notes:
                add(harp((tri + [tri[0] + 12])[p], 2.0), t0 + beat * BEAT + rng.normal(0, .005), .17 * ag * (1.1 if beat == 0 else .85), -.35 + .25 * beat)
        if mel and k >= 2:
            for beat, m, ln in THEME[(k - 2) % 8]:
                add(bell(m + 12, max(2.0, ln * BEAT + 1.0), .8), t0 + beat * BEAT, .11, .2)
        t0 += BAR; k += 1

# effects (shot n of sh_board.js starts at AT[n] - .5)
shimmer(.8, [72, 76, 79, 84], .05, .6)                              # the lights go out; two star eyes open
zap(AT['03'] + 1.6, .14, .6); shimmer(AT['03'] + 1.7, [91, 96, 100], .07, .08)   # a flash at the window
shimmer(AT['05'] + 1.0, [100, 96, 91, 88, 84, 79, 76], .06, .3)     # sparkles drained away, falling
whoosh(AT['07'] - .5, 1.0, .4, -.8, .3)                             # Nil bursts in
whoosh(AT['08'] - .5, 2.0, .3, .8, 0); boom(AT['08'] + 1.7, .75)    # Glare smashes into the cloak
for i, dt in enumerate([1.0, 1.9, 2.6, 3.4, 4.2]): zap(AT['10'] + dt, .16, .4 - .2 * i)   # ฉิว! ฉิว!
whoosh(AT['10'] + 1.4, 1.2, .25, -.5, .5)
for i in range(18): zap(AT['11'] + .3 + i * .25, .05, rng.uniform(-.9, .9))               # a hundred little fire-orbs
for i in range(4): whoosh(AT['13'] + .8 + i * 1.9, 1.0, .18, -.6 + .4 * i, .6 - .4 * i)    # the shadow stretches
roar(AT['14'] + 1.0, AT['15'] + 2.5 - AT['14'] - 1.0, .26)          # he blazes until the room is white
add(pad([38, 45, 50], EN['16'] - AT['16'] + 1.0) * 3, AT['16'] - .4, .12)   # the shadow grows, deep
shimmer(AT['18'] + 2.0, [76, 79, 84, 88, 91, 96, 100], .07, .45)    # the sparkles fly home
shimmer(AT['21'] + .6, [84, 88, 91], .06, .3)                       # a little lamp lights up
shimmer(AT['22'] + 2.5, [79, 84, 88], .05, .4)

# ---------- the ending song ----------
for k in range(9):
    t0 = E_INTRO + k * BAR
    name = 'C' if k == 0 else THEME_CH[k - 1]
    root, tri = CH[name]; last = k == 8
    add(pad(tri + [tri[0] + 12], BAR + (3.5 if last else 1.5)), t0, .19)
    add(bass(root, BAR * (1.6 if last else .95)), t0, .3)
    arp = [(0, 0), (.5, 1), (1, 2), (1.5, 3), (2, 2), (2.5, 1)] if not last else [(0, 0), (.33, 1), (.66, 2), (1, 3)]
    for beat, p in arp:
        add(harp((tri + [tri[0] + 12])[p], 2.4), t0 + beat * BEAT + rng.normal(0, .004), .1, -.4 + .25 * beat)
    if k >= 1:
        for beat, m, ln in THEME[k - 1]:
            dur = ln * BEAT + (2.8 if last else .15)
            add(lead(m, dur), t0 + beat * BEAT, .16, -.05)
            add(bell(m + 12, max(2.0, ln * BEAT + 1.0), .6), t0 + beat * BEAT, .06, .3)
        if k >= 5:
            for beat, m, ln in THEME[k - 1]:
                add(lead(m - (4 if (m % 12) in (4, 9, 11) else 3), ln * BEAT + (2.8 if last else .15)), t0 + beat * BEAT, .09, .3)
shimmer(E_LAST + .4, [84, 88, 91, 96, 100], .09, .18)

# the night: a soft hum and a few crickets far away, outside the fight
tt_ = np.arange(N) / SR
hum = band(rng.normal(0, 1, N), 80, 500) * (.6 + .4 * np.sin(2 * np.pi * tt_ / 11) ** 2) * .03
out[:, 0] += hum; out[:, 1] += np.roll(hum, 1500)
for t0 in list(np.arange(2, AT['03'], 1.7)) + list(np.arange(AT['21'], E_INTRO, 1.9)):
    for k in range(3):
        t = tt(.03); add(np.sin(2 * np.pi * 4300 * t) * np.sin(np.pi * t / .03), t0 + k * .06, .02, .7)
ir_t = np.arange(int(SR * 2.8)) / SR
for ch in range(2):
    ir = rng.normal(0, 1, len(ir_t)) * np.exp(-ir_t * 2.2); ir[:int(SR * .014)] = 0; ir /= np.sqrt((ir ** 2).sum()) * 3
    L = 1 << int(np.ceil(np.log2(N + len(ir))))
    wet = np.fft.irfft(np.fft.rfft(out[:, ch], L) * np.fft.rfft(ir, L), L)[:N]
    out[:, ch] = out[:, ch] * .8 + wet * .5
fade = np.ones(N); fi = int(SR * 2); fo = int(SR * 2.0)
fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo) ** 1.5
out *= fade[:, None]; out *= .5 / np.abs(out).max()
path = sys.argv[1] if len(sys.argv) > 1 else 'out/sh/audio/music.wav'
os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
with wave.open(path, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes())
print(path, f'{DUR:.0f} s; ending song {E_INTRO:.1f}-180 (theme from {E0:.1f}), voice ends {VOICE_END:.1f}')
