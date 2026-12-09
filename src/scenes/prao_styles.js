// prao_styles.js: one key frame of the firefly story (shot 17: Prao's small light reveals the moss path for the lost
// snail) painted in three looks, as standalone loops: ?loop=styleA (watercolour), styleB (flat gouache), styleC (ink and gold).
//   node render.mjs --loop=styleA --stills=0.4 --out=out/styles/A
(() => {
  const GOLD = '#FFD36A';
  const lum = c => { const n = parseInt(c.slice(1), 16); return (.3 * (n >> 16 & 255) + .59 * (n >> 8 & 255) + .11 * (n & 255)) / 255; };

  // How each look paints a shape. kind: 'bg' (scenery) or 'char' (characters and props). lit: inside Prao's light.
  const LOOKS = {
    A: {   // watercolour: wash + bleeding watercolour fill, inked characters
      bg: (c, lit) => ({ wash: c, fill: mixCol(c, lit ? '#F4F0A0' : '#9A8CC8', .4), fillOp: 120, bleed: .32, tex: .9, border: .75, ink: null }),
      char: c => ({ wash: c, fill: mixCol(c, PAL.ink, .35), fillOp: 80, bleed: .12, tex: .75, border: .6, ink: PAL.ink, sw: .8 }),
      wing: () => ({ wash: '#DCE4F2', washOp: 110, fill: '#FFFFFF', fillOp: 40, ink: PAL.ink, sw: .45 }),
    },
    B: {   // flat gouache: solid colour only, bolder outlines on the characters, light as stepped bands
      bg: c => ({ wash: c, ink: PAL.ink, sw: 1.1 }),
      char: c => ({ wash: c, ink: PAL.ink, sw: 1.9 }),
      wing: () => ({ wash: '#C9D4EA', washOp: 150, ink: PAL.ink, sw: .9 }),
    },
    C: {   // ink and gold: two indigo tones with chalky hatching; the only colour is the light
      bg: (c, lit) => {
        const k = lum(c), base = mixCol('#15172F', '#4C5186', clamp(k * 2.2));
        return { wash: lit ? mixCol(base, '#C9892E', .45) : base, ink: null,
                 hatch: { d: 11, a: .75, o: { rand: .3, gradient: .3 }, b: 'HB', c: lit ? '#F3D9A0' : '#8E93C4', w: .45 } };
      },
      char: c => ({ wash: mixCol('#3B4070', '#D6D8EE', clamp(lum(c) * 1.4)), ink: PAL.ink, sw: 1.1 }),
      wing: () => ({ wash: '#B9BEDF', washOp: 120, ink: PAL.ink, sw: .6 }),
    },
    D: {   // picture-book: thin, slightly shaky pen line and pale see-through watercolour, lots of bare paper
      bg: (c, lit) => ({ wash: lit ? mixCol(c, '#F3E9A8', .35) : c, washOp: 150, fill: lit ? mixCol(c, '#F3E9A8', .5) : mixCol(c, '#2E3C78', .25), fillOp: 140, bleed: .3, tex: .55, border: .6, ink: null }),
      char: c => ({ wash: mixCol(c, PAL.paper, .3), fill: mixCol(c, PAL.ink, .15), fillOp: 45, bleed: .1, tex: .4, border: .5, ink: PAL.ink, sw: .5, br: 'inkfine' }),
      wing: () => ({ wash: PAL.cream, washOp: 150, ink: PAL.ink, sw: .35, br: 'inkfine' }),
    },
  };
  let LK = LOOKS.A, LKN = 'A';
  const bg = (pts, c, lit = false, o = {}) => paint(pts, { ...LK.bg(c, lit), ...o, ...(LKN === 'D' && o.ink ? { ink: PAL.ink, sw: .4, br: 'inkfine' } : {}) });
  const ch = (pts, c, o = {}) => paint(pts, { ...LK.char(c), ...o });

  // ---------- Prao: a small round firefly, facing right (flip faces left). (x, y) = thorax centre, s = unit. ----------
  function prao(x, y, s, o = {}) {
    const t = o.t || 0, L = clamp(o.light ?? 1), sw = clamp(s / 40, .5, 1.6);
    boilSeed('prao glow');
    const tailW = [x + (o.flip ? 1.75 : -1.75) * s, y + .35 * s];
    if (LKN === 'D' && L > 0) {
      paint(ellPts(...tailW, s * 3.4 * L, s * 3 * L, 24, s * .1), { fill: '#FFE89A', fillOp: 170, bleed: .3, tex: .3, border: .6, ink: null });
      for (let i = 0; i < 11; i++) {
        const a = i / 11 * TAU + .2, r0 = s * (1.5 + .15 * hash(i)), r1 = r0 + s * (.55 + .35 * hash(i + 4));
        inkLine([[tailW[0] + Math.cos(a) * r0, tailW[1] + Math.sin(a) * r0], [tailW[0] + Math.cos(a) * r1, tailW[1] + Math.sin(a) * r1]], .4, '#C9902E', 'inkfine', 0);
      }
    }
    if (L > 0) glow(...tailW, s * (3 + 8 * L), GOLD, (LKN === 'D' ? .35 : .55) + .45 * L);   // the pool of light, onto everything painted so far
    push(); translate(x, y); if (o.flip) scale(-1, 1);
    const fl = Math.sin(t * TAU * 5) * .22;
    boilSeed('prao back wing');
    push(); translate(-.3 * s, -.75 * s); rotate(-1.05 + fl); paint(ellPts(-1.3 * s, 0, 1.45 * s, .55 * s, 16), LK.wing()); pop();
    boilSeed('prao body');
    for (let i = 0; i < 3; i++) inkLine([[-.6 * s + i * .5 * s, .6 * s], [-.75 * s + i * .5 * s, 1.15 * s], [-.55 * s + i * .5 * s, 1.35 * s]], sw * .55, PAL.ink, 'inkfine', .4);
    ch(ellPts(-1.75 * s, .35 * s, 1.15 * s, .9 * s, 18, 0, -.25), mixCol('#9C8C68', '#FFE58A', L), LKN === 'B' ? {} : { fill: '#FFF2B0', fillOp: 70 * L, ...(LKN === 'C' ? { wash: mixCol('#9C8C68', '#FFE58A', L), hatch: null } : {}) });
    if (LKN === 'B' && L > .3) paint(ellPts(-1.95 * s, .2 * s, .55 * s, .4 * s, 12, 0, -.25), { wash: '#FFF6D2', ink: null });   // flat highlight
    pop();
    if (L > 0) glow(...tailW, s * 1.6, '#FFF1B8', .8 * L);   // the bulb itself shines
    push(); translate(x, y); if (o.flip) scale(-1, 1);
    ch(ellPts(-.15 * s, 0, .95 * s, .85 * s, 16), '#6B5A86');
    inkLine([[-.9 * s, -.1 * s], [-.85 * s, .45 * s]], sw * .5, PAL.ink, 'inkfine', .3);   // the seam between thorax and tail
    const hx = 1.15 * s, hy = -.4 * s;
    boilSeed('prao head');
    for (const k of [0, 1]) {   // antennae, curling forward, with little knobs
      const bx = hx + (-.2 + k * .45) * s, tip = [bx + (.7 + k * .2) * s, hy - (1.9 - k * .2) * s + Math.sin(t * 3 + k) * .08 * s];
      inkLine([[bx, hy - .9 * s], [bx + .25 * s, hy - 1.5 * s], tip], sw * .6, PAL.ink, 'ink', .6);
      paint(ellPts(...tip, .17 * s, .17 * s, 8), { wash: PAL.ochre, ink: PAL.ink, sw: sw * .4 });
    }
    ch(ellPts(hx, hy, 1.15 * s, 1.05 * s, 20), '#E9A56E');
    boilSeed('prao front wing');
    push(); translate(-.15 * s, -.8 * s); rotate(-.62 - fl); paint(ellPts(-1.35 * s, 0, 1.6 * s, .62 * s, 16), LK.wing()); pop();
    boilSeed('prao face');
    const eu = .27 * s, ex = hx + .2 * s;
    if (o.blush) for (const sd of [-1, 1]) paint(ellPts(ex + sd * .78 * s, hy + .35 * s, .26 * s, .13 * s, 10), { fill: PAL.rose, fillOp: 170 * o.blush, bleed: .15, ink: null });
    for (const sd of [-1, 1]) { push(); translate(ex + sd * .45 * s, hy - .15 * s); eye(o.eyes || 'normal', sd, eu, o, sw); pop(); }
    push(); translate(ex, hy + .5 * s + 4.35 * eu); mouth(eu, o.mouth, sw); pop();
    pop();
  }

  // ---------- the snail: (x, y) = ground point under its middle, facing right. s = unit. ----------
  function snail(x, y, s, o = {}) {
    const sw = clamp(s / 40, .5, 1.6), t = o.t || 0;
    boilSeed('snail body');
    paint(ellPts(x, y + .1 * s, 3.3 * s, .35 * s, 18), { fill: PAL.ink, fillOp: 80, bleed: .2, ink: null });   // contact shadow
    const B = [[x - 3 * s, y - .3 * s], [x - 1 * s, y - .42 * s], [x + 1 * s, y - .45 * s], [x + 1.95 * s, y - .95 * s], [x + 2.2 * s, y - 1.7 * s]];
    ch(ribbon(B, .6 * s, 1.35 * s), '#CFD3A6');
    boilSeed('snail shell');
    const cx = x - .7 * s, cy = y - 1.75 * s;
    ch(ellPts(cx, cy, 1.6 * s, 1.5 * s, 22), '#B8774C');
    const sp = []; for (let i = 0; i < 26; i++) { const a = i * .42, r = 1.3 * s * (1 - i / 28); sp.push([cx + .15 * s + Math.cos(a) * r, cy + .1 * s + Math.sin(a) * r * .95]); }
    inkLine(sp.reverse(), sw * .7, mixCol('#7A4428', PAL.ink, .3), 'ink', .6);
    boilSeed('snail face');
    const hx = x + 2.15 * s, hy = y - 2.05 * s;
    for (const k of [0, 1]) {   // eye stalks, swaying out of step
      const tip = [hx + (k ? .75 : -.15) * s + Math.sin(t * 2.2 + k * 1.7) * .1 * s, hy - (1.55 - k * .15) * s];
      inkLine([[hx + (k ? .25 : -.05) * s, hy + .2 * s], [(hx + tip[0]) / 2, (hy + tip[1]) / 2 - .05 * s], tip], sw * 2.2, '#CFD3A6', 'ink', .5);
      inkLine([[hx + (k ? .25 : -.05) * s, hy + .2 * s], [(hx + tip[0]) / 2, (hy + tip[1]) / 2 - .05 * s], tip], sw * .5, PAL.ink, 'inkfine', .5);
      paint(ellPts(...tip, .42 * s, .46 * s, 14), { wash: PAL.cream, ink: PAL.ink, sw: sw * .6 });
      push(); translate(tip[0] + .05 * s, tip[1] + .03 * s); eye(o.eyes || 'shine', k ? 1 : -1, .2 * s, o, sw); pop();
    }
    push(); translate(hx + .55 * s, hy + .85 * s + 4.35 * .22 * s); mouth(.22 * s, o.mouth, sw); pop();
    if (o.blush) paint(ellPts(hx + .95 * s, hy + .7 * s, .22 * s, .12 * s, 10), { fill: PAL.rose, fillOp: 160 * o.blush, ink: null });
  }

  // ---------- the scene ----------
  function scene(look, t) {
    LK = LOOKS[look]; LKN = look;
    const PB = look === 'D';
    const NIGHT = PB ? '#4E5E98' : '#1B1E3A', TRUNK = PB ? '#7280B0' : '#272B4C', GROUND = PB ? '#5F6B8E' : '#1F2338',
          ROOT = PB ? '#7E6A84' : '#2C2440', MOSS = PB ? '#8DBA68' : '#6E9F58', FOG = PB ? '#B9C0DA' : '#3B3F62';
    camBegin(960, 540, 1.0);
    boilSeed('sky'); bg(rectPts(-80, -80, W + 160, H + 160), NIGHT);
    for (let i = 0; i < 6; i++) {   // far trunks, paler and bluer with distance
      boilSeed('trunk' + i);
      const x = 120 + i * 340 + hash(i) * 80, w = 70 + 60 * hash(i + 9);
      const tc = mixCol(TRUNK, PB ? '#8E9AC4' : '#3A3F66', hash(i + 3) * .5);
      if (PB) {
        const L = [[x + w * .08, -60], [x + jit(3), 330], [x - 8, 705]], R = [[x + w * .92, -60], [x + w + jit(3), 330], [x + w + 8, 705]];
        bg([...L, ...R.slice().reverse()], tc);
        for (const side of [L, R]) inkLine(side, .4, PAL.ink, 'inkfine', .5);
      } else bg(rectPts(x, -60, w, 900, 4), tc);
    }
    for (let i = 0; i < 4; i++) {   // fog banks, drifting
      boilSeed('fog' + i);
      bg(ellPts(300 + i * 480 + 30 * Math.sin(t + i), 470 + 60 * hash(i + 20), 420, 90, 24, 8), FOG, false, look === 'B' ? { ink: null, wash: mixCol(FOG, NIGHT, .3) } : {});
    }
    boilSeed('ground'); bg(rectPts(-80, 700, W + 160, 500, 3), GROUND);
    boilSeed('root'); bg(ribbon([[1180, 800], [1380, 600], [1560, 420], [1820, 330], [2050, 320]], 120, 60), ROOT, false, { ink: PAL.ink, sw: .7 });
    boilSeed('root2'); bg(ribbon([[-80, 640], [180, 690], [330, 770], [420, 820]], 90, 30), ROOT, false, { ink: PAL.ink, sw: .7 });

    // the moss path, lit by Prao: dark at the edges, bright in the middle (stepped bands in the flat look)
    const cx = 960, cy = 815;
    [[640, 95, .0], [470, 72, .45], [300, 52, .8]].forEach(([rx, ry, k], i) => {
      boilSeed('moss' + i);
      bg(ellPts(cx + 20 * i, cy, rx, ry, 30, 5), mixCol(mixCol(MOSS, GROUND, .75), mixCol(MOSS, '#C8E08A', .25), k), true);
    });
    boilSeed('puddle');
    bg(ellPts(1530, 850, 150, 24, 20, 2), '#2A3E66', false, { ink: PAL.ink, sw: .5 });
    inkLine([[1440, 846], [1500, 843]], .6, '#E8D49A', 'inkfine', 0);   // a glint of the light in it
    for (let i = 0; i < 14; i++) {   // grass and moss tufts along the lit path
      boilSeed('tuft' + i);
      const x = 520 + i * 68 + 20 * hash(i), y = 815 + (hash(i + 5) - .5) * 70, sw2 = wob(t, .6, hash(i) * 3) * 4, col = mixCol(MOSS, '#E6F0B0', .35 * (1 - Math.abs(x - cx) / 520));
      for (const k of [-1, 0, 1]) inkLine([[x + k * 6, y], [x + k * 9 + sw2, y - 18 - 10 * hash(i + k + 2)]], .6, col, 'inkfine', .4);
    }
    for (let i = 0; i < 5; i++) { boilSeed('pebble' + i); bg(ellPts(760 + i * 120 + 30 * hash(i + 40), 820 + 25 * (hash(i + 41) - .5), 16 + 8 * hash(i), 10, 10, 1), '#8C8A9E', true, { ink: PAL.ink, sw: .45 }); }

    // fern fronds framing the frame (the ferns are home): one hanging in top left, one rising bottom right
    const frond = (key, P, w, col) => {
      boilSeed(key); const C = through(P, 8);
      inkLine(C, LKN === 'D' ? .45 : 1.2, PAL.ink, LKN === 'D' ? 'inkfine' : 'ink', .4);
      for (let i = 2; i < C.length - 1; i++) {
        const a = C[i - 1], b = C[i + 1], d = Math.atan2(b[1] - a[1], b[0] - a[0]), len = w * (1 - i / C.length * .7);
        for (const sd of [-1, 1]) {
          const ang = d + sd * 1.05 + .05 * Math.sin(t * 1.5 + i), m = [C[i][0] + Math.cos(ang) * len * .55, C[i][1] + Math.sin(ang) * len * .55];
          paint(ellPts(...m, len * .55, len * .18, 10, 0, ang), { ...LK.char(col), sw: LKN === 'B' ? 1 : LKN === 'D' ? .3 : .55 });
        }
      }
    };
    frond('frondTL', [[-60, -40], [160, 40], [330, 170], [420, 300]], 90, '#2F5A55');
    frond('frondBR', [[2000, 1140], [1800, 1000], [1700, 880], [1660, 760]], 80, '#2A4F4A');
    snail(620, 812, 52, { t, eyes: PB ? 'dot' : 'shine', mouth: 'cat', lookX: .6, lookY: -.7, blush: .4 });
    prao(1010, 590 + 12 * Math.sin(t * TAU * .8), 50, { t, light: 1, flip: true, eyes: 'happy', mouth: 'smile', blush: .5 });
    camEnd();
  }

  for (const k of ['A', 'B', 'C', 'D']) { LOOPS['style' + k] = t => scene(k, t); LOOPS['style' + k].len = 2; }
})();
