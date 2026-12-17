// เงาใจดี: subtitles + the title card for the vertical (1080×1920) film, burned in by tools/sh_finish.mjs.
//   node tools/sh_subs.mjs [--lang=th|en] [--out=out/sh/audio/sh_th.ass]
// Timing comes from out/sh/audio/timing.json (the real clips) once tools/sh_mix.mjs has run, else from the script.
import { createRequire } from 'node:module';
import { writeFileSync, existsSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const require = createRequire(import.meta.url);
const { DIALOGUE } = require('../src/scenes/sh_dialogue.js');
const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const lang = args.lang || 'th', out = args.out || `out/sh/audio/sh_${lang}.ass`;
const real = existsSync('out/sh/audio/timing.json') ? JSON.parse(readFileSync('out/sh/audio/timing.json', 'utf8')) : {};
const ts = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = (s % 60).toFixed(2).padStart(5, '0'); return `${h}:${String(m).padStart(2, '0')}:${x}`; };
const EN = {
  '01': 'Every night, when the lights in the house go out, a shadow named "Nil" keeps watch in the corners of the children\'s rooms.',
  '02': 'Nil is pitch black, with eyes that sparkle like stars. He tucks the darkness around the children so they sleep soundly.',
  '03': 'But that night, a flash of light slipped in through the window... It was "Glare".',
  '04': "Ha ha ha! Children's sparkle is my food! The more I eat, the brighter I shine!",
  '05': 'Glare swooped down on Namwan and sucked the rainbow sparkles right out of her.',
  '06': 'Mmm... so bright... why am I so tired...?',
  '07': "Stop! Don't you touch this child!",
  '08': 'Nil spread his cloak just in time. Glare smashed into it. BOOM! Sparks flew all over the room.',
  '09': "You're only a shadow! Wherever there's light, shadows have to hide!",
  '10': 'Glare fired beam after beam. Zing! Zing! Nil rolled aside, then spread out into a wall of darkness.',
  '11': 'Glare burst into a hundred little fireballs, flying into every nook and corner.',
  '12': "Wherever you shine, I'll be right there.",
  '13': 'Wherever a fireball flew, Nil\'s shadow stretched after it: by the wardrobe, under the bed, behind the teddy, guarding Namwan on every side.',
  '14': "Then I'll shine even brighter! So bright you'll have nowhere to hide!",
  '15': 'Glare pulled himself back into one ball and blazed until the room turned white... but how strange.',
  '16': "The brighter Glare shone, the bigger Nil's shadow grew, until it filled the whole wall.",
  '17': 'Have you forgotten? Wherever there is light, there is always a shadow.',
  '18': 'Nil wrapped his shadow around Glare. The light slowly dimmed, and the rainbow sparkles floated home to Namwan.',
  '19': "Let me go... I only wanted to shine like the children's smiles...",
  '20': "Sparkle can't be stolen. But if you shine for the children, they'll smile for you.",
  '21': 'That night, Glare became a little lamp by the bed, shining softly for Namwan.',
  '22': 'Good night, little light... Good night, kind shadow.',
  '23': 'From then on, light and shadow watched over the children together every night. Because the best light is light that is shared.',
};
const NAME = lang === 'en' ? { nil: 'Nil', glare: 'Glare', namwan: 'Namwan' } : { nil: 'นิล', glare: 'แสงจ้า', namwan: 'น้ำหวาน' };
const STYLE = { narrator: 'Narr', nil: 'Nil', glare: 'Glare', namwan: 'Namwan' };
const T = lang === 'en' ? ['THE KIND', 'SHADOW', 'The End'] : ['เงา', 'ใจดี', 'จบ'];
const fz = lang === 'en' ? 54 : 56;
let ass = `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Narr,Itim,${fz},&H00F4F1EA,&H000000FF,&H00402018,&H64000000,0,0,0,0,100,100,0,0,1,3.6,1.6,2,80,80,250,1
Style: Nil,Itim,${fz + 2},&H00FFC8A8,&H000000FF,&H00401818,&H64000000,0,0,0,0,100,100,0,0,1,3.8,1.6,2,80,80,250,1
Style: Glare,Itim,${fz + 2},&H006AE2FF,&H000000FF,&H00402018,&H64000000,0,0,0,0,100,100,0,0,1,3.8,1.6,2,80,80,250,1
Style: Namwan,Itim,${fz + 2},&H00C3A7F2,&H000000FF,&H00402030,&H64000000,0,0,0,0,100,100,0,0,1,3.8,1.6,2,80,80,250,1
Style: Title,Mali,${lang === 'en' ? 104 : 132},&H0070D4FA,&H000000FF,&H00402018,&H50000000,1,0,0,0,100,100,3,0,1,7,3,8,60,60,180,1
Style: TitleSub,Mali,${lang === 'en' ? 104 : 132},&H00FFC8A8,&H000000FF,&H00402018,&H50000000,1,0,0,0,100,100,3,0,1,7,3,8,60,60,${lang === 'en' ? 310 : 350},1
Style: End,Mali,110,&H0070D4FA,&H000000FF,&H00402018,&H50000000,1,0,0,0,100,100,4,0,1,6,2,8,60,60,240,1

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
