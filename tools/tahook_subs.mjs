// Ta-Hook: Thai subtitles + the title card for the vertical (1080×1920) film, burned in by tools/tahook_finish.mjs.
//   node tools/tahook_subs.mjs [out/tahook/audio/tahook.ass]
// Timing comes from out/tahook/audio/timing.json (the real clips) once tools/tahook_mix.mjs has run, else from the script.
import { createRequire } from 'node:module';
import { writeFileSync, existsSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const require = createRequire(import.meta.url);
const { DIALOGUE } = require('../src/scenes/tahook_dialogue.js');
const out = process.argv[2] || 'out/tahook/audio/tahook.ass';
const real = existsSync('out/tahook/audio/timing.json') ? JSON.parse(readFileSync('out/tahook/audio/timing.json', 'utf8')) : {};
const ts = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = (s % 60).toFixed(2).padStart(5, '0'); return `${h}:${String(m).padStart(2, '0')}:${x}`; };
const STYLE = { narrator: 'Narr', owl: 'Owl', squirrel: 'Jiw' };
const NAME = { owl: 'ตาฮูก', squirrel: 'เจ้าจิ๋ว' };
// colours are &HBBGGRR. Subtitles sit above the Reels/Shorts caption area (MarginV 420).
let ass = `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Narr,Itim,56,&H00F4F1EA,&H000000FF,&H00283A52,&H64000000,0,0,0,0,100,100,0,0,1,3.6,1.6,2,90,90,420,1
Style: Owl,Itim,58,&H0080D0FF,&H000000FF,&H00283A52,&H64000000,0,0,0,0,100,100,0,0,1,3.8,1.6,2,90,90,420,1
Style: Jiw,Itim,58,&H00A8C8FF,&H000000FF,&H00283A52,&H64000000,0,0,0,0,100,100,0,0,1,3.8,1.6,2,90,90,420,1
Style: Title,Mali,170,&H0070C8FF,&H000000FF,&H00283A52,&H50000000,1,0,0,0,100,100,4,0,1,7,3,8,60,60,250,1
Style: TitleSub,Mali,74,&H00F4F1EA,&H000000FF,&H00283A52,&H50000000,1,0,0,0,100,100,2,0,1,5,2,8,60,60,470,1
Style: End,Mali,110,&H0070C8FF,&H000000FF,&H00283A52,&H50000000,1,0,0,0,100,100,4,0,1,6,2,5,60,60,100,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 1,${ts(.3)},${ts(7.4)},Title,,0,0,0,,{\\fad(900,900)}ตาฮูก
Dialogue: 1,${ts(1.0)},${ts(7.4)},TitleSub,,0,0,0,,{\\fad(900,900)}กับ ตะกร้าของกลางคืน
`;
DIALOGUE.forEach((d, i) => {
  const a = real[d.id]?.start ?? d.at, len = real[d.id]?.len ?? d.max * .9;
  const nx = DIALOGUE[i + 1], next = nx ? (real[nx.id]?.start ?? nx.at) : 180;
  const b = Math.min(next - .05, a + Math.max(1.4, len + .4), 179.9);
  const txt = d.who === 'narrator' ? d.text : `${NAME[d.who]}: ${d.text}`;
  ass += `Dialogue: 0,${ts(a)},${ts(b)},${STYLE[d.who]},,0,0,0,,{\\fad(180,220)}${txt}\n`;
});
ass += `Dialogue: 2,${ts(179.2)},${ts(180)},End,,0,0,0,,{\\fad(250,0)}ราตรีสวัสดิ์\n`;
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, ass);
console.log(out, DIALOGUE.length, 'lines');
