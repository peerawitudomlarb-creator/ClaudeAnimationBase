// shadow.js: "เงาใจดี": the cast, in the same loose storybook watercolour as somo.js / longlegs.js.
//   nil(key, x, y, h, o)        นิล, the kind shadow: a floating cloak of smoky dark. (x, y) = the bottom of the cloak, h = height.
//                               cape 0..1 (spreads wide to guard), stretch (taller), spread (a flat wide wall), spin 0..1 (a whirl),
//                               wrap 0..1 (folds round something at wrapAt [dx, dy]), lean, eyes 'star' | 'happy' | 'stern' | 'closed', mouth
//   glare(key, x, y, r, o)      แสงจ้า, the greedy light: a crystal star of sharp rays. power 0..1 (bigger, blinding), mood 'sly' | 'angry' |
//                               'laugh' | 'sorry' | 'cute' (round and soft: the night-light he becomes), dim 0..1, beam [dx, dy] (shoots a ray)
//   glareSwarm(key, x, y, R, n, t)  แสงจ้า split into a swarm of little fire orbs circling (x, y)
//   namwan(key, x, y, s, o)     น้ำหวาน standing, hugging her bunny. pale 0..1 (her sparkle drained), sparkles 0..1, eyes, mouth
//   namwanBed(key, x, y, w, o)  น้ำหวาน asleep in bed. pale, sparkles, drain [x, y] (the sparkles stream off to there), eyes, mouth
//   sparkleStream(key, x0, y0, x1, y1, t, k)  rainbow sparkles flying from (x0, y0) to (x1, y1)
// Model sheets: studio_shadow.html?loop=nilSheet | glareSheet | namwanSheet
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
  const NIL = { body: '#1C2142', edge: '#39407A', smoke: '#2C3160', eye: '#DDEBFF', glow: '#8FB4FF' };
  const GL = { core: '#FFF6CF', ray: '#FFE27A', ray2: '#FFC93C', glow: '#FFEFA8', eye: '#5A3A10' };
  const RAINBOW = ['#FF7A8A', '#FFB45A', '#FFE36A', '#7FDB8A', '#6FC3FF', '#B08CFF'];
  const SKIN = '#F1C9A2', HAIR = '#3A2A26', PJ = '#F2A7C3', PJ2 = '#FBD3E2', BUNNY = '#F4EFE8';

  // ---------- rainbow sparkles ----------
  function sparkleStream(key, x0, y0, x1, y1, t, k = 1, n = 14) {
    for (let i = 0; i < n; i++) {
      const f = frac(hash(i * 3.7) + t * .5), w = Math.sin(f * Math.PI) * 60 * (hash(i * 9.1) - .5);
      const px = lerp(x0, x1, f) + w, py = lerp(y0, y1, f) + Math.sin(f * 9 + i) * 18;
      boilSeed(key + i); paint(starPts(px, py, (6 + 6 * hash(i)) * (1 - .4 * f) * k, .4, 4), { wash: RAINBOW[i % 6], ink: null });
    }
  }
  function aura(key, x, y, R, t, k = 1) {   // sparkles hovering round a happy child
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + t * .4, r = R * (.85 + .2 * Math.sin(t * 2 + i));
      boilSeed(key + i); paint(starPts(x + Math.cos(a) * r, y + Math.sin(a) * r * .8, (5 + 3 * Math.sin(t * 3 + i)) * k, .4, 4), { wash: RAINBOW[i % 6], ink: null });
    }
  }

  // ---------- นิล ----------
  function nil(key, x, y, h, o = {}) {
    const t = o.t ?? T, sw = clamp(h / 300, .45, 1.3);
    if (typeof TALK !== 'undefined' && TALK.nil && typeof talkMouth === 'function') o = { ...o, mouth: talkMouth('nil', o.mouth) };
    const C = clamp(o.cape ?? 0), SP = clamp(o.spread ?? 0), SPIN = clamp(o.spin ?? 0), WR = clamp(o.wrap ?? 0);
    const H = h * (1 + (o.stretch || 0)) * (1 - .45 * SP), Wd = h * (.36 + .5 * C + 1.1 * SP + .2 * WR);
    const bob = Math.sin(t * 1.6) * .03 * h, lean = (o.lean || 0) * h * .25;
    const top = [x + lean, y - H + bob], hr = h * .2;   // hood centre
    boilSeed(key + ' glow'); glow(x, y - H * .5, h * .9, NIL.glow, .12);
    // the body: hood, shoulders flaring into a cape, a hem of drifting smoke
    boilSeed(key + ' body');
    const P = [], n = 14;
    P.push([top[0] - hr, top[1] + hr * .2]);
    for (let i = 0; i <= 8; i++) { const a = Math.PI + i / 8 * Math.PI; P.push([top[0] + Math.cos(a) * hr, top[1] + Math.sin(a) * hr * 1.05]); }
    P.push([top[0] + hr * 1.05, top[1] + hr * .5]);
    const sh = y - H * .62 + bob;
    P.push([x + Wd * .55 + lean * .6, sh + (C > .3 ? -C * .15 * h : 0)], [x + Wd * (1 + .1 * Math.sin(t * 2)) + lean * .2, sh + H * .3 - C * .1 * h]);
    for (let i = n; i >= 0; i--) {   // the hem, right to left: smoky scallops
      const f = i / n, hx = x - Wd + 2 * Wd * f, wv = Math.sin(t * 3 + f * 9) * .05 * h + Math.sin(t * 1.7 + f * 4) * .03 * h;
      P.push([hx, y + wv + (i % 2 ? -.06 * h : .03 * h)]);
    }
    P.push([x - Wd * (1 + .1 * Math.sin(t * 2 + 1)) + lean * .2, sh + H * .3 - C * .1 * h], [x - Wd * .55 + lean * .6, sh + (C > .3 ? -C * .15 * h : 0)]);
    P.push([top[0] - hr * 1.05, top[1] + hr * .5]);
    wc(P, NIL.body, { base: .1, sw: sw * .6, curv: .55, inkCol: '#0D1024' });
    soft(ellPts(top[0] - hr * .2, top[1] + H * .3, Wd * .5, H * .3, 14), NIL.edge, 70);
    // smoke wisps trailing off the hem
    for (let i = 0; i < 5; i++) { const p = frac(t * .35 + i / 5), sx = x + (hash(i * 3.3) - .5) * 1.8 * Wd; soft(ellPts(sx + Math.sin(p * 6 + i) * 12, y + p * .25 * h, (.06 + .08 * p) * h, (.04 + .05 * p) * h, 10), NIL.smoke, 110 * (1 - p)); }
    if (SPIN > .01) for (let i = 0; i < 4; i++) {   // a whirl: curling strokes round the body
      const pts = []; for (let k = 0; k <= 10; k++) { const a = k / 10 * Math.PI * 1.6 + i * Math.PI / 2 + t * 6; pts.push([x + Math.cos(a) * Wd * (1.1 + k * .03), y - H * (.15 + k * .07) + Math.sin(a) * .08 * h]); }
      boilSeed(key + ' whirl' + i); pen(pts, sw * .7 * SPIN, NIL.edge, .6);
    }
    if (WR > .01) {   // folding round: two cloak flaps closing over wrapAt
      const [dx, dy] = o.wrapAt || [0, -H * .45];
      for (const sd of [-1, 1]) { boilSeed(key + ' flap' + sd); wc([[x + sd * Wd, sh], [x + dx + sd * h * .32 * (1 - WR * .7), y + dy - h * .3], [x + dx + sd * h * .1 * (1 - WR), y + dy], [x + dx + sd * h * .3 * (1 - WR * .7), y + dy + h * .3], [x + sd * Wd * .9, y]], NIL.body, { base: .1, sw: sw * .5, curv: .5, inkCol: '#0D1024' }); }
    }
    // the face: two star eyes and a small kind smile
    boilSeed(key + ' face');
    const fx = top[0] + (o.lookX || 0) * hr * .15, fy = top[1] + hr * .1, u = hr * .22;
    for (const sd of [-1, 1]) {
      const ex = fx + sd * hr * .42, ey = fy;
      switch (o.eyes || 'star') {
        case 'happy': pen([[ex - u, ey + .3 * u], [ex, ey - .5 * u], [ex + u, ey + .3 * u]], sw * .9, NIL.eye, .5); break;
        case 'closed': pen([[ex - u, ey - .1 * u], [ex, ey + .45 * u], [ex + u, ey - .1 * u]], sw * .9, NIL.eye, .5); break;
        case 'stern': glow(ex, ey, u * 3, NIL.glow, .5); paint(starPts(ex, ey, u * 1.15, .35, 4), { wash: NIL.eye, ink: null }); pen([[ex - 1.3 * u * sd, ey - 1.5 * u], [ex + 1.0 * u * sd, ey - .9 * u]], sw * .9, NIL.eye, 0); break;
        default: glow(ex, ey, u * 3, NIL.glow, .45); paint(starPts(ex, ey, u * (1.1 + .1 * Math.sin(t * 3 + sd)), .35, 4), { wash: NIL.eye, ink: null });
      }
    }
    const m = o.mouth || 'smile', my = fy + hr * .55;
    if (m === 'open' || m === 'O') paint(ellPts(fx, my + .1 * u, u * .6, u * (m === 'O' ? .9 : .55), 10), { wash: '#0A0C1C', ink: NIL.eye, sw: sw * .4 });
    else if (m === 'o') paint(ellPts(fx, my, u * .35, u * .4, 8), { wash: NIL.eye, ink: null });
    else if (m === 'flat') pen([[fx - .6 * u, my], [fx + .6 * u, my]], sw * .7, NIL.eye, 0);
    else pen([[fx - .7 * u, my - .15 * u], [fx, my + .3 * u], [fx + .7 * u, my - .15 * u]], sw * .7, NIL.eye, .5);
    if (o.emote) emote(o.emote, top[0] + hr * 1.6, top[1] - hr * 1.2, hr * .4, o.emoteK ?? 1, o.emoteAge ?? t);
    return { head: top };
  }

  // ---------- แสงจ้า ----------
  function glare(key, x, y, r, o = {}) {
    const t = o.t ?? T, P = clamp(o.power ?? 0), DIM = clamp(o.dim ?? 0), mood = o.mood || 'sly', cute = mood === 'cute' || mood === 'sorry';
    if (typeof TALK !== 'undefined' && TALK.glare && typeof talkMouth === 'function') o = { ...o, mouth: talkMouth('glare', o.mouth) };
    const sw = clamp(r / 60, .45, 1.3), R = r * (1 + .5 * P) * (1 - .4 * DIM);
    boilSeed(key + ' glow');
    glow(x, y, R * (3 + 4 * P) * (cute ? .6 : 1), GL.glow, (.6 + .4 * P) * (1 - .6 * DIM));
    if (P > .5) glow(x, y, R * 9 * (P - .5) * 2, '#FFFFFF', .5 * (P - .5) * 2);
    if (o.beam) {   // a ray shot at a target
      const [bx, by] = o.beam, L = Math.hypot(bx, by), ux = bx / L, uy = by / L;
      boilSeed(key + ' beam');
      paint(ribbon([[x + ux * R, y + uy * R], [x + bx, y + by]], R * .5, R * .2), { wash: GL.ray, washOp: 200, ink: null });
      paint(ribbon([[x + ux * R, y + uy * R], [x + bx, y + by]], R * .2, R * .08), { wash: '#FFFFFF', washOp: 230, ink: null });
      glow(x + bx, y + by, R * 1.2, GL.glow, .7);
    }
    // rays: sharp crystal spikes (or soft petals when cute), turning
    const n = cute ? 8 : 10, rot = t * (cute ? .3 : .9 + 2 * P);
    for (const [ring, col, len, wid] of [[0, GL.ray2, cute ? 1.45 : 2.1 + .8 * P, cute ? .45 : .26], [1, GL.ray, cute ? 1.3 : 1.6 + .5 * P, cute ? .4 : .22]]) {
      boilSeed(key + ' rays' + ring);
      for (let i = 0; i < n; i++) {
        const a = (i + ring * .5) / n * TAU + rot * (ring ? -1 : 1) * .3, L = R * len * (1 + .08 * Math.sin(t * 6 + i * 2.1)), w = R * wid;
        const tip = [x + Math.cos(a) * L, y + Math.sin(a) * L], b0 = [x + Math.cos(a - wid) * R * .85, y + Math.sin(a - wid) * R * .85], b1 = [x + Math.cos(a + wid) * R * .85, y + Math.sin(a + wid) * R * .85];
        const mid = cute ? [[x + Math.cos(a - wid * .6) * L * .85, y + Math.sin(a - wid * .6) * L * .85], tip, [x + Math.cos(a + wid * .6) * L * .85, y + Math.sin(a + wid * .6) * L * .85]] : [tip];
        wc([b0, ...mid, b1], col, { base: .4, sw: sw * .45, bleed: .05, d: 1.5, curv: cute ? .6 : .05, inkCol: '#9A6A20' });
      }
    }
    boilSeed(key + ' core');
    wc(ellPts(x, y, R, R, 24), GL.core, { base: .5, sw: sw * .6, bleed: .04, inkCol: '#9A6A20' });
    glow(x - R * .25, y - R * .3, R * .7, '#FFFFFF', .6);
    // face
    boilSeed(key + ' face');
    const u = R * .1, ey = y - R * .08;
    for (const sd of [-1, 1]) {
      const ex = x + sd * R * .36;
      if (mood === 'laugh') pen([[ex - 1.1 * u, ey + .35 * u], [ex, ey - .5 * u], [ex + 1.1 * u, ey + .35 * u]], sw * .8, GL.eye, .5);
      else if (cute) { paint(ellPts(ex, ey, .55 * u, .7 * u, 10), { wash: GL.eye, ink: null }); paint(ellPts(ex - .2 * u, ey - .25 * u, .2 * u, .22 * u, 6), { wash: '#FFFFFF', ink: null }); if (mood === 'sorry') pen([[ex - 1.0 * u * sd, ey - 1.4 * u], [ex + .9 * u * sd, ey - 1.1 * u]], sw * .5, GL.eye, 0); }
      else {   // narrow, slanted: sly or angry
        const tilt = mood === 'angry' ? .7 : .35;
        paint([[ex - 1.1 * u, ey - tilt * u * -sd], [ex + 1.1 * u, ey + tilt * u * -sd], [ex + .9 * u, ey + .45 * u], [ex - .9 * u, ey + .45 * u]].map(([px, py]) => [px, py]), { wash: GL.eye, ink: null });
        paint(ellPts(ex + .3 * u * (o.lookX || 0), ey + .15 * u, .25 * u, .25 * u, 6), { wash: '#FFFFFF', ink: null });
      }
    }
    if (o.blush ?? (cute ? .8 : .2)) for (const sd of [-1, 1]) soft(ellPts(x + sd * R * .58, y + R * .2, R * .15, R * .08, 10), '#FF9A7A', 160 * clamp(o.blush ?? (cute ? .8 : .2)));
    const m = o.mouth || (mood === 'laugh' ? 'laugh' : mood === 'angry' ? 'grin' : cute ? (mood === 'sorry' ? 'wobble' : 'smile') : 'smirk');
    push(); translate(x, y + R * .25 + 4.35 * u * .9); mouth(u * .9, m, sw); pop();
    if (o.emote) emote(o.emote, x + R * 1.3, y - R * 1.4, R * .25, o.emoteK ?? 1, o.emoteAge ?? t);
  }
  function glareSwarm(key, x, y, Rr, n, t, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + t * (1.2 + .4 * hash(i)), rr = Rr * (.5 + .6 * hash(i * 2.3)) * (1 + .15 * Math.sin(t * 3 + i));
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * .8, s = (o.s || 16) * (.7 + .6 * hash(i * 5.1));
      boilSeed(key + i); glow(px, py, s * 3, GL.glow, .5);
      paint(ribbon([[px, py], [px - Math.cos(a + Math.PI / 2) * s * 2.5, py - Math.sin(a + Math.PI / 2) * s * 2]], s * .8, 1), { wash: GL.ray, washOp: 140, ink: null });
      wc(ellPts(px, py, s, s, 10), GL.core, { base: .5, sw: .35, d: 1, inkCol: '#9A6A20' });
      if (s > 15) for (const sd of [-1, 1]) paint(ellPts(px + sd * s * .35, py - s * .1, s * .1, s * .14, 6), { wash: GL.eye, ink: null });
    }
  }

  // ---------- น้ำหวาน ----------
  function girlHead(key, x, y, s, o, sw) {
    const t = o.t ?? T, pale = clamp(o.pale || 0);
    boilSeed(key + ' head');
    for (const sd of [-1, 1]) {   // pigtails with pink bobbles
      const sway = Math.sin(t * 2 + sd) * .05 * s;
      wc(ellPts(x + sd * 1.15 * s + sway, y + .25 * s, .32 * s, .55 * s, 12, 0, sd * .5), HAIR, { base: .3, sw });
      wc(ellPts(x + sd * .98 * s, y - .2 * s, .14 * s, .14 * s, 8), '#E86A9A', { base: .3, sw: sw * .7 });
    }
    wc(ellPts(x, y, s, s * 1.02, 22), mixCol(SKIN, '#D8D4D0', pale * .6), { base: .2, sw });
    wc([[x - 1.02 * s, y - .05 * s], [x - .9 * s, y - .65 * s], [x - .3 * s, y - 1.0 * s], [x + .4 * s, y - .98 * s], [x + .95 * s, y - .6 * s], [x + 1.02 * s, y - .05 * s], [x + .6 * s, y - .45 * s], [x + .1 * s, y - .3 * s], [x - .4 * s, y - .5 * s], [x - .75 * s, y - .25 * s]], HAIR, { base: .3, sw, curv: .4 });
    const u = .13 * s, fy = y + .12 * s;
    if ((o.blush ?? .6) * (1 - pale) > .02) for (const sd of [-1, 1]) soft(ellPts(x + sd * .55 * s, fy + 1.4 * u, 1.1 * u, .55 * u, 10), PAL.rose, 170 * (o.blush ?? .6) * (1 - pale));
    for (const sd of [-1, 1]) { push(); translate(x + sd * .38 * s, fy); eye(o.eyes || 'dot', sd, u, o, sw); pop(); }
    push(); translate(x, fy + 2.0 * u + 4.35 * u * .85); mouth(u * .85, o.mouth || 'smile', sw); pop();
  }
  function bunny(key, x, y, s, sw) {   // the toy rabbit: (x, y) = its middle
    boilSeed(key + ' bunny');
    for (const sd of [-1, 1]) wc(ellPts(x + sd * .22 * s, y - .95 * s, .14 * s, .42 * s, 10, 0, sd * .2), BUNNY, { base: .5, sw: sw * .6 });
    wc(ellPts(x, y, .42 * s, .5 * s, 14), BUNNY, { base: .5, sw: sw * .6 });
    wc(ellPts(x, y - .5 * s, .36 * s, .32 * s, 12), BUNNY, { base: .5, sw: sw * .6 });
    for (const sd of [-1, 1]) paint(ellPts(x + sd * .13 * s, y - .52 * s, .04 * s, .05 * s, 6), { wash: INKB, ink: null });
    paint(ellPts(x, y - .42 * s, .05 * s, .035 * s, 6), { wash: '#E88AA8', ink: null });
  }
  function namwan(key, x, y, s, o = {}) {
    const t = o.t ?? T, sw = clamp(s / 45, .35, 1.2) * .55, hip = y - 1.3 * s, sh = y - 2.6 * s, hy = y - 3.6 * s, pale = clamp(o.pale || 0);
    if (typeof TALK !== 'undefined' && TALK.namwan && typeof talkMouth === 'function') o = { ...o, mouth: talkMouth('namwan', o.mouth) };
    const pj = mixCol(PJ, '#CFCBD4', pale * .7);
    if ((o.sparkles ?? 1) * (1 - pale) > .05) aura(key + ' aura', x, hy + .6 * s, 2.2 * s, t, (o.sparkles ?? 1) * (1 - pale));
    boilSeed(key + ' shadow'); soft(ellPts(x, y + 2, .9 * s, .14 * s, 12), INKB, 50);
    boilSeed(key + ' legs');
    for (const k of [-1, 1]) { wc(ribbon([[x + k * .26 * s, hip], [x + k * .3 * s, y - .6 * s], [x + k * .32 * s, y - .12 * s]], .4 * s, .34 * s), pj, { sw }); wc(ellPts(x + k * .36 * s, y - .06 * s, .2 * s, .11 * s, 10), SKIN, { base: .25, sw }); }
    boilSeed(key + ' top');
    wc([[x - .6 * s, sh], [x + .6 * s, sh], [x + .95 * s, hip + .15 * s], [x - .95 * s, hip + .15 * s]], pj, { sw, curv: .15 });
    for (let i = 0; i < 5; i++) paint(ellPts(x + (hash(i * 3 + 1) - .5) * 1.3 * s, lerp(sh, hip, .2 + .17 * i), .07 * s, .07 * s, 8), { wash: mixCol(PJ2, '#FFFFFF', .3), ink: null });
    bunny(key, x + .1 * s, sh + .75 * s, .75 * s, sw);
    boilSeed(key + ' arms');
    for (const k of [-1, 1]) {   // hugging the bunny
      const a0 = [x + k * .58 * s, sh + .15 * s], e = [x - k * .2 * s, sh + .9 * s];
      wc(ribbon([a0, [x + k * .8 * s, sh + .7 * s], e], .28 * s, .24 * s), pj, { sw }); wc(ellPts(e[0], e[1], .16 * s, .15 * s, 10), SKIN, { base: .25, sw });
    }
    girlHead(key, x, hy, s, { t, ...o }, sw);
    if (o.yawn) for (let i = 0; i < 3; i++) { const p = frac(t * .5 + i / 3); letter('z', x + 1.1 * s + p * .8 * s, hy - .8 * s - p * 1.5 * s, s * (.4 + .3 * p), '#8A7AA0', { ink: false, alpha: .8 * (1 - p), font: `${Math.round(s * (.4 + .3 * p))}px Mali, sans-serif` }); }
    if (o.emote) emote(o.emote, x + 1.1 * s, hy - 1.3 * s, s * .35, o.emoteK ?? 1, o.emoteAge ?? t);
    return { head: [x, hy] };
  }
  function namwanBed(key, x, y, w, o = {}) {
    const t = o.t ?? T, s = w * .1, sw = clamp(s / 45, .35, 1.2) * .55, top = y - .32 * w, x0 = x - w / 2, x1 = x + w / 2, pale = clamp(o.pale || 0);
    if (typeof TALK !== 'undefined' && TALK.namwan && typeof talkMouth === 'function') o = { ...o, mouth: talkMouth('namwan', o.mouth) };
    boilSeed(key + ' frame');
    wc(rectPts(x0 - .03 * w, top - .22 * w, .06 * w, .22 * w + (y - top)), '#B88A62', { sw, bleed: .04 });
    wc(rectPts(x1 - .03 * w, top - .08 * w, .06 * w, .08 * w + (y - top)), '#B88A62', { sw, bleed: .04 });
    wc(rectPts(x0, top, w, .12 * w), '#E2C9A6', { sw, bleed: .04 });
    boilSeed(key + ' pillow');
    wc(rrPts(x0 + .02 * w, top - .13 * w, .3 * w, .15 * w, .06 * w), '#FBF3EE', { base: .2, sw, bleed: .05 });
    const hx = x0 + .17 * w, hy = top - .13 * w;
    girlHead(key, hx, hy, s, { t, ...o, eyes: o.eyes || 'closed', mouth: o.mouth || 'smile' }, sw);
    bunny(key, hx + 1.45 * s, top - .1 * w, .8 * s, sw);
    boilSeed(key + ' blanket');
    const chin = hy + s * .75;
    const B = [[hx - 1.25 * s, top + .02 * w], [hx - 1.15 * s, chin], [hx + 1.0 * s, chin], [hx + 1.7 * s, chin + .1 * s], [x0 + .5 * w, top - .08 * w], [x0 + .72 * w, top - .065 * w], [x1 - .06 * w, top - .06 * w], [x1 + .02 * w, top + .03 * w], [x1 + .02 * w, top + .14 * w], [hx - 1.25 * s, top + .14 * w]];
    wc(B, mixCol('#E98AB0', '#C8C4D0', pale * .6), { sw, curv: .4, bleed: .04 });
    for (let i = 0; i < 7; i++) paint(starPts(x0 + (.35 + i * .085) * w, top - .02 * w + (i % 2) * .05 * w, .018 * w, .45, 5), { wash: '#FFF3B0', ink: null });
    if (o.drain) sparkleStream(key + ' drain', hx, hy, o.drain[0], o.drain[1], t, 1.2);
    else if ((o.sparkles ?? 1) * (1 - pale) > .05) aura(key + ' aura', hx, hy, 1.9 * s, t, (o.sparkles ?? 1) * (1 - pale));
    if (o.emote) emote(o.emote, hx + 1.3 * s, hy - 1.4 * s, s * .35, o.emoteK ?? 1, o.emoteAge ?? t);
    return { hx, hy, top };
  }
  function nightLight(key, x, y, s, o = {}) {   // the little lamp the light becomes: a stand, and the cute glare sitting in it
    boilSeed(key + ' stand');
    wc([[x - .5 * s, y], [x + .5 * s, y], [x + .3 * s, y - .25 * s], [x - .3 * s, y - .25 * s]], '#B88A62', { sw: .5 });
    wc(rectPts(x - .06 * s, y - 1.0 * s, .12 * s, .78 * s), '#B88A62', { sw: .45 });
    glare(key + ' g', x, y - 1.45 * s, .45 * s, { t: o.t, mood: 'cute', ...o });
  }

  Object.assign(window, { nil, glare, glareSwarm, namwan, namwanBed, nightLight, sparkleStream, NILCOL: NIL, GLCOL: GL });

  // ---------- model sheets ----------
  const lab = (s, x, y, z = 22, col = PAL.ink) => letter(s, x, y, z, col, { ink: false, alpha: .85, screen: true, font: `${z}px Itim, sans-serif` });
  const header = (name, sub, col = PAL.ink) => { letter(name, 70, 62, 56, col, { ink: false, alpha: .9, screen: true, align: 'left', font: '56px Mali, sans-serif' }); letter(sub, 72, 118, 24, col, { ink: false, alpha: .8, screen: true, align: 'left', font: '24px Itim, sans-serif' }); };
  const sheetBg = (col = '#FDFCF8') => { boilSeed('sheetbg'); paint(rectPts(-40, -40, W + 80, H + 80), { wash: col, washOp: 240, ink: null }); };
  const swatches = (cols, x, y, labCol = PAL.ink) => cols.forEach(([c, n], i) => { boilSeed('sw' + i + c); paint(rrPts(x + i * 92, y, 70, 70, 14), { wash: c, ink: INKB, sw: .4, br: 'sketch' }); lab(n, x + i * 92 + 35, y + 96, 19, labCol); });
  const LC = '#EEE9F6';

  LOOPS.nilSheet = t => {
    sheetBg('#3A4068');
    header('นิล (เงาใจดี)', 'เงามืดเหมือนผ้าคลุมลอยได้ ขอบพลิ้วเป็นควัน ยืดหดตัวได้ ตาเป็นดาวสองดวง ยิ้มใจดี / ผู้พิทักษ์เด็กๆ ยามค่ำคืน', LC);
    const g = 560;
    nil('n0', 200, g, 260, { t, eyes: 'star', mouth: 'smile' });                                     lab('ปกติ (เฝ้ายาม)', 200, g + 50, 22, LC);
    nil('n1', 580, g, 260, { t, eyes: 'stern', mouth: 'open', cape: 1 });                             lab('"หยุดนะ!" กางผ้าคลุม', 580, g + 50, 22, LC);
    nil('n2', 980, g, 260, { t, eyes: 'stern', mouth: 'flat', spin: 1, lean: -.4 });                 lab('ม้วนตัวหลบ (หมุนเป็นเกลียว)', 980, g + 50, 22, LC);
    nil('n4', 1340, g, 260, { t, eyes: 'happy', mouth: 'smile', lean: .2 });                         lab('ยิ้มใจเย็น "ทุกที่ที่มีแสง..."', 1340, g + 50, 22, LC);
    const g2 = 1010;
    nil('n5', 150, g2, 250, { t, eyes: 'star', mouth: 'smile', stretch: .35, cape: .5 });           lab('ยิ่งแสงจ้า ยิ่งใหญ่', 150, g2 + 40, 22, LC);
    nil('n3', 700, g2, 220, { t, eyes: 'stern', mouth: 'flat', spread: 1 });                          lab('แผ่เป็นกำแพงมืด', 700, g2 + 40, 22, LC);
    glare('gw', 1130, g2 - 170, 30, { t, mood: 'sorry', dim: .4 });
    nil('n6', 1130, g2, 260, { t, eyes: 'closed', mouth: 'smile', wrap: .85, wrapAt: [0, -170] });   glow(1130, g2 - 170, 70, GL.glow, .35); lab('โอบเงาครอบแสงจ้า', 1130, g2 + 40, 22, LC);
    nil('n7', 1450, g2, 180, { t, eyes: 'happy', mouth: 'smile', lean: .3 });
    namwanBed('nb', 1700, g2, 340, { t, eyes: 'closed' });                                            lab('ห่มความมืดให้เด็กหลับสบาย', 1600, g2 + 40, 22, LC);
    swatches([[NIL.body, 'ตัว'], [NIL.edge, 'ขอบ'], [NIL.eye, 'ตาดาว']], 1600, 300, LC);
  };
  LOOPS.nilSheet.len = 3;

  LOOPS.glareSheet = t => {
    sheetBg('#262A48');
    header('แสงจ้า', 'ดวงแสงขาวเหลือง แฉกคมเหมือนคริสตัล ตาเรียวเจ้าเล่ห์ ยิ้มโอ้อวด / ขโมยความสดใสของเด็กไปทำให้ตัวเองสว่างขึ้น', LC);
    const g = 380;
    glare('g0', 200, g, 70, { t, mood: 'sly' });                                                      lab('เจ้าเล่ห์', 200, g + 230, 22, LC);
    glare('g1', 540, g, 70, { t, mood: 'laugh' });                                                    lab('"ฮ่าๆๆ! ฉันยิ่งสว่าง!"', 540, g + 230, 22, LC);
    glare('g2', 900, g, 70, { t, mood: 'angry', beam: [300, 120] });                                  lab('ยิงลำแสง ฉิว! ฉิว!', 1000, g + 230, 22, LC);
    glare('g3', 1580, g - 20, 55, { t, mood: 'angry', power: 1 });                                     lab('โหมแสงจนขาวโพลน', 1580, g + 260, 22, LC);
    const g2 = 860;
    glareSwarm('sw', 300, g2, 220, 14, t, { s: 22 });                                                 lab('แตกตัวเป็นลูกไฟนับร้อย', 300, g2 + 200, 22, LC);
    glare('g4', 720, g2 - 40, 70, { t, mood: 'sly' }); sparkleStream('ss', 1000, g2 + 40, 780, g2 - 20, t);
    namwan('nw', 1060, g2 + 150, 40, { t, pale: .7, eyes: 'sleepy', mouth: 'wobble', sparkles: 0 }); lab('ดูดประกายสีรุ้งจากเด็ก', 880, g2 + 200, 22, LC);
    glare('g5', 1350, g2, 45, { t, mood: 'sorry', dim: .5 });                                          lab('สำนึกผิด (ตัวหรี่ลง)', 1350, g2 + 200, 22, LC);
    nightLight('nl', 1660, g2 + 140, 120, { t });                                                      lab('ไฟดวงน้อยข้างเตียง (ตอนจบ)', 1660, g2 + 200, 22, LC);
    swatches([[GL.core, 'แกน'], [GL.ray, 'แสง'], [GL.ray2, 'แฉก']], 1110, 660, LC);
  };
  LOOPS.glareSheet.len = 3;

  LOOPS.namwanSheet = t => {
    sheetBg();
    header('น้ำหวาน', 'เด็กหญิง 6 ขวบ ผมแกละสองข้าง ชุดนอนสีชมพู กอดตุ๊กตากระต่าย / "ความสดใส" = ประกายสีรุ้งลอยรอบตัว');
    const g = 600;
    namwan('w0', 200, g, 62, { t, eyes: 'dot', mouth: 'smile' });                                     lab('ปกติ (สดใส มีประกายรุ้ง)', 200, g + 42);
    namwan('w1', 520, g, 62, { t, eyes: 'sleepy', mouth: 'wobble', pale: .8, yawn: true });          lab('"ทำไมหนูเหนื่อยจัง..." (สีจาง)', 520, g + 42);
    namwan('w2', 840, g, 62, { t, eyes: 'happy', mouth: 'smile', blush: .9 });                        lab('ได้ความสดใสคืน', 840, g + 42);
    // size line-up
    nil('sz1', 1130, g, 330, { t, eyes: 'star' }); namwan('sz2', 1340, g, 50, { t }); glare('sz3', 1540, g - 220, 42, { t, mood: 'sly' }); nightLight('sz4', 1750, g, 70, { t });
    lab('เทียบขนาด: นิล / น้ำหวาน / แสงจ้า / ไฟดวงน้อย', 1450, g + 42);
    const by = 1020;
    namwanBed('b0', 320, by, 460, { t, eyes: 'closed', mouth: 'smile' });                               lab('หลับฝันดี', 320, by + 36);
    namwanBed('b1', 880, by, 460, { t, eyes: 'squeeze', mouth: 'wobble', pale: .6, drain: [1120, 760] }); glare('bg', 1150, 760, 32, { t, mood: 'sly' }); lab('ถูกดูดประกายสีรุ้ง', 880, by + 36);
    nightLight('bl', 1310, by, 70, { t }); nil('bn', 1830, by, 240, { t, eyes: 'happy', mouth: 'smile' });
    namwanBed('b2', 1570, by, 400, { t, eyes: 'happy', mouth: 'smile' });                               lab('"ราตรีสวัสดิ์นะ ไฟดวงน้อย... เงาใจดี"', 1570, by + 36);
    swatches([[PJ, 'ชุดนอน'], ['#E98AB0', 'ผ้าห่ม'], [SKIN, 'ผิว'], [BUNNY, 'กระต่าย']], 1420, 160);
  };
  LOOPS.namwanSheet.len = 3;
})();
