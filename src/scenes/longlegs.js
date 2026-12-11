// longlegs.js: "เจ้าขายาว": the cast, in the same loose storybook watercolour as somo.js / moon.js.
//   panpan(key, x, y, s, o)        ปันปัน standing. (x, y) = feet, s = head radius (he is about 5.2 s tall).
//   panpanBed(key, x, y, w, o)     ปันปัน in bed under the thick blanket. (x, y) = floor under the bed's middle, w = bed length.
//                                  o.cover 0..1 (blanket up to the chin .. over the nose), o.toe (a toe sticks out), eyes, mouth
//   mom(key, x, y, s, o)           แม่ standing. o.hush (finger to the lips), eyes, mouth
//   longLegs(key, x, y, h, o)      เจ้าขายาว. (x, y) = feet, h = full height (nearly the ceiling).
//                                  walk (phase), lean 0..1 (bends down from the hips), reach 0..1 (+ reachTo [dx, dy]), sniff, grin 0..1,
//                                  eyes 'round' | 'wide' | 'narrow' | 'closed', look [-1..1], flip
// Model sheets: studio_ll.html?loop=llCastSheet | llSheet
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
  const SKIN = '#F1C9A2', HAIR = '#3A2A26';
  const PJ = { body: '#8DB0DE', star: '#F4D35A' }, BLANKET = '#5E86C4', PILLOW = '#F4EFE4';
  const LL = { body: '#2B2540', edge: '#4A3F66', eye: '#F6D44A', glow: '#FFE27A' };

  // a face: eyes, cheeks, mouth around (fx, fy). u = eye unit.
  function face(fx, fy, u, o, sw, gap) {
    if (o.blush > .02) for (const sd of [-1, 1]) soft(ellPts(fx + sd * gap * 1.45, fy + 1.4 * u, 1.1 * u, .55 * u, 10), PAL.rose, 160 * clamp(o.blush));
    for (const sd of [-1, 1]) { push(); translate(fx + sd * gap, fy); eye(o.eyes || 'dot', sd, u, o, sw); pop(); }
    push(); translate(fx + (o.lookX || 0) * .3 * u, fy + 2.0 * u + 4.35 * u * .85); mouth(u * .85, o.mouth || 'smile', sw); pop();
  }
  function kidHead(key, x, y, s, o, sw) {   // (x, y) = centre of the head
    boilSeed(key + ' head');
    wc(ellPts(x, y, s, s * 1.02, 22), SKIN, { base: .2, sw });
    // messy hair: a cap with spikes sticking up every which way
    const H = [[x - s * 1.02, y - .05 * s]];
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * (1.02 + i / 8 * .96) + (hash(i * 5.1) - .5) * .12, r = s * (i % 2 ? 1.08 + .06 * hash(i) : 1.22 + .3 * hash(i * 2.7 + 3)), wig = Math.sin((o.t ?? T) * 2 + i) * .02 * s;
      H.push([x + Math.cos(a) * r + wig, y + Math.sin(a) * r * .95 - .05 * s]);
    }
    H.push([x + s * 1.02, y - .05 * s], [x + s * .55, y - .55 * s], [x + s * .1, y - .38 * s], [x - s * .4, y - .6 * s]);
    wc(H, HAIR, { base: .3, sw, curv: .25 });
    face(x, y + .12 * s, .13 * s, o, sw, .38 * s);
  }
  // ---------- ปันปัน, standing ----------
  //   arms 'down' | 'giggle' (a hand over the mouth) | 'hug' (hugging himself, cold) | 'cover' (both hands over the eyes)
  function panpan(key, x, y, s, o = {}) {
    const t = o.t ?? T, sw = clamp(s / 45, .35, 1.2) * .55, hip = y - 1.35 * s, sh = y - 2.75 * s, hy = y - 3.75 * s - (o.dy || 0) * s;
    if (typeof TALK !== 'undefined' && TALK.panpan && typeof talkMouth === 'function') o = { ...o, mouth: talkMouth('panpan', o.mouth) };
    boilSeed(key + ' shadow'); soft(ellPts(x, y + 2, .9 * s, .14 * s, 12), INKB, 50);
    boilSeed(key + ' legs');
    for (const k of [-1, 1]) {
      wc(ribbon([[x + k * .28 * s, hip], [x + k * .32 * s, y - .6 * s], [x + k * .34 * s, y - .12 * s]], .42 * s, .36 * s), PJ.body, { sw });
      wc(ellPts(x + k * .38 * s, y - .06 * s, .22 * s, .12 * s, 10), SKIN, { base: .25, sw });
    }
    boilSeed(key + ' top');
    const top = [[x - .62 * s, sh], [x + .62 * s, sh], [x + .78 * s, hip + .1 * s], [x - .78 * s, hip + .1 * s]];
    wc(top, PJ.body, { sw, curv: .15 });
    for (let i = 0; i < 4; i++) paint(starPts(x + (hash(i * 3 + 1) - .5) * 1.1 * s, lerp(sh, hip, .2 + .2 * i), .09 * s, .45, 5), { wash: PJ.star, ink: null });
    boilSeed(key + ' arms');
    const pose = o.arms || 'down';
    for (const k of [-1, 1]) {
      const a0 = [x + k * .6 * s, sh + .15 * s];
      let m, e;
      if (pose === 'giggle' && k === 1) { m = [x + 1.0 * s, sh + .7 * s]; e = [x + .25 * s, hy + .55 * s]; }
      else if (pose === 'cover') { m = [x + k * 1.0 * s, sh + .4 * s]; e = [x + k * .38 * s, hy + .1 * s]; }
      else if (pose === 'hug') { m = [x + k * .85 * s, sh + .75 * s]; e = [x - k * .35 * s, sh + .55 * s]; }
      else { m = [x + k * .85 * s, sh + .7 * s]; e = [x + k * .92 * s, hip + .05 * s + Math.sin(t * 2 + k) * .03 * s]; }
      const late = (pose === 'giggle' && k === 1) || pose === 'cover';
      if (!late) { wc(ribbon([a0, m, e], .3 * s, .26 * s), PJ.body, { sw }); wc(ellPts(e[0], e[1], .17 * s, .17 * s, 10), SKIN, { base: .25, sw }); }
    }
    kidHead(key, x, hy, s, { t, ...o }, sw);
    boilSeed(key + ' arms2');
    for (const k of [-1, 1]) {
      const a0 = [x + k * .6 * s, sh + .15 * s];
      if (pose === 'giggle' && k === 1) { const e = [x + .25 * s, hy + .62 * s]; wc(ribbon([a0, [x + 1.0 * s, sh + .7 * s], e], .3 * s, .26 * s), PJ.body, { sw }); wc(ellPts(e[0], e[1], .2 * s, .17 * s, 10), SKIN, { base: .25, sw }); }
      if (pose === 'cover') { const e = [x + k * .38 * s, hy + .12 * s]; wc(ribbon([a0, [x + k * 1.0 * s, sh + .4 * s], e], .3 * s, .26 * s), PJ.body, { sw }); wc(ellPts(e[0], e[1], .24 * s, .2 * s, 10), SKIN, { base: .25, sw }); }
    }
    if (o.emote) emote(o.emote, x + 1.1 * s, hy - 1.3 * s, s * .35, o.emoteK ?? 1, o.emoteAge ?? t);
  }

  // ---------- ปันปัน in bed ----------
  function panpanBed(key, x, y, w, o = {}) {
    const t = o.t ?? T, s = w * .1, sw = clamp(s / 45, .35, 1.2) * .55, top = y - .32 * w, x0 = x - w / 2, x1 = x + w / 2;
    if (typeof TALK !== 'undefined' && TALK.panpan && typeof talkMouth === 'function') o = { ...o, mouth: talkMouth('panpan', o.mouth) };
    boilSeed(key + ' frame');
    wc(rectPts(x0 - .03 * w, top - .22 * w, .06 * w, .22 * w + (y - top)), o.wood || '#9A6A48', { sw, bleed: .04 });       // headboard
    wc(rectPts(x1 - .03 * w, top - .08 * w, .06 * w, .08 * w + (y - top)), o.wood || '#9A6A48', { sw, bleed: .04 });       // footboard
    wc(rectPts(x0, top, w, .12 * w), '#C9A27A', { sw, bleed: .04 });                                                       // mattress side
    boilSeed(key + ' pillow');
    wc(rrPts(x0 + .02 * w, top - .13 * w, .3 * w, .15 * w, .06 * w), PILLOW, { base: .2, sw, bleed: .05 });
    // the head on the pillow
    const hx = x0 + .17 * w, hy = top - .13 * w + (o.shiver ? Math.sin(t * 40) * .004 * w : 0);
    kidHead(key, hx, hy, s, { t, ...o }, sw);
    // the thick blanket: a soft mound from the chin to the foot, up over the nose when cover = 1
    boilSeed(key + ' blanket');
    const chin = hy + s * lerp(.75, .32, clamp(o.cover || 0)), br = .004 * w * Math.sin(t * 1.6);
    const B = [[hx - 1.25 * s, top + .02 * w], [hx - 1.15 * s, chin], [hx + .9 * s, chin], [hx + 1.6 * s, chin - .1 * s], [x0 + .5 * w, top - .08 * w - br], [x0 + .72 * w, top - .065 * w], [x1 - .06 * w, top - .06 * w], [x1 + .02 * w, top + .03 * w], [x1 + .02 * w, top + .14 * w], [hx - 1.25 * s, top + .14 * w]];
    wc(B, o.blanket || BLANKET, { sw, curv: .4, bleed: .04 });
    pen([[hx + 1.2 * s, chin + .3 * s], [x0 + .45 * w, top - .03 * w], [x1 - .05 * w, top]], sw * .5, mixCol(o.blanket || BLANKET, INKB, .4), .5);
    for (let i = 0; i < 6; i++) pen([[x0 + (.32 + i * .11) * w, top + .02 * w], [x0 + (.34 + i * .11) * w, top + .12 * w]], sw * .35, mixCol(o.blanket || BLANKET, '#FFFFFF', .4), 0);
    if (o.toe) {   // one foot peeks out past the hem
      boilSeed(key + ' toe');
      const k = clamp(o.toe), fx = x1 - .04 * w, fy = top + .1 * w;
      wc(ellPts(fx + .03 * w * k, fy, .045 * w * k + 2, .03 * w, 12), SKIN, { base: .25, sw });
      for (let i = 0; i < 3; i++) wc(ellPts(fx + .065 * w * k + 1, fy - .02 * w + i * .016 * w, .012 * w, .009 * w, 8), SKIN, { base: .25, sw: sw * .6 });
    }
    if (o.emote) emote(o.emote, hx + 1.3 * s, hy - 1.4 * s, s * .35, o.emoteK ?? 1, o.emoteAge ?? t);
    return { hx, hy, top, toeX: x1 + .04 * w, toeY: top + .1 * w };
  }

  // ---------- แม่ ----------
  function mom(key, x, y, s, o = {}) {
    const t = o.t ?? T, sw = clamp(s / 45, .35, 1.2) * .55, hy = y - 6.3 * s, sh = y - 5.2 * s;
    if (typeof TALK !== 'undefined' && TALK.mom && typeof talkMouth === 'function') o = { ...o, mouth: talkMouth('mom', o.mouth) };
    boilSeed(key + ' shadow'); soft(ellPts(x, y + 2, 1.2 * s, .16 * s, 12), INKB, 50);
    boilSeed(key + ' hair back');
    wc([[x - 1.05 * s, hy - .2 * s], [x + 1.05 * s, hy - .2 * s], [x + 1.15 * s, sh + 1.1 * s], [x + .4 * s, sh + 1.5 * s], [x - .3 * s, sh + 1.3 * s], [x - 1.15 * s, sh + 1.0 * s]], '#4A3428', { sw, curv: .4 });
    boilSeed(key + ' gown');
    wc([[x - .75 * s, sh], [x + .75 * s, sh], [x + 1.45 * s, y - .15 * s], [x - 1.45 * s, y - .15 * s]], o.gown || '#C9A3C8', { sw, curv: .12 });
    pen([[x - .6 * s, sh + .2 * s], [x, sh + .55 * s], [x + .6 * s, sh + .2 * s]], sw * .5, mixCol(o.gown || '#C9A3C8', INKB, .4), .5);
    for (const k of [-1, 1]) wc(ellPts(x + k * .45 * s, y - .05 * s, .3 * s, .13 * s, 10), SKIN, { base: .25, sw });
    boilSeed(key + ' arms');
    for (const k of [-1, 1]) {
      const a0 = [x + k * .7 * s, sh + .2 * s];
      if (o.hush && k === 1) continue;
      const e = [x + k * 1.05 * s, sh + 2.3 * s + Math.sin(t * 1.5 + k) * .04 * s];
      wc(ribbon([a0, [x + k * 1.0 * s, sh + 1.2 * s], e], .38 * s, .3 * s), o.gown || '#C9A3C8', { sw }); wc(ellPts(e[0], e[1], .2 * s, .2 * s, 10), SKIN, { base: .25, sw });
    }
    boilSeed(key + ' head');
    wc(rectPts(x - .22 * s, hy + .7 * s, .44 * s, .5 * s), SKIN, { base: .25, sw });   // neck
    wc(ellPts(x, hy, .95 * s, 1.05 * s, 22), SKIN, { base: .2, sw });
    wc([[x - 1.0 * s, hy + .1 * s], [x - .95 * s, hy - .6 * s], [x - .3 * s, hy - 1.12 * s], [x + .5 * s, hy - 1.05 * s], [x + 1.0 * s, hy - .5 * s], [x + 1.0 * s, hy + .1 * s], [x + .3 * s, hy - .55 * s], [x - .2 * s, hy - .45 * s]], '#4A3428', { sw, curv: .3 });
    wc(ellPts(x + .9 * s, hy - .55 * s, .32 * s, .28 * s, 12), '#4A3428', { base: .3, sw });   // the loose bun
    pen([[x + .7 * s, hy - .7 * s], [x + 1.1 * s, hy - .4 * s]], sw * .6, '#D9746A', .3);       // hair tie
    face(x, hy + .15 * s, .12 * s, { blush: .4, ...o }, sw, .36 * s);
    if (o.hush) {   // finger to the lips: shh...
      boilSeed(key + ' hush');
      const a0 = [x + .7 * s, sh + .2 * s], e = [x + .05 * s, hy + .75 * s];
      wc(ribbon([a0, [x + 1.2 * s, sh + .9 * s], [x + .45 * s, hy + 1.25 * s], e], .38 * s, .28 * s), o.gown || '#C9A3C8', { sw });
      wc(ellPts(e[0], e[1] + .05 * s, .18 * s, .18 * s, 10), SKIN, { base: .25, sw });
      wc(rrPts(e[0] - .05 * s, e[1] - .55 * s, .1 * s, .5 * s, .05 * s), SKIN, { base: .25, sw: sw * .7 });
    }
  }

  // ---------- เจ้าขายาว ----------
  function longLegs(key, x, y, h, o = {}) {
    const t = o.t ?? T, u = h / 10, sw = clamp(u / 30, .4, 1.2) * .6, dir = o.flip ? -1 : 1;
    if (typeof TALK !== 'undefined' && TALK.long && typeof talkMouth === 'function') o = { ...o, mouth: talkMouth('long', o.mouth) };
    const ph = o.walk, L = clamp(o.lean || 0), hipY = y - 4.6 * u;
    boilSeed(key + ' shadow'); soft(ellPts(x, y + 2, 1.6 * u, .22 * u, 14), '#000000', 70);
    push(); translate(x, 0); scale(dir, 1); translate(-x, 0);
    // legs: long, thin, knobbly knees; a slow stalk when walking
    boilSeed(key + ' legs');
    for (const k of [-1, 1]) {
      const sw0 = ph != null ? Math.sin(ph * TAU + (k > 0 ? 0 : Math.PI)) : 0, lift = ph != null ? Math.max(0, sw0) * .5 * u : 0;
      const hp = [x + k * .25 * u, hipY], ft = [x + k * .45 * u + sw0 * 1.3 * u, y - lift], kn = [lerp(hp[0], ft[0], .5) + (.35 + .3 * Math.abs(sw0)) * u, lerp(hp[1], ft[1], .5) - lift * .5];
      wc(ribbon([hp, kn, ft], .38 * u, .2 * u), LL.body, { sw, curv: .5 });
      wc(ellPts(kn[0], kn[1], .24 * u, .2 * u, 10), LL.body, { sw: sw * .7 });
      wc([[ft[0] - .2 * u, ft[1]], [ft[0] + .9 * u, ft[1] - .05 * u], [ft[0] + .95 * u, ft[1] - .22 * u], [ft[0] - .1 * u, ft[1] - .3 * u]], LL.body, { sw, curv: .4 });
    }
    // upper body: bends forward from the hips
    push(); translate(x, hipY); rotate(L * 1.15 + Math.sin(t * 1.3) * .02); translate(-x, -hipY);
    const neck = hipY - 3.4 * u, hd = [x + .1 * u, neck - 1.05 * u], sh = neck + .35 * u;
    const arm = (k, front) => {
      const a0 = [x + k * .55 * u, sh];
      let m, e;
      if (o.reach && k === 1) { const to = o.reachTo || [3.5 * u, 2 * u], R = clamp(o.reach); m = [a0[0] + to[0] * .45 * R + .6 * u, a0[1] + lerp(1.6 * u, to[1] * .4, R)]; e = [a0[0] + lerp(.9 * u, to[0], R), a0[1] + lerp(3.6 * u, to[1], R)]; }
      else { m = [a0[0] + k * .7 * u, a0[1] + 1.7 * u]; e = [a0[0] + k * .5 * u + Math.sin(t * 1.4 + k) * .15 * u, a0[1] + 3.7 * u]; }
      if ((o.reach && k === 1) !== front) return;
      boilSeed(key + ' arm' + k);
      wc(ribbon([a0, m, e], .3 * u, .16 * u), LL.body, { sw, curv: .5 });
      const ang = Math.atan2(e[1] - m[1], e[0] - m[0]);   // long, spidery fingers fanning from the wrist
      for (let i = 0; i < 4; i++) {
        const a = ang + (i - 1.5) * .28 + Math.sin(t * 3 + i) * .05, f1 = [e[0] + Math.cos(a) * .55 * u, e[1] + Math.sin(a) * .55 * u], f2 = [e[0] + Math.cos(a + .25) * 1.05 * u, e[1] + Math.sin(a + .25) * 1.05 * u];
        wc(ribbon([e, f1, f2], .12 * u, .06 * u), LL.body, { sw: sw * .6, curv: .5 });
      }
    };
    arm(-1, false); arm(1, false);
    boilSeed(key + ' body');
    const body = [[x - .35 * u, hipY + .1 * u], [x - .6 * u, hipY - 1.6 * u], [x - .62 * u, sh + .2 * u], [x - .3 * u, neck], [x + .35 * u, neck], [x + .7 * u, sh + .25 * u], [x + .6 * u, hipY - 1.5 * u], [x + .35 * u, hipY + .1 * u]];
    wc(body, LL.body, { sw, curv: .5 });
    soft(ellPts(x - .2 * u, hipY - 1.8 * u, .25 * u, 1.2 * u, 12), LL.edge, 90);
    // the head: round-ish with two little horn-like tufts, huge glowing eyes
    boilSeed(key + ' head');
    for (let i = 0; i < 4; i++) { const bx = hd[0] + (i - 1.5) * .35 * u, wv = Math.sin(t * 2 + i) * .12 * u; wc(ribbon([[bx, hd[1] - .8 * u], [bx + (i - 1.5) * .2 * u + wv, hd[1] - 1.25 * u], [bx + (i - 1.5) * .45 * u - wv, hd[1] - 1.55 * u]], .2 * u, .04 * u), LL.body, { sw: sw * .6, curv: .5 }); }
    wc(ellPts(hd[0], hd[1], 1.0 * u, 1.05 * u, 20, u * .03), LL.body, { sw });
    const E = o.eyes || 'round', look = (o.look || 0) * .18 * u;
    for (const k of [-1, 1]) {
      const ex = hd[0] + k * .42 * u, ey = hd[1] - .12 * u, rx = (E === 'wide' ? .36 : .3) * u, ry = E === 'narrow' ? .12 * u : E === 'wide' ? .4 * u : .33 * u;
      if (E === 'closed') { pen([[ex - rx, ey], [ex, ey + .12 * u], [ex + rx, ey]], sw, LL.eye, .5); continue; }
      glow(ex, ey, rx * 3.2, LL.glow, .55);
      paint(ellPts(ex, ey, rx, ry, 14), { wash: LL.eye, ink: INKB, sw: sw * .6, br: 'sketch' });
      paint(ellPts(ex + look, ey + .03 * u, rx * .32, ry * .55, 10), { wash: '#1A1424', ink: null });
      paint(ellPts(ex + look - rx * .25, ey - ry * .35, rx * .14, rx * .14, 8), { wash: '#FFFBEA', ink: null });
    }
    const G = clamp(o.grin ?? 0);
    if (G > .02) {   // a wide grin: a pale crescent with little blunt teeth
      const gy = hd[1] + .42 * u, gw = lerp(.3, .75, G) * u;
      paint([[hd[0] - gw, gy - .05 * u], [hd[0], gy + .06 * u], [hd[0] + gw, gy - .05 * u], [hd[0] + gw * .7, gy + .22 * u * G], [hd[0], gy + .32 * u * G], [hd[0] - gw * .7, gy + .22 * u * G]], { wash: '#F2EEDD', ink: INKB, sw: sw * .6, br: 'sketch', curv: .4 });
      for (let i = -2; i <= 2; i++) pen([[hd[0] + i * gw * .3, gy], [hd[0] + i * gw * .3, gy + .1 * u * G]], sw * .35, INKB, 0);
    } else if (o.mouth && o.mouth !== 'none') { push(); translate(hd[0], hd[1] + .45 * u + 4.35 * .1 * u); mouth(.1 * u, o.mouth, sw); pop(); }
    if (o.sniff) for (let i = 0; i < 3; i++) { const p = frac(t * 1.6 + i / 3); pen([[hd[0] + (1.0 + p * .8) * u, hd[1] + (.1 - i * .2) * u], [hd[0] + (1.3 + p * .8) * u, hd[1] + (-.05 - i * .2) * u + Math.sin(p * 9) * .06 * u]], sw * .5, '#B9B2CC', .5); }
    if (o.breath) for (let i = 0; i < 3; i++) { const p = frac(t * .7 + i / 3); soft(ellPts(hd[0] + (1.0 + p * 1.6) * u, hd[1] + (.5 + p * .6) * u, (.2 + p * .4) * u, (.12 + p * .2) * u, 10), '#C9D6E2', 90 * (1 - p)); }
    arm(1, true);
    pop();
    pop();
    return { head: hd };
  }
  Object.assign(window, { panpan, panpanBed, mom, longLegs, LLCOL: LL });

  // ---------- model sheets ----------
  const lab = (s, x, y, z = 22, col = PAL.ink) => letter(s, x, y, z, col, { ink: false, alpha: .85, screen: true, font: `${z}px Itim, sans-serif` });
  const header = (name, sub, col = PAL.ink) => { letter(name, 70, 62, 56, col, { ink: false, alpha: .9, screen: true, align: 'left', font: '56px Mali, sans-serif' }); letter(sub, 72, 118, 24, col, { ink: false, alpha: .8, screen: true, align: 'left', font: '24px Itim, sans-serif' }); };
  const sheetBg = (col = '#FDFCF8') => { boilSeed('sheetbg'); paint(rectPts(-40, -40, W + 80, H + 80), { wash: col, washOp: 240, ink: null }); };
  const floorLine = (y, x0 = 60, x1 = W - 60) => pen([[x0, y + 4], [(x0 + x1) / 2, y + 2], [x1, y + 5]], .4, mixCol(PAL.paper, INKB, .4), .5);
  const swatches = (cols, x, y, labCol = PAL.ink) => cols.forEach(([c, n], i) => { boilSeed('sw' + i + c); paint(rrPts(x + i * 92, y, 70, 70, 14), { wash: c, ink: INKB, sw: .4, br: 'sketch' }); lab(n, x + i * 92 + 35, y + 96, 19, labCol); });

  LOOPS.llCastSheet = t => {
    sheetBg();
    header('ปันปัน และแม่', 'ปันปัน เด็กชาย 7-8 ขวบ ผมยุ่ง ชุดนอนลายดาว ขี้สงสัย ไม่ค่อยเชื่อนิทาน / แม่ ใจดี กระซิบเตือนก่อนนอน');
    const g = 560;
    panpan('p0', 200, g, 62, { t, eyes: 'dot', mouth: 'smile', blush: .4 });                          lab('ปันปัน (ปกติ)', 200, g + 42);
    panpan('p1', 450, g, 62, { t, eyes: 'happy', mouth: 'smile', blush: .5, arms: 'giggle' });        lab('"ฮึๆ นิทานหลอกเด็ก"', 450, g + 42);
    panpan('p2', 700, g, 62, { t, eyes: 'wide', mouth: 'wobble', arms: 'hug' });                      lab('หนาวเยือก ใจเต้น', 700, g + 42);
    mom('m0', 1000, g, 34, { t, eyes: 'happy', mouth: 'smile' });                                      lab('แม่', 1000, g + 42);
    mom('m1', 1250, g, 34, { t, eyes: 'dot', mouth: 'o', hush: true });                               lab('แม่กระซิบ "ชู่ว..."', 1250, g + 42);
    floorLine(g, 60, 1400);
    swatches([[PJ.body, 'ชุดนอน'], [BLANKET, 'ผ้าห่ม'], [SKIN, 'ผิว'], ['#C9A3C8', 'ชุดแม่'], [HAIR, 'ผม']], 1440, 230);
    lab('ปันปันสูงประมาณ 5 หัว / แม่ประมาณ 7 หัว', 1670, 380, 20);
    // in bed
    const by = 1010;
    panpanBed('b0', 330, by, 500, { t, eyes: 'dot', mouth: 'smirk', lookY: -1 });                     lab('แอบลืมตาจ้องเพดาน', 330, by + 36);
    panpanBed('b1', 900, by, 500, { t, eyes: 'squeeze', mouth: 'flat', cover: .9, shiver: true });    lab('หลับตาปี๋ ดึงผ้าห่มถึงจมูก', 900, by + 36);
    panpanBed('b2', 1480, by, 500, { t, eyes: 'squeeze', mouth: 'flat', cover: .9, toe: 1 });         lab('...แต่นิ้วเท้าโผล่ออกมา!', 1480, by + 36);
  };
  LOOPS.llCastSheet.len = 3;

  LOOPS.llSheet = t => {
    sheetBg('#1F2236');
    header('เจ้าขายาว', 'เงาดำผอมสูงเกือบชนเพดาน ขาเรียวยาวเก้งก้าง นิ้วยาว ตาเหลืองโตเรืองแสง (หลอนแบบนิทาน ไม่โหดร้าย)', '#EDE6F2');
    const g = 1010, lc = '#EDE6F2';
    longLegs('l0', 230, g, 760, { t, eyes: 'round' });                                                 lab('ยืนตรง (สูงเกือบเพดาน)', 230, g + 40, 22, lc);
    longLegs('l1', 560, g, 760, { t, eyes: 'round', look: 1, walk: t * .4, sniff: true });             lab('เดินย่อง ดมฟุดฟิด', 560, g + 40, 22, lc);
    longLegs('l2', 860, g, 760, { t, eyes: 'narrow', lean: .55, grin: .3, breath: true });             lab('ก้มลงกระซิบ', 900, g + 40, 22, lc);
    longLegs('l3', 1200, g, 760, { t, eyes: 'wide', lean: .3, reach: 1, reachTo: [200, 250], grin: 1 }); lab('เจอตัวแล้ว! (แสยะยิ้ม)', 1220, g + 40, 22, lc);
    pen([[60, g + 4], [W - 60, g + 6]], .4, '#5A5878', .5);
    // size: next to Panpan and a wardrobe
    boilSeed('wardrobe'); wc(rectPts(1560, g - 520, 240, 520), '#6B4A3A', { sw: .6, bleed: .04 }); pen([[1680, g - 500], [1680, g - 20]], .45);
    panpan('ps', 1520, g, 30, { t, eyes: 'wide', mouth: 'o' });
    longLegs('ls', 1760, g, 760, { t, eyes: 'round', look: -1, flip: true, grin: .2 });
    lab('เทียบขนาด', 1680, g + 40, 22, lc);
    swatches([[LL.body, 'ตัว'], [LL.edge, 'ขอบเงา'], [LL.eye, 'ตา']], 730, 150, lc);
  };
  LOOPS.llSheet.len = 3;
})();
