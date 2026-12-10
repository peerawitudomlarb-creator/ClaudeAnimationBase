// prao.js: "Prao", a ~60 s picture-book short (look D: thin shaky pen line, pale see-through watercolour, bare paper).
// A small firefly hides his light because it's tiny next to the moon; on a foggy night a lost snail needs it.
// See STORYBOARD.md (the 60-second cut). Every shot has one character action.
(() => {
  const INK = PAL.ink, GOLD = '#FFD36A', DEEP = '#2A3160';
  const NIGHT = '#4E5E98', GROUND = '#5F6B8E', ROOT = '#7E6A84', MOSS = '#8DBA68', FOG = '#C3C9DF', TRUNK = '#7280B0', FERN = '#5E8C72';

  // ---------- the look ----------
  const dk = (c, d = 0) => d > 0 ? mixCol(c, DEEP, d) : c;
  const bgP = (pts, c, o = {}) => paint(pts, { wash: c, washOp: 150, fill: mixCol(c, '#2E3C78', .25), fillOp: 140, bleed: .3, tex: .55, border: .6, ink: null, ...o });
  const soft = (pts, c, op = 120, o = {}) => paint(pts, { fill: c, fillOp: op, bleed: .3, tex: .4, border: .5, ink: null, ...o });
  const chP = (pts, c, o = {}) => paint(pts, { wash: mixCol(c, PAL.paper, .3), fill: mixCol(c, INK, .15), fillOp: 45, bleed: .1, tex: .4, border: .5, ink: INK, sw: .5, br: 'inkfine', ...o });
  const flat = (pts, c, o = {}) => paint(pts, { wash: mixCol(c, PAL.paper, .25), ink: INK, sw: .4, br: 'inkfine', ...o });
  const pen = (pts, sw = .45, col = INK, curv = .5) => inkLine(pts, sw, col, 'inkfine', curv);
  const WING = { wash: PAL.cream, washOp: 150, ink: INK, sw: .35, br: 'inkfine' };

  // ---------- Prao (and the other fireflies): (x, y) = thorax centre, s = unit; faces right unless flip ----------
  //   light 0..1, eyes, mouth, blush, squint, lookX/lookY, dy (in s/2), sq, rot, wave 0..1 (front leg waves),
  //   droop 0..1 (antennae), col { head, body }, emote/emoteK/emoteAge, pool (size of the light pool), halo (drawn rays)
  function firefly(key, x, y, s, o = {}) {
    const t = o.t ?? T, L = clamp(o.light ?? 0), sw = clamp(s / 45, .35, 1.2), dir = o.flip ? -1 : 1, sq = o.sq || 0;
    if (typeof TALK !== 'undefined' && TALK[key]) o = { ...o, mouth: talkMouth(key, o.mouth) };
    y += (o.dy || 0) * s * .5;
    const tail = [x - dir * 1.75 * s, y + .35 * s];
    boilSeed(key + ' light');
    if (L > .02 && o.halo !== false) {
      soft(ellPts(...tail, s * 3.2 * L, s * 2.8 * L, 22, s * .1), '#FFE89A', 160);
      for (let i = 0; i < 11; i++) {
        const a = i / 11 * TAU + .2 + .05 * Math.sin(t * 2 + i), r0 = s * (1.4 + .15 * hash(i)), r1 = r0 + s * (.5 + .35 * hash(i + 4)) * L;
        pen([[tail[0] + Math.cos(a) * r0, tail[1] + Math.sin(a) * r0], [tail[0] + Math.cos(a) * r1, tail[1] + Math.sin(a) * r1]], .35, '#C9902E', 0);
      }
    }
    if (L > .02) glow(...tail, s * (3 + 8 * L) * (o.pool ?? 1), GOLD, .3 + .5 * L);
    const fl = Math.sin(t * TAU * 6 + (o.seed || 0)) * .25 * (o.flap ?? 1);
    const body = () => { push(); translate(x, y); rotate(o.rot || 0); scale(dir * (1 + sq * .6), 1 - sq); };
    body();
    boilSeed(key + ' wingB');
    push(); translate(-.3 * s, -.75 * s); rotate(-1.05 + fl); paint(ellPts(-1.3 * s, 0, 1.45 * s, .55 * s, 14), { ...WING, sw: sw * .35 }); pop();
    boilSeed(key + ' body');
    for (let i = 0; i < 3; i++) {
      if (i === 2 && o.wave > .02) continue;   // drawn in front, below
      pen([[-.6 * s + i * .5 * s, .6 * s], [-.75 * s + i * .5 * s, 1.15 * s], [-.55 * s + i * .5 * s, 1.35 * s]], sw * .55, INK, .4);
    }
    chP(ellPts(-1.75 * s, .35 * s, 1.15 * s, .9 * s, 16, 0, -.25), mixCol('#A69A7C', '#FFE58A', L), { sw: sw * .5, fill: '#FFF2B0', fillOp: 70 * L });
    pop();
    if (L > .02) glow(...tail, s * 1.6, '#FFF1B8', .8 * L);
    body();
    const C = o.col || {};
    chP(ellPts(-.15 * s, 0, .95 * s, .85 * s, 14), C.body || '#6B5A86', { sw: sw * .5 });
    pen([[-.9 * s, -.1 * s], [-.85 * s, .45 * s]], sw * .4, INK, .3);
    const hx = 1.15 * s, hy = -.4 * s, dr = o.droop || 0;
    boilSeed(key + ' head');
    for (const k of [0, 1]) {
      const bx = hx + (-.2 + k * .45) * s, tip = [bx + (.7 + k * .2 + .4 * dr) * s, hy - (1.9 - k * .2 - 1.5 * dr) * s + Math.sin(t * 3 + k) * .08 * s];
      pen([[bx, hy - .9 * s], [bx + (.25 + .2 * dr) * s, hy - (1.5 - .5 * dr) * s], tip], sw * .55, INK, .6);
      flat(ellPts(...tip, .16 * s, .16 * s, 8), PAL.ochre, { sw: sw * .35 });
    }
    chP(ellPts(hx, hy, 1.15 * s, 1.05 * s, 18), C.head || '#E9A56E', { sw: sw * .5 });
    boilSeed(key + ' wingF');
    push(); translate(-.15 * s, -.8 * s); rotate(-.62 - fl); paint(ellPts(-1.35 * s, 0, 1.6 * s, .62 * s, 14), { ...WING, sw: sw * .35 }); pop();
    boilSeed(key + ' face');
    const eu = .27 * s, ex = hx + .2 * s;
    if (o.blush > .02) for (const sd of [-1, 1]) soft(ellPts(ex + sd * .78 * s, hy + .35 * s, .26 * s, .13 * s, 10), PAL.rose, 170 * clamp(o.blush));
    const sqz = clamp(o.squint || 0);
    for (const sd of [-1, 1]) {
      push(); translate(ex + sd * .45 * s, hy - .15 * s);
      if (sqz > .8) pen([[-.22 * s, 0], [.22 * s, 0]], sw * .9, INK, 0); else { scale(1, 1 - sqz * .8); eye(o.eyes || 'dot', sd, eu, o, sw); }
      pop();
    }
    push(); translate(ex, hy + .5 * s + 4.35 * eu); mouth(eu, o.mouth, sw); pop();
    if (o.wave > .02) {   // the front leg waves in front of him, like a hand
      boilSeed(key + ' wave');
      const ang = lerp(1.2, -.55 + .35 * Math.sin(t * 13), o.wave), b0 = [.3 * s, .8 * s], mid = [b0[0] + Math.cos(ang + .6) * 1.05 * s, b0[1] + Math.sin(ang + .6) * 1.05 * s], tip = [mid[0] + Math.cos(ang) * 1.1 * s, mid[1] + Math.sin(ang) * 1.1 * s];
      pen([b0, mid, tip], sw * 1.1, INK, .4);
      flat(ellPts(...tip, .16 * s, .16 * s, 8), '#6B5A86', { sw: sw * .3 });
    }
    pop();
    if (o.emote) emote(o.emote, x + dir * 1.2 * s, y - 2.9 * s, s * .32, o.emoteK ?? 1, o.emoteAge ?? t);
  }
  // A small, far firefly: a light with a dot of a body.
  function speck(key, x, y, r, a = 1) {
    boilSeed(key);
    glow(x, y, r * 4, GOLD, .7 * a);
    flat(ellPts(x + r * .5, y - r * .4, r * .55, r * .5, 8), '#6B5A86', { sw: .3 });
    soft(ellPts(x - r * .3, y + r * .1, r * .7, r * .6, 8), '#FFE58A', 200 * a);
  }

  // ---------- the snail: (x, y) = ground point under its middle, facing right unless flip ----------
  //   curl 0..1 (pulls into its shell), look -1..1 (stalks turn), point 0..1 (the front stalk points down-forward),
  //   lean (in s, toward its heading), cry, eyes, mouth, blush, lookX/lookY, emote/emoteK/emoteAge
  function snail(x, y, s, o = {}) {
    const t = o.t ?? T, sw = clamp(s / 45, .35, 1.2), cu = clamp(o.curl || 0), dir = o.flip ? -1 : 1, lk = o.look || 0;
    if (typeof TALK !== 'undefined' && TALK.snail) o = { ...o, mouth: talkMouth('snail', o.mouth) };
    boilSeed('snail shadow');
    soft(ellPts(x, y + .1 * s, 3.2 * s * (1 - .4 * cu), .3 * s, 16), INK, 70);
    push(); translate(x, y); scale(dir, 1); rotate(o.rot || 0);
    const sh = o.shiver ? Math.sin(t * 60) * .05 * s : 0;
    translate(sh, 0);
    const len = 1 - .62 * cu, lean = o.lean || 0;
    const hx = (2.15 * len + lean) * s, hy = -(2.05 - .9 * cu) * s;
    boilSeed('snail body');
    const B = [[-3 * s * len, -.3 * s], [-1 * s * len, -.42 * s], [1 * s * len + lean * s * .5, -.45 * s], [hx - .25 * s, hy + 1.1 * s], [hx, hy + .35 * s]];
    chP(ribbon(B, .6 * s, 1.3 * s * (1 - .3 * cu)), '#CFD3A6', { sw: sw * .5 });
    boilSeed('snail shell');
    const cx = -.7 * s * len, cy = -1.75 * s;
    chP(ellPts(cx, cy, 1.6 * s, 1.5 * s, 20), '#C08355', { sw: sw * .55 });
    const sp = []; for (let i = 0; i < 24; i++) { const a = i * .42, r = 1.3 * s * (1 - i / 26); sp.push([cx + .15 * s + Math.cos(a) * r, cy + .1 * s + Math.sin(a) * r * .95]); }
    pen(sp.reverse(), sw * .5, mixCol('#7A4428', INK, .4), .6);
    boilSeed('snail face');
    const st = 1 - .75 * cu, P = clamp(o.point || 0);
    for (const k of [0, 1]) {
      const sway = Math.sin(t * 2.2 + k * 1.7) * .1, ang = -Math.PI / 2 + (k ? .35 : -.15) + lk * .55 + sway + (k ? P * 1.6 : 0);
      const L = (1.55 - k * .15 + (k ? P * .5 : 0)) * s * st, base = [hx + (k ? .25 : -.05) * s, hy + .2 * s];
      const tip = [base[0] + Math.cos(ang) * L, base[1] + Math.sin(ang) * L], mid = [(base[0] + tip[0]) / 2 - Math.sin(ang) * .08 * s, (base[1] + tip[1]) / 2];
      pen([base, mid, tip], sw * 2, '#CFD3A6', .5); pen([base, mid, tip], sw * .4, INK, .5);
      if (st > .35) {
        flat(ellPts(...tip, .4 * s * st, .44 * s * st, 12), PAL.cream, { sw: sw * .45 });
        push(); translate(tip[0], tip[1]); eye(o.eyes || 'dot', k ? 1 : -1, .2 * s * st, { ...o, lookX: (o.lookX || 0) + lk * .8 }, sw); pop();
        if (o.cry) for (let j = 0; j < 2; j++) {   // tears dripping from each eye
          const ph = frac(t * 1.4 + j * .5 + k * .3), d = [tip[0] + (k ? .3 : -.3) * s, tip[1] + (.35 + ph * 1.6) * s];
          flat(ellPts(d[0], d[1], .12 * s * (1 - ph * .4), .17 * s * (1 - ph * .4), 8), PAL.sky, { sw: sw * .3 });
        }
      }
    }
    if (st > .35) { push(); translate(hx + .55 * s, hy + .85 * s + 4.35 * .22 * s); mouth(.22 * s, o.mouth, sw); pop(); }
    if (o.blush > .02) soft(ellPts(hx + .95 * s, hy + .7 * s, .22 * s, .12 * s, 10), PAL.rose, 160 * clamp(o.blush));
    pop();
    if (o.emote) emote(o.emote, x + dir * (hx / s + .6) * s, y + hy - 1.6 * s, s * .3, o.emoteK ?? 1, o.emoteAge ?? t);
  }

  // ---------- scenery pieces ----------
  // A fern frond along P: a pen midrib with pointed leaflets; flutter sways the leaflets.
  function frond(key, P, w, col, o = {}) {
    boilSeed(key); const C = through(P, 3), n = C.length;
    pen(C, o.sw ?? .45, INK, .4);
    for (let i = 1; i < n - 1; i++) {
      const a = C[i - 1], b = C[i + 1], d = Math.atan2(b[1] - a[1], b[0] - a[0]), len = w * (1 - i / n * .75);
      for (const sd of [-1, 1]) {
        const ang = d + sd * (1 - .15 * i / n) + .06 * Math.sin(T * 1.5 + i + (o.ph || 0)), u = [Math.cos(ang), Math.sin(ang)], v = [-u[1], u[0]];
        const b0 = C[i], tip = [b0[0] + u[0] * len, b0[1] + u[1] * len], m = [b0[0] + u[0] * len * .45, b0[1] + u[1] * len * .45];
        flat([b0, [m[0] + v[0] * len * .17, m[1] + v[1] * len * .17], tip, [m[0] - v[0] * len * .17, m[1] - v[1] * len * .17]], col, { curv: .5, sw: .3 });
      }
    }
  }
  function star(key, x, y, r, tw = 1) {
    boilSeed(key);
    flat(starPts(x, y, r * tw, .45, 5, -Math.PI / 2 + .1 * hash(x)), '#F6E3A0', { sw: .35 });
  }
  function cloud(key, cx, cy, rx, ry, col = '#9AA0C0') {
    boilSeed(key);
    // a row of round puffs (big in the middle) on a flat-ish base; the outline is their union, seen from the centre
    const n = 5, B = [];
    for (let i = 0; i < n; i++) { const f = i / (n - 1) * 2 - 1, r = ry * (1.05 - .45 * f * f) * (.9 + .2 * hash(i + cx)); B.push([f * rx * .72, -r * .35 + ry * .25, r]); }
    B.push([0, ry * .15, ry * .9], [-rx * .45, ry * .3, ry * .6], [rx * .45, ry * .3, ry * .6]);
    const out = [], base = cy + ry * .55;
    for (let i = 0; i < 64; i++) {
      const a = i / 64 * TAU, u = [Math.cos(a), Math.sin(a)]; let best = 0;
      for (const [bx, by, r] of B) { const uc = u[0] * bx + u[1] * by, disc = r * r - (bx * bx + by * by - uc * uc); if (disc >= 0) best = Math.max(best, uc + Math.sqrt(disc)); }
      out.push([cx + u[0] * best, Math.min(base, cy + u[1] * best)]);
    }
    bgP(out, col, { ink: INK, sw: .3, br: 'inkfine', curv: .5 });
    for (let i = 1; i < n - 1; i++) { const [bx, by, r] = B[i]; soft(ellPts(cx + bx - r * .15, cy + by - r * .25, r * .55, r * .4, 14, 2), mixCol(col, '#E4E6F2', .45), 110); }
    soft(ellPts(cx, base - ry * .18, rx * .8, ry * .2, 16, 2), dk(col, .18), 90);
  }
  function moon(x, y, r, a = 1) {
    boilSeed('moon');
    if (a > .05) glow(x, y, r * 3, '#FFF3C8', .5 * a);
    flat(ellPts(x, y, r, r, 24, 1), mixCol('#F6EDC6', NIGHT, 1 - a), { sw: .5 });
    soft(ellPts(x - r * .3, y - r * .2, r * .25, r * .2, 10), '#E8D79A', 120 * a);
  }
  // A big leaf that swings across the frame: 0 → .5 closes, .5 → 1 opens (screen space).
  function leafWipe(p) {
    if (p <= 0 || p >= 1) return;
    const k = p < .5 ? easeOut(p * 2) : 1 - ease((p - .5) * 2), a = lerp(-1.75, -.08, k), pv = [-260, 1340];
    boilSeed('leafwipe');
    const L = 3200, W2 = 1500, u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], at = (f, g) => [pv[0] + u[0] * L * f + v[0] * W2 * g, pv[1] + u[1] * L * f + v[1] * W2 * g];
    const pts = []; for (let i = 0; i <= 12; i++) { const f = i / 12; pts.push(at(f, .5 * Math.sin(f * Math.PI) ** .7)); } for (let i = 11; i >= 1; i--) { const f = i / 12; pts.push(at(f, -.5 * Math.sin(f * Math.PI) ** .7)); }
    paint(pts, { wash: '#5E8C72', washOp: 255, fill: '#3F6B5E', fillOp: 90, bleed: .1, tex: .5, ink: INK, sw: .8, br: 'inkfine' });
    pen([at(0, 0), at(.5, .02), at(.98, 0)], 1.2, INK, .4);
    for (let i = 1; i < 9; i++) for (const sd of [-1, 1]) pen([at(i / 10, 0), at(i / 10 + .08, sd * .3 * Math.sin(i / 10 * Math.PI))], .5, mixCol(INK, '#5E8C72', .4), .5);
  }

  // ---------- world V: the valley at dusk (shots 1–2). dusk 0..1 = how far the sun has set ----------
  const FERN_V = [1400, 870], VALLEY_BOTTOM = 1290;
  function valley(t, dusk) {
    const sky = (c1, c2) => mixCol(c1, c2, dusk);
    boilSeed('vsky'); bgP(rectPts(-600, -1500, 3200, 2700), sky('#93A3CF', NIGHT));
    boilSeed('vglow'); soft(ellPts(1100, 700, 1500, 420, 30, 10), sky('#F0B79A', '#6A6FA8'), 170);
    boilSeed('vglow2'); soft(ellPts(1150, 690, 900, 200, 26, 8), sky('#F5D29A', '#8A82B0'), 150);
    for (let i = 0; i < 40; i++) {   // stars come out as the sun goes
      const a = clamp((dusk - .3 - hash(i) * .4) * 4); if (a < .05) continue;
      star('vstar' + i, hash(i + 1) * 2600 - 400, -1300 + hash(i + 2) * 1700, (5 + 6 * hash(i + 3)) * a, 1 + .15 * Math.sin(t * 3 + i));
    }
    const sunY = lerp(560, 780, dusk);
    boilSeed('sun'); if (dusk < .98) { glow(1150, sunY, 260, '#FFD7A0', .6 * (1 - dusk)); flat(ellPts(1150, sunY, 70, 70, 22, 1), '#F4B66A'); }
    boilSeed('ridge'); bgP([[-600, 700], [-100, 640], [400, 690], [900, 650], [1400, 700], [1900, 640], [2600, 690], [2600, 1300], [-600, 1300]], dk('#8A86B0', dusk * .3), { washOp: 255, ink: INK, sw: .4, br: 'inkfine', curv: .4 });
    boilSeed('hills'); bgP(ellPts(500, 1050, 1100, 300, 32, 3), dk('#86A57C', dusk * .35), { washOp: 255, ink: INK, sw: .4, br: 'inkfine' });
    boilSeed('hills2'); bgP(ellPts(1700, 1080, 1200, 260, 32, 3), dk('#7C9E78', dusk * .35), { washOp: 255, ink: INK, sw: .4, br: 'inkfine' });
    boilSeed('stream');
    bgP(ribbon([[-200, 1200], [200, 1000], [600, 930], [900, 860], [1100, 820]], 220, 30), dk('#BFD5E6', dusk * .3), { ink: INK, sw: .4, br: 'inkfine' });
    for (let i = 0; i < 5; i++) pen([[200 + i * 150 + 30 * Math.sin(t + i), 1010 - i * 40], [260 + i * 150 + 30 * Math.sin(t + i), 1006 - i * 40]], .4, '#EEF4FA', 0);
    // the fern clump, home of the fireflies
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * .38 + .03 * Math.sin(t * .9 + i), l = 260 + 60 * hash(i + 30);
      const P = [FERN_V, [FERN_V[0] + Math.cos(a) * l * .5, FERN_V[1] + Math.sin(a) * l * .55], [FERN_V[0] + Math.cos(a + (i < 3 ? -.5 : .5)) * l, FERN_V[1] + Math.sin(a) * l * .7 + 40]];
      frond('vfern' + i, P, 62, dk(FERN, dusk * .3), { ph: i });
    }
  }

  // ---------- world W: the forest floor at night (shots 3–13) ----------
  //   o.cloud 0..1 covers the moon, o.fog 0..1, o.dark 0..1, o.bend 0..1 (Prao's leaf bends down over him),
  //   o.light [x, y, r] reveals the moss path, o.home 0..1 (the hollow's warm light)
  const LAND = [995, 690];
  const GY = 900, PRAO_SEAT = [1290, 795], SNAIL_HOME = [2300, GY], PUDDLE = [1500, GY + 6], TWIG = [1900, 790], ROCK = [640, GY - 40];
  function forestBack(t, o = {}) {
    const d = o.dark || 0, cl = clamp(o.cloud || 0);
    boilSeed('wsky'); bgP(rectPts(-800, -900, 4400, 2400), dk(NIGHT, d * .5));
    boilSeed('wsky2'); soft(ellPts(1500, -300, 2200, 700, 26, 10), dk('#3E4C86', d * .5), 150);
    for (let i = 0; i < 46; i++) {
      const sx = hash(i + 50) * 3600 - 600, sy = -850 + hash(i + 51) * 1250, hidden = cl * clamp(1.4 - Math.abs(sx - 1700) / 1400);
      if (hidden > .7) continue;
      star('wstar' + i, sx, sy, (4 + 6 * hash(i + 52)) * (1 - hidden), 1 + .2 * Math.sin(t * (2 + hash(i)) + i));
    }
    const drawClouds = () => { if (cl > .01) {   // the cloud bank slides in from the right and swallows the moon
      const k = ease(cl);
      cloud('cl1', lerp(2900, 1750, k), 150, 520, 170, dk('#8E94B6', d * .3));
      cloud('cl2', lerp(3400, 2250, k), 20, 600, 190, dk('#7E85AA', d * .3));
      cloud('cl3', lerp(2600, 1150, k), 330, 480, 150, dk('#959BBC', d * .3));
    } };
    for (let i = 0; i < 9; i++) {   // trunks, pen on their two sides
      boilSeed('trunk' + i);
      const x = -200 + i * 420 + 90 * hash(i + 60), w = 80 + 70 * hash(i + 61), tc = dk(mixCol(TRUNK, '#8E9AC4', hash(i + 62) * .5), d * .4);
      const Lp = [[x + w * .08, -900], [x + jit(3), 300], [x - 10, GY - 150]], Rp = [[x + w * .92, -900], [x + w + jit(3), 300], [x + w + 10, GY - 150]];
      bgP([...Lp, ...Rp.slice().reverse()], tc); for (const sd of [Lp, Rp]) pen(sd, .4, INK, .5);
    }
    boilSeed('canopy'); bgP(ellPts(1300, -700, 2600, 420, 30, 8), dk('#3D4A72', d * .4));
    moon(1700, 150, 110, 1 - .85 * cl); drawClouds();
    boilSeed('ground'); bgP(rectPts(-800, GY - 160, 4400, 1200, 3), dk(GROUND, d * .4), { washOp: 255 });
    boilSeed('groundline'); pen([[-800, GY - 150], [1200, GY - 158], [3600, GY - 148]], .4, INK, .3);
    // the moss path: hidden in the dark, revealed wherever Prao's light falls
    const lt = o.light;
    for (let i = 0; i < 44; i++) {
      const mx = 500 + i * 46 + 18 * hash(i + 70), my = GY - 30 + 50 * (hash(i + 71) - .5);
      let k = .12;
      if (lt) k = Math.max(k, clamp(1.15 - Math.hypot(mx - lt[0], (my - lt[1]) * 1.6) / lt[2]));
      if (o.allLit) k = Math.max(k, .8);
      boilSeed('moss' + i);
      soft(ellPts(mx, my, 60, 20, 12, 3), mixCol(dk(GROUND, d * .4), MOSS, k), 90 + 110 * k);
      if (k > .45) pen([[mx - 8, my - 4], [mx - 4 + 4 * Math.sin(t * 2 + i), my - 20]], .35, mixCol(MOSS, '#E6F0B0', .5), .3);
    }
    boilSeed('root1'); bgP(ribbon([[820, GY + 40], [930, GY - 130], [1060, GY - 160], [1150, GY + 30]], 70, 40), dk(ROOT, d * .3), { ink: INK, sw: .45, br: 'inkfine' });
    boilSeed('root2'); bgP(ribbon([[-200, GY - 60], [150, GY - 20], [380, GY + 20]], 90, 30), dk(ROOT, d * .3), { ink: INK, sw: .45, br: 'inkfine' });
    boilSeed('rock'); chP(ellPts(ROCK[0], ROCK[1], 120, 70, 18, 3), dk('#9A98AE', d * .4));
    boilSeed('puddle'); flat(ellPts(...PUDDLE, 130, 22, 18, 2), dk('#5E7FB0', d * .3));
    boilSeed('puddle2'); flat(ellPts(480, GY + 10, 80, 16, 14, 2), dk('#5E7FB0', d * .3));
    // the thorny twig, hanging low over the path
    boilSeed('twig');
    const tw = [[1700, GY - 330], [1800, TWIG[1] - 90], [1900, TWIG[1] - 10], [2030, TWIG[1] - 30]], twc = dk('#7A6274', d * .3);
    bgP(ribbon(tw, 34, 8), twc, { ink: INK, sw: .45, br: 'inkfine' });
    const C = through(tw);
    for (const [i, sd, l] of [[7, -1, 90], [13, 1, 45]]) {   // two side shoots
      const p = C[i]; if (!p) continue; const q = [p[0] + 30, p[1] + sd * l];
      bgP(ribbon([p, [lerp(p[0], q[0], .5) + 10, lerp(p[1], q[1], .5)], q], 12, 4), twc, { ink: INK, sw: .4, br: 'inkfine' });
      flat(ellPts(q[0] + 18, q[1] + sd * 6, 22, 9, 10, 1, sd * .5), dk(FERN, d * .35), { sw: .35 });
    }
    for (let i = 2; i < C.length - 1; i += 2) {   // thorns: little dark triangles, alternating sides
      const a = C[i - 1], b = C[i + 1], p = C[i], dx = b[0] - a[0], dy = b[1] - a[1], dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl, sd = (i / 2) % 2 ? 1 : -1;
      const w = lerp(15, 4, i / C.length), L2 = 22 - 8 * i / C.length;
      flat([[p[0] - dx / dl * 8, p[1] - dy / dl * 8], [p[0] + dx / dl * 8, p[1] + dy / dl * 8], [p[0] + sd * nx * (w / 2 + L2) + dx / dl * 10, p[1] + sd * ny * (w / 2 + L2) + dy / dl * 10]], INK, { sw: .3 });
    }
    // the snail's home: a hollow in a stump, with a warm light inside
    boilSeed('stump');
    const [hx, hy] = SNAIL_HOME;
    chP([[hx - 150, GY + 20], [hx - 130, GY - 220], [hx - 60, GY - 250], [hx + 50, GY - 235], [hx + 130, GY - 210], [hx + 160, GY + 20]], dk('#8C7A86', d * .3), { curv: .3 });
    flat(ellPts(hx, GY - 70, 62, 80, 16, 2), dk('#3A3352', d * .3));
    const hm = clamp(o.home ?? 0);
    if (hm > .02) { glow(hx, GY - 70, 160 + 60 * hm, '#FFC97A', .5 + .5 * hm); soft(ellPts(hx, GY - 60, 45, 55, 12), '#FFE3A0', 170 * hm); }
    for (let i = 0; i < 4; i++) pen([[hx - 120 + i * 70, GY - 200 + 20 * hash(i)], [hx - 110 + i * 70, GY - 120]], .35, INK, .3);
  }
  // Prao's fern: a clump whose lowest frond can bend down over him like a blanket (bend 0..1).
  function fernClump(t, o = {}, front = false) {
    const b = [1330, GY - 150], d = o.dark || 0, col = dk(FERN, d * .35);
    if (!front) {
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i - 2) * .42 + .03 * Math.sin(t * .8 + i), l = 330 + 70 * hash(i + 80);
        frond('wfern' + i, [b, [b[0] + Math.cos(a) * l * .5, b[1] + Math.sin(a) * l * .55], [b[0] + Math.cos(a + (i < 2 ? -.5 : .5)) * l, b[1] + Math.sin(a) * l * .6 + 50]], 75, col, { ph: i });
      }
      // the seat frond Prao sits on
      frond('seat', [b, [1250, GY - 120], [1150, GY - 90], [1060, GY - 110]], 45, col, { ph: 9 });
    } else {
      // one broad leaf on a stalk: raised up-left (bend 0), laid down over his seat like a blanket (bend 1)
      const bend = ease(clamp(o.bend || 0)), pv = [1420, GY - 140], a = lerp(Math.PI + 1.05, Math.PI - .45, bend) + .02 * Math.sin(T * 1.1);
      const L = 320, HW = 100, u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], at = (f, g) => [pv[0] + u[0] * L * f + v[0] * g, pv[1] + u[1] * L * f + v[1] * g];
      boilSeed('blanket');
      pen([[b[0] + 40, b[1] + 60], [lerp(b[0] + 40, pv[0], .5) + 10, lerp(b[1] + 60, pv[1], .5)], pv], 1, mixCol(col, INK, .3), .5);
      const pts = []; for (let i = 0; i <= 14; i++) { const f = i / 14; pts.push(at(f, HW * Math.sin(f * Math.PI) ** .6 * (1 - .25 * f))); }
      for (let i = 13; i >= 1; i--) { const f = i / 14; pts.push(at(f, -HW * Math.sin(f * Math.PI) ** .6 * (1 - .25 * f))); }
      paint(pts, { wash: mixCol(col, '#7FAE8E', .25), washOp: 255, fill: dk(col, .15), fillOp: 90, bleed: .15, tex: .5, ink: INK, sw: .5, br: 'inkfine' });
      pen([at(0, 0), at(.5, 3), at(.97, 0)], .7, mixCol(INK, col, .3), .4);
      for (let i = 1; i < 7; i++) for (const sd of [-1, 1]) { const f = i / 8; pen([at(f, 0), at(f + .07, sd * HW * .55 * Math.sin(f * Math.PI) ** .6)], .35, mixCol(INK, col, .45), .5); }
    }
  }

  // ---------- shots ----------
  // Vertical (9:16) framing: the same world and blocking, but the camera follows the characters. camV takes the 16:9
  // camera, the subject points to keep in frame and k (0 = the 16:9 camera's centre, 1 = the subjects). In 16:9 it is
  // exactly camBegin(cx, cy, z).
  const VERT = H > W;
  function camV(cx, cy, z, pts, k = 1, o = {}) {
    if (!VERT) return camBegin(cx, cy, z);
    const zk = o.zk ?? 1.5, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const span = Math.max(...xs) - Math.min(...xs), spanY = Math.max(...ys) - Math.min(...ys);
    let sz = Math.min(z * zk, W * .8 / (span + 300), H * .5 / (spanY + 1)); sz = Math.max(sz, o.zmin ?? .5);
    const sx = (Math.max(...xs) + Math.min(...xs)) / 2, sy = (Math.max(...ys) + Math.min(...ys)) / 2 + (o.up ?? .03) * H / sz;
    const zz = lerp(z * (o.zk0 ?? 1.1), sz, k);
    let yy = lerp(cy, sy, k);
    if (o.maxY != null) yy = Math.min(yy, o.maxY - H / 2 / zz);
    camBegin(lerp(cx, sx, k), yy, zz);
  }
  const leaderCol = { head: '#F2C46A', body: '#3F6F86' };
  const swarm = (t, n, at) => { for (let i = 0; i < n; i++) { const p = at(i); if (p) speck('sw' + i, p[0], p[1], p[2], p[3] ?? 1); } };

  // 1 (0–5): the valley at dusk; the swarm leader wakes, stretches, lights up, and the others light after it
  // 2 (5–10): the sun goes; the leader waves the others up and leads the swarm spiralling into the sky
  function shotValley(t, lt) {
    const dusk = ease(seg(t, 4.6, 7.4));
    const upV = ease(seg(t, 6.2, 9.4)), ldr = [FERN_V[0] - 30 + Math.sin(upV * 6) * 80 * upV, lerp(FERN_V[1] - 40, -40, upV)];
    camV(kf(t, [[0, 960], [3.6, 1380], [6.2, 1380], [9.6, 1330]]), kf(t, [[0, 520], [3.6, 760], [6.2, 760], [9.6, -60]]), kf(t, [[0, 1], [3.6, 1.7], [6.2, 1.7], [9.6, 1.1]]),
      [ldr], lerp(.55, 1, ease(seg(t, 0, 3.6))), { zk: 1.25, maxY: VALLEY_BOTTOM });
    valley(t, dusk);
    // the swarm under the fern: lights come on one by one after the leader, then rise in a spiral (from 6.4 s)
    swarm(t, 18, i => {
      const on = seg(t, 3.9 + i * .05, 4.2 + i * .05); if (on < .02) return null;
      const base = [FERN_V[0] - 140 + 280 * hash(i + 3), FERN_V[1] - 50 - 90 * hash(i + 4)];
      const k = ease(seg(t, 6.4 + i * .06, 9.4 + i * .04)), ang = i * 2.4 + k * 7, rad = 60 + 140 * Math.sin(k * Math.PI) + 40 * hash(i);
      const top = [1330 + Math.cos(i * 2.4 + t * 1.3) * (90 + 120 * hash(i + 5)), -60 + Math.sin(i * 1.7 + t * 1.6) * (50 + 60 * hash(i + 6))];
      const x = lerp(base[0], top[0], k) + Math.cos(ang) * rad * (1 - k * .6), y = lerp(base[1], top[1], k) + Math.sin(ang) * rad * .3;
      return [x, y, 5 + 2 * hash(i + 7), on];
    });
    // the leader
    const lx = FERN_V[0] - 30, ly0 = FERN_V[1] - 40, up = ease(seg(t, 6.2, 9.4));
    const mood = emotions(t, [[0, 'sleepy'], [3.0, 'happy'], [5.0, 'excited']]);
    const stretch = Math.sin(Math.PI * seg(t, 3.0, 3.8));
    const wave = t > 5 && t < 6.3 ? Math.sin(Math.PI * seg(t, 5, 6.3)) : 0;
    const flip = t > 7.9 && t < 8.6;   // a little loop at the top: he turns round once
    firefly('leader', lx + Math.sin(up * 6) * 80 * up, lerp(ly0, -40, up), 24, {
      ...mood, light: seg(t, 3.5, 3.9), flip, wave, sq: (mood.sq || 0) - .25 * stretch + (t > 6 && t < 6.2 ? .2 : 0),
      rot: (mood.rot || 0) + (t > 7.9 && t < 8.6 ? TAU * seg(t, 7.9, 8.6) : 0), dy: up > 0 ? 0 : mood.dy, flap: t < 3 ? 0 : 1, pool: .6,
    });
    camEnd();
    if (t < 1.4) flash(1 - ease(t / 1.4), PAL.paper);   // fade in from the paper
  }

  // Prao's pose for the fern shots: he sits on his frond under the big fern.
  const seat = (o = {}) => ({ x: PRAO_SEAT[0], y: PRAO_SEAT[1], ...o });

  // 3 (10–15): from the swarm in the sky down to Prao, alone and dark on his frond; he shrinks from their light, looks at the moon
  function shotAlone(t, lt) {
    camV(kf(lt, [[0, 1330], [2.2, 1420], [5, 1450]]), kf(lt, [[0, -60], [2.2, 520], [5, 470]]), kf(lt, [[0, 1.1], [2.2, 1.3], [5, 1.15]]), [PRAO_SEAT], ease(seg(lt, .8, 2.8)));
    forestBack(t);
    swarm(t, 18, i => {   // the friends dance in the treetops (the same dance as the end of shot 2, for the match)
      const x = 1330 + Math.cos(i * 2.4 + t * 1.3) * (90 + 120 * hash(i + 5)), y = -60 + Math.sin(i * 1.7 + t * 1.6) * (50 + 60 * hash(i + 6));
      return [x, y, 5 + 2 * hash(i + 7), 1];
    });
    const pass = seg(lt, 1.8, 3.2);   // one friend swoops low past him and back up
    if (pass > 0 && pass < 1) { const p = arcPt([1700, 300], [900, 250], -380, pass); speck('swoop', p[0], p[1], 8); }
    fernClump(t);
    const mood = emotions(lt, [[0, 'neutral', { lookY: -.4 }], [2.3, 'nervous', { lookX: .6, lookY: -.5 }], [3.6, 'sad', { lookX: .8, lookY: -1, emote: null }]]);
    const shrink = Math.sin(Math.PI * seg(lt, 2.3, 3.4));
    const s = seat();
    firefly('prao', s.x, s.y, 40, { ...mood, light: 0, sq: (mood.sq || 0) + .22 * shrink, dx: 0, droop: seg(lt, 3.6, 4.6), flap: .2, seed: 1 });
    fernClump(t, {}, true);
    camEnd();
  }

  // 4 (15–20): a weak flicker of light, held up against the moon; it goes out, and he pulls his leaf over himself
  function shotHide(t, lt, dur) {
    camV(1450, 470, 1.15, [PRAO_SEAT], 1, { up: .02 });
    forestBack(t);
    fernClump(t);
    const L = lt < 1.2 ? .25 * seg(lt, .2, 1) * (.8 + .2 * Math.sin(lt * 30)) : lt < 3.2 ? .25 : .25 * (1 - seg(lt, 3.2, 3.6));
    const lift = Math.sin(Math.PI * seg(lt, 1.2, 3.3));   // tail lifted up toward the moon, then dropped
    const mood = emotions(lt, [[0, 'sad', { lookX: .8, lookY: -1 }], [1.0, 'hopeful', { lookX: .9, lookY: -1 }], [2.6, 'sad', { lookX: .3, lookY: .6 }], [3.7, 'shy', { lookX: -.4, lookY: .8 }]]);
    const s = seat();
    firefly('prao', s.x, s.y, 40, { ...mood, light: L, pool: .5, rot: -.55 * lift, droop: .7 * (1 - lift), flap: .2, seed: 1 });
    fernClump(t, { bend: seg(lt, 3.9, 4.7) }, true);
    camEnd();
    if (lt > dur - .6) leafWipe((lt - (dur - .6)) / 1.2);
  }

  // 5 (20–25): one night, he peeks out; a cloud bank swallows the moon and fog rolls in; he shivers and ducks back
  // 6 (25–29): a sob from the left; he looks, peeks out, and the camera follows his look to the snail by the rock
  // 7 (29–34): Prao flies down and asks (a tilted head, a "?"); the snail looks left, right, points at the puddle, cries
  // 8 (34–38): Prao rises to find the moon: nothing. He looks left, right — nobody — and decides
  // 9 (38–43): close-up: a deep breath, eyes squeezed shut, the tail glows... and blooms. He stares at it
  // 10 (43–47): he lifts the light up (it fades long before the treetops), then lowers it: a moss path appears
  // 11 (47–51.5): he waves "this way" and leads; the snail goes round the puddle and ducks under the thorny twig
  // 12 (51.5–55.5): home: the snail turns back and nuzzles Prao; hearts; Prao blushes
  // These are one continuous world and one continuous camera; the shot functions below share these tracks.
  const T5 = 20, T6 = 25, T7 = 29, T8 = 34, T9 = 38, T10 = 43, T11 = 47, T12 = 51.5, T13 = 55.5;
  // Prao's flight path (world point of his thorax) and the snail's crawl, as functions of video time
  const praoPos = t => {
    if (t < T7) return seat();
    if (t < T8) { const p = arcPt(PRAO_SEAT, LAND, -160, ease(seg(t, T7 + .1, T7 + 1.5))); return { x: p[0], y: p[1] }; }
    if (t < T9) return { x: LAND[0], y: LAND[1] - 140 * Math.sin(Math.PI * seg(t, T8, T8 + 1.8)) };
    if (t < T10) return { x: LAND[0], y: LAND[1] };
    if (t < T11) { const up = Math.sin(Math.PI * seg(t, T10, T10 + 2.2)); return { x: LAND[0] - 25 * seg(t, T10, T11), y: LAND[1] - 300 * up + 130 * seg(t, T10 + 2.2, T11) }; }
    if (t < T12) { const k = ease(seg(t, T11 + 1, T12)); return { x: lerp(970, 2140, k), y: 820 - (t > 50.1 && t < 51 ? 90 * Math.sin(Math.PI * seg(t, 50.1, 51)) : 0) + 20 * Math.sin(t * 3) }; }
    return { x: lerp(2140, 1950, ease(seg(t, T12, T12 + 1.5))), y: lerp(820, 760, ease(seg(t, T12, T12 + 1.5))) + 10 * Math.sin(T * 3) };
  };
  const snailPos = t => {
    if (t < T11 + 1.4) return { x: 760, y: GY };
    const k = ease(seg(t, T11 + 1.4, T12 + .9)), x = lerp(760, 2250, k);
    return { x, y: GY - (Math.abs(x - PUDDLE[0]) < 200 ? 26 * Math.cos((x - PUDDLE[0]) / 200 * Math.PI / 2) : 0) };
  };
  const praoLight = t => t < T9 + 2 ? 0 : t < T9 + 3.5 ? lerp(.15, .55, seg(t, T9 + 2, T9 + 3.5)) : t < T9 + 3.7 ? lerp(.55, 1, easeOut(seg(t, T9 + 3.5, T9 + 3.7))) : t < T10 ? 1 : t < T12 ? .9 : lerp(.9, .5, seg(t, T12, T12 + 1.2));

  function nightCam(t) {
    if (t < T6) return [1450, 470, 1.15];
    if (t < T7) { const k = ease(seg(t, T6 + 1.4, T6 + 3.2)); return [lerp(1450, 900, k), lerp(470, 760, k), lerp(1.15, 1.45, k)]; }
    if (t < T8) return [lerp(900, 950, ease(seg(t, T7, T7 + 1.5))), 760, 1.45];
    if (t < T9) { const k = ease(seg(t, T8, T8 + .9)); return [950, lerp(760, 520, k), lerp(1.45, 1.05, k)]; }
    if (t < T10) { const k = ease(seg(t, T9, T9 + 1.2)), p = praoPos(t); return [lerp(950, p.x - 30, k), lerp(520, p.y - 10, k), lerp(1.05, 2.4, k)]; }
    if (t < T11) { const k = ease(seg(t, T10, T10 + 1)); return [lerp(900, 980, k), lerp(780, 560, k), lerp(2.4, 1.05, k)]; }
    if (t < T12) { const p = praoPos(t), sn = snailPos(t), k = ease(seg(t, T11, T11 + 1)); return [lerp(980, (p.x + sn.x) / 2, k), lerp(560, 770, k), lerp(1.05, 1.35, k)]; }
    { const p = praoPos(t), sn = snailPos(t); return [(p.x + sn.x) / 2 + 40, 770, lerp(1.35, 1.6, ease(seg(t, T12, T12 + 2)))]; }
  }

  function shotNight(t, lt, dur) {
    const cl = ease(seg(t, T5 + .8, T5 + 3)), fog = seg(t, T5 + 1.5, T5 + 4), dark = .25 * cl;
    const cam = nightCam(t);
    const P = praoPos(t), L = praoLight(t), sp = snailPos(t);
    // vertical: follow Prao; bring the snail into frame as the 16:9 camera finds it, drop it for the close-up of the breath
    const wS = t < T9 ? ease(seg(t, T6 + 1.4, T6 + 3.2)) : t < T10 ? 1 - ease(seg(t, T9, T9 + 1.2)) : ease(seg(t, T10, T10 + 1));
    camV(...cam, [[P.x, P.y], [lerp(P.x, sp.x, wS), lerp(P.y, sp.y - 40, wS)]], 1, { zk: t > T9 && t < T10 + 1 ? 1.2 : 1.5 });
    const lightAt = L > .05 ? [P.x - 70, GY - 20, (t < T10 + 2.2 && t > T10 ? 180 : 330) * L] : null;
    forestBack(t, { cloud: cl, dark, light: lightAt, home: t > T12 ? .25 + .25 * seg(t, T12, T12 + 1) : .25 });
    fernClump(t, { dark });
    for (let i = 0; i < 4; i++) {   // fog banks crawling through
      if (fog < .02) break;
      boilSeed('fog' + i);
      soft(ellPts(200 + i * 620 + 80 * Math.sin(t * .4 + i), 640 + 70 * hash(i + 90), 520, 70, 22, 6), FOG, 110 * fog);
    }

    // ---- the snail ----
    let sm = { eyes: 'dot', mouth: 'frown' }, so = { curl: .7, shiver: true, cry: true, flip: false, look: 0, point: 0, lean: 0 };
    if (t >= T7 + 1.6) {
      const m = emotions(t, [[T7 + 1.6, 'sad'], [T9 + 4.5, 'hopeful', { lookY: -.4 }], [T12 + .6, 'relieved'], [T12 + 1.6, 'love', { emote: 'hearts' }]]);
      sm = { eyes: m.eyes === 'heart' ? 'happy' : m.eyes === 'closed' ? 'happy' : m.eyes === 'sad' ? 'dot' : m.eyes, mouth: m.mouth, blush: m.blush, emote: m.emote, emoteK: m.emoteK, emoteAge: m.emoteAge, squint: m.squint };
      so.curl = lerp(.7, 0, ease(seg(t, T7 + 1.6, T7 + 2.4)));
      so.shiver = t < T7 + 2;
      so.look = t < T8 ? kf(t, [[T7 + 2.4, 0], [T7 + 2.7, -1], [T7 + 3.1, -1], [T7 + 3.4, 1], [T7 + 3.7, 0]]) : 0;
      so.point = t < T8 ? Math.sin(Math.PI * seg(t, T7 + 3.4, T7 + 4.3)) : 0;
      so.flip = so.point > .1;   // turns to point back at the puddle on the left
      so.cry = (t > T7 + 4.1 && t < T9 + 4.5);
      if (t > T11 + 1.4 && t < T12 + .9) so.cry = false;
      so.curl = t > 50.2 && t < 51.1 ? .45 * Math.sin(Math.PI * seg(t, 50.2, 51.1)) : so.curl;   // ducks under the twig
      if (t > T12 + 1.2) so.flip = true;                                                          // turns back to Prao
      so.lean = t > T12 + 1.6 ? .9 * Math.sin(Math.PI * seg(t, T12 + 1.6, T12 + 3.4)) : 0;          // the nuzzle
    }
    if (t < T7 + 1.6 && t > T6) sm.emote = null;
    snail(sp.x, sp.y, 44, { t, ...sm, ...so, mouth: sm.mouth });
    if (t > T6 && t < T7 + 1) {   // the sob, drawn: little wobbly marks rising from the snail
      for (let i = 0; i < 3; i++) { const ph = frac(t * .9 + i / 3), y = sp.y - 120 - ph * 120; pen([[sp.x - 20 + i * 20, y], [sp.x - 12 + i * 20, y - 10], [sp.x - 4 + i * 20, y]], .5, INK, .6); }
    }

    // ---- Prao ----
    const keys = [
      [T5, 'nervous', { lookX: .8, lookY: -1 }], [T5 + 3.4, 'scared', { lookX: .5, lookY: -.6 }], [T6 + .6, 'surprised', { lookX: -1 }],
      [T6 + 1.6, 'neutral', { lookX: -1, lookY: .4 }], [T7 + 1.6, 'confused', { lookX: -.8, lookY: .4, emote: '?' }],
      [T8, 'hopeful', { lookX: .5, lookY: -1, emote: null }], [T8 + 1.4, 'sad', { lookY: -.8 }], [T8 + 2, 'nervous', { lookX: -1 }],
      [T8 + 3, 'determined', { lookX: -.6, lookY: .4 }], [T9 + .2, 'determined', { squint: .9 }], [T9 + 3.6, 'surprised', { lookX: 1, lookY: .7 }],
      [T9 + 4.2, 'starstruck', { lookX: .9, lookY: .5 }], [T10, 'hopeful', { lookX: .4, lookY: -1 }], [T10 + 2.1, 'happy', { lookY: .8 }],
      [T11, 'playful', { lookX: -.8 }], [T11 + 1.2, 'happy', { lookX: -.6 }], [T12 + 1.6, 'shy', { lookX: -.8, lookY: .5 }], [T12 + 2.8, 'love', { lookX: -.6 }],
    ];
    const m = emotions(t, keys);
    if (m.eyes === 'heart') m.eyes = 'happy';
    const hiding = t < T6 + 1.6;
    const peek = t < T6 ? (t < T5 + .9 ? ease(seg(t, T5 + .4, T5 + .9)) : t < T5 + 3.8 ? 1 : 1 - ease(seg(t, T5 + 3.8, T5 + 4.3))) : ease(seg(t, T6 + .8, T6 + 1.5));
    let po = { ...m, light: L, flap: t < T7 ? .2 : 1, seed: 1, pool: t > T12 ? lerp(1, .35, seg(t, T12, T12 + 1)) : 1 };
    po.flip = t < T11 + .9;                               // faces the snail (left) until he leads the way; at home the snail is on his right
    if (t > T8 && t < T8 + 2) po.dy = (m.dy || 0) - .6;
    if (t > T8 + 2 && t < T8 + 3) po.lookX = kf(t, [[T8 + 2, -1], [T8 + 2.45, -1], [T8 + 2.55, 1], [T8 + 3, 1]]);   // left... right...
    if (t > T9 && t < T9 + 2.2) po.sq = (m.sq || 0) - .22 * Math.sin(Math.PI * seg(t, T9 + .1, T9 + 2.1));         // the deep breath
    if (t > T10 && t < T10 + 2.2) po.rot = (po.flip ? .7 : -.7) * Math.sin(Math.PI * seg(t, T10, T10 + 2.2));      // tail held up
    if (t > T11 && t < T11 + 1.2) po.wave = Math.sin(Math.PI * seg(t, T11, T11 + 1.2));
    if (t < T6) po.shiver = 0, po.dx = 0;
    const shiver = t > T5 + 3.4 && t < T5 + 4 ? Math.sin(t * 70) * 4 : 0;
    const praoY = hiding ? P.y + lerp(55, 25, peek) : P.y;
    firefly('prao', P.x + shiver, praoY, 40, po);
    if (t < T7 + .3) fernClump(t, { bend: 1 - .6 * (t > T5 ? peek : 0), dark }, true);   // his leaf blanket (lifted while he peeks)
    else fernClump(t, { bend: .4 * (1 - seg(t, T7 + .3, T7 + 1.5)), dark }, true);
    camEnd();
    if (lt < .6 && t < T6) leafWipe(.5 + lt / 1.2);
    boilSeed('wipe');
    if (t > T13 - .3) brushWipe((t - (T13 - .3)) / .6, ['#C9D2E8', '#E9DDB5']);
  }

  // 13 (55.5–60): back on his frond, the sky clear again; his tail lit, he looks over to the snail's home and waves;
  // the warm light there blinks back. The camera draws back to the moon and his small light; iris on his light.
  function shotHome(t, lt, dur) {
    const k = ease(seg(lt, .6, 4));
    const wH = ease(seg(lt, 1.2, 3.2));   // vertical: from Prao to Prao + the snail's home as he waves to it
    camV(lerp(1450, 1650, k), lerp(470, 420, k), lerp(1.15, .82, k), [PRAO_SEAT, [lerp(PRAO_SEAT[0], SNAIL_HOME[0], wH), lerp(PRAO_SEAT[1], SNAIL_HOME[1] - 60, wH)]], 1, { zmin: .45 });
    const blink = Math.exp(-Math.max(0, lt - 2.9) * 4) * (lt > 2.9 ? 1 : 0);
    forestBack(t, { home: .6 + .6 * blink, allLit: false, light: [PRAO_SEAT[0] - 70, GY - 20, 260] });
    fernClump(t);
    const mood = emotions(lt, [[0, 'happy', { lookX: .6, lookY: -1 }], [1.4, 'hopeful', { lookX: 1, lookY: .4 }], [3.1, 'love', { lookX: 1, lookY: .4 }]]);
    if (mood.eyes === 'heart') mood.eyes = 'happy';
    const s = seat();
    firefly('prao', s.x, s.y, 40, { ...mood, light: .85 + .1 * Math.sin(lt * 2), pool: 1, flip: false, wave: Math.sin(Math.PI * seg(lt, 1.9, 2.9)), flap: .3, seed: 1 });
    fernClump(t, { bend: 0 }, true);
    const at = toScreen(s.x - 70, s.y + 14);
    camEnd();
    if (lt < .3) brushWipe(.5 + lt / .6, ['#C9D2E8', '#E9DDB5']);
    if (lt > dur - 1.2) softIris(...at, lt < dur - .5 ? lerp(1400, 120, ease(seg(lt, dur - 1.2, dur - .5))) : lerp(120, 0, easeIn(seg(lt, dur - .5, dur - .05))), DEEP);
  }

  // A soft iris: a radial-gradient mask (clear inside, solid outside) stretched over the circle, solid paper beyond it.
  let irisTex = null;
  function softIris(cx, cy, r, col) {
    flushBrush();
    const c = color(col);
    push(); noStroke(); fill(c);
    if (r < 4) { rect(-60, -60, W + 120, H + 120); pop(); return; }
    if (!irisTex) {
      irisTex = createGraphics(512, 512); irisTex.pixelDensity(1);
      const g = irisTex.drawingContext, gr = g.createRadialGradient(256, 256, 0, 256, 256, 256);
      [[0, 0], [.62, 0], [.72, .35], [.84, .8], [.95, 1], [1, 1]].forEach(([s2, a2]) => gr.addColorStop(s2, `rgba(255,255,255,${a2})`));
      g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    }
    const R = r * 1.55;
    tint(red(c), green(c), blue(c), 255); image(irisTex, cx - R, cy - R, 2 * R, 2 * R); noTint();
    rect(-60, -60, W + 120, cy - R + 61); rect(-60, cy + R - 1, W + 120, H + 61 - (cy + R));
    rect(-60, cy - R - 1, cx - R + 61, 2 * R + 2); rect(cx + R - 1, cy - R - 1, W + 61 - (cx + R), 2 * R + 2);
    pop();
  }

  // ---------- front views (for turns and the model sheets) ----------
  function fireflyFront(key, x, y, s, o = {}) {
    const t = o.t ?? T, L = clamp(o.light ?? 0), sw = clamp(s / 45, .35, 1.2), sq = o.sq || 0;
    y += (o.dy || 0) * s * .5;
    const tail = [x, y + .2 * s];
    boilSeed(key + ' flight');
    if (L > .02) glow(tail[0], tail[1], s * (3 + 8 * L) * (o.pool ?? 1), GOLD, .3 + .5 * L);
    push(); translate(x, y); rotate(o.rot || 0); scale(1 + sq * .6, 1 - sq);
    const fl = Math.sin(t * TAU * 6 + (o.seed || 0)) * .2 * (o.flap ?? 1);
    boilSeed(key + ' fwings');
    for (const sd of [-1, 1]) for (const k of [0, 1]) {   // two wings a side, spread
      push(); translate(sd * .5 * s, -.6 * s); rotate(sd * (k ? .25 : -.35) + sd * fl); paint(ellPts(sd * 1.45 * s, 0, 1.45 * s, .5 * s, 14), { ...WING, sw: sw * .35 }); pop();
    }
    boilSeed(key + ' fbody');
    chP(ellPts(0, .55 * s, .95 * s, .8 * s, 16), mixCol('#A69A7C', '#FFE58A', L), { sw: sw * .5, fill: '#FFF2B0', fillOp: 70 * L });   // the bulb, peeking below
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) pen([[sd * (.35 + i * .18) * s, .7 * s], [sd * (.6 + i * .2) * s, 1.15 * s], [sd * (.55 + i * .22) * s, 1.4 * s]], sw * .5, INK, .4);
    const C = o.col || {};
    chP(ellPts(0, .05 * s, .85 * s, .7 * s, 14), C.body || '#6B5A86', { sw: sw * .5 });
    pop();
    if (L > .02) glow(tail[0], tail[1] + .5 * s, s * 1.4, '#FFF1B8', .7 * L);
    push(); translate(x, y); rotate(o.rot || 0); scale(1 + sq * .6, 1 - sq);
    const hy = -.75 * s, dr = o.droop || 0;
    boilSeed(key + ' fhead');
    for (const sd of [-1, 1]) {
      const tip = [sd * (1.05 + .5 * dr) * s, hy - (1.95 - 1.5 * dr) * s + Math.sin(t * 3 + sd) * .08 * s];
      pen([[sd * .35 * s, hy - .85 * s], [sd * (.6 + .2 * dr) * s, hy - (1.5 - .5 * dr) * s], tip], sw * .55, INK, .6);
      flat(ellPts(...tip, .16 * s, .16 * s, 8), PAL.ochre, { sw: sw * .35 });
    }
    chP(ellPts(0, hy, 1.2 * s, 1.08 * s, 18), C.head || '#E9A56E', { sw: sw * .5 });
    boilSeed(key + ' fface');
    const eu = .27 * s;
    if (o.blush > .02) for (const sd of [-1, 1]) soft(ellPts(sd * .8 * s, hy + .35 * s, .26 * s, .13 * s, 10), PAL.rose, 170 * clamp(o.blush));
    for (const sd of [-1, 1]) { push(); translate(sd * .45 * s, hy - .15 * s); eye(o.eyes || 'dot', sd, eu, o, sw); pop(); }
    push(); translate(0, hy + .5 * s + 4.35 * eu); mouth(eu, o.mouth, sw); pop();
    pop();
    if (o.emote) emote(o.emote, x + 1.3 * s, y - 2.9 * s, s * .32, o.emoteK ?? 1, o.emoteAge ?? t);
  }
  function snailFront(x, y, s, o = {}) {
    const t = o.t ?? T, sw = clamp(s / 45, .35, 1.2);
    boilSeed('snailF shadow'); soft(ellPts(x, y + .1 * s, 2 * s, .3 * s, 16), INK, 70);
    boilSeed('snailF shell');
    chP(ellPts(x, y - 1.9 * s, 1.75 * s, 1.6 * s, 20), '#C08355', { sw: sw * .55 });
    pen([[x - 1.2 * s, y - 2.6 * s], [x, y - 3.1 * s], [x + 1.2 * s, y - 2.6 * s]], sw * .45, mixCol('#7A4428', INK, .4), .6);   // the top of the spiral, seen edge-on
    boilSeed('snailF body');
    chP(ribbon([[x, y - .2 * s], [x, y - 1 * s], [x, y - 1.9 * s]], 1.6 * s, 1.15 * s), '#CFD3A6', { sw: sw * .5 });
    boilSeed('snailF face');
    const hy = -1.95 * s;
    for (const sd of [-1, 1]) {
      const tip = [x + sd * .75 * s + Math.sin(t * 2.2 + sd) * .06 * s, y + hy - 1.4 * s], base = [x + sd * .25 * s, y + hy + .1 * s];
      pen([base, [(base[0] + tip[0]) / 2, (base[1] + tip[1]) / 2], tip], sw * 2, '#CFD3A6', .5); pen([base, [(base[0] + tip[0]) / 2, (base[1] + tip[1]) / 2], tip], sw * .4, INK, .5);
      flat(ellPts(...tip, .4 * s, .44 * s, 12), PAL.cream, { sw: sw * .45 });
      push(); translate(tip[0], tip[1]); eye(o.eyes || 'dot', sd, .2 * s, o, sw); pop();
    }
    push(); translate(x, y + hy + .75 * s + 4.35 * .22 * s); mouth(.22 * s, o.mouth, sw); pop();
    if (o.blush > .02) for (const sd of [-1, 1]) soft(ellPts(x + sd * .55 * s, y + hy + .55 * s, .2 * s, .1 * s, 10), PAL.rose, 160 * clamp(o.blush));
  }

  // ---------- model sheets (the one place labels are fine): ?loop=praoSheet, snailSheet, castSheet ----------
  const label = (txt, x, y, size = 20) => letter(txt, x, y, size, PAL.ink, { ink: false, alpha: .75, screen: true });
  const floorLine = y => pen([[60, y + 4], [W / 2, y + 2], [W - 60, y + 5]], .4, mixCol(PAL.paper, INK, .4), .5);
  const sheetBg = () => { boilSeed('sheetbg'); soft(rectPts(-40, -40, W + 80, H + 80), '#EDE6D6', 60); };
  const emo = (name, t, over = {}) => { const m = feel(name, t, over); if (m.eyes === 'heart') m.eyes = 'happy'; return m; };

  LOOPS.praoSheet = t => {
    sheetBg();
    label('Prao', 160, 60, 40);
    // row 1: views and the light, from off to full
    const y1 = 300;
    firefly('v1', 230, y1, 48, { ...emo('neutral', t), t });                     label('side', 230, y1 + 115);
    fireflyFront('v2', 560, y1, 48, { ...emo('neutral', t), t });                label('front', 560, y1 + 115);
    firefly('v3', 890, y1, 48, { ...emo('neutral', t, { seed: 2 }), t, flip: true }); label('side (flip)', 890, y1 + 115);
    [0, .25, .6, 1].forEach((L, i) => { const x = 1180 + i * 205; firefly('l' + i, x, y1, 36, { ...emo(L < .3 ? 'sad' : 'happy', t), emote: null, t, light: L, pool: .5, halo: L > 0 }); label(['light off', 'weak (0.25)', 'warm (0.6)', 'full (1)'][i], x, y1 + 95, 18); });
    floorLine(y1 + 80);
    // row 2: expressions
    const y2 = 610, ex = ['happy', 'sad', 'nervous', 'scared', 'surprised', 'determined', 'shy', 'starstruck', 'love'];
    ex.forEach((n, i) => { const x = 130 + i * 207; fireflyFront('e' + i, x, y2, 27, { ...emo(n, t, { seed: i }), t, emote: null }); label(n, x, y2 + 80, 18); });
    floorLine(y2 + 62);
    // row 3: acting poses
    const y3 = 900, P = [
      ['deep breath', x => firefly('p0', x, y3, 36, { ...emo('determined', t), t, sq: -.22 * (.5 + .5 * Math.sin(t * 2)), squint: .9 })],
      ['squash', x => firefly('p1', x, y3, 36, { ...emo('scared', t), t, sq: .25 })],
      ['wave', x => firefly('p2', x, y3, 36, { ...emo('playful', t), t, wave: 1, light: .8, pool: .4 })],
      ['droop', x => firefly('p3', x, y3, 36, { ...emo('sad', t), t, droop: 1, emote: null })],
      ['tail up', x => firefly('p4', x, y3, 36, { ...emo('hopeful', t, { lookY: -1 }), t, rot: -.6, light: .6, pool: .4 })],
      ['flying', x => firefly('p5', x, y3 - 20 * Math.sin(t * 3), 36, { ...emo('happy', t), t, rot: .15, light: 1, pool: .4, flap: 1.4 })],
    ];
    P.forEach(([n, f], i) => { const x = 180 + i * 315; f(x); label(n, x, y3 + 85, 18); });
    floorLine(y3 + 66);
  };
  LOOPS.praoSheet.len = 3;

  LOOPS.snailSheet = t => {
    sheetBg();
    label('the snail', 200, 60, 40);
    const y1 = 420;
    snail(300, y1, 52, { ...emo('neutral', t), t, mouth: 'smile' });             label('side', 300, y1 + 60);
    snailFront(680, y1, 52, { ...emo('neutral', t), t, mouth: 'smile' });        label('front', 680, y1 + 60);
    [0, .5, 1].forEach((c, i) => { const x = 1050 + i * 290; snail(x, y1, 40, { ...emo('scared', t), t, curl: c, shiver: c > .7 }); label(['out', 'half in', 'curled up'][i], x, y1 + 60); });
    floorLine(y1 + 8);
    const y2 = 760, P = [
      ['look left', x => snail(x, y2, 38, { ...emo('nervous', t), t, look: -1, emote: null })],
      ['look right', x => snail(x, y2, 38, { ...emo('nervous', t), t, look: 1, emote: null })],
      ['point', x => snail(x, y2, 38, { ...emo('sad', t), t, point: 1, emote: null })],
      ['cry', x => snail(x, y2, 38, { eyes: 'dot', mouth: 'frown', t, cry: true })],
      ['hopeful', x => snail(x, y2, 38, { ...emo('hopeful', t), t })],
      ['nuzzle', x => snail(x, y2, 38, { ...emo('love', t), t, lean: .9, emote: 'hearts', emoteAge: t })],
    ];
    P.forEach(([n, f], i) => { const x = 210 + i * 300; f(x); label(n, x, y2 + 60, 18); });
    floorLine(y2 + 8);
  };
  LOOPS.snailSheet.len = 3;

  LOOPS.castSheet = t => {
    sheetBg();
    label('cast and sizes', 220, 60, 40);
    const g = 760;
    for (let i = 0; i <= 6; i++) { const y = g - i * 80; pen([[120, y], [1800, y]], .25, mixCol(PAL.paper, INK, .25), 0); }
    firefly('c1', 520, g - 150, 44, { ...emo('happy', t), t, light: .7, pool: .5 });   label('Prao', 520, g + 50, 26);
    firefly('c2', 960, g - 170, 56, { ...emo('excited', t), t, light: 1, pool: .5, col: leaderCol, emote: null }); label('the swarm leader', 960, g + 50, 26);
    snail(1420, g, 44, { ...emo('hopeful', t), t });                                  label('the snail', 1420, g + 50, 26);
    [[300, 300], [380, 250], [1700, 330], [1620, 260], [1180, 220]].forEach(([x, y], i) => speck('cs' + i, x, y + 10 * Math.sin(t * 2 + i), 6));
    label('the swarm (far)', 1640, 190, 18);
    floorLine(g);
  };
  LOOPS.castSheet.len = 3;

  // The 180 s cut: the 60 s of story time is stretched to make room for the voices (STORY_SHOTS in prao_dialogue.js).
  // Blocking runs on story time; wings, blinks, glows and the boil run on the video clock T, so holds still breathe.
  const STORY = [[0, shotValley], [10, shotAlone], [15, shotHide], [T5, shotNight], [T13, shotHome]];
  const storyTime = v => { const A = STORY_SHOTS; let i = 0; while (i + 2 < A.length && v >= A[i + 1][0]) i++; const [v0, s0] = A[i], [v1, s1] = A[i + 1]; return s0 + (s1 - s0) * clamp((v - v0) / (v1 - v0)); };
  // who is talking now: firefly()/snail() flap their mouths while their key is in TALK
  const TALK = {};
  const talkSpans = () => (typeof TALK_SPANS !== 'undefined' && TALK_SPANS) || TALK_DEFAULT;
  function talkMouth(who, base) {
    if (!TALK[who]) return base;
    const k = Math.sin(T * 17) + .6 * Math.sin(T * 7.3);   // an uneven open/close, like syllables
    return k > .9 ? 'open' : k > -.2 ? 'o' : (base === 'frown' || base === 'wobble' ? base : 'smile');
  }
  function master(v) {
    for (const k in TALK) delete TALK[k];
    for (const [who, a, b] of talkSpans()) if (v >= a && v <= b) TALK[who === 'friend' ? 'swoop' : who] = true;
    const t = storyTime(v);
    let i = 0; while (i + 1 < STORY.length && t >= STORY[i + 1][0]) i++;
    const t0 = STORY[i][0], end = i + 1 < STORY.length ? STORY[i + 1][0] : 60;
    STORY[i][1](t, t - t0, end - t0);
  }
  shots([[0, master]]);
})();
