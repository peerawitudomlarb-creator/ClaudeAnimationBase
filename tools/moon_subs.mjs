// ทะเลที่หลงรักพระจันทร์: Thai subtitles + the title card for the vertical (1080×1920) film, burned in by tools/moon_finish.mjs.
//   node tools/moon_subs.mjs [out/moon/audio/moon.ass]
// Timing comes from out/moon/audio/timing.json (the real clips) once tools/moon_mix.mjs has run, else from the script.
import { createRequire } from 'node:module';
import { writeFileSync, existsSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const require = createRequire(import.meta.url);
const { DIALOGUE } = require('../src/scenes/moon_dialogue.js');
const out = process.argv[2] || 'out/moon/audio/moon.ass';
const real = existsSync('out/moon/audio/timing.json') ? JSON.parse(readFileSync('out/moon/audio/timing.json', 'utf8')) : {};
const ts = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = (s % 60).toFixed(2).padStart(5, '0'); return `${h}:${String(m).padStart(2, '0')}:${x}`; };
const STYLE = { narrator: 'Narr', sea: 'Sea', moon: 'Moon', star: 'Star' };
const NAME = { sea: 'คราม', moon: 'นวล', star: 'ดวงดาว' };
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
Style: Sea,Itim,58,&H00F0D29A,&H000000FF,&H00283A52,&H64000000,0,0,0,0,100,100,0,0,1,3.8,1.6,2,90,90,420,1
Style: Moon,Itim,58,&H00B4E8F6,&H000000FF,&H00283A52,&H64000000,0,0,0,0,100,100,0,0,1,3.8,1.6,2,90,90,420,1
Style: Star,Itim,58,&H008AE5FF,&H000000FF,&H00283A52,&H64000000,0,0,0,0,100,100,0,0,1,3.8,1.6,2,90,90,420,1
Style: Title,Mali,132,&H00F6EAD8,&H000000FF,&H00704A2C,&H50000000,1,0,0,0,100,100,3,0,1,7,3,8,60,60,230,1
Style: TitleSub,Mali,132,&H00A6E6F7,&H000000FF,&H00704A2C,&H50000000,1,0,0,0,100,100,3,0,1,7,3,8,60,60,400,1
Style: End,Mali,110,&H00B4E8F6,&H000000FF,&H00283A52,&H50000000,1,0,0,0,100,100,4,0,1,6,2,5,60,60,100,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 1,${ts(.3)},${ts(7.4)},Title,,0,0,0,,{\\fad(900,900)}ทะเลที่หลงรัก
Dialogue: 1,${ts(.6)},${ts(7.4)},TitleSub,,0,0,0,,{\\fad(900,900)}พระจันทร์
`;
DIALOGUE.forEach((d, i) => {
  const a = real[d.id]?.start ?? d.at, len = real[d.id]?.len ?? d.max * .9;
  const nx = DIALOGUE[i + 1], next = nx ? (real[nx.id]?.start ?? nx.at) : 180;
  const b = Math.min(next - .05, a + Math.max(1.4, len + (nx ? .4 : 5)), 179.9)   // the last line, the moral, stays up into the ending song;
  const txt = d.who === 'narrator' ? d.text : `${NAME[d.who]}: ${d.text}`;
  ass += `Dialogue: 0,${ts(a)},${ts(b)},${STYLE[d.who]},,0,0,0,,{\\fad(180,220)}${txt}\n`;
});
ass += `Dialogue: 2,${ts(176.4)},${ts(180)},End,,0,0,0,,{\\fad(900,0)}จบ\n`;
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, ass);
console.log(out, DIALOGUE.length, 'lines');
