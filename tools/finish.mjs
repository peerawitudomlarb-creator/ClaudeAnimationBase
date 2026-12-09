// Prao: the finished film. out/frames (from render.mjs --frames) + out/audio/mix.wav (or the bare music) + burned-in
// title and Thai subtitles → out/prao.mp4, exactly 180 s.
//   node tools/finish.mjs [--fps=8] [--nosubs] [--out=out/prao.mp4]
import { existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const fps = +(args.fps || 8), out = args.out || 'out/prao.mp4', DUR = 180;
const n = readdirSync('out/frames').filter(f => f.endsWith('.jpg')).length;
if (n < Math.round(DUR * fps)) console.log(`! only ${n} of ${Math.round(DUR * fps)} frames rendered`);
if (!existsSync('out/audio/music.wav')) execFileSync('python3', ['tools/music.py'], { stdio: 'inherit' });
const audio = existsSync('out/audio/mix.wav') ? 'out/audio/mix.wav' : 'out/audio/music.wav';
execFileSync('node', ['tools/subs.mjs'], { stdio: 'inherit' });
const vf = ['scale=1920:1080:flags=lanczos', args.nosubs ? null : 'ass=out/audio/prao.ass', 'fps=24', 'format=yuv420p'].filter(Boolean).join(',');
execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-stats', '-y', '-framerate', String(fps), '-i', 'out/frames/f%05d.jpg', '-i', audio,
  '-vf', vf, '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-tune', 'animation', '-c:a', 'aac', '-b:a', '192k',
  '-t', String(DUR), '-movflags', '+faststart', out], { stdio: 'inherit' });
console.log(out, 'with', audio);
