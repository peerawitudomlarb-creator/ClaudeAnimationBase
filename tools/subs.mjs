// Prao: Thai subtitles + the title card as one .ass file, burned in by tools/finish.mjs.
//   node tools/subs.mjs [out/audio/prao.ass] [--vertical]   (--vertical: for the 1080×1920 cut, above the Reels/Shorts captions)
// Timing comes from src/scenes/prao_dialogue.js, or from out/audio/timing.json (real clip lengths) once tools/mix.mjs has run.
import { createRequire } from 'node:module';
import { writeFileSync, existsSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const require = createRequire(import.meta.url);
const { DIALOGUE } = require('../src/scenes/prao_dialogue.js');
const TITLE = 'พราว', SUB = 'แสงเล็กๆ ของหิ่งห้อยน้อย';
const VERT = process.argv.includes('--vertical');
const out = process.argv.slice(2).find(a => !a.startsWith('--')) || (VERT ? 'out/prao_v/prao_v.ass' : 'out/audio/prao.ass');
const real = existsSync('out/audio/timing.json') ? JSON.parse(readFileSync('out/audio/timing.json', 'utf8')) : {};
const ts = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = (s % 60).toFixed(2).padStart(5, '0'); return `${h}:${String(m).padStart(2, '0')}:${x}`; };
// colours are &HBBGGRR
const STYLE = { narrator: 'Narr', prao: 'Prao', snail: 'Snail', leader: 'Leader', friend: 'Friend' };
const NAME = { prao: 'พราว', snail: 'หอยทาก', leader: 'หัวหน้าฝูง', friend: 'เพื่อนหิ่งห้อย' };
let ass = `[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Narr,Itim,50,&H00F4F1EA,&H000000FF,&H00402A26,&H64000000,0,0,0,0,100,100,0,0,1,3.2,1.5,2,180,180,64,1
Style: Prao,Itim,52,&H0070D8FF,&H000000FF,&H00402A26,&H64000000,0,0,0,0,100,100,0,0,1,3.4,1.5,2,180,180,64,1
Style: Snail,Itim,52,&H00A8E6C8,&H000000FF,&H00402A26,&H64000000,0,0,0,0,100,100,0,0,1,3.4,1.5,2,180,180,64,1
Style: Leader,Itim,52,&H00F0D8A0,&H000000FF,&H00402A26,&H64000000,0,0,0,0,100,100,0,0,1,3.4,1.5,2,180,180,64,1
Style: Friend,Itim,48,&H00F8E8D8,&H000000FF,&H00402A26,&H64000000,0,0,0,0,100,100,0,0,1,3.2,1.5,2,180,180,64,1
Style: Title,Mali,190,&H006ACFFF,&H000000FF,&H00603126,&H50000000,1,0,0,0,100,100,6,0,1,7,3,8,100,100,150,1
Style: TitleSub,Itim,66,&H00F4F1EA,&H000000FF,&H00603126,&H50000000,0,0,0,0,100,100,2,0,1,4,2,8,100,100,390,1
Style: End,Mali,96,&H006ACFFF,&H000000FF,&H00603126,&H50000000,1,0,0,0,100,100,4,0,1,5,2,5,100,100,100,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 1,${ts(.5)},${ts(7.2)},Title,,0,0,0,,{\\fad(900,900)}${TITLE}
Dialogue: 1,${ts(1.3)},${ts(7.2)},TitleSub,,0,0,0,,{\\fad(900,900)}${SUB}
`;
DIALOGUE.forEach((d, i) => {
  const a = real[d.id]?.start ?? d.at, len = real[d.id]?.len ?? d.max * .9;
  const next = DIALOGUE[i + 1] ? (real[DIALOGUE[i + 1].id]?.start ?? DIALOGUE[i + 1].at) : 180;
  const b = Math.min(next - .05, a + Math.max(1.4, len + .35), 179.9);
  const txt = d.who === 'narrator' ? d.text : `${NAME[d.who]}: ${d.text}`;
  ass += `Dialogue: 0,${ts(a)},${ts(b)},${STYLE[d.who]},,0,0,0,,{\\fad(180,220)}${txt}\n`;
});
ass += `Dialogue: 2,${ts(179.05)},${ts(180)},End,,0,0,0,,{\\fad(250,0)}จบ\n`;
if (VERT) {
  ass = ass.replace('PlayResX: 1920', 'PlayResX: 1080').replace('PlayResY: 1080', 'PlayResY: 1920')
    .replace(/(Style: (?:Narr|Prao|Snail|Leader|Friend),Itim,)(\d+)(,.*?),180,180,64,1/g, (_, a, n, b) => `${a}${+n + 6}${b},90,90,420,1`)
    .replace(/(Style: Title,Mali,)190(,.*?),100,100,150,1/, '$1200$2,60,60,260,1')
    .replace(/(Style: TitleSub,Itim,)66(,.*?),100,100,390,1/, '$170$2,60,60,520,1');
}
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, ass);
console.log(out, DIALOGUE.length, 'lines');
