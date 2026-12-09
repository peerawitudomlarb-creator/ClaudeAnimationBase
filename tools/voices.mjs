// Prao: generate EVERY voice line in one go, from src/scenes/prao_dialogue.js → out/audio/voices/<id>.mp3
//
//   ElevenLabs (best Thai, recommended):  ELEVENLABS_API_KEY=xxxx node tools/voices.mjs
//   Google Cloud TTS (th-TH voices):      GOOGLE_TTS_API_KEY=xxxx node tools/voices.mjs --engine=google
//   Options: --only=10,11 (redo some lines)   --force (overwrite existing clips)
// Voices per character are in tools/voices.config.json (made on first run; edit the voice ids there).
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { DIALOGUE } = require('../src/scenes/prao_dialogue.js');
const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const engine = args.engine || 'elevenlabs', OUT = 'out/audio/voices', CFG = 'tools/voices.config.json';

const DEFAULTS = {
  elevenlabs: {
    model: 'eleven_v3',   // Thai-capable; eleven_multilingual_v2 / eleven_flash_v2_5 also work if your plan lacks v3
    // Pick voices in ElevenLabs → Voices (Voice Library, filter Thai), copy each Voice ID here.
    voices: {
      narrator: { id: 'PUT_NARRATOR_VOICE_ID', stability: .55, style: .25, speed: .95 },
      prao: { id: 'PUT_PRAO_VOICE_ID', stability: .4, style: .45, speed: 1.0 },
      snail: { id: 'PUT_SNAIL_VOICE_ID', stability: .4, style: .5, speed: .95 },
      leader: { id: 'PUT_LEADER_VOICE_ID', stability: .45, style: .4, speed: 1.05 },
      friend: { id: 'PUT_FRIEND_VOICE_ID', stability: .4, style: .5, speed: 1.1 },
    },
  },
  google: {   // th-TH voices; pitch/rate make the characters different
    voices: {
      narrator: { name: 'th-TH-Neural2-C', pitch: -2, rate: .92 },
      prao: { name: 'th-TH-Neural2-C', pitch: 5, rate: 1.0 },
      snail: { name: 'th-TH-Standard-A', pitch: 3, rate: .9 },
      leader: { name: 'th-TH-Standard-A', pitch: -1, rate: 1.05 },
      friend: { name: 'th-TH-Standard-A', pitch: 7, rate: 1.1 },
    },
  },
};
if (!existsSync(CFG)) { writeFileSync(CFG, JSON.stringify(DEFAULTS, null, 2)); console.log('wrote', CFG, '(edit the voice ids, then run again)'); }
const cfg = JSON.parse(readFileSync(CFG, 'utf8'))[engine];
if (!cfg) { console.error('unknown engine', engine); process.exit(1); }

async function elevenlabs(d) {
  const key = process.env.ELEVENLABS_API_KEY; if (!key) throw new Error('set ELEVENLABS_API_KEY');
  const v = cfg.voices[d.who]; if (!v || v.id.startsWith('PUT_')) throw new Error(`no ElevenLabs voice id for "${d.who}" in ${CFG}`);
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${v.id}?output_format=mp3_44100_128`, {
    method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: d.text, model_id: cfg.model, language_code: 'th',
      voice_settings: { stability: v.stability, similarity_boost: .8, style: v.style, speed: v.speed } }),
  });
  if (!r.ok) throw new Error(`ElevenLabs ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return Buffer.from(await r.arrayBuffer());
}
async function google(d) {
  const key = process.env.GOOGLE_TTS_API_KEY; if (!key) throw new Error('set GOOGLE_TTS_API_KEY');
  const v = cfg.voices[d.who];
  const r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
    method: 'POST', headers: { 'X-Goog-Api-Key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ input: { text: d.text }, voice: { languageCode: 'th-TH', name: v.name },
      audioConfig: { audioEncoding: 'MP3', pitch: v.pitch, speakingRate: v.rate, sampleRateHertz: 44100 } }),
  });
  if (!r.ok) throw new Error(`Google TTS ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return Buffer.from((await r.json()).audioContent, 'base64');
}

mkdirSync(OUT, { recursive: true });
const only = args.only ? String(args.only).split(',') : null;
let made = 0, failed = 0;
for (const d of DIALOGUE) {
  if (only && !only.includes(d.id)) continue;
  const f = `${OUT}/${d.id}.mp3`;
  if (existsSync(f) && !args.force) { console.log(d.id, 'exists, skip'); continue; }
  for (let tryN = 1; tryN <= 3; tryN++) {
    try { writeFileSync(f, await (engine === 'google' ? google(d) : elevenlabs(d))); console.log(d.id, d.who.padEnd(8), d.text); made++; break; }
    catch (e) { if (tryN === 3 || /voice id|set [A-Z_]+/.test(e.message)) { console.error(d.id, 'FAILED:', e.message); failed++; if (/voice id|set [A-Z_]+/.test(e.message)) process.exit(1); break; } await new Promise(r => setTimeout(r, 1500 * tryN)); }
  }
}
console.log(`${made} clips made, ${failed} failed → ${OUT}. Next: node tools/mix.mjs`);
