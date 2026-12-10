// moon.js: "ทะเลที่หลงรักพระจันทร์": the cast, in the same loose storybook watercolour as somo.js
// (thin wobbly sepia line, pigment pooled at the edges and a little off the line, near-white paper).
//   seaChar(key, x, y, s, o)     คราม, the sea: a curling wave with a face. (x, y) = the middle of its base.
//   moonChar(key, x, y, r, o)    นวล, the moon. (x, y) = centre, r = radius.
//   reflection(key, x, y, r, o)  the moon on the water: broken 0..1 (whole .. a thousand pieces).
//   moonBridge(key, x, y0, y1, w, k)  the silver path across the water, from the horizon (y0) to the shore (y1).
//   giggleStar(key, x, y, s, o)  ดวงดาว: a tiny laughing star (littleStar from somo.js, bobbing).
// Model sheets: studio_moon.html?loop=seaSheet | moonSheet | starsSheet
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

  // ---------- คราม, the sea ----------
  //   reach 0..1 (rises tall, two arms of water reach up), calm 0..1 (settles into a low, still dome: the mirror),
  //   eyes, mouth, blush, lookX/lookY, night 0..1, sq, tear
  const SEA = { body: '#6AA8D2', deep: '#3F7DB0', inner: '#A9D3EA', foam: '#F6FAFB' };
  function seaChar(key, x, y, s, o = {}) {
    const t = o.t ?? T, R = clamp(o.reach || 0), Cm = clamp(o.calm || 0), nt = o.night || 0, sw = clamp(s / 45, .35, 1.2);
    if (typeof TALK !== 'undefined' && TALK.sea && typeof talkMouth === 'function') o = { ...o, mouth: talkMouth('sea', o.mouth) };
    const col = c => mixCol(c, '#2C3E6E', nt * .55);
    const h = s * (2.5 + 1.9 * R) * (1 - .62 * Cm) * (1 - (o.sq || 0)), w = 2.3 * s * (1 + .45 * Cm) * (1 + (o.sq || 0) * .5);
    const wob = (i, a = 1) => Math.sin(t * 2.1 + i * 1.3) * .05 * s * a * (1 - Cm);
    const curl = 1 - Cm;
    const P = [[-w, 0], [-w * .9, -h * .3 + wob(1)], [-w * .62, -h * .72 + wob(2)], [-w * .15, -h * .97 + wob(3)], [w * .32, -h + wob(4)],
      [w * lerp(.5, .72, curl), -h * lerp(.96, .9, curl)], [w * lerp(.65, .9, curl), -h * lerp(.85, .68, curl)], [w * lerp(.7, .64, curl), -h * lerp(.75, .56, curl)],
      [w * lerp(.8, .78, curl), -h * lerp(.6, .44, curl)], [w * .95, -h * .2 + wob(6)], [w, 0]];
    push(); translate(x, y);
    // arms of water, behind
    if (R > .05) {
      boilSeed(key + ' arms');
      for (const sd of [-1, 1]) {
        const b = [sd * w * .62, -h * .45], m = [sd * w * (.95 + .1 * R), -h * (.75 + .1 * R)], e = [sd * w * (.7 + .25 * R) + Math.sin(t * 3 + sd) * 4, -h * (.85 + .45 * R)];
        wc(ribbon([b, m, e], .55 * s, .22 * s), col(SEA.body), { sw: sw * .5, curv: .5 });
        for (let k = 0; k < 3; k++) wc(ellPts(e[0] + (k - 1) * .16 * s, e[1] - .05 * s * k, .16 * s, .13 * s, 10), SEA.foam, { base: .2, sw: sw * .35, d: 1 });
      }
    }
    boilSeed(key + ' body');
    wc(P, col(SEA.body), { sw: sw * .6, curv: .5 });
    paint(P.map(([px, py]) => [px * .72, py * .62]), { fill: col(SEA.inner), fillOp: 150, bleed: .25, tex: .6, border: .7, ink: null, curv: .5 });
    for (let k = 0; k < 3; k++) pen([[-w * (.7 - k * .25), -h * (.18 + k * .06)], [-w * (.55 - k * .25), -h * (.24 + k * .06)], [-w * (.4 - k * .25), -h * (.18 + k * .06)]], sw * .35, col(SEA.deep), .5);
    // foam on the crest
    boilSeed(key + ' foam');
    const nF = Math.round(lerp(7, 3, Cm));
    for (let i = 0; i < nF; i++) {
      const k = i / Math.max(1, nF - 1), px = lerp(-w * .3, w * lerp(.55, .85, curl), k), py = -h * (.97 - .25 * k * curl) + Math.sin(t * 3 + i) * .04 * s * curl;
      wc(ellPts(px, py, (.2 + .08 * hash(i)) * s, (.15 + .05 * hash(i + 3)) * s, 10), SEA.foam, { base: .15, sw: sw * .35, d: 1 });
    }
    if (!Cm || Cm < .9) for (let i = 0; i < 3; i++) { const ph = frac(t * .9 + i / 3); if (curl > .3) wc(ellPts(w * (.9 + .4 * ph), -h * (.7 - .4 * ph) - .3 * s * Math.sin(ph * Math.PI), .08 * s * (1 - ph * .5), .08 * s * (1 - ph * .5), 8), SEA.foam, { base: .1, sw: sw * .3, d: 0 }); }
    // the face
    boilSeed(key + ' face');
    const fy = -h * lerp(.5, .64, Cm), eu = .27 * s * (1 - .28 * Cm), fx = -w * .08;
    if (o.blush > .02) for (const sd of [-1, 1]) soft(ellPts(fx + sd * .85 * s, fy + .42 * s, .28 * s, .14 * s, 10), PAL.rose, 170 * clamp(o.blush));
    for (const sd of [-1, 1]) { push(); translate(fx + sd * .5 * s, fy); eye(o.eyes || 'dot', sd, eu, o, sw); pop(); }
    if (o.tear) for (let j = 0; j < 2; j++) { const ph = frac(t * 1.2 + j * .5); wc(ellPts(fx + .62 * s, fy + (.35 + ph * .9) * s, .08 * s, .12 * s, 8), SEA.foam, { base: .1, sw: sw * .3, d: 0 }); }
    push(); translate(fx, fy + .45 * s * (1 - .45 * Cm) + 4.35 * eu); mouth(eu, o.mouth || 'smile', sw); pop();
    pop();
    if (o.emote) emote(o.emote, x + w * .5, y - h - .6 * s, s * .32, o.emoteK ?? 1, o.emoteAge ?? t);
  }

  // ---------- นวล, the moon ----------
  //   light 0..1, eyes ('lash' closed with lashes, 'dot', 'down', 'happy', 'teary'), mouth, blush, tear
  function moonChar(key, x, y, r, o = {}) {
    const t = o.t ?? T, L = clamp(o.light ?? 1), sw = clamp(r / 60, .4, 1.3);
    if (typeof TALK !== 'undefined' && TALK.moon && typeof talkMouth === 'function') o = { ...o, mouth: talkMouth('moon', o.mouth) };
    boilSeed(key + ' glow');
    glow(x, y, r * (2.2 + 1.2 * L), '#FFF1C2', .35 + .5 * L);
    boilSeed(key + ' disc');
    wc(ellPts(x, y, r, r, 28, r * .015), mixCol('#F2E6BC', '#C9C6BA', 1 - L), { base: .25, sw: sw * .6 });
    for (const [dx, dy, cr] of [[-.45, -.35, .16], [.4, .45, .12], [.5, -.15, .08], [-.2, .55, .07]]) paint(ellPts(x + dx * r, y + dy * r, cr * r, cr * .85 * r, 12, r * .01), { fill: '#DCCB92', fillOp: 120, bleed: .2, tex: .5, border: .8, ink: null });
    if (L > .05) glow(x - .2 * r, y - .2 * r, r * .9, '#FFFBEA', .35 * L);
    boilSeed(key + ' face');
    const ex = .3 * r, ey = -.02 * r + (o.eyes === 'down' ? .06 * r : 0), u = .09 * r;
    if (o.blush > .02) for (const sd of [-1, 1]) soft(ellPts(x + sd * .52 * r, y + .22 * r, .14 * r, .07 * r, 10), PAL.rose, 170 * clamp(o.blush));
    for (const sd of [-1, 1]) {
      const cx = x + sd * ex, cy = y + ey;
      switch (o.eyes || 'lash') {
        case 'lash':
          pen([[cx - 1.1 * u, cy], [cx, cy + .55 * u], [cx + 1.1 * u, cy]], sw * .7, INKB, .5);
          for (let k = 0; k < 3; k++) { const a = Math.PI * (.25 + k * .25); pen([[cx + Math.cos(a) * 1.0 * u * -sd, cy + Math.sin(a) * .5 * u], [cx + Math.cos(a) * 1.5 * u * -sd, cy + Math.sin(a) * .5 * u + .55 * u]], sw * .45, INKB, 0); }
          break;
        case 'happy': pen([[cx - 1.1 * u, cy + .3 * u], [cx, cy - .5 * u], [cx + 1.1 * u, cy + .3 * u]], sw * .7, INKB, .5); break;
        case 'down': paint(ellPts(cx, cy + .25 * u, .45 * u, .55 * u, 10), { wash: INKB, ink: null }); pen([[cx - 1.0 * u, cy - .55 * u], [cx + 1.0 * u, cy - .45 * u]], sw * .6, INKB, 0); break;
        case 'teary':
          paint(ellPts(cx, cy, .6 * u, .75 * u, 12), { wash: INKB, ink: null }); paint(ellPts(cx - .2 * u, cy - .25 * u, .2 * u, .22 * u, 8), { wash: '#FFFBEA', ink: null });
          paint(ellPts(cx, cy + .85 * u, .9 * u, .32 * u, 12), { fill: PAL.sky, fillOp: 170, bleed: .1, ink: null }); break;
        default: paint(ellPts(cx + (o.lookX || 0) * .3 * u, cy + (o.lookY || 0) * .3 * u, .5 * u, .62 * u, 10), { wash: INKB, ink: null });
      }
    }
    if (o.tear) { const ph = frac(t * .8); wc(ellPts(x + .34 * r, y + (.12 + ph * .45) * r, .04 * r, .06 * r, 8), '#CFE6F4', { base: .1, sw: sw * .3, d: 0 }); }
    push(); translate(x, y + .24 * r + 4.35 * u * .9); mouth(u * .9, o.mouth || 'smile', sw); pop();
    if (o.emote) emote(o.emote, x + r * .9, y - r * 1.1, r * .12, o.emoteK ?? 1, o.emoteAge ?? t);
  }

  // ---------- the moon on the water ----------
  function reflection(key, x, y, r, o = {}) {
    const t = o.t ?? T, B = clamp(o.broken ?? 0), L = clamp(o.light ?? 1);
    boilSeed(key);
    if (B < .5) glow(x, y, r * 1.8, '#FFF1C2', .35 * (1 - B) * L);
    const n = 9;
    for (let i = 0; i < n; i++) {
      const k = (i + .5) / n, yy = y - r + k * 2 * r, half = r * Math.sqrt(Math.max(0, 1 - Math.pow(k * 2 - 1, 2)));
      const pieces = 1 + Math.round(B * 4);
      for (let j = 0; j < pieces; j++) {
        const seg0 = j / pieces, seg1 = (j + 1) / pieces, gap = B * .18;
        const dx = B * (hash(i * 7 + j) - .5) * r * 1.6 + Math.sin(t * (2 + B * 4) + i) * r * .06 * (B + .15), dy = B * (hash(i * 3 + j * 5) - .5) * r * .9;
        const x0 = x - half + 2 * half * (seg0 + gap / 2) + dx, x1 = x - half + 2 * half * (seg1 - gap / 2) + dx;
        if (x1 - x0 < 2) continue;
        paint(rrPts(x0, yy + dy - r / n * .42, x1 - x0, r / n * .84 * (1 - .3 * B), r / n * .4), { wash: mixCol('#F6EDC6', '#9FB4CF', .25 + .35 * B), washOp: 230 * L, ink: null });
      }
    }
    if (B < .3) pen([[x - r * .9, y], [x, y + r * .04], [x + r * .9, y]], .3, '#C9D6E2', .5);
  }
  function moonBridge(key, x, y0, y1, w, k = 1) {
    const t = T; boilSeed(key);
    const n = 26;
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1); if (f > k) break;
      const yy = lerp(y0, y1, f * f), ww = lerp(w * .12, w, f) * (.6 + .4 * hash(i)), xx = x + (hash(i * 3) - .5) * ww * .4 + Math.sin(t * 2 + i) * 4;
      paint(rrPts(xx - ww / 2, yy, ww, 3 + 9 * f, 3), { wash: '#FBF3CF', washOp: 200 * (1 - f * .3), ink: null });
    }
    glow(x, lerp(y0, y1, .5), w * 1.2, '#FFF1C2', .25 * k);
  }
  function giggleStar(key, x, y, s, o = {}) {
    const t = o.t ?? T, b = Math.abs(Math.sin(t * 9 + (o.seed || 0))) * .15 * s * (o.giggle ?? 1);
    littleStar(key, x, y - b, s, { t, eyes: o.eyes || 'happy', mouth: o.mouth || 'open', blush: .6, rays: false, rot: Math.sin(t * 7 + (o.seed || 0)) * .15 * (o.giggle ?? 1), light: o.light ?? .9 });
  }
  Object.assign(window, { seaChar, moonChar, reflection, moonBridge, giggleStar, SEA });

  // ---------- model sheets ----------
  const TH = (txt, x, y, size = 24, o = {}) => letter(txt, x, y, size, PAL.ink, { ink: false, alpha: .82, screen: true, font: `${size}px Itim, sans-serif`, ...o });
  const floorLine = (y, x0 = 60, x1 = W - 60) => pen([[x0, y + 4], [(x0 + x1) / 2, y + 2], [x1, y + 5]], .4, mixCol(PAL.paper, INKB, .4), .5);
  const sheetBg = (col = '#FDFCF8') => { boilSeed('sheetbg'); paint(rectPts(-40, -40, W + 80, H + 80), { wash: col, washOp: 240, ink: null }); };
  const header = (name, sub, col = PAL.ink) => { letter(name, 70, 62, 56, col, { ink: false, alpha: .9, screen: true, align: 'left', font: '56px Mali, sans-serif' }); letter(sub, 72, 118, 24, col, { ink: false, alpha: .8, screen: true, align: 'left', font: '24px Itim, sans-serif' }); };
  const swatches = (cols, x, y, lab = PAL.ink) => cols.forEach(([c, n], i) => { boilSeed('sw' + i + c); paint(rrPts(x + i * 92, y, 70, 70, 14), { wash: c, ink: INKB, sw: .4, br: 'sketch' }); letter(n, x + i * 92 + 35, y + 96, 19, lab, { ink: false, alpha: .82, screen: true, font: '19px Itim, sans-serif' }); });

  LOOPS.seaSheet = t => {
    sheetBg();
    header('คราม (ทะเล)', 'คลื่นลูกใหญ่มีหน้า ไม่เคยอยู่นิ่ง หัวเราะเสียงดัง แต่ใจอ่อนโยน (เสียงทุ้ม)');
    const y1 = 480;
    seaChar('a', 280, y1, 62, { t, eyes: 'happy', mouth: 'laugh', blush: .3 });                       TH('ปกติ (กลางวัน)', 280, y1 + 40);
    seaChar('b', 720, y1, 54, { t, eyes: 'shine', mouth: 'smile', blush: .7, reach: 1, lookY: -1 });   TH('เอื้อมหาพระจันทร์', 720, y1 + 40);
    seaChar('c', 1170, y1, 58, { t, eyes: 'closed', mouth: 'smile', calm: 1, blush: .4 });            TH('หยุดนิ่ง เป็นกระจก', 1170, y1 + 40);
    floorLine(y1, 60, 1380);
    swatches([[SEA.body, 'ตัว'], [SEA.deep, 'เงา'], [SEA.inner, 'ข้างใน'], [SEA.foam, 'ฟอง'], ['#2C3E6E', 'ตอนกลางคืน']], 1420, 250);
    TH('หน้าอยู่กลางคลื่น ยอดคลื่นม้วนมีฟอง', 1650, 400, 21); TH('ยิ่งนิ่ง ยิ่งเตี้ยและกว้าง', 1650, 432, 21);
    const y2 = 790, ex = [['หัวเราะ', { eyes: 'squeeze', mouth: 'laugh', blush: .4 }], ['หลงใหล', { eyes: 'shine', mouth: 'cat', blush: .9, lookY: -1 }], ['ตั้งใจ', { eyes: 'determined', mouth: 'flat', reach: .5 }],
      ['เศร้า', { eyes: 'sad', mouth: 'frown', tear: true }], ['เข้าใจแล้ว', { eyes: 'closed', mouth: 'flat', calm: .4 }], ['อ่อนโยน', { eyes: 'happy', mouth: 'smile', blush: .6, calm: .7 }]];
    ex.forEach(([n, o], i) => { const x = 170 + i * 315; seaChar('e' + i, x, y2, 32, { t, ...o }); TH(n, x, y2 + 34, 21); });
    floorLine(y2);
    // night version
    boilSeed('nightbox'); paint(rrPts(1450, 880, 400, 175, 18), { wash: '#1E2552', ink: null });
    seaChar('n', 1650, 1050, 26, { t, eyes: 'shine', mouth: 'cat', blush: .6, night: 1, lookY: -1 });
    letter('ตอนกลางคืน', 1520, 905, 19, '#F4F1EA', { ink: false, alpha: .85, screen: true, font: '19px Itim, sans-serif' });
  };
  LOOPS.seaSheet.len = 3;

  LOOPS.moonSheet = t => {
    sheetBg('#22295A');
    header('นวล (พระจันทร์)', 'พระจันทร์เต็มดวง ขนตายาว แสงสีเงินนวล เหงาเพราะไม่เคยเห็นตัวเองครบดวง (เสียงเบา ใส)', '#F4F1EA');
    starField(40);
    moonChar('m0', 330, 420, 165, { t, eyes: 'lash', mouth: 'smile', blush: .5 });
    letter('หน้าตรง (หลับตา ขนตายาว)', 330, 640, 22, '#F4F1EA', { ink: false, alpha: .85, screen: true, font: '22px Itim, sans-serif' });
    moonChar('m1', 800, 420, 120, { t, eyes: 'down', mouth: 'flat', light: .7 });
    letter('มองลงมาที่ทะเล', 800, 600, 22, '#F4F1EA', { ink: false, alpha: .85, screen: true, font: '22px Itim, sans-serif' });
    swatches([['#F2E6BC', 'ดวงจันทร์'], ['#DCCB92', 'หลุม'], ['#FFF1C2', 'แสง'], ['#22295A', 'ฟ้าคืน']], 1150, 300, '#F4F1EA');
    const y2 = 860, ex = [['เหงา', { eyes: 'down', mouth: 'flat', light: .75 }], ['ถอนหายใจ', { eyes: 'lash', mouth: 'o', light: .8 }], ['ตื้นตัน', { eyes: 'teary', mouth: 'wobble', blush: .6, tear: true }],
      ['ยิ้ม', { eyes: 'happy', mouth: 'smile', blush: .6 }], ['เขิน', { eyes: 'lash', mouth: 'cat', blush: 1 }], ['สว่างที่สุด', { eyes: 'happy', mouth: 'open', blush: .5, light: 1 }]];
    ex.forEach(([n, o], i) => { const x = 180 + i * 310; moonChar('e' + i, x, y2, 70, { t, ...o }); letter(n, x, y2 + 110, 21, '#F4F1EA', { ink: false, alpha: .85, screen: true, font: '21px Itim, sans-serif' }); });
  };
  LOOPS.moonSheet.len = 3;
  function starField(n) { for (let i = 0; i < n; i++) { const x = 40 + hash(i * 3.1) * (W - 80), y = 30 + hash(i * 7.7 + 1) * (H - 60); boilSeed('sf' + i); paint(starPts(x, y, 4 + 4 * hash(i * 5.3), .45, 5), { wash: '#F4D35A', washOp: 200, ink: null }); } }

  LOOPS.starsSheet = t => {
    sheetBg('#22295A');
    header('ดวงดาว และเอฟเฟกต์', 'ดาวตัวจิ๋วหัวเราะคิกคัก / เงาพระจันทร์บนน้ำ / สะพานจันทร์ / เทียบขนาด', '#F4F1EA');
    const lab = (s, x, y, z = 21) => letter(s, x, y, z, '#F4F1EA', { ink: false, alpha: .85, screen: true, font: `${z}px Itim, sans-serif` });
    // stars
    [[150, 300, 34], [260, 250, 24], [330, 330, 28], [430, 270, 20], [210, 380, 18]].forEach(([x, y, s], i) => giggleStar('g' + i, x, y, s, { t, seed: i * 1.7 }));
    lab('ดวงดาว (หัวเราะคิกคัก)', 290, 450);
    // reflections
    boilSeed('water'); paint(rrPts(560, 200, 760, 300, 20), { wash: '#2E4870', ink: null });
    reflection('r0', 750, 350, 90, { t, broken: 1 }); reflection('r1', 1130, 350, 90, { t, broken: 0 });
    lab('เงาแตกเป็นเสี่ยงๆ (ตอนคลื่นแรง)', 750, 530); lab('เงาครบทั้งดวง (ตอนทะเลนิ่ง)', 1130, 530);
    // bridge
    boilSeed('water2'); paint(rrPts(1400, 160, 440, 360, 20), { wash: '#2E4870', ink: null });
    moonChar('mb', 1620, 215, 40, { t, eyes: 'lash', mouth: 'smile', blush: .4 });
    moonBridge('br', 1620, 265, 500, 300);
    lab('สะพานจันทร์', 1620, 545);
    // sizes
    const g = 1000;
    seaChar('cs', 600, g, 60, { t, eyes: 'shine', mouth: 'cat', blush: .6, night: .6, reach: .4, lookY: -1 });
    moonChar('cm', 1250, 760, 150, { t, eyes: 'down', mouth: 'smile', blush: .5 });
    giggleStar('cst', 1600, 680, 22, { t, seed: 3 });
    lab('คราม', 600, g + 40, 26); lab('นวล (อยู่สูงบนฟ้าเสมอ ไม่เคยแตะกัน)', 1250, 945, 24); lab('ดวงดาว', 1600, 740, 22);
  };
  LOOPS.starsSheet.len = 3;
})();
