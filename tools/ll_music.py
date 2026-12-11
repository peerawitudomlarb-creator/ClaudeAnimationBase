#!/usr/bin/env python3
"""เจ้าขายาว: the score, the sound effects and the ending song, synthesised from scratch (numpy only), 180 s.
A music-box lullaby in A minor, 3/4, 84 bpm, over rain and wind. Sections and effects follow the lines in
src/scenes/ll_dialogue.js, so everything moves with the re-timed voice:
  rainy night, Mom's warning (music box) -> midnight chime -> the wind stops, a heartbeat -> scratching, the creaking
  door -> the long shadow (low drone) -> sniffing, heavy footsteps -> cold breath, the whisper -> held breath ->
  circling footsteps, it goes back -> relief (music box) -> the toe! (rising drone) -> "found you!" -> "แฮ่!" stinger
  -> the ending song: a cheeky spooky lullaby, 8 bars, the last bar ringing out to 3:00.
    python3 tools/ll_music.py [out/ll/audio/music.wav]
"""
import sys, os, wave, json, subprocess, numpy as np

SR, BPM, DUR = 44100, 84, 180.0
BEAT = 60 / BPM; BAR = 3 * BEAT
N = int(SR * DUR)
out = np.zeros((N, 2))
rng = np.random.default_rng(7)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
D = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(require("./src/scenes/ll_dialogue.js").DIALOGUE))']))
AT = {d['id']: d['at'] for d in D}
EN = {d['id']: d['at'] + d['max'] - .25 for d in D}
VOICE_END = EN[D[-1]['id']]

def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i < 0: return
    sig = sig[: N - i] * gain
    out[i:i + len(sig), 0] += sig * np.sqrt((1 - pan) / 2)
    out[i:i + len(sig), 1] += sig * np.sqrt((1 + pan) / 2)

def band(sig, lo, hi):
    F = np.fft.rfft(sig); f = np.fft.rfftfreq(len(sig), 1 / SR)
    F *= np.clip((f - lo * .7) / (lo * .3 + 1e-9), 0, 1) * np.clip((hi * 1.4 - f) / (hi * .4), 0, 1)
    return np.fft.irfft(F, len(sig))

def tt(dur): return np.arange(int(SR * dur)) / SR

def box(m, dur=2.0):   # music box tine
    t = tt(dur); f = hz(m)
    s = np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t * 8) + .12 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 14)
    return s * np.exp(-t * 2.2) * np.minimum(1, t / .002)

def bell(m, dur=3.0, bright=1.0):
    t = tt(dur); f = hz(m)
    s = np.sin(2 * np.pi * f * t) + .5 * bright * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 2) + .25 * bright * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 4)
    return s * np.exp(-t * 1.1) * np.minimum(1, t / .003)

def pad(ms, dur, att=1.3):
    t = tt(dur); s = np.zeros_like(t)
    for m in ms:
        for d in (-.08, 0, .08):
            f = hz(m + d); s += np.sin(2 * np.pi * f * t) + .2 * np.sin(2 * np.pi * 2 * f * t)
    return s * np.minimum(1, t / att) * np.minimum(1, (dur - t) / att).clip(0) / (len(ms) * 3)

def bass(m, dur):
    t = tt(dur)
    return (np.sin(2 * np.pi * hz(m) * t) + .2 * np.sin(4 * np.pi * hz(m) * t)) * np.minimum(1, t / .05) * np.exp(-t * .8)

def lead(m, dur):   # the ending song's voice: a soft, slightly wobbly whistle
    t = tt(dur)
    vib = .006 * np.minimum(1, t / .4) * np.sin(2 * np.pi * 5.6 * t)
    ph = 2 * np.pi * np.cumsum(hz(m) * (1 + vib)) / SR
    s = np.sin(ph) + .22 * np.sin(2 * ph) + .06 * np.sin(3 * ph)
    breath = np.convolve(rng.normal(0, 1, len(t)), np.ones(30) / 30, 'same') * .05
    return (s + breath) * np.minimum(1, t / .08) * np.minimum(1, (dur - t) / .2).clip(0)

# ---------- sound effects ----------
def thump(f0=60, dur=.35):
    t = tt(dur); ph = 2 * np.pi * np.cumsum(f0 * (1 + 1.5 * np.exp(-t * 30))) / SR
    return np.sin(ph) * np.exp(-t * 14) * np.minimum(1, t / .003)

def heartbeat(t0, t1, period=.85, g=.5):
    t = t0
    while t < t1:
        add(thump(55), t, g); add(thump(50), t + .22, g * .7); t += period

def step(t0, g=.45, pan=0.0):   # a heavy, slow footstep on a wooden floor
    add(thump(70, .5), t0, g, pan)
    add(band(rng.normal(0, 1, int(SR * .12)), 150, 1500) * np.exp(-tt(.12) * 40), t0, g * .25, pan)

def scratch(t0, dur=.45, g=.3, pan=.5):   # long nails on wood: rough, ratcheting noise
    t = tt(dur); s = band(rng.normal(0, 1, len(t)), 1800, 6000)
    s *= (.5 + .5 * np.sign(np.sin(2 * np.pi * 34 * t))) * np.sin(np.pi * t / dur) ** .5
    add(s, t0, g, pan)

def creak(t0, dur=1.4, g=.22, pan=.5):   # the wardrobe door: a slow, wobbling squeak
    t = tt(dur); f = 330 - 110 * t / dur + 25 * np.sin(2 * np.pi * 3.1 * t) + 12 * rng.normal(0, 1, len(t)).cumsum() / np.sqrt(len(t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum(np.sin(k * ph) / k for k in range(1, 9)) * (.6 + .4 * np.abs(np.sin(2 * np.pi * 13 * t)))
    add(s * np.sin(np.pi * t / dur) ** .6, t0, g, pan)

def sniff(t0, g=.25, pan=0.0):
    t = tt(.2); s = band(rng.normal(0, 1, len(t)), 900, 5000) * (t / .2) ** 1.5 * np.minimum(1, (.2 - t) / .02)
    add(s, t0, g, pan)

def breath(t0, dur=2.2, g=.35, pan=0.0):   # cold, slow exhale
    t = tt(dur); s = band(rng.normal(0, 1, len(t)), 200, 1400) * np.sin(np.pi * t / dur) ** 2
    add(s, t0, g, pan)

def drone(t0, dur, ms, g=.3, rise=0.0):
    t = tt(dur); s = np.zeros_like(t)
    for m in ms:
        for d in (-.12, 0, .12):
            ph = 2 * np.pi * np.cumsum(hz(m + d) * (1 + rise * t / dur)) / SR
            s += np.sin(ph) + .3 * np.sin(2 * ph) + .15 * np.sin(3 * ph)
    s *= np.minimum(1, t / 2.5) * np.minimum(1, (dur - t) / .6).clip(0) / (len(ms) * 3)
    add(s, t0, g)

def stinger(t0, g=1.0):   # "แฮ่!": a boom, a shriek of strings, a burst of air
    t = tt(3.0); ph = 2 * np.pi * np.cumsum(90 * np.exp(-t * 1.5) + 32) / SR
    add(np.sin(ph) * np.exp(-t * 1.4) * np.minimum(1, t / .002), t0, .9 * g)
    s = np.zeros_like(t)
    for m in (69, 70, 75, 76, 82):
        ph = 2 * np.pi * np.cumsum(hz(m) * (1 + .01 * np.sin(2 * np.pi * 7 * t))) / SR
        s += sum(np.sin(k * ph) / k for k in range(1, 7))
    add(s * np.exp(-t * 2.2) * np.minimum(1, t / .01) / 5, t0, .28 * g)
    add(band(rng.normal(0, 1, len(t)), 300, 8000) * np.exp(-t * 6), t0, .35 * g)

CH = {'Am': (33, [57, 60, 64]), 'Dm': (38, [57, 62, 65]), 'E': (40, [56, 59, 64]), 'F': (41, [57, 60, 65]),
      'A': (33, [57, 61, 64]), 'G': (43, [55, 59, 62]), 'C': (36, [55, 60, 64]), 'E7': (40, [56, 62, 64])}
THEME = [  # 8 bars of 3/4: (beat, midi, beats)
    [(0, 76, 1), (1, 72, 1), (2, 69, 1)],
    [(0, 74, 2), (2, 77, 1)],
    [(0, 76, 1), (1, 71, 1), (2, 68, 1)],
    [(0, 69, 3)],
    [(0, 72, 1), (1, 77, 1), (2, 81, 1)],
    [(0, 79, 1.5), (1.5, 77, .5), (2, 74, 1)],
    [(0, 76, 1), (1, 74, 1), (2, 71, 1)],
    [(0, 69, 3)],
]
THEME_CH = ['Am', 'Dm', 'E', 'Am', 'F', 'Dm', 'E7', 'A']   # the last chord turns major: a wink

E_LAST = 176.3; E0 = E_LAST - 7 * BAR            # theme bar 1
E_INTRO = E0 - BAR                                # one bar of music box first
OFF = E_INTRO % BAR
bar_at = lambda s: OFF + round((s - OFF) / BAR) * BAR

SECTIONS = [  # start, end, chords, pad, box, theme-on-box, bass, pattern
    (0, AT['04'] - .4, ['Am', 'F', 'Dm', 'E'], .45, .55, True, .3, 'lull'),          # rain; Panpan under the blanket
    (AT['04'] - .4, AT['07'] - .4, ['Am', 'Dm', 'Am', 'E'], .4, .45, False, .25, 'sparse'),  # Mom's warning
    (AT['07'] - .4, AT['09'] - .4, ['F', 'C', 'Dm', 'E'], .35, .5, True, .2, 'lull'),   # "a story to scare kids"; staring up
    (AT['19'] - .4, AT['20'] - .4, ['Am', 'F', 'C', 'E'], .35, .35, False, .15, 'sparse'),  # relief... almost
]
for s0, s1, chords, pg, bg_, mel, bg, pat in SECTIONS:
    t0 = bar_at(s0) if s0 > 0 else 0; k = 0
    while t0 < bar_at(s1) - .01:
        root, tri = CH[chords[k % len(chords)]]
        add(pad(tri, BAR + 1.5), t0, .18 * pg)
        if bg: add(bass(root, BAR * .95), t0, .32 * bg)
        notes = {'lull': [(0, 0), (1, 1), (2, 2)], 'sparse': [(0, 0), (2, 2)]}[pat]
        for beat, p in notes:
            add(box((tri + [tri[0] + 12])[p] + 12, 1.8), t0 + beat * BEAT + rng.normal(0, .006), .1 * bg_, -.3 + .3 * beat)
        if mel and k >= 1:
            for beat, m, ln in THEME[(k - 1) % 8]:
                add(box(m + 12, max(1.8, ln * BEAT + .8)), t0 + beat * BEAT, .07, .25)
        t0 += BAR; k += 1

# midnight: the clock answers the narrator, then strokes on into the silence
for i, t in enumerate([EN['09'] + .15, EN['09'] + .95, EN['09'] + 1.75]):
    add(bell(52 - (i % 2) * 4, 4.0, .7), t, .3 * (1 - .2 * i), -.3)
# the cold: the wind is gone; a heartbeat; low drones under the creature
heartbeat(AT['10'] + 4.5, AT['11'] + 2.0, .85, .45)
drone(AT['10'] + 1.0, AT['11'] - AT['10'], [45, 52], .22)
for i in range(4): scratch(AT['11'] + 3.4 + i * .55, .4, .3, .55)
for i in range(3): scratch(EN['11'] + .15 + i * .5, .38, .25, .6)
drone(AT['11'], AT['12'] - AT['11'] + .5, [44, 51], .2)
creak(AT['12'] + .5, 1.6, .16, .55); creak(EN['12'] - .3, 1.8, .24, .5)
drone(AT['13'] - .3, AT['15'] - AT['13'] + .4, [33, 40, 46], .4)
add(bell(95, 3.0, 1.0), AT['13'] + 4.6, .06, .3); add(bell(96, 3.0, 1.0), AT['13'] + 4.75, .06, -.3)   # the eyes light up
for i in range(4): sniff(AT['14'] + .05 + i * .42 + (.25 if i >= 2 else 0), .28, .2 * (i - 1.5))
for i in range(5): step(AT['14'] + 4.0 + i * .75, .5, .4 - .15 * i)
breath(AT['15'] + 2.4, 2.4, .35, -.1); breath(EN['15'] + .2, 2.0, .3, -.1)
drone(AT['15'], AT['17'] - AT['15'], [33, 39], .3)
heartbeat(AT['17'] + .3, AT['18'] + .2, .62, .5)   # holding his breath: the heart races
for i in range(12): step(AT['18'] + .6 + i * .62, .38, float(np.sin(i / 12 * 4 * np.pi)) * .7)   # two rounds of the bed
for i in range(3): step(EN['18'] + .2 + i * .8, .3 * (1 - .3 * i), .6)
drone(AT['20'], AT['21'] - AT['20'], [45, 46, 52], .35, rise=.04)
for i in range(4): step(AT['20'] + 3.2 + i * 1.1, .25, .3)
heartbeat(AT['20'] + 5.5, AT['21'], .5, .45)
stinger(AT['21'] - .05, .45)
drone(AT['21'] + .5, EN['22'] - AT['21'] + .2, [33, 34, 40], .3)
stinger(AT['23'] - .02, 1.0)

# ---------- the ending song ----------
for k in range(9):
    t0 = E_INTRO + k * BAR
    name = 'Am' if k == 0 else THEME_CH[k - 1]
    root, tri = CH[name]; last = k == 8
    add(pad(tri + [tri[0] + 12], BAR + (3.5 if last else 1.5)), t0, .17)
    add(bass(root, BAR * (1.6 if last else .95)), t0, .3)
    for beat in ([0, 1, 2] if not last else [0]):   # a tiptoeing pizzicato bass line: the creature walking off
        add(box(root + 24, 1.0), t0 + beat * BEAT, .12, -.2)
    arp = [(0, 0), (.5, 1), (1, 2), (1.5, 3), (2, 2), (2.5, 1)] if not last else [(0, 0), (.33, 1), (.66, 2), (1, 3)]
    for beat, p in arp:
        add(box((tri + [tri[0] + 12])[p] + 12, 1.8), t0 + beat * BEAT + rng.normal(0, .004), .07, -.4 + .25 * beat)
    if k >= 1:
        for beat, m, ln in THEME[k - 1]:
            dur = ln * BEAT + (2.8 if last else .12)
            add(lead(m, dur), t0 + beat * BEAT, .15, -.05)
            add(box(m + 12, max(1.8, ln * BEAT + .8)), t0 + beat * BEAT, .06, .3)
for i, m in enumerate([81, 85, 88, 93]): add(bell(m, 4.0, .6), E_LAST + .5 + i * .2, .07, -.3 + i * .2)
step(E_LAST + 1.6, .2, .7); step(E_LAST + 2.4, .12, .8)   # far away, it walks on to the next house

# rain all through (lighter at the end); wind until midnight, then nothing
tt_ = np.arange(N) / SR
noise = rng.normal(0, 1, N)
rain = band(noise, 2500, 9000) * np.interp(tt_, [0, AT['10'], AT['10'] + 2, AT['19'], E_INTRO, 180], [1, 1, .55, .7, .8, .6]) * .03
drops = np.zeros(N)
for t in np.sort(rng.uniform(0, 180, 1400)): i = int(t * SR); drops[i:i + 60] += rng.uniform(.3, 1) * np.exp(-np.arange(min(60, N - i)) / 9)
drops = band(drops, 1500, 7000) * .08
wind = band(rng.normal(0, 1, N), 120, 700) * (.5 + .5 * np.sin(2 * np.pi * tt_ / 9.0) ** 2) * np.interp(tt_, [0, AT['10'], AT['10'] + 1.2, 180], [1, 1, 0, 0]) * .09
out[:, 0] += rain + drops + wind; out[:, 1] += np.roll(rain, 700) + np.roll(drops, 1300) + np.roll(wind, 2000)
# room
ir_t = np.arange(int(SR * 2.2)) / SR
for ch in range(2):
    ir = rng.normal(0, 1, len(ir_t)) * np.exp(-ir_t * 2.8); ir[:int(SR * .012)] = 0; ir /= np.sqrt((ir ** 2).sum()) * 3
    L = 1 << int(np.ceil(np.log2(N + len(ir))))
    wet = np.fft.irfft(np.fft.rfft(out[:, ch], L) * np.fft.rfft(ir, L), L)[:N]
    out[:, ch] = out[:, ch] * .85 + wet * .4
fade = np.ones(N); fi = int(SR * 1.5); fo = int(SR * 2.0)
fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo) ** 1.5
out *= fade[:, None]; out *= .3 / np.percentile(np.abs(out), 99.9); out = np.tanh(out * 1.6) / 1.6   # the stinger is allowed to hit hard
path = sys.argv[1] if len(sys.argv) > 1 else 'out/ll/audio/music.wav'
os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
with wave.open(path, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes())
print(path, f'{DUR:.0f} s; ending song {E_INTRO:.1f}-180 (theme from {E0:.1f}), voice ends {VOICE_END:.1f}')
