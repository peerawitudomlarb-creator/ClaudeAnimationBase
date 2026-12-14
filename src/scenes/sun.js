// sun.js: "ตะวันกับโลกน้อย": the cast, in the same loose storybook watercolour as somo.js / moon.js.
//   sunChar(key, x, y, r, o)     ตะวัน, the sun. (x, y) = centre, r = radius of the face disc (the rays reach ~1.6 r).
//                                eyes 'happy' | 'soft' | 'closed' | 'dot', mouth, blush, laugh 0..1 (a bounce), calm 0..1 (rays settle, glow dims)
//   earthChar(key, x, y, r, o)   โลกน้อย, the little Earth. spin (radians: the lands roll round), night 0..1 (how much of her is dark,
//                                from the right), shiver, arms 'down' | 'up' | 'hug' | 'reach' | 'wave', eyes, mouth, blush, tear
//   comet(key, x, y, s, o)       ดาวหาง: an icy little rascal. dir (radians the tail points to), tail 0..1 (melts shorter), steam 0..1, eyes, mouth
//   littleMoon(key, x, y, r, o)  พระจันทร์ดวงน้อย: never speaks, just smiles (moonChar from moon.js, small).
// Model sheets: studio_sun.html?loop=sunSheet | earthSheet | cometSheet
(() => {
  const INKB = '#3A2C2A', PAPER = '#FDFCF8';
  const lum = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16 & 255) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) / 255; };
  const wc = (pts, c, o = {}) => {
    const d = o.d ?? 3;
    if (o.base !== false) paint(pts, { wash: mixCol(c, PAPER, o.base ?? (lum(c) < .3 ? .06 : lum(c) < .45 ? .2 : .45)), washOp: 255, ink: null, curv: o.curv });
    if (lum(c) >= .3 && o.fill !== false) paint(pts.map(([x, y]) => [x + d, y + d * .6]), { fill: c, fillOp: o.op ?? 190, bleed: o.bleed ?? .2, tex: .7, border: .95, ink: null, curv: o.curv });
    if (o.ink !== false) paint(pts, { ink: o.inkCol || INKB, sw: o.sw ?? .55, br: 'sketch', curv: o.curv });
  };
  const pen = (pts, sw = .5, col = INKB, curv = .5) => inkLine(pts, sw, col, 'sketch', curv);
  const soft = (pts, c, op = 120) => paint(pts, { fill: c, fillOp: op, bleed: .3, tex: .4, border: .5, ink: null });
  const SUN = { face: '#F7B53C', rim: '#EE8A2A', ray: '#F9C74F', ray2: '#F28C38', glow: '#FFD979', cheek: '#E8664A' };
  const EARTH = { sea: '#4F95D6', deep: '#3471B3', land: '#6DB15A', land2: '#93C46A', cloud: '#FBFBF6', night: '#1E2350' };
  const ICE = { rock: '#BFD3E2', dark: '#8AA4BC', tail: '#D7EEFB', spark: '#FFFFFF' };

  // eyes shared by the three: (cx, cy) centre, u = eye unit
  function eyeAt(cx, cy, u, kind, sd, sw, o = {}) {
    switch (kind) {
      case 'happy': pen([[cx - 1.1 * u, cy + .35 * u], [cx, cy - .5 * u], [cx + 1.1 * u, cy + .35 * u]], sw * .75, INKB, .5); break;
      case 'closed': pen([[cx - 1.1 * u, cy - .1 * u], [cx, cy + .5 * u], [cx + 1.1 * u, cy - .1 * u]], sw * .75, INKB, .5); break;
      case 'soft':   // half-lidded, kind
        paint(ellPts(cx, cy + .15 * u, .55 * u, .55 * u, 10), { wash: INKB, ink: null });
        pen([[cx - 1.0 * u, cy - .2 * u], [cx, cy - .5 * u], [cx + 1.0 * u, cy - .2 * u]], sw * .6, INKB, .5); break;
      case 'wink': if (sd > 0) { pen([[cx - 1.0 * u, cy], [cx + 1.0 * u, cy - .15 * u]], sw * .75, INKB, .3); break; }   // falls through: the other eye open
      // eslint-disable-next-line no-fallthrough
      case 'big': case 'teary': case 'sad': {
        const rx = .78 * u, ry = .95 * u;
        paint(ellPts(cx + (o.lookX || 0) * .25 * u, cy + (o.lookY || 0) * .25 * u, rx, ry, 14), { wash: INKB, ink: null });
        paint(ellPts(cx - .28 * u + (o.lookX || 0) * .25 * u, cy - .35 * u, .26 * u, .3 * u, 8), { wash: '#FFFFFF', ink: null });
        paint(ellPts(cx + .25 * u, cy + .35 * u, .12 * u, .13 * u, 6), { wash: '#FFFFFF', ink: null });
        if (kind === 'sad' || kind === 'teary') pen([[cx - 1.0 * u * sd, cy - 1.45 * u], [cx + .9 * u * sd, cy - 1.15 * u]], sw * .55, INKB, 0);
        if (kind === 'teary') paint(ellPts(cx, cy + 1.05 * u, .95 * u, .3 * u, 12), { fill: '#BFE3F7', fillOp: 180, bleed: .1, ink: null });
        break;
      }
      case 'squeeze': pen([[cx - .55 * u * -sd, cy - .65 * u], [cx + .55 * u * -sd, cy], [cx - .55 * u * -sd, cy + .65 * u]], sw * .75, INKB, 0); break;
      default: paint(ellPts(cx + (o.lookX || 0) * .3 * u, cy + (o.lookY || 0) * .3 * u, .5 * u, .62 * u, 10), { wash: INKB, ink: null });
    }
  }

  // ---------- ตะวัน ----------
  function sunChar(key, x, y, r, o = {}) {
    const t = o.t ?? T, C = clamp(o.calm ?? 0), sw = clamp(r / 60, .45, 1.4);
    if (typeof TALK !== 'undefined' && TALK.sun && typeof talkMouth === 'function') o = { ...o, mouth: talkMouth('sun', o.mouth) };
    y -= (o.laugh || 0) * Math.abs(Math.sin(t * 9)) * .05 * r;
    boilSeed(key + ' glow');
    glow(x, y, r * (3.0 - .6 * C), SUN.glow, .75 - .3 * C);
    // soft flame rays, like a mane: two rings, swaying
    const n = 14;
    for (const [ring, col, len, wid, sp] of [[0, SUN.ray2, 1.62, .34, 1.0], [1, SUN.ray, 1.42, .3, -1.3]]) {
      boilSeed(key + ' rays' + ring);
      for (let i = 0; i < n; i++) {
        const a = (i + ring * .5) / n * Math.PI * 2 + Math.sin(t * .6 * sp) * .05, sway = Math.sin(t * 2.2 + i * 1.7) * .12 * (1 - .7 * C);
        const L = r * (len - .1 * C + .07 * Math.sin(t * 3 + i * 2.3) * (1 - C)), w = r * wid;
        const tip = [x + Math.cos(a + sway * .4) * L, y + Math.sin(a + sway * .4) * L];
        const mid = [x + Math.cos(a + sway * .2) * r * (len * .7), y + Math.sin(a + sway * .2) * r * (len * .7)];
        const b0 = [x + Math.cos(a - .2) * r * .9, y + Math.sin(a - .2) * r * .9], b1 = [x + Math.cos(a + .2) * r * .9, y + Math.sin(a + .2) * r * .9];
        const nx = -Math.sin(a) * w * .5, ny = Math.cos(a) * w * .5;
        wc([b0, [mid[0] - nx, mid[1] - ny], tip, [mid[0] + nx, mid[1] + ny], b1], col, { base: .3, sw: sw * .45, bleed: .08, curv: .6, d: 2 });
      }
    }
    boilSeed(key + ' disc');
    wc(ellPts(x, y, r, r, 30, r * .012), SUN.face, { base: .2, sw: sw * .65, bleed: .06 });
    soft(ellPts(x + .18 * r, y + .2 * r, .85 * r, .8 * r, 20), SUN.rim, 70);
    glow(x - .25 * r, y - .3 * r, r * .7, '#FFF3C4', .45);
    boilSeed(key + ' face');
    const u = .085 * r, ex = .32 * r, ey = -.06 * r;
    if (o.blush ?? .7) for (const sd of [-1, 1]) soft(ellPts(x + sd * .55 * r, y + .2 * r, .16 * r, .09 * r, 10), SUN.cheek, 150 * clamp(o.blush ?? .7));
    for (const sd of [-1, 1]) eyeAt(x + sd * ex, y + ey, u, o.eyes || 'happy', sd, sw, o);
    push(); translate(x, y + .3 * r + 4.35 * u); mouth(u, o.mouth || 'smile', sw); pop();
    if (o.emote) emote(o.emote, x + r * 1.1, y - r * 1.2, r * .12, o.emoteK ?? 1, o.emoteAge ?? t);
  }

  // ---------- โลกน้อย ----------
  // continents as patches on a sphere: [longitude, latitude, size]; drawn only on the side facing us, squashed toward the edge
  const LANDS = [[0, -.35, .42], [1.1, .25, .5], [2.2, -.15, .35], [3.0, .4, .3], [4.0, -.3, .48], [5.1, .2, .38], [5.8, -.55, .22]];
  function earthChar(key, x, y, r, o = {}) {
    const t = o.t ?? T, sw = clamp(r / 60, .45, 1.3), spin = o.spin ?? t * .25, Nn = clamp(o.night ?? 0);
    if (typeof TALK !== 'undefined' && TALK.earth && typeof talkMouth === 'function') o = { ...o, mouth: talkMouth('earth', o.mouth) };
    const shv = o.shiver ? Math.sin(t * 40) * .012 * r : 0; x += shv;
    y -= (o.hop || 0) * Math.abs(Math.sin(t * 5)) * .12 * r;
    boilSeed(key + ' glow'); glow(x, y, r * 1.5, '#BFE2FF', .3 * (1 - Nn));
    // little arms (behind the globe for 'down'/'hug' they come round the front)
    const arm = (sd, front) => {
      const pose = o.arms || 'down'; if ((pose === 'hug') !== front) return;
      const sh = [x + sd * .82 * r, y + .25 * r];
      const wv = Math.sin(t * 7) * .15;
      const tip = { down: [x + sd * 1.15 * r, y + .75 * r], up: [x + sd * 1.25 * r, y - .7 * r + wv * r], reach: [x + sd * 1.55 * r, y - .05 * r],
        wave: sd > 0 ? [x + 1.3 * r, y - .55 * r + wv * r] : [x - 1.15 * r, y + .75 * r], hug: [x + -sd * .25 * r, y + .45 * r] }[pose];
      boilSeed(key + ' arm' + sd);
      wc(ribbon([sh, [lerp(sh[0], tip[0], .5) + sd * .06 * r, lerp(sh[1], tip[1], .5)], tip], .16 * r, .12 * r), EARTH.land2, { sw: sw * .5, base: .3, d: 1.5 });
      wc(ellPts(tip[0], tip[1], .13 * r, .13 * r, 10), EARTH.cloud, { sw: sw * .5, base: .5, d: 1 });
    };
    arm(-1, false); arm(1, false);
    boilSeed(key + ' sea');
    wc(ellPts(x, y, r, r, 30, r * .01), EARTH.sea, { base: .22, sw: sw * .65, bleed: .06 });
    soft(ellPts(x + .25 * r, y + .25 * r, .8 * r, .8 * r, 20), EARTH.deep, 80);
    boilSeed(key + ' lands');
    LANDS.forEach(([lon, lat, s], i) => {
      const a = lon + spin, cz = Math.cos(a); if (cz < .12) return;
      const cx = x + Math.sin(a) * Math.cos(lat) * r * .86, cy = y + Math.sin(lat) * r * .86;
      const pts = []; for (let k = 0; k < 9; k++) { const b = k / 9 * Math.PI * 2, rr = s * r * (.38 + .14 * hash(i * 9 + k)); pts.push([cx + Math.cos(b) * rr * cz, cy + Math.sin(b) * rr * .8]); }
      wc(pts, i % 2 ? EARTH.land : EARTH.land2, { base: .25, sw: sw * .4, bleed: .05, d: 1.5, curv: .7 });
    });
    glow(x - .3 * r, y - .35 * r, r * .6, '#FFFFFF', .35 * (1 - Nn));
    // the cloud scarf
    boilSeed(key + ' scarf');
    const S = []; for (let k = 0; k <= 10; k++) { const a = Math.PI * (.12 + k / 10 * .76); S.push([x + Math.cos(a) * r * 1.02, y + Math.sin(a) * r * .55 + .38 * r + Math.sin(k * 1.9 + t * 2) * .03 * r]); }
    for (let k = 10; k >= 0; k--) { const a = Math.PI * (.12 + k / 10 * .76); S.push([x + Math.cos(a) * r * .95, y + Math.sin(a) * r * .5 + .2 * r]); }
    wc(S, EARTH.cloud, { base: .6, sw: sw * .5, curv: .6, d: 1.5 });
    wc([[x - .75 * r, y + .55 * r], [x - .95 * r, y + .95 * r], [x - .7 * r, y + .92 * r], [x - .58 * r, y + .62 * r]], EARTH.cloud, { base: .6, sw: sw * .45, d: 1 });   // the scarf's tail
    // night: a dark veil over the right-hand side, its edge curving like the terminator
    if (Nn > .01) {
      boilSeed(key + ' night');
      const k = 1 - 2 * Nn, P = [];
      for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + i / 16 * Math.PI; P.push([x + Math.cos(a) * r * 1.01, y + Math.sin(a) * r * 1.01]); }
      for (let i = 16; i >= 0; i--) { const a = -Math.PI / 2 + i / 16 * Math.PI; P.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * 1.01]); }
      paint(P, { fill: EARTH.night, fillOp: 200, bleed: .08, tex: .4, border: .7, ink: null });
      for (let i = 0; i < 5; i++) { const px = x + r * (k + (1 - k) * hash(i * 3.3)), py = y + (hash(i * 7.1) - .5) * 1.2 * r; if (Math.hypot(px - x, py - y) < r * .9) paint(ellPts(px, py, .025 * r, .025 * r, 6), { wash: '#FFE38A', ink: null }); }   // city lights
    }
    boilSeed(key + ' face');
    const u = .1 * r, fy = y - .08 * r;
    if (o.blush ?? .6) for (const sd of [-1, 1]) soft(ellPts(x + sd * .5 * r, fy + .2 * r, .14 * r, .08 * r, 10), PAL.rose, 190 * clamp(o.blush ?? .6));
    for (const sd of [-1, 1]) eyeAt(x + sd * .3 * r, fy - .02 * r, u, o.eyes || 'big', sd, sw, o);
    if (o.tear) { const ph = frac(t * .8); wc(ellPts(x + .34 * r, fy + (.15 + ph * .4) * r, .04 * r, .06 * r, 8), '#CFE6F4', { base: .1, sw: sw * .3, d: 0 }); }
    push(); translate(x, fy + .2 * r + 4.35 * u * .85); mouth(u * .85, o.mouth || 'smile', sw); pop();
    arm(-1, true); arm(1, true);
    if (o.shiver) for (const sd of [-1, 1]) pen([[x + sd * 1.15 * r, y - .3 * r], [x + sd * 1.25 * r, y - .2 * r], [x + sd * 1.15 * r, y - .1 * r], [x + sd * 1.25 * r, y]], sw * .4, '#9FB4CC', .4);
    if (o.emote) emote(o.emote, x + r * .95, y - r * 1.05, r * .14, o.emoteK ?? 1, o.emoteAge ?? t);
  }

  // ---------- ดาวหาง ----------
  function comet(key, x, y, s, o = {}) {
    const t = o.t ?? T, sw = clamp(s / 45, .4, 1.1), dir = o.dir ?? Math.PI * .85, TL = clamp(o.tail ?? 1);
    if (typeof TALK !== 'undefined' && TALK.comet && typeof talkMouth === 'function') o = { ...o, mouth: talkMouth('comet', o.mouth) };
    const dx = Math.cos(dir), dy = Math.sin(dir), nx = -dy, ny = dx;
    // the tail: three streamers, fluffy, sparkling
    for (let j = 0; j < 3; j++) {
      boilSeed(key + ' tail' + j);
      const L = s * (1.5 + 3.8 * TL) * (1 - j * .18), off = (j - 1) * .45 * s, P = [];
      for (let k = 0; k <= 6; k++) { const f = k / 6, wv = Math.sin(t * 4 + f * 5 + j) * .18 * s * f; P.push([x + dx * (s * .6 + L * f) + nx * (off * (1 + f * .8) + wv), y + dy * (s * .6 + L * f) + ny * (off * (1 + f * .8) + wv)]); }
      paint(ribbon(P, .7 * s, .12 * s), { fill: j === 1 ? ICE.tail : '#B9DDF3', fillOp: 150 - j * 25, bleed: .2, tex: .5, border: .6, ink: null });
    }
    boilSeed(key + ' sparks');
    for (let i = 0; i < 7; i++) { const f = frac(hash(i * 2.1) + t * .35), d = s * (1 + 4.5 * TL * f), w = (hash(i * 5.3) - .5) * 1.6 * s * f;
      paint(starPts(x + dx * d + nx * w, y + dy * d + ny * w, s * .12 * (1 - f * .6), .4, 4), { wash: ICE.spark, ink: null }); }
    if (o.steam > .01) for (let i = 0; i < 5; i++) { const p = frac(t * .9 + i / 5); soft(ellPts(x + (hash(i) - .5) * s + nx * p * s * .5, y - s * (.6 + p * 1.6), s * (.25 + p * .4), s * (.2 + p * .3), 10), '#EEF3F7', 140 * (1 - p) * o.steam); }
    // the icy head: a lumpy little rock
    boilSeed(key + ' head');
    const H = []; for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI * 2, rr = s * (.92 + .16 * hash(k * 4.4)); H.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * .92]); }
    wc(H, ICE.rock, { base: .3, sw: sw * .6, curv: .55 });
    for (const [px, py, pr] of [[.4, .4, .14], [-.45, .35, .1], [.5, -.35, .08]]) paint(ellPts(x + px * s, y + py * s, pr * s, pr * .8 * s, 8), { fill: ICE.dark, fillOp: 110, bleed: .1, ink: null });
    glow(x - .3 * s, y - .35 * s, s * .5, '#FFFFFF', .4);
    boilSeed(key + ' face');
    const u = .13 * s;
    for (const sd of [-1, 1]) eyeAt(x + sd * .33 * s, y - .1 * s, u, o.eyes || 'wink', sd, sw, o);
    if (o.blush ?? .4) for (const sd of [-1, 1]) soft(ellPts(x + sd * .55 * s, y + .18 * s, .14 * s, .08 * s, 10), PAL.rose, 160 * clamp(o.blush ?? .4));
    push(); translate(x + .05 * s, y + .2 * s + 4.35 * u * .85); mouth(u * .85, o.mouth || 'smirk', sw); pop();
    if (o.emote) emote(o.emote, x + s * 1.0, y - s * 1.1, s * .2, o.emoteK ?? 1, o.emoteAge ?? t);
  }

  function littleMoon(key, x, y, r, o = {}) { moonChar(key, x, y, r, { eyes: 'happy', mouth: 'smile', blush: .5, ...o }); }

  Object.assign(window, { sunChar, earthChar, comet, littleMoon, SUNCOL: SUN, EARTHCOL: EARTH });

  // ---------- model sheets ----------
  const lab = (s, x, y, z = 22, col = PAL.ink) => letter(s, x, y, z, col, { ink: false, alpha: .85, screen: true, font: `${z}px Itim, sans-serif` });
  const header = (name, sub, col = PAL.ink) => { letter(name, 70, 62, 56, col, { ink: false, alpha: .9, screen: true, align: 'left', font: '56px Mali, sans-serif' }); letter(sub, 72, 118, 24, col, { ink: false, alpha: .8, screen: true, align: 'left', font: '24px Itim, sans-serif' }); };
  const sheetBg = (col = '#FDFCF8') => { boilSeed('sheetbg'); paint(rectPts(-40, -40, W + 80, H + 80), { wash: col, washOp: 240, ink: null }); };
  const swatches = (cols, x, y, labCol = PAL.ink) => cols.forEach(([c, n], i) => { boilSeed('sw' + i + c); paint(rrPts(x + i * 92, y, 70, 70, 14), { wash: c, ink: INKB, sw: .4, br: 'sketch' }); lab(n, x + i * 92 + 35, y + 96, 19, labCol); });
  const stars = (n, seed, col = '#F7F1D8') => { boilSeed('stars' + seed); for (let i = 0; i < n; i++) { const tw = .6 + .4 * Math.sin(T * 2 + i); paint(starPts(hash(i * 3.1 + seed) * W, 150 + hash(i * 7.7 + seed) * (H - 170), (3 + 6 * hash(i * 1.3)) * tw, .4, 4), { wash: col, ink: null }); } };

  LOOPS.sunSheet = t => {
    sheetBg();
    header('ตะวัน', 'พระอาทิตย์ดวงใหญ่ ใจดี หัวเราะทุ้มๆ / แสงเป็นแฉกนุ่มๆ พลิ้วเหมือนแผงคอ แก้มแดง ตายิ้มโค้ง');
    const g = 520;
    sunChar('s0', 260, g - 120, 120, { t, eyes: 'happy', mouth: 'smile' });                          lab('ปกติ (ยิ้มอบอุ่น)', 260, g + 135);
    sunChar('s1', 700, g - 120, 120, { t, eyes: 'happy', mouth: 'laugh', laugh: 1 });               lab('"ฮ่าๆ ด้วยความยินดีจ้ะ"', 700, g + 135);
    sunChar('s2', 1140, g - 120, 120, { t, eyes: 'closed', mouth: 'flat', calm: 1, blush: .3 });    lab('นิ่งไปครู่หนึ่ง (แสงสงบลง)', 1140, g + 135);
    sunChar('s3', 1580, g - 120, 120, { t, eyes: 'soft', mouth: 'open', calm: .5 });                lab('อธิบายอย่างอ่อนโยน', 1580, g + 135);
    sunChar('s4', 420, 875, 78, { t, eyes: 'soft', mouth: 'smile', calm: .3, blush: 1 });           lab('"ตลอดไปเลยจ้ะ" (กระซิบ)', 420, 1040);
    // sizes: the sun is huge next to the Earth
    sunChar('sz', 1000, 875, 78, { t, eyes: 'happy', mouth: 'smile' });
    earthChar('ez', 1190, 900, 30, { t, eyes: 'big', mouth: 'smile', arms: 'wave' });
    lab('ตะวันใหญ่กว่าโลกน้อยหลายเท่า (ในเรื่องย่อให้พอดีจอ)', 1100, 1040);
    swatches([[SUN.face, 'หน้า'], [SUN.ray, 'แสงใน'], [SUN.ray2, 'แสงนอก'], [SUN.cheek, 'แก้ม'], [SUN.glow, 'รัศมี']], 1380, 860);
  };
  LOOPS.sunSheet.len = 3;

  LOOPS.earthSheet = t => {
    sheetBg();
    header('โลกน้อย', 'ดาวดวงเล็กสีฟ้าสลับเขียว เมฆขาวพันรอบเหมือนผ้าพันคอ ตาโตแป๋ว แก้มชมพู มือเล็กๆ / ทวีปค่อยๆ หมุนไปเรื่อยๆ');
    const g = 420, rr = 95;
    earthChar('e0', 200, g, rr, { t, eyes: 'big', mouth: 'smile', arms: 'down' });                   lab('ปกติ', 200, g + 175);
    earthChar('e1', 520, g, rr, { t, eyes: 'happy', mouth: 'laugh', arms: 'up', hop: 1, blush: .9 }); lab('"ขอบคุณนะ!" (ร่าเริง)', 520, g + 175);
    earthChar('e2', 840, g, rr, { t, eyes: 'sad', mouth: 'wobble', arms: 'hug', night: .5, shiver: true }); lab('ครึ่งหนึ่งมืด หนาว น้อยใจ', 840, g + 175);
    earthChar('e3', 1160, g, rr, { t, eyes: 'teary', mouth: 'frown', arms: 'reach', blush: .4 });   lab('"ทำไมเธอถึงอยู่ไกลจังล่ะ"', 1160, g + 175);
    earthChar('e4', 1480, g, rr, { t, eyes: 'happy', mouth: 'smile', arms: 'hug', tear: true, blush: 1 }); lab('ยิ้มทั้งน้ำตา', 1480, g + 175);
    earthChar('e5', 1760, g, rr, { t, eyes: 'happy', mouth: 'open', arms: 'wave', hop: .6 });        lab('เต้นรำวนรอบตะวัน', 1760, g + 175);
    // turning: day and night
    lab('หมุนตัว: ฝั่งที่หันหาตะวันเป็นกลางวัน อีกฝั่งเป็นกลางคืน (มีไฟเมืองเล็กๆ)', 700, 690, 24);
    for (let i = 0; i < 5; i++) earthChar('sp' + i, 220 + i * 230, 850, 75, { t, spin: i * 1.1, night: .5, eyes: i === 4 ? 'closed' : 'big', mouth: 'smile', blush: .5 });
    glow(40, 850, 160, SUN.glow, .8); lab('← แสงตะวัน', 110, 960, 20);
    swatches([[EARTH.sea, 'ทะเล'], [EARTH.land, 'ป่า'], [EARTH.land2, 'ทุ่ง'], [EARTH.cloud, 'เมฆ'], [EARTH.night, 'กลางคืน']], 1380, 800);
  };
  LOOPS.earthSheet.len = 3;

  LOOPS.cometSheet = t => {
    sheetBg('#1E2446');
    const lc = '#EEE9F6';
    header('ดาวหาง และพระจันทร์ดวงน้อย', 'ดาวหาง: ก้อนน้ำแข็งหน้าทะเล้น หางยาวเป็นประกาย (เข้าใกล้ตะวันแล้วหางละลาย) / พระจันทร์: ไม่พูด ยิ้มเงียบๆ', lc);
    stars(40, 1);
    comet('c0', 330, 360, 60, { t, eyes: 'wink', mouth: 'smirk' });                                   lab('ฮิๆ กวนๆ', 330, 470, 22, lc);
    comet('c1', 760, 360, 60, { t, eyes: 'big', mouth: 'grin', dir: Math.PI * .95 });                lab('พุ่งวืด!', 760, 470, 22, lc);
    comet('c2', 1180, 360, 60, { t, eyes: 'squeeze', mouth: 'wail', tail: .25, steam: 1, dir: Math.PI * .75 }); lab('"ร้อนๆๆ! หางหดหมดแล้ว"', 1180, 470, 22, lc);
    littleMoon('m0', 1560, 340, 70, { t });                                                            lab('พระจันทร์ดวงน้อย', 1560, 470, 22, lc);
    littleMoon('m1', 1780, 340, 45, { t, eyes: 'lash' });
    // the "just right" distance, as the story shows it
    const y = 820;
    lab('ระยะที่พอดี  (ยิ่งไปทางขวา ยิ่งห่างจากตะวัน →)', W / 2, 600, 30, lc);
    sunChar('sd', 170, y, 110, { t, eyes: 'happy', mouth: 'smile' });
    earthChar('d0', 520, y, 55, { t, eyes: 'squeeze', mouth: 'wail', arms: 'up', blush: 1 });        for (let i = 0; i < 3; i++) soft(ellPts(490 + i * 30, y - 80 - 20 * Math.sin(t * 3 + i), 22, 16, 10), '#E9EEF2', 130); lab('ใกล้ไป: ทะเลเดือด', 520, y + 110, 22, lc);
    earthChar('d1', 960, y, 55, { t, eyes: 'happy', mouth: 'smile', arms: 'wave' }); lab('พอดี: อบอุ่น มีชีวิต', 960, y + 110, 22, lc);
    boilSeed('icecap'); earthChar('d2', 1600, y, 55, { t, eyes: 'squeeze', mouth: 'wobble', arms: 'hug', shiver: true }); paint(ellPts(1600, y, 58, 58, 24), { fill: '#E4F2FB', fillOp: 120, bleed: .05, ink: null }); lab('ไกลไป: หนาวเป็นน้ำแข็ง', 1600, y + 110, 22, lc);
        swatches([[ICE.rock, 'น้ำแข็ง'], [ICE.tail, 'หาง'], ['#F2E6BC', 'จันทร์']], 1110, 950, lc);
  };
  LOOPS.cometSheet.len = 3;
})();
