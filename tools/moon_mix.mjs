// ทะเลที่หลงรักพระจันทร์: lay the recorded lines on the film, duck the music under them, write the 180 s soundtrack.
//   node tools/moon_mix.mjs → out/moon/audio/mix.wav, out/moon/audio/timing.json, src/scenes/moon_talk.js (lip flap)
// A line starts at its `at` (moon_dialogue.js), or right after the line before it if that one is still talking.
// A clip that would run into the next line (or past 179.4 s) is sped up, at most 12%.
import { createRequire } from 'node:module';
import { existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
const require = createRequire(import.meta.url);
const { DIALOGUE } = require('../src/scenes/moon_dialogue.js');
const DUR = 180, A = 'out/moon/audio', VO = `${A}/voices`, MUSIC = `${A}/music.wav`, OUT = `${A}/mix.wav`;
if (!existsSync(MUSIC)) execFileSync('python3', ['tools/moon_music.py', MUSIC], { stdio: 'inherit' });
const probe = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString();
const clips = [], timing = {}, warn = [];
let prev = 0;
DIALOGUE.forEach((d, i) => {
  const f = ['wav', 'mp3', 'm4a'].map(e => `${VO}/${d.id}.${e}`).find(existsSync);
  if (!f) return;
  const len = probe(f), at = Math.max(d.at, prev + .35);
  const limit = (DIALOGUE[i + 1] ? DIALOGUE[i + 1].at - .3 : DUR - .6) - at;
  const tempo = Math.min(1.12, Math.max(1, len / limit)), real = len / tempo;
  if (real > limit + .05) warn.push(`${d.id} runs ${(real - limit).toFixed(2)} s into the next line`);
  prev = at + real;
  clips.push({ d, f, tempo, at }); timing[d.id] = { start: +at.toFixed(3), len: +real.toFixed(3), tempo: +tempo.toFixed(3) };
});
mkdirSync(A, { recursive: true });
const VEND = Math.max(...clips.map(c => c.at + timing[c.d.id].len));   // the ending song plays on its own after this: bring it down to sit with the rest
const inputs = ['-i', MUSIC], parts = [];
clips.forEach(({ d, f, tempo, at }, i) => {
  inputs.push('-i', f);
  const ms = Math.round(at * 1000);
  parts.push(`[${i + 1}:a]aresample=44100,aformat=channel_layouts=stereo,atempo=${tempo.toFixed(3)},adelay=${ms}|${ms}[v${i}]`);
});
const fc = [...parts,
  `${clips.map((_, i) => `[v${i}]`).join('')}amix=inputs=${clips.length}:normalize=0,apad=whole_dur=${DUR}[vox]`,
  `[vox]asplit=2[vk][vm]`,
  `[0:a]volume='0.8-0.32*min(1,max(0,(t-${(VEND+.3).toFixed(2)})/3))':eval=frame[mus]`, `[mus][vk]sidechaincompress=threshold=0.03:ratio=5:attack=80:release=700[duck]`,
  `[duck][vm]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,atrim=0:${DUR}[out]`].join(';');
const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...inputs, '-filter_complex', fc, '-map', '[out]', '-ar', '44100', OUT], { stdio: 'inherit' });
if (r.status) process.exit(r.status);
writeFileSync(`${A}/timing.json`, JSON.stringify(timing, null, 1));
const spans = clips.filter(c => c.d.who !== 'narrator').map(c => [c.d.who, +c.at.toFixed(2), +(c.at + timing[c.d.id].len).toFixed(2)]);
writeFileSync('src/scenes/moon_talk.js', `// Written by tools/moon_mix.mjs from the real voice clips: [who, start, end] per spoken line. null = use the script slots.\nconst TALK_SPANS = ${JSON.stringify(spans)};\n`);
console.log(`${OUT}: ${clips.length}/${DIALOGUE.length} lines + music`); warn.forEach(w => console.log('  ! ' + w));
console.log(Object.entries(timing).filter(([, v]) => v.tempo > 1).map(([k, v]) => `${k} x${v.tempo}`).join(' '));
