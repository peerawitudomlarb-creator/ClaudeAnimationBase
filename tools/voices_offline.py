# Prao: generate every voice line OFFLINE (no API key) with the MMS-Thai VITS model via sherpa-onnx.
#   pip install sherpa-onnx soundfile
#   model: https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-mms-tha.tar.bz2 → tools/tts_model/
#   python3 tools/voices_offline.py            → out/audio/voices/<id>.wav   (then node tools/mix.mjs)
# One base voice; each character gets its own pitch / speed / tone so they sound different.
# Note: MMS models are CC-BY-NC 4.0 (non-commercial). Use ElevenLabs/Google (tools/voices.mjs) for commercial use.
import json, os, re, subprocess, sys, numpy as np, soundfile as sf, sherpa_onnx
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = os.path.join(ROOT, 'tools/tts_model/')
OUT = os.path.join(ROOT, 'out/audio/voices'); os.makedirs(OUT, exist_ok=True)
DIALOGUE = json.loads(subprocess.check_output(['node', '-e',
  "process.stdout.write(JSON.stringify(require(process.argv[1]).DIALOGUE))", os.path.join(ROOT, 'src/scenes/prao_dialogue.js')]))
# pitch in semitones, speed (model), extra ffmpeg tone filter
VOICE = {
  'narrator': dict(pitch=-1, speed=.88, tone='equalizer=f=180:t=q:w=1:g=2'),
  'prao':     dict(pitch=4,  speed=.95, tone='highpass=f=120'),
  'snail':    dict(pitch=2,  speed=.85, tone='vibrato=f=5:d=0.12'),
  'leader':   dict(pitch=-3, speed=.95, tone='equalizer=f=150:t=q:w=1:g=3'),
  'friend':   dict(pitch=6,  speed=1.05, tone='highpass=f=150'),
}
def norm(s):
  s = s.replace('ำ', 'ํา')
  for w in ['เพื่อน', 'ใคร', 'อื่น', 'เบา', 'อุ่น', 'เล็ก']: s = s.replace(w + 'ๆ', w + ' ' + w)
  return s.replace('ๆ', '')
def phrases(text):   # split at pauses; '...' gets a longer gap
  out = []
  for chunk in re.split(r'(\.\.\.|…|!|\?| )', text):
    if chunk is None: continue
    if chunk in ('...', '…'): out.append(('gap', .38))
    elif chunk in ('!', '?'): out.append(('gap', .22))
    elif chunk == ' ': out.append(('gap', .16))
    elif chunk.strip(): out.append(('say', norm(chunk.strip())))
  return out
cfg = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
  vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=M + 'model.onnx', tokens=M + 'tokens.txt'), num_threads=4))
tts = sherpa_onnx.OfflineTts(cfg)
only = next((a.split('=')[1].split(',') for a in sys.argv if a.startswith('--only=')), None)
for d in DIALOGUE:
  if only and d['id'] not in only: continue
  v = VOICE[d['who']]; speed, gapk = v['speed'], 1.0
  for _ in range(4):   # auto-fit: speak a bit faster / tighter until the clip fits its slot (mix may add <=15% more)
    sr = 16000; buf = [np.zeros(int(.08 * sr), np.float32)]
    for kind, x in phrases(d['text']):
      if kind == 'gap':
        if len(buf) > 1: buf.append(np.zeros(int(x * gapk * sr), np.float32))
      else:
        a = tts.generate(x, sid=0, speed=speed); sr = a.sample_rate
        buf.append(np.array(a.samples, np.float32))
    while len(buf) > 1 and not buf[-1].any(): buf.pop()
    buf.append(np.zeros(int(.12 * sr), np.float32))
    ratio = sum(map(len, buf)) / sr / (d['max'] * 1.08)
    if ratio <= 1: break
    speed *= min(ratio * 1.03, 1.25); gapk *= .8
  raw = os.path.join(OUT, d['id'] + '.raw.wav'); sf.write(raw, np.concatenate(buf), sr)
  out = os.path.join(OUT, d['id'] + '.wav')
  af = f"rubberband=pitch={2 ** (v['pitch'] / 12):.4f}:formant=preserved,{v['tone']},aresample=44100,loudnorm=I=-18:TP=-2"
  subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', af, out], check=True); os.remove(raw)
  print(d['id'], d['who'], d['text'][:30])
