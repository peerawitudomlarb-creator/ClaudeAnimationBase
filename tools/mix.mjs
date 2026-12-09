// Prao: lay every voice clip on its shot, duck the music under the voices, and write the 180 s soundtrack.
//   node tools/mix.mjs            → out/audio/mix.wav, out/audio/timing.json, src/scenes/prao_talk.js (lip-flap spans)
// Each clip starts at its line's `at` (prao_dialogue.js). A clip longer than its slot is sped up (at most 15%);
// if it still doesn't fit, it's reported, so shorten the line or move `at`. Missing clips are skipped (music only).
import { createRequire } from 'node:module';
import { existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
const require = createRequire(import.meta.url);
const { DIALOGUE } = require('../src/scenes/prao_dialogue.js');
const DUR = 180, VO = 'out/audio/voices', MUSIC = 'out/audio/music.wav', OUT = 'out/audio/mix.wav';
if (!existsSync(MUSIC)) execFileSync('python3', ['tools/music.py', MUSIC], { stdio: 'inherit' });
const probe = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString();
const clips = [], timing = {}, warn = [];
for (const d of DIALOGUE) {
  const f = ['mp3', 'wav', 'm4a'].map(e => `${VO}/${d.id}.${e}`).find(existsSync);
  if (!f) continue;
  const len = probe(f), tempo = Math.min(1.15, Math.max(1, len / d.max)), real = len / tempo;
  if (real > d.max + .05) warn.push(`${d.id} (${d.who}) is ${real.toFixed(2)} s for a ${d.max} s slot: shorten it or move \`at\``);
  clips.push({ d, f, tempo }); timing[d.id] = { start: d.at, len: +real.toFixed(3), tempo: +tempo.toFixed(3) };
}
mkdirSync('out/audio', { recursive: true });
const inputs = ['-i', MUSIC], parts = [];
clips.forEach(({ d, f, tempo }, i) => {
  inputs.push('-i', f);
  const gain = d.who === 'narrator' ? 1.0 : d.who === 'friend' ? .85 : 1.1;
  parts.push(`[${i + 1}:a]aresample=44100,aformat=channel_layouts=stereo,atempo=${tempo.toFixed(3)},volume=${gain},adelay=${Math.round(d.at * 1000)}|${Math.round(d.at * 1000)}[v${i}]`);
});
let fc;
if (clips.length) {
  fc = [...parts,
    `${clips.map((_, i) => `[v${i}]`).join('')}amix=inputs=${clips.length}:normalize=0,apad=whole_dur=${DUR}[vox]`,
    `[vox]asplit=2[vk][vm]`,
    `[0:a]volume=0.9[mus]`, `[mus][vk]sidechaincompress=threshold=0.03:ratio=6:attack=60:release=600[duck]`,
    `[duck][vm]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,atrim=0:${DUR}[out]`].join(';');
} else fc = `[0:a]loudnorm=I=-16:TP=-1.5:LRA=11,atrim=0:${DUR}[out]`;
const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...inputs, '-filter_complex', fc, '-map', '[out]', '-ar', '44100', OUT], { stdio: 'inherit' });
if (r.status) process.exit(r.status);
writeFileSync('out/audio/timing.json', JSON.stringify(timing, null, 1));
const spans = clips.filter(c => c.d.who !== 'narrator').map(c => [c.d.who, c.d.at, +(c.d.at + timing[c.d.id].len).toFixed(2)]);
writeFileSync('src/scenes/prao_talk.js', `// Written by tools/mix.mjs from the real voice clips: [who, start, end] per spoken line. null = use the script slots.\nconst TALK_SPANS = ${spans.length ? JSON.stringify(spans) : 'null'};\n`);
console.log(`${OUT}: ${clips.length}/${DIALOGUE.length} voice clips + music`);
warn.forEach(w => console.log('  ! ' + w));
