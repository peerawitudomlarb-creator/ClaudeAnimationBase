// ทะเลที่หลงรักพระจันทร์: the finished vertical film. out/moon/frames (render.mjs --frames --framesdir=out/moon/frames --fps=8)
// + out/moon/audio/mix.wav + burned-in title and Thai subtitles → out/moon/moon.mp4, 1080×1920, exactly 180 s.
//   node tools/moon_finish.mjs [--fps=8] [--nosubs] [--out=out/moon/moon.mp4]
import { existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const fps = +(args.fps || 8), out = args.out || 'out/moon/moon.mp4', DUR = 180, A = 'out/moon/audio', FR = 'out/moon/frames';
const n = readdirSync(FR).filter(f => f.endsWith('.jpg')).length;
if (n < Math.round(DUR * fps)) console.log(`! only ${n} of ${Math.round(DUR * fps)} frames rendered`);
if (!existsSync(`${A}/mix.wav`)) execFileSync('node', ['tools/moon_mix.mjs'], { stdio: 'inherit' });
execFileSync('node', ['tools/moon_subs.mjs'], { stdio: 'inherit' });
const vf = ['scale=1080:1920:flags=lanczos', args.nosubs ? null : `ass=${A}/moon.ass`, 'fps=24', 'format=yuv420p'].filter(Boolean).join(',');
execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-stats', '-y', '-framerate', String(fps), '-i', `${FR}/f%05d.jpg`, '-i', `${A}/mix.wav`,
  '-vf', vf, '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-tune', 'animation', '-c:a', 'aac', '-b:a', '192k',
  '-t', String(DUR), '-movflags', '+faststart', out], { stdio: 'inherit' });
console.log(out);
