// somo.js: "ส้มโอกับถ่าน และดวงดาวที่หล่นจากฟ้า": the cast, drawn in Prao's look
// (thin shaky pen line, pale see-through watercolour, bare paper).
//   cat(key, who, x, y, s, o)      sitting, front view. who = 'somo' | 'than'. (x, y) = ground under the middle.
//   catSide(key, who, x, y, s, o)  standing / walking / leaping, facing right unless flip.
//   catLoaf(key, who, x, y, s, o)  curled up asleep.
//   littleStar(key, x, y, s, o)    the fallen star. (x, y) = its centre.
// Model sheets: studio_somo.html?loop=somoSheet | thanSheet | starSheet
(() => {
  const INK = PAL.ink, GOLD = '#FFD36A', INKB = '#3A2C2A';   // INKB: a warm sepia-black, like a dip pen
  // the look: a loose watercolour storybook. A thin, wobbly dip-pen line; saturated pigment that pools at the edges,
  // leaves white gaps and sits a little off the line (as if coloured after inking); near-white paper.
  if (!window.__sketchBrush) {
    window.__sketchBrush = true; const _db = window.defineBrushes;
    window.defineBrushes = function () { _db(); brush.add('sketch', { type: 'default', weight: 1.9, scatter: .3, sharpness: .7, grain: 28, opacity: 225, spacing: .2, pressure: [1.35, .45], rotate: 'natural', noise: .4 }); };
  }
  const soft = (pts, c, op = 120, o = {}) => paint(pts, { fill: c, fillOp: op, bleed: .3, tex: .4, border: .5, ink: null, ...o });
  const flat = (pts, c, o = {}) => paint(pts, { wash: mixCol(c, PAL.paper, .25), ink: INK, sw: .4, br: 'inkfine', ...o });
  const pen = (pts, sw = .45, col = INKB, curv = .5) => inkLine(pts, sw, col === INK ? INKB : col, 'sketch', curv);

  const CAT = {
    somo: { body: '#F2A04E', shade: '#D97F35', belly: '#FCE6C6', stripe: '#C8692A', ear: '#F4AFA6', nose: '#E58C8C', feat: INK,
            eyes: 'dot', eyeK: .8, fat: 1.32, bodyH: 1.12, headW: 1.12, sideRx: 1.62, sideRy: 1.02, leg: .5, washMix: .25 },
    than: { body: '#2E2A38', shade: '#1F1C27', belly: null, stripe: null, ear: '#6E5468', nose: '#8C6479', feat: '#EFE4CC',
            eyes: 'amber', eyeCol: '#F2B23A', eyeK: .88, under: true, fat: .86, bodyH: 1.34, headW: .96, sideRx: 1.6, sideRy: .74, leg: .78, washMix: 0 },
  };
  const catP = (pts, c, C, sw, o = {}) => {
    const d = sw * 3.5;
    paint(pts, { wash: mixCol(c, '#FDFCF8', C.under ? .12 : .5), washOp: 255, ink: null, curv: o.curv });   // a pale base: hides the lines behind
    paint(pts.map(([x, y]) => [x + d, y + d * .6]), { fill: c, fillOp: 200, bleed: .22, tex: .7, border: .95, ink: null, curv: o.curv });
    paint(pts, { ink: INKB, sw: sw * .45, br: 'sketch', curv: o.curv });
  };

  // ---------- faces ----------
  const BASE = new Set(['normal', 'look', 'dot', 'amber']);
  function catEye(kind, sd, u, C, o, sw) {
    const lx = (o.lookX || 0) * u * .5, ly = (o.lookY || 0) * u * .45, lc = C.feat;
    const line = (pts, w = 1.25, c = .35) => inkLine(pts.map(([a, b]) => [a * u, b * u]), sw * w, lc, 'inkfine', c);
    if (BASE.has(kind)) kind = C.eyes;
    const blink = ['dot', 'amber', 'wide'].includes(kind) && ((T * .9 + (o.seed || 0) * 1.7) % 3.3) < .12;
    if (blink) return line([[-.85, .15], [0, .5], [.85, .15]]);
    const base = (k = 1) => {
      if (C.eyes === 'amber') {
        paint(ellPts(0, 0, .95 * u * k, 1.05 * u * k, 14, u * .05), { wash: C.eyeCol, fill: '#C98A1E', fillOp: 120, bleed: .15, tex: .6, border: .9, ink: INKB, sw: sw * .4, br: 'sketch' });
        paint(ellPts(lx * .7, ly * .7, .26 * u * k, .78 * u * k, 10), { wash: '#141019', ink: null });
        paint(ellPts(lx * .7 - .32 * u * k, ly * .7 - .42 * u * k, .17 * u * k, .2 * u * k, 8), { wash: '#FFF8E6', ink: null });
      } else {
        paint(ellPts(lx * .5, ly * .5, .42 * u * k, .5 * u * k, 10, u * .04), { wash: INKB, ink: null });
      }
    };
    switch (kind) {
      case 'wide': case 'scared': base(1.3); break;
      case 'happy': line([[-.9, .45], [0, -.45], [.9, .45]]); break;
      case 'closed': line([[-.9, 0], [0, .45], [.9, 0]]); break;
      case 'squeeze': line([[-.6 * -sd, -.6], [.6 * -sd, 0], [-.6 * -sd, .6]], 1.3, 0); break;
      case 'sad': case 'teary':   // the eye, with a brow tipped up toward the middle
        base(.95); line([[-.85 * sd, -1.15 - (C.eyes === 'amber' ? .25 : 0)], [.85 * sd, -1.6 - (C.eyes === 'amber' ? .25 : 0)]].map(([a, b]) => [a * -1, b]), 1, 0);
        break;
      case 'determined': case 'narrow': case 'sleepy': case 'angry': {   // half-lidded: a flat lid line across the top
        push(); const lid = kind === 'sleepy' ? .15 : -.25;
        base(.95);
        const R = C.eyes === 'amber' ? 1.1 : .75;
        const k = kind === 'determined' || kind === 'angry', yl = lid + (k ? (sd > 0 ? .2 : -.1) : 0), yr = lid + (k ? (sd > 0 ? -.1 : .2) : 0);
        paint([[-R * u, -1.4 * u], [R * u, -1.4 * u], [R * u, yr * u], [-R * u, yl * u]], { wash: mixCol(C.body, '#FDFCF8', C.under ? .12 : .5), ink: null });
        line([[-R, yl], [R, yr]], 1.1, 0);
        pop(); break;
      }
      case 'shine': case 'spark': case 'heart':
        base(1.15);
        paint(ellPts(.3 * u, .35 * u, .12 * u, .12 * u, 8), { wash: '#FFF8E6', ink: null }); break;
      case 'swirl': {
        const sp = []; for (let k = 0; k < 16; k++) { const a = k * .7 + T * 6 * sd, r = k * .06 * u; sp.push([Math.cos(a) * r, Math.sin(a) * r]); }
        inkLine(sp, sw * .7, lc, 'inkfine', .6); break;
      }
      case 'x': line([[-.7, -.7], [.7, .7]], 1, 0); line([[.7, -.7], [-.7, .7]], 1, 0); break;
      default: base();
    }
  }
  // nose at (0, 0); u ~ a quarter of the head
  function catMouth(kind, u, C, sw) {
    const lc = C.feat, line = (pts, w = .9, c = .5) => inkLine(pts.map(([a, b]) => [a * u, b * u]), sw * w, lc, 'inkfine', c);
    const dark = '#5A2430';
    paint([[-.38 * u, -.18 * u], [.38 * u, -.18 * u], [0, .22 * u]], { wash: C.nose, ink: INK, sw: sw * .35, br: 'inkfine', curv: .3 });
    const w = () => { line([[0, .2], [0, .5]], .8, 0); line([[-.95, .55], [-.48, .9], [0, .5]]); line([[0, .5], [.48, .9], [.95, .55]]); };
    switch (kind) {
      case 'open': case 'laugh': case 'grin': case 'tongue': case 'teeth':
        line([[0, .2], [0, .5]], .8, 0);
        paint(ellPts(0, 1.05 * u, .8 * u, .62 * u, 14), { wash: dark, ink: INK, sw: sw * .5, br: 'inkfine' });
        paint(ellPts(0, 1.35 * u, .45 * u, .22 * u, 10), { wash: '#E88A92', ink: null });
        break;
      case 'O': case 'wail': line([[0, .2], [0, .45]], .8, 0); paint(ellPts(0, 1.05 * u, .5 * u, .6 * u, 12), { wash: dark, ink: INK, sw: sw * .5, br: 'inkfine' }); break;
      case 'o': line([[0, .2], [0, .45]], .8, 0); paint(ellPts(0, .85 * u, .28 * u, .32 * u, 10), { wash: dark, ink: null }); break;
      case 'frown': line([[0, .2], [0, .55]], .8, 0); line([[-.75, 1.05], [0, .65], [.75, 1.05]]); break;
      case 'flat': line([[0, .2], [0, .6]], .8, 0); line([[-.55, .7], [.55, .7]], .9, 0); break;
      case 'wobble': line([[0, .2], [0, .5]], .8, 0); line([[-.9, .8], [-.45, .6], [0, .8], [.45, .6], [.9, .8]], .8, .3); break;
      case 'fish': w(); break;
      default: w();
    }
  }
  function whiskers(cx, cy, s, C, sw, dir = 0) {
    for (const sd of dir ? [dir] : [-1, 1]) for (let k = 0; k < 3; k++)
      pen([[cx + sd * .55 * s, cy + (k - 1) * .1 * s], [cx + sd * 1.0 * s, cy + (k - 1) * .16 * s - .02 * s], [cx + sd * 1.45 * s, cy + (k - 1) * .26 * s - .06 * s]], sw * .3, C.feat === INK ? mixCol(INK, PAL.paper, .3) : C.feat, .5);
  }

  // ---------- small props ----------
  function fish(key, x, y, s, rot = 0) {
    boilSeed(key); push(); translate(x, y); rotate(rot);
    flat([[-1.15 * s, 0], [-1.6 * s, -.45 * s], [-1.55 * s, .45 * s]], '#8FA8BF', { sw: .4 });
    paint(ellPts(0, 0, 1.2 * s, .45 * s, 16), { wash: '#B9CAD8', fill: '#7D97B0', fillOp: 60, ink: INK, sw: .45, br: 'inkfine' });
    pen([[-.5 * s, -.35 * s], [-.4 * s, 0], [-.5 * s, .35 * s]], .35, INK, .5);
    paint(ellPts(.75 * s, -.08 * s, .1 * s, .1 * s, 8), { wash: INKB, ink: null });
    pop();
  }

  // ---------- sitting cat, front view ----------
  //   o: eyes, mouth, blush, lookX/lookY, sq, dy, rot, earDown 0..1, tail (sway amount), lookUp 0..1,
  //      paw 0..1 (right front paw raised, pointing), fish (a fish at the feet), hug (the star in its arms), emote...
  function cat(key, who, x, y, s, o = {}) {
    const C = { ...CAT[who], ...(o.col || {}) }, t = o.t ?? T, sw = clamp(s / 45, .35, 1.2), F = C.fat, sq = o.sq || 0;
    if (typeof TALK !== 'undefined' && TALK[who] && typeof talkMouth === 'function') o = { ...o, mouth: talkMouth(who, o.mouth) };
    y += (o.dy || 0) * s * .5;
    boilSeed(key + ' shadow'); soft(ellPts(x, y + .05 * s, 1.7 * s * F, .26 * s, 16), INK, 60);
    push(); translate(x, y); rotate(o.rot || 0); scale(1 + sq * .6, 1 - sq);
    const bh = C.bodyH, bt = -2 * bh * s;
    // tail, behind: out to the right and curling up
    boilSeed(key + ' tail');
    const sw8 = Math.sin(t * 1.9 + (o.seed || 0)) * .3 * (o.tail ?? 1), droop = o.earDown || 0;
    const tl = [[.5 * s * F, -.3 * s], [1.45 * s * F, -.22 * s], [(1.35 * F + .55) * s, -(.9 - .5 * droop) * s], [(1.2 * F + .55 + sw8) * s, -(1.75 - 1.4 * droop) * s]];
    catP(ribbon(tl, .34 * s, .22 * s), C.body, C, sw);
    if (C.stripe) for (let i = 1; i < 3; i++) { const p = through(tl, 4)[i * 3]; pen([[p[0] - .15 * s, p[1] - .12 * s], [p[0] + .15 * s, p[1] + .1 * s]], sw * .9, C.stripe, 0); }
    // body
    boilSeed(key + ' body');
    catP(ellPts(0, -bh * s, 1.2 * s * F, bh * s, 22), C.body, C, sw);
    if (C.belly) paint(ellPts(0, -.92 * bh * s, .62 * s * F, .78 * bh * s, 16), { fill: C.belly, fillOp: 200, bleed: .2, tex: .6, border: .8, ink: null });
    if (C.stripe) for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) {
      const yy = -(1.35 + i * .45) * s, xx = sd * 1.05 * s * F;
      pen([[xx, yy], [xx - sd * .35 * s, yy + .08 * s], [xx - sd * .55 * s, yy + .22 * s]], sw * .9, C.stripe, .5);
    }
    // front paws (the right one may be raised to point)
    boilSeed(key + ' paws');
    const pw = clamp(o.paw || 0);
    catP(ellPts(-.42 * s, -.12 * s, .36 * s, .2 * s, 10), C.body, C, sw * .8);
    if (pw < .05) catP(ellPts(.42 * s, -.12 * s, .36 * s, .2 * s, 10), C.body, C, sw * .8);
    for (const sd of pw < .05 ? [-1, 1] : [-1]) for (const k of [-1, 1]) pen([[sd * .42 * s + k * .1 * s, -.2 * s], [sd * .42 * s + k * .1 * s, -.05 * s]], sw * .3, C.feat === INK ? INK : '#6A6274', 0);
    // head
    const lu = clamp(o.lookUp || 0), hy = bt - .3 * s - .1 * lu * s, HW = C.headW;
    boilSeed(key + ' ears');
    for (const sd of [-1, 1]) {
      const d = droop, tip = [sd * (.9 + .55 * d) * HW * s, hy - (1.38 - .65 * d) * s], b0 = [sd * 1.08 * HW * s, hy - .3 * s], b1 = [sd * .28 * s, hy - .86 * s];
      catP([b0, tip, b1], C.body, C, sw, { curv: .15 });
      paint([lerpP(b0, tip, .35), [tip[0] - sd * .08 * s, tip[1] + .25 * s], lerpP(b1, tip, .35)], { fill: C.ear, fillOp: 200, bleed: .2, tex: .6, border: .8, ink: null });
    }
    boilSeed(key + ' head');
    catP(ellPts(0, hy, 1.18 * HW * s, .98 * s, 22), C.body, C, sw);
    if (C.belly) paint(ellPts(0, hy + .45 * s, .55 * s, .36 * s, 14), { fill: C.belly, fillOp: 200, bleed: .2, tex: .6, border: .8, ink: null });   // muzzle
    if (C.stripe) for (const k of [-1, 0, 1]) pen([[k * .28 * s, hy - .92 * s], [k * .22 * s, hy - .6 * s]], sw * .9, C.stripe, 0);
    boilSeed(key + ' face');
    const eu = .3 * s * C.eyeK, ey = hy - .05 * s - .12 * lu * s, mo = { ...o, lookY: o.lookY ?? (lu ? -1 : 0) };
    if (o.blush > .02) for (const sd of [-1, 1]) soft(ellPts(sd * .78 * s, hy + .34 * s, .24 * s, .13 * s, 10), PAL.rose, 170 * clamp(o.blush));
    const sqz = clamp(o.squint || 0);
    for (const sd of [-1, 1]) {
      push(); translate(sd * .46 * HW * s * (C.eyes === 'amber' ? 1.05 : 1), ey);
      if (sqz > .8) pen([[-.22 * s, 0], [.22 * s, 0]], sw * .9, C.feat, 0); else { scale(1, 1 - sqz * .8); catEye(o.eyes || 'normal', sd, eu, C, mo, sw); }
      pop();
    }
    push(); translate(0, hy + .3 * s - .1 * lu * s); catMouth(o.mouth || 'cat', .24 * s, C, sw); pop();
    whiskers(0, hy + .38 * s - .1 * lu * s, s, C, sw);
    // the raised paw
    if (pw >= .05) {
      boilSeed(key + ' rpaw');
      const a = lerp(1.4, -1.05, pw), sh = [.65 * s * F, -1.55 * s], el = [sh[0] + Math.cos(a) * .75 * s, sh[1] + Math.sin(a) * .75 * s], tp = [el[0] + Math.cos(a - .25) * .6 * s, el[1] + Math.sin(a - .25) * .6 * s];
      catP(ribbon([sh, el, tp], .4 * s, .32 * s), C.body, C, sw);
      catP(ellPts(...tp, .22 * s, .2 * s, 10), C.body, C, sw * .8);
    }
    if (o.hug) {   // the star held against the chest, wrapped in both paws
      littleStar(key + ' hug', 0, -1.2 * s, .72 * s, { t, light: o.hugLight ?? 1, eyes: 'closed', mouth: 'smile', blush: .6, rays: false });
      boilSeed(key + ' arms');
      for (const sd of [-1, 1]) catP(ribbon([[sd * .95 * s * F, -1.7 * s], [sd * .7 * s, -1.0 * s], [sd * .15 * s, -.85 * s]], .38 * s, .3 * s), C.body, C, sw);
    }
    pop();
    if (o.fish) fish(key + ' fish', x - .1 * s, y - .45 * s, .62 * s, -.12);
    if (o.emote) emote(o.emote, x + 1.25 * s, y + hy - 1.3 * s, s * .3, o.emoteK ?? 1, o.emoteAge ?? t);
  }
  const lerpP = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

  // ---------- standing / walking cat, side view (faces right) ----------
  //   walk: phase in cycles (legs swing, body bobs); leap 0..1 (front legs reach forward, back legs push back);
  //   carry: 'star' in its mouth; tailUp 0..1; head turned 3/4 toward the viewer
  function catSide(key, who, x, y, s, o = {}) {
    const C = { ...CAT[who], ...(o.col || {}) }, t = o.t ?? T, sw = clamp(s / 45, .35, 1.2), dir = o.flip ? -1 : 1;
    if (typeof TALK !== 'undefined' && TALK[who] && typeof talkMouth === 'function') o = { ...o, mouth: talkMouth(who, o.mouth) };
    const wk = o.walk, lp = clamp(o.leap || 0), rx = C.sideRx * s, ry = C.sideRy * s, L = C.leg * s;
    if (!o.noShadow) { boilSeed(key + ' shadow'); soft(ellPts(x, y + .05 * s, rx * 1.2 * (1 - .5 * lp), .24 * s, 16), INK, 60 * (1 - .7 * lp)); }
    push(); translate(x, y); scale(dir, 1); rotate(o.rot || 0);
    const bob = wk != null ? Math.abs(Math.cos(wk * TAU)) * .07 * s : 0;
    translate(0, -bob - (o.dy || 0) * s * .5);
    const cy = -(L + ry * .8), hipY = cy + ry * .35, shade = mixCol(C.body, INK, .3);
    const legs = [[.62, 0, false], [-.62, Math.PI, false], [.62, Math.PI, true], [-.62, 0, true]];   // [x along body, phase, near]
    const leg = ([fx, ph, near]) => {
      const hx = fx * rx, front = fx > 0;
      let a = wk != null ? Math.sin(wk * TAU + ph) * .42 : 0;
      if (lp) a = lerp(a, front ? -1.25 : 1.15, lp);
      const lift = wk != null ? Math.max(0, Math.cos(wk * TAU + ph)) * .16 * s : 0;
      const len = L + ry * .35, ft = [hx - Math.sin(a) * len, hipY + Math.cos(a) * len - lift];
      catP(ribbon([[hx, hipY - .1 * s], [lerp(hx, ft[0], .5), lerp(hipY, ft[1], .5)], ft], .38 * s, .3 * s), near ? C.body : shade, C, sw);
      catP(ellPts(ft[0] + .1 * s, ft[1] - .04 * s, .22 * s, .13 * s, 10), near ? C.body : shade, C, sw * .8);
    };
    boilSeed(key + ' farlegs'); legs.filter(l => !l[2]).forEach(leg);
    // tail from the rump, up and curling
    boilSeed(key + ' tail');
    const sway = Math.sin(t * 1.9 + (o.seed || 0)) * .25, tu = o.tailUp ?? .7;
    const tl = [[-rx * .92, cy - .15 * s], [-rx * 1.3, cy - (.2 + .4 * tu) * s], [-rx * 1.4 + sway * s, cy - (.4 + 1.1 * tu) * s], [-rx * 1.2 + sway * 1.4 * s, cy - (.5 + 1.6 * tu) * s]];
    if (lp) for (const p of tl) p[1] = lerp(p[1], cy + (p[0] + rx) * .02, lp * .8);
    catP(ribbon(tl, .32 * s, .2 * s), C.body, C, sw);
    if (C.stripe) { const q = through(tl, 4); for (const i of [4, 8]) pen([[q[i][0] - .14 * s, q[i][1] - .1 * s], [q[i][0] + .14 * s, q[i][1] + .1 * s]], sw * .9, C.stripe, 0); }
    boilSeed(key + ' body');
    catP(ellPts(0, cy, rx, ry, 22, 0, lp * -.08), C.body, C, sw);
    if (C.belly) paint(ellPts(.15 * s, cy + ry * .45, rx * .62, ry * .38, 14), { fill: C.belly, fillOp: 200, bleed: .2, tex: .6, border: .8, ink: null });
    if (C.stripe) for (let i = 0; i < 3; i++) { const xx = (-.55 + i * .45) * rx; pen([[xx, cy - ry * .95], [xx + .08 * s, cy - ry * .5], [xx - .02 * s, cy - ry * .2]], sw * .9, C.stripe, .5); }
    boilSeed(key + ' nearlegs'); legs.filter(l => l[2]).forEach(leg);
    // head, 3/4 toward the viewer
    const hx = rx * .95, hy = cy - ry * .75 - .35 * s + (o.headDown || 0) * .5 * s, HW = C.headW, lu = clamp(o.lookUp || 0);
    push(); translate(hx, hy); rotate(-lu * .35 + (o.headRot || 0));
    boilSeed(key + ' ears');
    const d = o.earDown || 0;
    for (const [bx0, bx1, tx, near] of [[-.95, -.25, -.7, false], [-.05, .7, .45, true]]) {
      const b0 = [bx0 * HW * s, -.45 * s], b1 = [bx1 * HW * s, -.82 * s], tip = [(tx - .45 * d) * HW * s, -(1.35 - .6 * d) * s];
      catP([b0, tip, b1], near ? C.body : shade, C, sw, { curv: .15 });
      if (near) paint([[lerp(b0[0], tip[0], .35), lerp(b0[1], tip[1], .35)], [tip[0], tip[1] + .25 * s], [lerp(b1[0], tip[0], .35), lerp(b1[1], tip[1], .35)]], { fill: C.ear, fillOp: 200, bleed: .2, tex: .6, border: .8, ink: null });
    }
    boilSeed(key + ' head');
    catP(ellPts(0, 0, 1.08 * HW * s, .92 * s, 22), C.body, C, sw);
    if (C.belly) paint(ellPts(.55 * s, .42 * s, .48 * s, .32 * s, 14), { fill: C.belly, fillOp: 200, bleed: .2, tex: .6, border: .8, ink: null });
    if (C.stripe) for (const k of [-1, 0, 1]) pen([[(-.1 + k * .25) * s, -.88 * s], [(-.05 + k * .2) * s, -.58 * s]], sw * .9, C.stripe, 0);
    boilSeed(key + ' face');
    const eu = .27 * s * C.eyeK, mo = { ...o, lookX: o.lookX ?? .6, lookY: o.lookY ?? (lu ? -1 : 0) };
    if (o.blush > .02) soft(ellPts(.15 * s, .35 * s, .22 * s, .12 * s, 10), PAL.rose, 170 * clamp(o.blush));
    for (const [ex, sd] of [[-.12, -1], [.48, 1]]) { push(); translate(ex * s * (C.eyes === 'amber' ? 1.08 : 1), -.08 * s); scale(sd < 0 ? .85 : 1, 1); catEye(o.eyes || 'normal', sd, eu, C, mo, sw); pop(); }
    if (o.carry !== 'star') { push(); translate(.62 * s, .3 * s); catMouth(o.mouth || 'cat', .22 * s, C, sw); pop(); }
    else { push(); translate(.62 * s, .3 * s); catMouth('flat', .22 * s, C, sw); pop(); }
    whiskers(.62 * s, .38 * s, s * .9, C, sw, 1);
    pen([[-.05 * s, .4 * s], [-.45 * s, .32 * s]], sw * .3, C.feat === INK ? mixCol(INK, PAL.paper, .3) : C.feat, 0);
    if (o.carry === 'star') littleStar(key + ' carried', .75 * s, .9 * s, .45 * s, { t, eyes: 'happy', mouth: 'smile', blush: .5, rays: false, rot: .2 });
    pop();
    pop();
    if (o.emote) emote(o.emote, x + dir * (hx + .9 * s), y + hy - 1.2 * s, s * .3, o.emoteK ?? 1, o.emoteAge ?? t);
  }

  // ---------- curled up asleep ----------
  function catLoaf(key, who, x, y, s, o = {}) {
    const C = { ...CAT[who], ...(o.col || {}) }, t = o.t ?? T, sw = clamp(s / 45, .35, 1.2), dir = o.flip ? -1 : 1, br = Math.sin(t * 1.6) * .03;
    boilSeed(key + ' shadow'); soft(ellPts(x, y + .05 * s, 1.9 * s * C.fat, .25 * s, 16), INK, 60);
    push(); translate(x, y); scale(dir, 1);
    boilSeed(key + ' body');
    catP(ellPts(0, -.82 * s, 1.75 * s * (.8 + .2 * C.fat), (.82 + br) * s, 22), C.body, C, sw);
    if (C.stripe) for (let i = 0; i < 4; i++) { const xx = (-1 + i * .5) * s; pen([[xx, -1.6 * s], [xx + .1 * s, -1.25 * s]], sw * .9, C.stripe, 0); }
    boilSeed(key + ' tail');
    const tl = [[-1.45 * s, -.35 * s], [-.6 * s, -.08 * s], [.5 * s, -.1 * s], [1.15 * s, -.3 * s]];
    catP(ribbon(tl, .3 * s, .24 * s), C.body, C, sw);
    boilSeed(key + ' head');
    const hx = .95 * s, hy = -.95 * s;
    for (const [bx0, bx1, tx] of [[-.9, -.25, -.75], [.05, .75, .55]]) {
      const b0 = [hx + bx0 * s, hy - .42 * s], b1 = [hx + bx1 * s, hy - .75 * s], tip = [hx + tx * s, hy - 1.18 * s];
      catP([b0, tip, b1], C.body, C, sw, { curv: .15 });
    }
    catP(ellPts(hx, hy, .95 * s, .78 * s, 20, 0, .12), C.body, C, sw);
    if (C.belly) paint(ellPts(hx + .2 * s, hy + .35 * s, .42 * s, .26 * s, 12), { fill: C.belly, fillOp: 200, bleed: .2, tex: .6, border: .8, ink: null });
    boilSeed(key + ' face');
    for (const ex of [-.3, .38]) { push(); translate(hx + ex * s, hy - .02 * s); catEye('closed', 1, .24 * s, C, o, sw); pop(); }
    push(); translate(hx + .08 * s, hy + .28 * s); catMouth('cat', .2 * s, C, sw); pop();
    if (o.blush > .02) for (const ex of [-.5, .62]) soft(ellPts(hx + ex * s, hy + .28 * s, .2 * s, .1 * s, 10), PAL.rose, 160 * clamp(o.blush));
    pop();
    if (o.zzz !== false) emote('zzz', x + dir * 1.9 * s, y - 2.2 * s, s * .28, 1, t);
  }

  // ---------- the little star ----------
  //   light 0..1 (dims toward grey), eyes, mouth, blush, cry, rays, sq, rot
  function littleStar(key, x, y, s, o = {}) {
    const t = o.t ?? T, L = clamp(o.light ?? 1), sw = clamp(s / 45, .35, 1.2), sq = o.sq || 0;
    if (typeof TALK !== 'undefined' && TALK.star && typeof talkMouth === 'function') o = { ...o, mouth: talkMouth('star', o.mouth) };
    boilSeed(key + ' glow');
    glow(x, y, s * (2.6 + 3.2 * L), GOLD, .25 + .55 * L);
    if (o.rays !== false && L > .1) for (let i = 0; i < 10; i++) {
      const a = i / 10 * TAU + .15, r0 = s * 1.55, r1 = r0 + s * (.35 + .3 * hash(i) + .12 * Math.sin(t * 4 + i)) * L;
      pen([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], sw * .35, '#C9902E', 0);
    }
    push(); translate(x, y); rotate(o.rot ?? Math.sin(t * 1.4) * .07); scale(1 + sq * .5, 1 - sq);
    boilSeed(key + ' body');
    const shiver = o.cry ? Math.sin(t * 40) * .02 * s : 0;
    paint(starPts(shiver, 0, 1.3 * s, .5, 5), { wash: mixCol(mixCol('#F7D23E', '#B8B2A6', 1 - L), '#FDFCF8', .5), ink: null, curv: .2 });
    paint(starPts(shiver + sw * 3, sw * 2, 1.3 * s, .5, 5), { fill: mixCol('#F7D23E', '#B8B2A6', 1 - L), fillOp: 200, bleed: .2, tex: .7, border: .95, ink: null, curv: .2 });
    paint(starPts(shiver, 0, 1.3 * s, .5, 5), { ink: INKB, sw: sw * .45, br: 'sketch', curv: .2 });
    pop();
    if (L > .05) glow(x, y + .1 * s, s * 1.2, '#FFF6CC', .6 * L);
    push(); translate(x, y); rotate(o.rot ?? Math.sin(t * 1.4) * .07);
    boilSeed(key + ' face');
    const eu = .21 * s;
    if (o.blush > .02) for (const sd of [-1, 1]) soft(ellPts(sd * .5 * s, .25 * s, .18 * s, .1 * s, 10), PAL.rose, 180 * clamp(o.blush));
    for (const sd of [-1, 1]) { push(); translate(sd * .3 * s, -.05 * s); eye(o.eyes || 'dot', sd, eu, o, sw); pop(); }
    push(); translate(0, .2 * s + 4.35 * eu * .9); mouth(eu * .9, o.mouth || 'smile', sw); pop();
    if (o.cry) for (const sd of [-1, 1]) for (let j = 0; j < 2; j++) {
      const ph = frac(t * 1.3 + j * .5 + (sd > 0 ? .25 : 0)), d = [sd * (.38 + ph * .25) * s, (.1 + ph * 1.1) * s];
      flat(ellPts(d[0], d[1], .08 * s * (1 - ph * .4), .12 * s * (1 - ph * .4), 8), PAL.sky, { sw: sw * .3 });
    }
    pop();
    if (o.emote) emote(o.emote, x + 1.1 * s, y - 1.8 * s, s * .3, o.emoteK ?? 1, o.emoteAge ?? t);
  }

  Object.assign(window, { cat, catSide, catLoaf, littleStar, fish, CAT });

  // ---------- model sheets ----------
  const TH = (txt, x, y, size = 24, o = {}) => letter(txt, x, y, size, PAL.ink, { ink: false, alpha: .82, screen: true, font: `${size}px Itim, sans-serif`, ...o });
  const floorLine = (y, x0 = 60, x1 = W - 60) => pen([[x0, y + 4], [(x0 + x1) / 2, y + 2], [x1, y + 5]], .4, mixCol(PAL.paper, INK, .4), .5);
  const sheetBg = () => { boilSeed('sheetbg'); paint(rectPts(-40, -40, W + 80, H + 80), { wash: '#FDFCF8', washOp: 240, ink: null }); };
  const emo = (name, t, over = {}) => { const m = feel(name, t, over); return { eyes: m.eyes, mouth: m.mouth, blush: m.blush, dy: m.dy, sq: m.sq, rot: (m.rot || 0) * .5, lookX: m.lookX, lookY: m.lookY, seed: over.seed, ...over }; };
  const swatches = (C, x, y, names) => names.forEach(([k, n], i) => {
    boilSeed('sw' + k + i);
    paint(rrPts(x + i * 92, y, 70, 70, 14), { wash: C[k], ink: INK, sw: .4, br: 'inkfine' });
    TH(n, x + i * 92 + 35, y + 96, 19);
  });
  const header = (name, sub) => { TH(name, 70, 62, 56, { align: 'left', font: '56px Mali, sans-serif' }); TH(sub, 72, 118, 24, { align: 'left' }); };

  LOOPS.somoSheet = t => {
    sheetBg();
    header('ส้มโอ', 'แมวส้มอ้วนกลม ชอบกิน ชอบนอน หัวเราะเสียงดัง (เสียงสดใส ดัง)');
    const y1 = 455;
    cat('f', 'somo', 250, y1, 66, { ...emo('neutral', t), t, mouth: 'cat' });                         TH('ด้านหน้า', 250, y1 + 45);
    catSide('s', 'somo', 650, y1, 60, { ...emo('neutral', t), t });                                    TH('ด้านข้าง', 650, y1 + 45);
    catSide('w', 'somo', 1060, y1, 60, { ...emo('happy', t), t, walk: t * 1.2 });                      TH('เดิน', 1060, y1 + 45);
    floorLine(y1, 60, 1330);
    swatches(CAT.somo, 1420, 250, [['body', 'ขน'], ['stripe', 'ลาย'], ['belly', 'พุง'], ['nose', 'จมูก'], ['ear', 'ในหู']]);
    TH('ตัวอ้วนกลม หัวกว้าง ตาจุดดำ', 1600, 400, 21); TH('ลายส้มเข้มบนหัว หลัง และหาง', 1600, 432, 21);
    const y2 = 745, ex = [['neutral', 'ปกติ'], ['happy', 'ดีใจ'], ['laugh', 'หัวเราะ'], ['excited', 'ตื่นเต้น'], ['surprised', 'ตกใจ'], ['sad', 'เศร้า'], ['dizzy', 'มึน (ชนต้นไม้)'], ['idea', 'นึกออก!']];
    ex.forEach(([n, th], i) => { const x = 150 + i * 232; cat('e' + i, 'somo', x, y2, 34, { ...emo(n, t, { seed: i }), t, emote: n === 'dizzy' ? 'stars' : n === 'idea' ? 'bulb' : null, emoteAge: 1 }); TH(th, x, y2 + 34, 21); });
    floorLine(y2);
    const y3 = 1005;
    cat('p0', 'somo', 190, y3, 40, { ...emo('happy', t), t, fish: true, mouth: 'open' });            TH('กินปลาทู', 190, y3 + 38, 21);
    cat('p1', 'somo', 520, y3, 40, { ...emo('idea', t), t, paw: .6 + .1 * Math.sin(t * 4), mouth: 'open' }); TH('ชี้ ประภาคาร!', 520, y3 + 38, 21);
    cat('p2', 'somo', 860, y3, 40, { eyes: 'happy', mouth: 'cat', blush: .7, t, hug: true });        TH('กอดดาวไว้', 860, y3 + 38, 21);
    catSide('p3', 'somo', 1220, y3 - 40 - 30 * Math.abs(Math.sin(t * 2)), 40, { ...emo('excited', t), t, leap: .8, rot: -.15, noShadow: true }); TH('กระโดด', 1220, y3 + 38, 21);
    catLoaf('p4', 'somo', 1640, y3, 42, { t, blush: .4 });                                           TH('นอนขด', 1640, y3 + 38, 21);
    floorLine(y3);
  };
  LOOPS.somoSheet.len = 3;

  LOOPS.thanSheet = t => {
    sheetBg();
    header('ถ่าน', 'แมวดำผอมเพรียว พูดน้อย ตาสีอำพัน ชอบดูดาว (เสียงต่ำ นิ่ง)');
    const y1 = 455;
    cat('f', 'than', 250, y1, 62, { ...emo('neutral', t), t, mouth: 'cat' });                          TH('ด้านหน้า', 250, y1 + 45);
    catSide('s', 'than', 650, y1, 58, { ...emo('neutral', t), t });                                     TH('ด้านข้าง', 650, y1 + 45);
    catSide('w', 'than', 1060, y1, 58, { ...emo('neutral', t), t, walk: t * 1.2, tailUp: .9 });        TH('เดิน', 1060, y1 + 45);
    floorLine(y1, 60, 1330);
    swatches(CAT.than, 1420, 250, [['body', 'ขน'], ['eyeCol', 'ตา'], ['feat', 'หนวด/ปาก'], ['nose', 'จมูก'], ['ear', 'ในหู']]);
    TH('ตัวเพรียว ขายาว หางยาว', 1600, 400, 21); TH('ตาอำพันกลมโต เด่นในที่มืด', 1600, 432, 21);
    const y2 = 745, ex = [['neutral', 'นิ่งๆ'], ['happy', 'ยิ้มบางๆ'], ['sad', 'เศร้า (ชินแล้ว)'], ['determined', 'ตั้งใจ'], ['surprised', 'ตกใจ'], ['sleepy', 'ง่วง'], ['bored', 'ถอนหายใจ'], ['love', 'อบอุ่นใจ']];
    ex.forEach(([n, th], i) => { const x = 150 + i * 232; cat('e' + i, 'than', x, y2, 32, { ...emo(n, t, { seed: i }), t, mouth: n === 'happy' ? 'cat' : emo(n, t).mouth, earDown: n === 'sad' ? .7 : 0, emote: n === 'bored' ? 'sweat' : null }); TH(th, x, y2 + 34, 21); });
    floorLine(y2);
    const y3 = 1005;
    cat('p0', 'than', 190, y3, 38, { eyes: 'normal', mouth: 'cat', t, lookUp: 1 });                   TH('นั่งดูดาว', 190, y3 + 38, 21);
    boilSeed('dark'); paint(rrPts(390, y3 - 175, 270, 175, 20), { wash: '#1C1F33', ink: null });
    for (const sd of [-1, 1]) { glow(525 + sd * 30, y3 - 95, 46, '#F2B23A', .6); push(); translate(525 + sd * 30, y3 - 95); catEye('normal', sd, 13, CAT.than, { lookX: Math.sin(t * 2) }, .8); pop(); }
    TH('ในความมืด เห็นแค่ตา', 525, y3 + 38, 21);
    catSide('p2', 'than', 870, y3, 40, { eyes: 'closed', t, carry: 'star', walk: t * 1.2 });            TH('คาบดาว', 870, y3 + 38, 21);
    catSide('p3', 'than', 1230, y3 - 25 - 20 * Math.abs(Math.sin(t * 2)), 40, { ...emo('determined', t), t, leap: 1, rot: -.4, noShadow: true }); TH('กระโดดสุดแรง', 1230, y3 + 38, 21);
    catLoaf('p4', 'than', 1640, y3, 40, { t });                                                       TH('นอนขด', 1640, y3 + 38, 21);
    floorLine(y3);
  };
  LOOPS.thanSheet.len = 3;

  LOOPS.starSheet = t => {
    sheetBg();
    header('ดาวน้อย  และเทียบขนาด', 'ก้อนแสงดาวดวงเล็ก แสงหรี่ลงเมื่อหนาวหรือใกล้รุ่งสาง (เสียงเล็ก แหลม)');
    const y1 = 330, P = [
      ['ปกติ', { eyes: 'dot', mouth: 'smile', blush: .4 }],
      ['ร้องไห้', { eyes: 'sad', mouth: 'wobble', cry: true, light: .6 }],
      ['ดีใจ', { eyes: 'happy', mouth: 'open', blush: .7, sq: .08 * Math.sin(t * 8) }],
      ['หนาว แสงหรี่', { eyes: 'sad', mouth: 'wobble', light: .2 }],
      ['ลอยกลับฟ้า', { eyes: 'closed', mouth: 'smile', blush: .5, light: 1 }],
    ];
    P.forEach(([n, o], i) => { const x = 240 + i * 360; littleStar('st' + i, x, y1 - (i === 4 ? 25 * Math.sin(t * 2) + 20 : 0), 62, { t, ...o }); TH(n, x, y1 + 125); });
    // cast lineup
    const g = 930;
    for (let i = 0; i <= 5; i++) { const y = g - i * 80; pen([[220, y], [1700, y]], .25, mixCol(PAL.paper, INK, .25), 0); }
    cat('cs', 'somo', 560, g, 58, { ...emo('happy', t), t });                    TH('ส้มโอ', 560, g + 45, 28);
    cat('ct', 'than', 1000, g, 58, { eyes: 'normal', mouth: 'cat', t });          TH('ถ่าน', 1000, g + 45, 28);
    littleStar('cst', 1380, g - 110 - 10 * Math.sin(t * 2), 30, { t, eyes: 'dot', mouth: 'smile', blush: .4 }); TH('ดาวน้อย', 1380, g + 45, 28);
    TH('ถ่านสูงกว่านิดหน่อย แต่ส้มโอกว้างกว่า', 960, 495, 22);
    floorLine(g, 220, 1700);
  };
  LOOPS.starSheet.len = 3;
})();
