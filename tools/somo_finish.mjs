// ส้มโอกับถ่าน: the finished vertical film. out/somo/frames (render.mjs --frames --framesdir=out/somo/frames --fps=8)
// + out/somo/audio/mix.wav + burned-in title and Thai subtitles → out/somo/somo.mp4, 1080×1920, exactly 180 s.
//   node tools/somo_finish.mjs [--fps=8] [--nosubs] [--out=out/somo/somo.mp4]
import { existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const fps = +(args.fps || 8), out = args.out || 'out/somo/somo.mp4', DUR = 180, A = 'out/somo/audio', FR = 'out/somo/frames';
const n = readdirSync(FR).filter(f => f.endsWith('.jpg')).length;
if (n < Math.round(DUR * fps)) console.log(`! only ${n} of ${Math.round(DUR * fps)} frames rendered`);
if (!existsSync(`${A}/mix.wav`)) execFileSync('node', ['tools/somo_mix.mjs'], { stdio: 'inherit' });
execFileSync('node', ['tools/somo_subs.mjs'], { stdio: 'inherit' });
const vf = ['scale=1080:1920:flags=lanczos', args.nosubs ? null : `ass=${A}/somo.ass`, 'fps=24', 'format=yuv420p'].filter(Boolean).join(',');
execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-stats', '-y', '-framerate', String(fps), '-i', `${FR}/f%05d.jpg`, '-i', `${A}/mix.wav`,
  '-vf', vf, '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-tune', 'animation', '-c:a', 'aac', '-b:a', '192k',
  '-t', String(DUR), '-movflags', '+faststart', out], { stdio: 'inherit' });
console.log(out);
