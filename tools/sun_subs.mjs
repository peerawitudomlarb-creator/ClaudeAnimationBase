// ตะวันกับโลกน้อย: subtitles + the title card for the vertical (1080×1920) film, burned in by tools/sun_finish.mjs.
//   node tools/sun_subs.mjs [--lang=th|en] [--out=out/sun/audio/sun_th.ass]
// Timing comes from out/sun/audio/timing.json (the real clips) once tools/sun_mix.mjs has run, else from the script.
import { createRequire } from 'node:module';
import { writeFileSync, existsSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const require = createRequire(import.meta.url);
const { DIALOGUE } = require('../src/scenes/sun_dialogue.js');
const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const lang = args.lang || 'th', out = args.out || `out/sun/audio/sun_${lang}.ass`;
const real = existsSync('out/sun/audio/timing.json') ? JSON.parse(readFileSync('out/sun/audio/timing.json', 'utf8')) : {};
const ts = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = (s % 60).toFixed(2).padStart(5, '0'); return `${h}:${String(m).padStart(2, '0')}:${x}`; };
const EN = {
  '01': 'Long, long ago, in the vast dark sky, there was one light brighter than all the rest. Its name was "Sun".',
  '02': 'Not far from him floated a little blue-and-green star, named "Little Earth".',
  '03': 'Little Earth had blue seas, green forests, and little creatures everywhere.',
  '04': 'Dear Sun, your light makes all my flowers bloom. Thank you!',
  '05': "Ha ha! You're very welcome, Little Earth.",
  '06': 'But every time Little Earth turned, half of her became dark and cold.',
  '07': 'Where did you go...? Why did you leave me in the dark?',
  '08': 'One night, a rascal comet with a long sparkly tail came whooshing past.',
  '09': "Hee hee! If the Sun really loved you, why doesn't he come closer? Watch me, I can fly right up to him!",
  '10': 'And off the comet zoomed toward the Sun. The closer he got, the more his icy tail melted... fsss... fsss...',
  '11': "Ow, ow! Hot, hot, hot! My tail's all shrunk! I'm out of here!",
  '12': 'Sun... I want to be closer to you. Why are you so far away?',
  '13': 'The Sun was quiet for a moment, then answered gently.',
  '14': "If I came any closer, your seas would boil. But if I moved further away, you'd freeze into ice.",
  '15': "So I stay right here, at just the right distance... so you're just warm enough.",
  '16': 'And at night...? Why do you leave me?',
  '17': "I never go anywhere. Night is when you turn your back to rest. And on your other side, I'm still shining.",
  '18': 'Little Earth turned slowly. On one side, children were fast asleep. On the other, they played in the sunshine.',
  '19': "And at night, there's still the Moon, catching the Sun's light to light her way.",
  '20': "So... you've been right here all along.",
  '21': 'Forever.',
  '22': 'From that day on, Little Earth danced around the Sun. One full circle is one year. Not too close, not too far.',
  '23': 'Because sometimes, loving someone means staying at just the right distance.',
};
const NAME = lang === 'en' ? { sun: 'Sun', earth: 'Little Earth', comet: 'Comet' } : { sun: 'ตะวัน', earth: 'โลกน้อย', comet: 'ดาวหาง' };
const STYLE = { narrator: 'Narr', sun: 'Sun', earth: 'Earth', comet: 'Comet' };
const T = lang === 'en' ? ['THE SUN AND', 'LITTLE EARTH', 'The End'] : ['ตะวันกับ', 'โลกน้อย', 'จบ'];
const fz = lang === 'en' ? 54 : 56;
let ass = `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Narr,Itim,${fz},&H00F4F1EA,&H000000FF,&H00402018,&H64000000,0,0,0,0,100,100,0,0,1,3.6,1.6,2,80,80,420,1
Style: Sun,Itim,${fz + 2},&H0070D4FA,&H000000FF,&H00402018,&H64000000,0,0,0,0,100,100,0,0,1,3.8,1.6,2,80,80,420,1
Style: Earth,Itim,${fz + 2},&H00F0D29A,&H000000FF,&H00402018,&H64000000,0,0,0,0,100,100,0,0,1,3.8,1.6,2,80,80,420,1
Style: Comet,Itim,${fz + 2},&H00F7EAC8,&H000000FF,&H00603820,&H64000000,0,0,0,0,100,100,0,0,1,3.8,1.6,2,80,80,420,1
Style: Title,Mali,${lang === 'en' ? 104 : 132},&H0070D4FA,&H000000FF,&H00402018,&H50000000,1,0,0,0,100,100,3,0,1,7,3,8,60,60,180,1
Style: TitleSub,Mali,${lang === 'en' ? 104 : 132},&H00F0D29A,&H000000FF,&H00402018,&H50000000,1,0,0,0,100,100,3,0,1,7,3,8,60,60,${lang === 'en' ? 310 : 350},1
Style: End,Mali,110,&H0070D4FA,&H000000FF,&H00402018,&H50000000,1,0,0,0,100,100,4,0,1,6,2,5,60,60,100,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 1,${ts(.6)},${ts(7.6)},Title,,0,0,0,,{\\fad(900,900)}${T[0]}
Dialogue: 1,${ts(1.0)},${ts(7.6)},TitleSub,,0,0,0,,{\\fad(900,900)}${T[1]}
`;
DIALOGUE.forEach((d, i) => {
  const a = real[d.id]?.start ?? d.at, len = real[d.id]?.len ?? d.max * .9;
  const nx = DIALOGUE[i + 1], next = nx ? (real[nx.id]?.start ?? nx.at) : 180;
  const b = Math.min(next - .05, a + Math.max(1.6, len + (nx ? .5 : 5)), 179.9);
  const line = lang === 'en' ? EN[d.id] : d.text;
  const txt = d.who === 'narrator' ? line : `{\\b1}${NAME[d.who]}:{\\b0} ${line}`;
  ass += `Dialogue: 0,${ts(a)},${ts(b)},${STYLE[d.who]},,0,0,0,,{\\fad(180,220)}${txt}\n`;
});
ass += `Dialogue: 2,${ts(176.4)},${ts(180)},End,,0,0,0,,{\\fad(900,0)}${T[2]}\n`;
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, ass);
console.log(out, DIALOGUE.length, 'lines');
