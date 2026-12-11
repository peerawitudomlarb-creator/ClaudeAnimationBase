// เจ้าขายาว: English subtitles + the title card for the vertical (1080×1920) film, burned in by tools/ll_finish.mjs.
//   node tools/ll_subs.mjs [out/ll/audio/ll.ass]
// Timing comes from out/ll/audio/timing.json (the real clips) once tools/ll_mix.mjs has run, else from the script.
import { createRequire } from 'node:module';
import { writeFileSync, existsSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const require = createRequire(import.meta.url);
const { DIALOGUE } = require('../src/scenes/ll_dialogue.js');
const out = process.argv[2] || 'out/ll/audio/ll.ass';
const real = existsSync('out/ll/audio/timing.json') ? JSON.parse(readFileSync('out/ll/audio/timing.json', 'utf8')) : {};
const ts = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = (s % 60).toFixed(2).padStart(5, '0'); return `${h}:${String(m).padStart(2, '0')}:${x}`; };
const EN = {
  '01': 'One drizzly night, the wind rustled the leaves outside... shhh... shhh...',
  '02': 'A little boy named Panpan lay curled up under a thick blanket, in a pitch-dark room.',
  '03': "Dim light from the street lamp slipped through the curtains, turning the wardrobe's shadow into a strange shape on the wall.",
  '04': 'No peeking at the corners of the room after midnight, sweetie.',
  '05': 'And never, ever let your toes stick out from under the blanket.',
  '06': "On rainy, windy nights like this, Long-Legs comes looking for children who won't go to sleep.",
  '07': "Heh. That's just a story to scare kids.",
  '08': 'Panpan kept his eyes open, staring at the ceiling... until the clock hands met at twelve.',
  '09': 'Ding... dong... Midnight.',
  '10': 'Suddenly, the air turned icy cold. The wind fell silent, so silent he could hear his own heart. Thump... thump...',
  '11': 'Then, from the dark corner by the wardrobe... scritch... scratch... like long fingernails scraping wood.',
  '12': 'The wardrobe door slowly crept open... creeeak...',
  '13': 'A thin black shadow stretched out, its head almost touching the ceiling. Glowing yellow eyes snapped toward the bed.',
  '14': 'Sniff, sniff... It smelled the air, then stepped closer... thud... thud... and stopped right beside the bed!',
  '15': 'It bent down close to the blanket, its breath ice-cold, and whispered...',
  '16': "I smell a child who isn't asleep... Is there one around here?",
  '17': "Panpan held his breath and squeezed his eyes shut. He didn't dare move a fingertip.",
  '18': 'Long-Legs circled the bed twice. Nobody moved. It sighed, and walked back into the dark.',
  '19': "Panpan almost sighed with relief... but he'd forgotten one thing: a toe was sticking out of the blanket!",
  '20': 'The yellow eyes turned back and saw it. It crept back slowly, reached a long black hand toward the toe... and grinned.',
  '21': "Found you! A naughty kid who won't stay under the blanket... Tonight I'm checking on the other kids, too!",
  '22': "Let's see... Who's still awake? Whose feet are sticking out of the blanket?",
  '23': 'BOO!',
};
const STYLE = { narrator: 'Narr', mom: 'Mom', panpan: 'Pan', long: 'Long' };
const NAME = { mom: 'Mom', panpan: 'Panpan', long: 'Long-Legs' };
// colours are &HBBGGRR. Subtitles sit above the Reels/Shorts caption area (MarginV 420).
let ass = `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Narr,Itim,54,&H00F4F1EA,&H000000FF,&H00301E18,&H64000000,0,0,0,0,100,100,0,0,1,3.6,1.6,2,80,80,420,1
Style: Mom,Itim,56,&H00C8D8FF,&H000000FF,&H00301E18,&H64000000,0,0,0,0,100,100,0,0,1,3.8,1.6,2,80,80,420,1
Style: Pan,Itim,56,&H00F2D79A,&H000000FF,&H00301E18,&H64000000,0,0,0,0,100,100,0,0,1,3.8,1.6,2,80,80,420,1
Style: Long,Itim,58,&H0060E4F6,&H000000FF,&H00180C0C,&H64000000,0,0,0,0,100,100,0,0,1,4,1.8,2,80,80,420,1
Style: Boo,Mali,150,&H0060E4F6,&H000000FF,&H00180C0C,&H50000000,1,0,0,0,100,100,6,0,1,8,3,5,60,60,0,1
Style: Title,Mali,138,&H00D8E6EE,&H000000FF,&H00301818,&H50000000,1,0,0,0,100,100,6,0,1,7,3,8,60,60,250,1
Style: TitleSub,Mali,62,&H0060E4F6,&H000000FF,&H00301818,&H50000000,1,0,0,0,100,100,2,0,1,4,2,8,60,60,430,1
Style: End,Mali,110,&H0060E4F6,&H000000FF,&H00301818,&H50000000,1,0,0,0,100,100,4,0,1,6,2,5,60,60,100,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 1,${ts(.3)},${ts(7.4)},Title,,0,0,0,,{\\fad(900,900)}LONG-LEGS
Dialogue: 1,${ts(.8)},${ts(7.4)},TitleSub,,0,0,0,,{\\fad(900,900)}a rainy-night bedtime tale
`;
DIALOGUE.forEach((d, i) => {
  const a = real[d.id]?.start ?? d.at, len = real[d.id]?.len ?? d.max * .9;
  const nx = DIALOGUE[i + 1], next = nx ? (real[nx.id]?.start ?? nx.at) : 180;
  if (d.id === '23') { ass += `Dialogue: 2,${ts(a)},${ts(a + 1.6)},Boo,,0,0,0,,{\\fad(0,400)\\t(0,180,\\fscx125\\fscy125)}${EN[d.id]}\n`; return; }
  const b = Math.min(next - .05, a + Math.max(1.6, len + .6), 179.9);
  const txt = d.who === 'narrator' ? EN[d.id] : `{\\b1}${NAME[d.who]}:{\\b0} ${EN[d.id]}`;
  ass += `Dialogue: 0,${ts(a)},${ts(b)},${STYLE[d.who]},,0,0,0,,{\\fad(180,220)}${txt}\n`;
});
ass += `Dialogue: 2,${ts(176.4)},${ts(180)},End,,0,0,0,,{\\fad(900,0)}The End\n`;
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, ass);
console.log(out, DIALOGUE.length, 'lines');
