// ll_board.js: the vertical (1080x1920) storyboard for "เจ้าขายาว": one key composition per shot, timed to ll_dialogue.js.
// The cast (panpan, panpanBed, mom, longLegs) is in longlegs.js; the shared set pieces are the same as somo_board.js.
(() => {
  const INKB = '#3A2C2A', PAPER = '#FDFCF8';
  const lum = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16 & 255) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) / 255; };
  const wc = (pts, c, o = {}) => {
    const d = o.d ?? 3;
    if (o.base !== false) paint(pts, { wash: mixCol(c, PAPER, o.base ?? (lum(c) < .3 ? .06 : lum(c) < .45 ? .2 : .45)), washOp: 255, ink: null, curv: o.curv });
    if (lum(c) >= .3) paint(pts.map(([x, y]) => [x + d, y + d * .6]), { fill: c, fillOp: o.op ?? 190, bleed: o.bleed ?? .2, tex: .7, border: .95, ink: null, curv: o.curv });
    if (o.ink !== false) paint(pts, { ink: o.inkCol || INKB, sw: o.sw ?? .55, br: 'sketch', curv: o.curv });
  };
  const flatW = (pts, c, op = 255) => paint(pts, { wash: c, washOp: op, ink: null });
  const blot = (pts, c, op = 150, bleed = .3) => paint(pts, { fill: c, fillOp: op, bleed, tex: .65, border: .8, ink: null });
  const pen = (pts, sw = .5, col = INKB, curv = .5) => inkLine(pts, sw, col, 'sketch', curv);
  const R = (x, y, w, h) => rectPts(x, y, w, h);
  const soft = (pts, c, op = 120) => paint(pts, { fill: c, fillOp: op, bleed: .3, tex: .4, border: .5, ink: null });

  // ---------- skies, sea, ground ----------
  function sky(stops, y0 = -40, y1 = H + 40, key = 'sky') {   // stops: colours top to bottom
    boilSeed(key); const n = 30, h = (y1 - y0) / n;
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1) * (stops.length - 1), j = Math.min(stops.length - 2, Math.floor(k));
      flatW(R(-40, y0 + i * h - 2, W + 80, h + 4), mixCol(stops[j], stops[j + 1], k - j));
    }
    blot(R(-40, y0, W + 80, (y1 - y0) * .55), stops[0], 70, .4);
  }
  function starField(key, n, y0, y1, o = {}) {
    for (let i = 0; i < n; i++) {
      const x = 40 + hash(i * 3.1 + (o.seed || 0)) * (W - 80), y = y0 + hash(i * 7.7 + 1 + (o.seed || 0)) * (y1 - y0), r = (o.r || 9) * (.6 + .8 * hash(i * 5.3));
      boilSeed(key + i);
      if (o.glow !== false) glow(x, y, r * 3.5, '#FFE9A0', .35);
      wc(starPts(x, y, r, .45, 5, -Math.PI / 2 + hash(i) * .5), '#F4D35A', { base: .3, d: 1, sw: .35 });
    }
  }
  function moon(x, y, r) { boilSeed('moon'); glow(x, y, r * 4, '#FFF1C0', .5); wc(ellPts(x, y, r, r, 22, r * .02), '#F3E3A6', { base: .3 }); }
  function sea(key, y, col, o = {}) {
    boilSeed(key);
    wc([[-40, y + 6], [W * .3, y], [W * .7, y + 4], [W + 40, y - 2], [W + 40, H + 40], [-40, H + 40]], col, { base: o.base ?? (lum(col) < .3 ? .04 : .35), sw: .5 });
    for (let i = 0; i < (o.waves ?? 9); i++) {
      const wy = y + 30 + hash(i * 2.3) * ((o.depth ?? 360) - 40), wx = (hash(i * 4.1) * (W + 300) + T * (o.drift ?? 14) * (.6 + .8 * hash(i * 1.7))) % (W + 300) - 150, L = 40 + 50 * hash(i);
      pen([[wx - L, wy], [wx - L / 2, wy - 6], [wx, wy], [wx + L / 2, wy - 6], [wx + L, wy]], .4, mixCol(col, '#FFFFFF', .55), .5);
    }
  }
  function ground(key, pts, col, o = {}) { boilSeed(key); wc(pts, col, o); }
  const hill = (y, amp, x0 = -40, x1 = W + 40, seed = 0) => { const p = []; for (let i = 0; i <= 10; i++) { const x = lerp(x0, x1, i / 10); p.push([x, y - amp * Math.sin(i / 10 * Math.PI + seed) - 14 * hash(i + seed)]); } return p.concat([[x1, H + 40], [x0, H + 40]]); };

  // ---------- sets ----------
  // A stilt house: (x, gy) = ground under its middle, s = half the wall width. Returns useful points.
  function house(key, x, gy, s, o = {}) {
    const fl = gy - 1.05 * s, top = fl - 1.0 * s, ridge = top - .95 * s, night = o.night || 0;
    boilSeed(key + ' stilts');
    for (const k of [-.92, -.3, .3, .92]) wc(R(x + k * s - .05 * s, fl - 4, .1 * s, gy - fl + 4), '#8A5A3A', { base: .4, sw: .4 });
    if (o.ladder !== false) { pen([[x + 1.02 * s, fl], [x + 1.32 * s, gy]], .5); pen([[x + 1.14 * s, fl], [x + 1.44 * s, gy]], .5); for (let i = 1; i < 5; i++) { const k = i / 5; pen([[x + (1.02 + .3 * k) * s, lerp(fl, gy, k)], [x + (1.14 + .3 * k) * s, lerp(fl, gy, k)]], .4); } }
    boilSeed(key + ' walls');
    wc(R(x - s, top, 2 * s, fl - top), mixCol('#C98E5A', '#3A3E6A', night * .45), { sw: .55 });
    for (let i = 1; i < 6; i++) pen([[x - s + 4, top + i * (fl - top) / 6], [x + s - 4, top + i * (fl - top) / 6 + 2]], .3, mixCol('#8A5A3A', PAPER, .3), 0);
    boilSeed(key + ' window');
    const wx = x - .45 * s, wy = top + .28 * s;
    if (o.lit) glow(wx + .22 * s, wy + .22 * s, .9 * s, '#FFC766', .7);
    wc(R(wx, wy, .45 * s, .42 * s), o.lit ? '#F7CF6E' : mixCol('#6B5040', '#2A2E50', night * .5), { base: .3, sw: .45 });
    pen([[wx + .225 * s, wy], [wx + .225 * s, wy + .42 * s]], .35);
    wc(R(x + .25 * s, top + .25 * s, .42 * s, fl - top - .25 * s), mixCol('#8A5A3A', '#2A2E50', night * .4), { base: .35, sw: .45 });   // door
    boilSeed(key + ' roof');
    wc([[x - 1.32 * s, top + .06 * s], [x, ridge], [x + 1.32 * s, top + .06 * s]], mixCol('#B4553C', '#3A3460', night * .45), { sw: .6, curv: .05 });
    for (let i = 1; i < 5; i++) pen([[x - 1.32 * s + i * .26 * s, top + .06 * s - i * .19 * s], [x - 1.32 * s + i * .26 * s + .1 * s, top + .06 * s]], .3, '#7A3326', 0);
    return { fl, top, ridge, roofAt: k => [x + k * 1.32 * s, lerp(ridge, top + .06 * s, Math.abs(k))] };
  }
  // A lighthouse on a rock: (x, gy) = base, s = half its base width. Returns the gallery (rail) height and the lamp.
  function lighthouse(key, x, gy, s, o = {}) {
    const h = 4.4 * s, topW = .62 * s, gal = gy - h, lampY = gal - .55 * s, night = o.night || 0;
    boilSeed(key + ' rock');
    if (o.rock !== false) wc([[x - 1.8 * s, gy + .5 * s], [x - 1.3 * s, gy - .15 * s], [x - .4 * s, gy - .3 * s], [x + .9 * s, gy - .2 * s], [x + 1.7 * s, gy + .1 * s], [x + 2.1 * s, gy + .6 * s]], mixCol('#8E8A90', '#2A2E50', night * .5), { sw: .5 });
    if (o.beam) { boilSeed(key + ' beam'); paint([[x, lampY - .1 * s], [x - 9 * s, lampY - 2.4 * s], [x - 9 * s, lampY + 1.6 * s]], { fill: '#FFE9A0', fillOp: 70 * o.beam, bleed: .4, tex: .3, border: .4, ink: null }); }
    boilSeed(key + ' tower');
    const body = [[x - s, gy], [x - topW, gal], [x + topW, gal], [x + s, gy]];
    wc(body, mixCol('#F1ECE2', '#4A5080', night * .4), { base: .2, sw: .6 });
    for (const b of [.2, .55]) { const y0 = lerp(gy, gal, b), y1 = lerp(gy, gal, b + .14), w0 = lerp(s, topW, b), w1 = lerp(s, topW, b + .14); wc([[x - w0, y0], [x - w1, y1], [x + w1, y1], [x + w0, y0]], mixCol('#C9473A', '#3A3460', night * .4), { sw: .45 }); }
    wc(R(x - .1 * s, lerp(gy, gal, .35), .2 * s, .3 * s), '#5A6A8A', { base: .3, sw: .35 });
    boilSeed(key + ' top');
    if (o.lit) glow(x, lampY, 2.2 * s, '#FFD36A', .8 * o.lit);
    wc(R(x - .42 * s, lampY - .35 * s, .84 * s, .7 * s), o.lit ? '#FCE7A0' : mixCol('#D8E4EA', '#3A4070', night * .5), { base: .2, sw: .5 });
    pen([[x - .14 * s, lampY - .35 * s], [x - .14 * s, lampY + .35 * s]], .35); pen([[x + .14 * s, lampY - .35 * s], [x + .14 * s, lampY + .35 * s]], .35);
    wc([[x - .52 * s, lampY - .35 * s], [x, lampY - .85 * s], [x + .52 * s, lampY - .35 * s]], mixCol('#C9473A', '#3A3460', night * .4), { sw: .5, curv: .3 });
    wc(R(x - .9 * s, gal - .08 * s, 1.8 * s, .14 * s), mixCol('#5A5560', '#20223A', night * .4), { base: .3, sw: .45 });
    if (o.rail !== false) { pen([[x - .9 * s, gal - .45 * s], [x + .9 * s, gal - .45 * s]], .6, INKB, 0); for (let i = 0; i <= 8; i++) pen([[x - .9 * s + i * .225 * s, gal - .45 * s], [x - .9 * s + i * .225 * s, gal - .08 * s]], .35, INKB, 0); }
    return { gal, rail: gal - .45 * s, lampY, topW };
  }
  function palm(key, x, gy, s, o = {}) {
    boilSeed(key); const lean = o.lean ?? .35, top = [x + lean * s, gy - 3.4 * s], col = o.col || '#5E8A50';
    wc(ribbon([[x, gy], [x + lean * .3 * s, gy - 1.7 * s], top], .22 * s, .14 * s), o.trunk || '#9A7650', { sw: .45 });
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * .55, L = (1.3 + .3 * hash(i + x)) * s, m = [top[0] + Math.cos(a) * L * .5, top[1] + Math.sin(a) * L * .5 - .2 * s], e = [top[0] + Math.cos(a) * L, top[1] + Math.sin(a) * L + .45 * s];
      wc(ribbon([top, m, e], .05 * s, .32 * s), col, { base: .35, sw: .4 });
    }
  }
  function tree(key, x, gy, s, o = {}) {
    boilSeed(key); const tr = o.trunk || '#3E3654', cr = o.col || '#2D4560';
    wc(ribbon([[x, gy], [x + .1 * s, gy - 1.6 * s], [x - .05 * s, gy - 3 * s]], .42 * s, .28 * s), tr, { sw: .45 });
    for (const [dx, dy, r] of [[-.7, -3.2, 1.05], [.6, -3.4, 1.1], [0, -4.1, 1.2], [-.1, -3, .9]]) wc(ellPts(x + dx * s, gy + dy * s, r * s, r * .88 * s, 18, s * .06), cr, { sw: .45 });
  }
  function bush(key, x, gy, s, col = '#4E7A55') {
    boilSeed(key);
    for (const [dx, dy, r] of [[-.8, -.5, .75], [.75, -.55, .8], [0, -.9, .95], [-.1, -.35, .7]]) wc(ellPts(x + dx * s, gy + dy * s, r * s, r * .8 * s, 16, s * .05), col, { sw: .45 });
  }
  // A village child: (x, gy) = feet, s = unit (about a third of their height), faces right unless flip.
  //   run (phase in cycles), scared (arms up, mouth O), reach (an arm out and down: petting), smile, shirt, pants, hair, girl
  function kid(key, x, gy, s, o = {}) {
    const dir = o.flip ? -1 : 1, ph = o.run, skin = '#F1C9A2', sw = clamp(s / 45, .35, 1.2) * .5;
    boilSeed(key + ' shadow'); blot(ellPts(x, gy + 2, .7 * s, .1 * s, 12), INKB, 50);
    push(); translate(x, gy); scale(dir, 1);
    const bob = ph != null ? Math.abs(Math.sin(ph * TAU)) * .08 * s : 0; translate(0, -bob);
    const hip = [0, -1.05 * s], L = 1.0 * s;
    boilSeed(key + ' legs');
    for (const k of [1, -1]) {
      const a = ph != null ? Math.sin(ph * TAU) * .65 * k : 0, ft = [hip[0] + Math.sin(a) * L, hip[1] + Math.cos(a) * L];
      wc(ribbon([hip, [lerp(hip[0], ft[0], .5), lerp(hip[1], ft[1], .5)], ft], .2 * s, .17 * s), skin, { base: .3, sw });
      wc(ellPts(ft[0] + .1 * s, ft[1] - .04 * s, .17 * s, .09 * s, 10), '#5A4A50', { base: .3, sw });
    }
    boilSeed(key + ' body');
    wc([[-.4 * s, -1.45 * s], [.4 * s, -1.45 * s], [.44 * s, -.9 * s], [-.44 * s, -.9 * s]], o.pants || '#4C6A9A', { sw });
    wc([[-.34 * s, -2.18 * s], [.34 * s, -2.18 * s], [.48 * s, -1.32 * s], [-.48 * s, -1.32 * s]], o.shirt || '#E2B347', { sw, curv: .1 });
    boilSeed(key + ' arms');
    for (const k of [-1, 1]) {
      let a = ph != null ? -Math.sin(ph * TAU) * .8 * k : .15 * k;
      if (o.scared) a = k * 2.6;
      if (o.reach && k === 1) a = -1.25 + (o.pat ? .22 * Math.sin(T * 7) : 0);
      if (o.wave && k === -1) a = 2.7 + .35 * Math.sin(T * 9);
      const sh = [k * .3 * s, -2.05 * s], hd = [sh[0] + Math.sin(a) * .9 * s, sh[1] + Math.cos(a) * .9 * s];
      wc(ribbon([sh, [lerp(sh[0], hd[0], .5) + .05 * s, lerp(sh[1], hd[1], .5)], hd], .17 * s, .14 * s), skin, { base: .3, sw });
    }
    boilSeed(key + ' head');
    const hy = -2.68 * s;
    if (o.girl) for (const k of [-1, 1]) wc(ellPts(k * .55 * s, hy + .1 * s, .17 * s, .28 * s, 10), o.hair || '#3A2A26', { base: .3, sw });
    wc(ellPts(0, hy, .52 * s, .55 * s, 18), skin, { base: .2, sw });
    wc([[-.54 * s, hy - .05 * s], [-.45 * s, hy - .45 * s], [0, hy - .6 * s], [.45 * s, hy - .45 * s], [.54 * s, hy - .05 * s], [.2 * s, hy - .3 * s]], o.hair || '#3A2A26', { base: .3, sw, curv: .3 });
    for (const ex of [.05, .3]) paint(ellPts(ex * s, hy + .05 * s, .05 * s, .07 * s, 8), { wash: INKB, ink: null });
    if (o.scared) paint(ellPts(.2 * s, hy + .3 * s, .08 * s, .1 * s, 8), { wash: '#5A2430', ink: null });
    else pen([[.08 * s, hy + .26 * s], [.2 * s, hy + .32 * s], [.32 * s, hy + .25 * s]], sw * .8);
    paint(ellPts(-.12 * s, hy + .22 * s, .1 * s, .05 * s, 8), { fill: PAL.rose, fillOp: 120, bleed: .2, ink: null });
    pop();
  }
  function boat(key, x, y, s, o = {}) {
    boilSeed(key + ' man');
    if (o.man !== false) {   // the fisherman, sitting: a head, a hat, a shirt above the rim
      wc([[x - .3 * s, y - .3 * s], [x + .3 * s, y - .3 * s], [x + .25 * s, y - 1.0 * s], [x - .25 * s, y - 1.0 * s]], o.shirt || '#5C7FA8', { sw: .4 });
      wc(ellPts(x, y - 1.3 * s, .28 * s, .3 * s, 14), '#E2B48C', { base: .2, sw: .4 });
      wc([[x - .55 * s, y - 1.4 * s], [x, y - 1.85 * s], [x + .55 * s, y - 1.4 * s]], '#D9B865', { sw: .4, curv: .2 });
    }
    if (o.lamp) { glow(x + 1.2 * s, y - 1.1 * s, 1.4 * s, '#FFD36A', .7); wc(R(x + 1.1 * s, y - 1.3 * s, .2 * s, .26 * s), '#F7CF6E', { base: .2, sw: .35 }); pen([[x + 1.2 * s, y - 1.3 * s], [x + 1.2 * s, y - .3 * s]], .35); }
    boilSeed(key + ' hull');
    wc([[x - 1.7 * s, y - .5 * s], [x + 1.7 * s, y - .62 * s], [x + 1.15 * s, y + .3 * s], [x - 1.2 * s, y + .3 * s]], o.col || '#B5653E', { sw: .5, curv: .15 });
    pen([[x - 1.55 * s, y - .32 * s], [x + 1.55 * s, y - .42 * s]], .35, '#7A3E24', .3);
  }
  function fallingStar(key, x, y, s, k = 1) {
    boilSeed(key);
    for (let i = 0; i < 3; i++) pen([[x - (1.2 + i * .3) * s, y - (5 + i) * s * k], [x - .3 * s, y - .8 * s]], .45, '#E6B23E', .3);
    glow(x - 1.2 * s, y - 3 * s, 2.5 * s, '#FFE9A0', .4);
  }
  const veil = (col, op, key = 'veil') => { boilSeed(key); flatW(R(-600, -600, W + 1200, H + 1200), col, op); };
  const eyesGlow = (x, y, s, o = {}) => { for (const sd of [-1, 1]) { glow(x + sd * .5 * s, y, s * 1.5, '#F2B23A', .75); push(); translate(x + sd * .5 * s, y); scale(o.sq ? 1 : 1, 1); paint(ellPts(0, 0, .3 * s, .36 * s, 12), { wash: '#F2B23A', ink: INKB, sw: .4, br: 'sketch' }); paint(ellPts((o.lookX || 0) * .1 * s, 0, .09 * s, .3 * s, 8), { wash: '#141019', ink: null }); pop(); } };

  // under the stilt house: the sea and sky between the posts, the floor overhead
  function underHouse(key, sky0, gy) {
    sky(sky0, -40, gy - 260, key + 'sky'); sea(key + 'sea', gy - 300, '#6E9EC2', { depth: 200, waves: 5 });
    ground(key + 'g', hill(gy, 12), SAND);
    boilSeed(key + ' posts');
    for (const k of [-1, 1]) { flatW(R(540 + k * 440 - 24, 200, 48, gy - 190), '#9A6A48'); paint(R(540 + k * 440 - 24, 200, 48, gy - 190), { ink: INKB, sw: .5, br: 'sketch' }); }
    boilSeed(key + ' floor');
    wc(R(-40, -40, W + 80, 250), '#9A6A44', { base: .45, bleed: .04, op: 150 });
    for (let i = 0; i < 8; i++) wc(R(i * 150 - 30, 200, 70, 60), '#7A5034', { base: .4, bleed: .04, op: 150, sw: .4 });
  }
  // palettes
  const DUSK = ['#9DB4D8', '#C9C2D6', '#F4CFA6', '#F7DDB8'], NIGHT = ['#232B5A', '#2E3A70', '#3F4C86'], DAWN = ['#3E4C88', '#8C86B0', '#F2B98E', '#F9D9AE'], DAY = ['#A9CBE6', '#CFE2EE', '#F6F1E2'];
  const SAND = '#E8D2A2', GRASS = '#9DBE72';
  // ---------- the bedroom ----------
  const WALL = '#2E3552', FLOORC = '#3B3450', FY = 1500, WOOD = '#5A4034';
  const rain = (key, n, t, x0 = -40, y0 = -40, w = W + 80, h = H + 80, col = '#9FB2D6', sp = 900) => {
    for (let i = 0; i < n; i++) {
      const x = x0 + hash(i * 3.3 + 1) * w, y = y0 + ((hash(i * 7.1) * h + t * sp * (.8 + .4 * hash(i * 1.9))) % h);
      boilSeed(key + i); pen([[x, y], [x - 6, y + 40]], .3, col, 0);
    }
  };
  function clock(key, x, y, r, min) {   // min = minutes past 11 (60 = midnight)
    boilSeed(key);
    wc(ellPts(x, y, r * 1.12, r * 1.12, 20), WOOD, { sw: .5 });
    wc(ellPts(x, y, r, r, 20), '#EDE3C8', { base: .2, sw: .45 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; pen([[x + Math.sin(a) * r * .8, y - Math.cos(a) * r * .8], [x + Math.sin(a) * r * .92, y - Math.cos(a) * r * .92]], .35, INKB, 0); }
    const am = min / 60 * TAU, ah = (11 + min / 60) / 12 * TAU;
    pen([[x, y], [x + Math.sin(ah) * r * .5, y - Math.cos(ah) * r * .5]], .9, INKB, 0);
    pen([[x, y], [x + Math.sin(am) * r * .78, y - Math.cos(am) * r * .78]], .6, INKB, 0);
    paint(ellPts(x, y, r * .06, r * .06, 8), { wash: INKB, ink: null });
  }
  function room(key, t, o = {}) {
    boilSeed(key + ' wall'); flatW(R(-600, -600, W + 1200, FY + 604), mixCol(WALL, '#1E2E5A', (o.cold || 0) * .5));
    // the window and the street lamp's glow through the curtains
    const wx = 420, wy = 300, ww = 260, wh = 340;
    glow(wx + ww / 2, wy + wh / 2, 380, '#F2C879', .28);
    boilSeed(key + ' window'); flatW(R(wx, wy, ww, wh), '#33466E'); glow(wx + ww * .7, wy + wh * .3, 120, '#F7D58A', .6);
    rain(key + 'wr', 14, t, wx, wy, ww, wh, '#AFC2E2', 500);
    paint(R(wx, wy, ww, wh), { ink: INKB, sw: .6, br: 'sketch' });
    pen([[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], .5); pen([[wx, wy + wh / 2], [wx + ww, wy + wh / 2]], .5);
    boilSeed(key + ' curtains');
    for (const k of [0, 1]) { const cx = k ? wx + ww - 40 : wx - 30, sway = Math.sin(t * .8 + k) * 6; wc([[cx, wy - 30], [cx + 70, wy - 30], [cx + 75 + sway, wy + wh + 60], [cx - 5 + sway, wy + wh + 60]], '#6A5A8A', { sw: .45, bleed: .04 }); }
    pen([[wx - 60, wy - 30], [wx + ww + 60, wy - 30]], .7);
    // the bedroom door (right): mom opens it onto the warm hallway light
    boilSeed(key + ' door');
    const dk = clamp(o.momDoor || 0);
    if (dk > 0) { flatW(R(820, 620, 220, FY - 620), '#F7D58A'); paint([[820, FY], [1040, FY], [1200, H], [700, H]], { fill: '#F7D58A', fillOp: 60 * dk, bleed: .2, ink: null }); }
    wc(dk > 0 ? [[1040, 620], [1040 + 120 * dk, 580], [1040 + 120 * dk, FY + 40], [1040, FY]] : R(820, 620, 220, FY - 620), WOOD, { sw: .5, bleed: .04 });
    // the floor
    boilSeed(key + ' floor'); flatW([[-600, FY], [W + 600, FY], [W + 600, H + 600], [-600, H + 600]], FLOORC);
    for (let i = 0; i < 6; i++) pen([[-600, FY + 60 + i * 75], [W + 600, FY + 60 + i * 75]], .3, '#2A2438', 0);
    paint([[wx, wy + wh], [wx + ww, wy + wh], [wx + ww + 300, FY + 300], [wx - 200, FY + 300]], { fill: '#F2C879', fillOp: 22, bleed: .3, tex: .2, ink: null });
    // creepy long shadows of the wardrobe and the coat stand on the wall
    if (o.shadows !== false) {
      boilSeed(key + ' shadows'); const sk = Math.sin(t * .6) * 10;
      soft([[700, 1500], [740, 1500], [780 + sk, 380], [700 + sk, 300], [650 + sk, 360]], '#0E1020', 200);
      soft([[640 + sk, 420], [560 + sk, 520], [520 + sk, 700], [550 + sk, 690], [600 + sk, 520], [660 + sk, 460]], '#0E1020', 190);   // a coat like a long arm
      soft([[360, 640], [380, 1500], [420, 1500], [480 + sk, 600], [430 + sk, 500]], '#0E1020', 180);
    }
    // the coat stand
    boilSeed(key + ' rack');
    pen([[720, FY], [722, 820]], .9, WOOD, 0); pen([[680, FY], [760, FY]], .9, WOOD, 0);
    wc([[700, 840], [750, 840], [770, 1080], [690, 1100]], '#4E5A7A', { sw: .45, bleed: .04, curv: .3 });
    // the clock above the wardrobe
    clock(key + ' clock', 210, 520, 52, o.clockMin ?? 55);
    // the wardrobe (left); door 0..1 swings the right door open onto the dark inside
    boilSeed(key + ' wardrobe');
    const wd = clamp(o.door || 0);
    wc(R(60, 640, 300, FY - 640), WOOD, { sw: .6 });
    if (wd > 0) flatW(R(210, 650, 145, FY - 660), '#0B0912');
    if (o.eyesIn) for (const k of [-1, 1]) { glow(282 + k * 22, 900, 40, '#FFE27A', .7 * o.eyesIn); paint(ellPts(282 + k * 22, 900, 10, 12, 10), { wash: '#F6D44A', ink: null }); }
    pen([[210, 650], [210, FY - 10]], .5);
    paint(ellPts(195, 1080, 7, 7, 8), { wash: '#C9A27A', ink: INKB, sw: .3 });
    if (wd < .02) paint(ellPts(225, 1080, 7, 7, 8), { wash: '#C9A27A', ink: INKB, sw: .3 });
    else wc([[360, 650], [360 + 110 * wd, 610], [360 + 110 * wd, FY + 30], [360, FY - 10]], mixCol(WOOD, '#000000', .2), { sw: .5, bleed: .04 });
    if (o.scratch) { boilSeed(key + ' scr'); for (let i = 0; i < 4; i++) { const k = clamp(o.scratch * 4 - i); if (k > 0) pen([[262 + i * 22, 930 + i * 10], [262 + i * 22 + 30 * k, 930 + i * 10 + 170 * k]], .8, '#E8DCC8', 0); } }
  }
  const BED = { x: 560, y: 1660, w: 760 };
  const bed = (key, t, o = {}) => panpanBed(key, BED.x, BED.y, BED.w, { t, ...o });
  const night = (op = 70, key = 'nv') => veil('#0A0C1A', op, key);
  // where to stand เจ้าขายาว so that its head lands on (tx, ty): h tall, leaning `lean`, facing left if flip
  function placeLong(tx, ty, h, lean = 0, flip = false) {
    const u = h / 10, a = lean * 1.15, c = Math.cos(a), s = Math.sin(a), dir = flip ? -1 : 1;
    return [tx - dir * (.1 * u * c + 4.45 * u * s), ty - (.1 * u * s - 4.45 * u * c) + 4.6 * u];
  }
  // the street outside in the rain
  function street(key, t, o = {}) {
    sky(['#10142A', '#1C2440', '#2C3658'], -40, 1300, key + 'sky');
    boilSeed(key + 'hill'); flatW([[-40, 1050], [300, 1000], [700, 1030], [W + 40, 990], [W + 40, 1350], [-40, 1350]], '#1A2036');
    for (let i = 0; i < 5; i++) tree(key + 'tr' + i, 60 + i * 240, 1180 + 40 * hash(i), 70, { col: '#1E3040', trunk: '#2A2438' });
    // a house with one lit window
    boilSeed(key + 'house');
    const hx = o.hx ?? 600, hy = 1330, s = o.hs ?? 260;
    wc(R(hx - s, hy - 1.3 * s, 2 * s, 1.3 * s), '#4A4E6E', { sw: .6, bleed: .04 });
    wc([[hx - 1.25 * s, hy - 1.25 * s], [hx, hy - 2.1 * s], [hx + 1.25 * s, hy - 1.25 * s]], '#5A3A4A', { sw: .6, curv: .05, bleed: .04 });
    glow(hx + .45 * s, hy - .8 * s, .7 * s, '#F7D58A', .6 * (o.lit ?? 1));
    wc(R(hx + .25 * s, hy - 1.0 * s, .4 * s, .4 * s), (o.lit ?? 1) > .5 ? '#F7D58A' : '#2A3050', { base: .2, sw: .5 });
    wc(R(hx - .7 * s, hy - 1.0 * s, .4 * s, .4 * s), '#2A3050', { sw: .5 });
    wc(R(hx - .15 * s, hy - .65 * s, .3 * s, .65 * s), '#3A2A30', { sw: .5 });
    boilSeed(key + 'road'); flatW([[-40, 1330], [W + 40, 1330], [W + 40, H + 40], [-40, H + 40]], '#262A40');
    for (let i = 0; i < 6; i++) { boilSeed(key + 'pud' + i); paint(ellPts(120 + hash(i * 4.4) * 840, 1450 + i * 75, 90 + 60 * hash(i), 12, 12), { wash: '#3A4466', washOp: 200, ink: null }); }
    // the street lamp
    boilSeed(key + 'lamp');
    const lx = o.lx ?? 170; pen([[lx, 1600], [lx, 760]], 1.2, '#1A1A24', 0); pen([[lx, 760], [lx + 90, 740]], 1.0, '#1A1A24', .3);
    glow(lx + 90, 770, 260, '#F7D58A', .7); paint([[lx + 70, 770], [lx + 110, 770], [lx + 260, 1600], [lx - 80, 1600]], { fill: '#F7D58A', fillOp: 35, bleed: .3, tex: .2, ink: null });
    wc(ellPts(lx + 90, 765, 26, 16, 12), '#F7D58A', { base: .2, sw: .45 });
    rain(key + 'rain', 90, t);
  }

  // ---------- shots (times follow src/scenes/ll_dialogue.js) ----------
  const S = [];
  const AT = id => DIALOGUE.find(d => d.id === id).at, REL = (a, b) => AT(b) - AT(a) + .5;
  const shot = (t0, f, o = {}) => S.push([t0, f, o]);
  const sway = t => Math.sin(t * 1.1) * .04;

  // 1 a rainy night; one lit window (title)
  shot(0, (t, lt) => { street('s1', t, { lit: 1 }); }, { push: .06, dipCol: '#0A0C1A' });
  // 2 the dark bedroom: Panpan curled up under the thick blanket
  shot(AT('02') - .5, (t, lt) => { room('r2', t); bed('b2', t, { eyes: 'dot', mouth: 'flat', lookY: -.5 }); night(60); }, { push: .05 });
  // 3 the wardrobe and the coat stand throw strange long shadows on the wall
  shot(AT('03') - .5, (t, lt) => { room('r3', t); bed('b3', t, { eyes: 'dot', mouth: 'flat', lookX: 1 }); night(70); }, { cx: 560, cy: 960, zoom: 1.2, push: .05, dip: false });
  // 4-6 mom at the door: "ห้ามลืมตามองมุมห้อง... ห้ามให้นิ้วเท้าโผล่... เจ้าขายาว..."
  shot(AT('04') - .5, (t, lt) => {
    room('r4', t, { momDoor: 1 }); night(40);
    mom('m4', 930, 1500, 80, { t, eyes: 'dot', mouth: 'o', hush: lt > REL('04', '05') - .2 && lt < REL('04', '06') });
    bed('b4', t, { eyes: 'dot', mouth: 'flat', lookX: 1 });
  });
  // 7 "ฮึๆ นิทานหลอกเด็กชัดๆ"
  shot(AT('07') - .5, (t, lt) => { room('r7', t); bed('b7', t, { eyes: 'happy', mouth: 'smirk', blush: .4 }); night(50); }, { cx: 380, cy: 1280, zoom: 2.3, push: .04 });
  // 8 eyes wide open at the ceiling while the clock ticks toward twelve
  shot(AT('08') - .5, (t, lt, d) => { room('r8', t, { clockMin: lerp(50, 59, lt / d) }); bed('b8', t, { eyes: 'dot', mouth: 'smile', lookY: -1 }); night(65); }, { cy: 900, zoom: 1.15, panY: -120 });
  // 9 ติ๊ง... ต่อง... midnight
  shot(AT('09') - .5, (t, lt) => {
    room('r9', t, { clockMin: Math.min(60, 59 + lt * 2) }); night(55);
    if (lt > .5) for (let i = 0; i < 3; i++) { const k = frac((lt - .5) * .7 + i / 3); boilSeed('ring' + i); pen([[210 - 80 - 60 * k, 470 - 30 * k], [210 - 95 - 60 * k, 520], [210 - 80 - 60 * k, 570 + 30 * k]], .5, '#EDE3C8', .5); pen([[210 + 80 + 60 * k, 470 - 30 * k], [210 + 95 + 60 * k, 520], [210 + 80 + 60 * k, 570 + 30 * k]], .5, '#EDE3C8', .5); }
  }, { cx: 230, cy: 540, zoom: 3.2, push: .06 });
  // 10 the cold; the wind stops; his own heart: ตึก... ตึก...
  shot(AT('10') - .5, (t, lt) => {
    room('r10', t, { cold: 1, clockMin: 60 }); night(75);
    const beat = Math.pow(Math.max(0, Math.sin(t * 7.5)), 8);
    push(); translate(380, 1300); scale(1 + .02 * beat); translate(-380, -1300);
    const B = bed('b10', t, { eyes: 'wide', mouth: 'o', cover: .3 });
    pop();
    for (let i = 0; i < 2; i++) { const p = frac(t * .5 + i * .5); boilSeed('br10' + i); soft(ellPts(B.hx + 60 + p * 90, B.hy + 40 - p * 60, 20 + p * 40, 12 + p * 20, 10), '#C9D6E2', 110 * (1 - p)); }
    veil('#3A5A9A', 30, 'cold10');
  }, { cx: 400, cy: 1250, zoom: 1.9 });
  // 11 แกรก... แกรก... from the dark corner by the wardrobe
  shot(AT('11') - .5, (t, lt, d) => { room('r11', t, { cold: 1, clockMin: 61, scratch: lt / d * 1.4 }); bed('b11', t, { eyes: 'wide', mouth: 'o', cover: .4, lookX: -1 }); night(80); veil('#3A5A9A', 25, 'c11'); }, { cx: 300, cy: 1050, zoom: 1.5, push: .08 });
  // 12 the wardrobe door creaks open... two yellow eyes in the dark
  shot(AT('12') - .5, (t, lt, d) => { const k = ease(clamp(lt / (d * .9))); room('r12', t, { cold: 1, clockMin: 61, door: k * .8, eyesIn: seg(lt, d * .6, d) }); night(85); veil('#3A5A9A', 25, 'c12'); }, { cx: 260, cy: 1000, zoom: 1.6, push: .05 });
  // 13 a thin black shape stretches out until its head nearly hits the ceiling; the eyes turn to the bed
  shot(AT('13') - .5, (t, lt, d) => {
    room('r13', t, { cold: 1, clockMin: 62, door: .8, shadows: false }); night(80);
    const k = ease(seg(lt, 0, d * .6));
    longLegs('l13', 280, FY, lerp(700, 1300, k), { t, eyes: 'round', look: seg(lt, d * .6, d * .8) * 1 });
    bed('b13', t, { eyes: 'wide', mouth: 'o', cover: .5, lookX: -1 }); veil('#3A5A9A', 20, 'c13');
  }, { push: .04 });
  // 14 ฟุดฟิด... it sniffs, and stalks toward the bed: ตึก... ตึก... stop.
  shot(AT('14') - .5, (t, lt, d) => {
    room('r14', t, { cold: 1, clockMin: 63, door: .8, shadows: false }); night(80);
    const k = seg(lt, 1.5, d - 1.2);
    longLegs('l14', lerp(280, 760, ease(k)), FY, 1300, { t, eyes: 'round', look: 1, sniff: true, walk: k < 1 && k > 0 ? lt * .5 : null });
    bed('b14', t, { eyes: 'squeeze', mouth: 'flat', cover: .8, shiver: true }); veil('#3A5A9A', 20, 'c14');
  });
  // 15 it bends down over the blanket; a cold breath
  shot(AT('15') - .5, (t, lt) => {
    room('r15', t, { cold: 1, clockMin: 64, door: .8, shadows: false }); night(80);
    const [fx, fy] = placeLong(470, 930, 1300, .75, true);
    longLegs('l15', fx, fy, 1300, { t, eyes: 'narrow', flip: true, lean: .75, breath: true, grin: .15 });
    bed('b15', t, { eyes: 'squeeze', mouth: 'flat', cover: .8, shiver: true }); veil('#3A5A9A', 20, 'c15');
  }, { cx: 520, cy: 1100, zoom: 1.3 });
  // 16 "ได้กลิ่นเด็กยังไม่หลับ... อยู่แถวนี้หรือเปล่าน้า..."
  shot(AT('16') - .5, (t, lt) => {
    room('r16', t, { cold: 1, clockMin: 65, door: .8, shadows: false }); night(80);
    const [fx, fy] = placeLong(520, 1150, 1300, .95, true);
    longLegs('l16', fx, fy, 1300, { t, eyes: 'narrow', flip: true, lean: .95, breath: true, sniff: true, grin: .35 });
    bed('b16', t, { eyes: 'squeeze', mouth: 'flat', cover: .85, shiver: true }); veil('#3A5A9A', 20, 'c16');
  }, { cx: 420, cy: 1220, zoom: 2.0, push: .05 });
  // 17 Panpan holds his breath, eyes squeezed shut
  shot(AT('17') - .5, (t, lt) => { room('r17', t, { cold: 1, clockMin: 66, shadows: false }); bed('b17', t, { eyes: 'squeeze', mouth: 'flat', cover: .9, shiver: true, blush: .3 }); night(75); veil('#3A5A9A', 20, 'c17'); }, { cx: 330, cy: 1290, zoom: 2.8 });
  // 18 it walks round the bed twice, sighs, and goes back into the dark
  shot(AT('18') - .5, (t, lt, d) => {
    room('r18', t, { cold: 1, clockMin: 66, door: .8, shadows: false }); night(80);
    const k = lt / d, x = k < .65 ? 560 + 300 * Math.sin(k / .65 * TAU * 1.5) : lerp(560 + 300 * Math.sin(TAU * 1.5), 280, ease(seg(k, .65, 1)));
    longLegs('l18', x, FY, 1300, { t, eyes: k > .55 && k < .7 ? 'closed' : 'round', look: -1, flip: k > .6, walk: lt * .45, sniff: k < .5 });
    bed('b18', t, { eyes: 'squeeze', mouth: 'flat', cover: .9, shiver: true }); veil('#3A5A9A', 20, 'c18');
  });
  // 19 ...but one toe is poking out from under the blanket!
  shot(AT('19') - .5, (t, lt, d) => {
    room('r19', t, { cold: 1, clockMin: 67, door: .8, shadows: false }); night(80);
    longLegs('l19', 300, FY, 1300, { t, eyes: 'round', flip: true, look: -1 });
    bed('b19', t, { eyes: 'squeeze', mouth: 'flat', cover: .9, toe: seg(lt, 0, 1.5) * .3 + .7 });
    veil('#3A5A9A', 20, 'c19');
  }, { cx: 940, cy: 1440, zoom: lerp(1, 2.6, 1) });
  // 20 the yellow eyes turn back; it creeps up, a long cold hand reaching for the toe
  shot(AT('20') - .5, (t, lt, d) => {
    room('r20', t, { cold: 1, clockMin: 68, door: .8, shadows: false }); night(80);
    const k = ease(seg(lt, 1, d - 1)), lx = lerp(300, 820, k);
    longLegs('l20', lx, FY, 1300, { t, eyes: 'wide', look: 1, walk: k > 0 && k < 1 ? lt * .4 : null, lean: .3 * k, reach: k, reachTo: [1000 - lx - 40, 1500 - (FY - 4.6 * 130 - 3.05 * 130)], grin: k });
    bed('b20', t, { eyes: 'squeeze', mouth: 'flat', cover: .9, toe: 1 }); veil('#3A5A9A', 20, 'c20');
  }, { push: .05 });
  // 21 "เจอตัวแล้ว! เด็กดื้อที่ไม่ยอมห่มผ้า..."
  shot(AT('21') - .5, (t, lt) => {
    room('r21', t, { cold: 1, clockMin: 69, door: .8, shadows: false }); night(80);
    longLegs('l21', 820, FY, 1300, { t, eyes: 'wide', look: 1, lean: .3, reach: 1, reachTo: [1000 - 820 - 40, 1500 - (FY - 4.6 * 130 - 3.05 * 130)], grin: 1 });
    bed('b21', t, { eyes: 'squeeze', mouth: 'flat', cover: .9, toe: 1 }); veil('#3A5A9A', 20, 'c21');
  }, { cx: 700, cy: 1000, zoom: 1.08, push: .05 });
  // 22 it turns to us: "ไหนดูซิ... เด็กคนไหนยังไม่ยอมหลับ..."
  shot(AT('22') - .5, (t, lt) => {
    flatW(R(-40, -40, W + 80, H + 80), '#141729'); glow(540, 820, 600, '#2E3552', .8);
    const [fx, fy] = placeLong(540, 760, 3400, 0);
    longLegs('l22', fx, fy, 3400, { t, eyes: 'round', look: Math.sin(lt * .8) * .8, grin: .5 + .2 * Math.sin(lt) });
  }, { push: .08, dipCol: '#0A0C1A' });
  // 23 แฮ่!
  shot(AT('23') - .4, (t, lt) => {
    flatW(R(-40, -40, W + 80, H + 80), '#141729');
    const z = 1 + .25 * ease(clamp(lt / .25)), sh = lt < .8 ? Math.sin(lt * 70) * 14 * (1 - lt / .8) : 0;
    const [fx, fy] = placeLong(540 + sh, 820, 4600 * z, 0);
    longLegs('l23', fx, fy, 4600 * z, { t, eyes: 'wide', grin: 1 });
  }, { dip: false, push: 0 });
  // 24 the ending song: it strides off down the rainy street to check on other children
  shot(AT('23') + 1.8, (t, lt, d) => {
    street('s24', t, { lit: 1, hx: 820, hs: 200, lx: 120 });
    const k = lt / d;
    longLegs('l24', lerp(380, 720, k), 1420, 620, { t, eyes: 'round', look: 1, walk: lt * .45, grin: .3 });
  }, { dipCol: '#0A0C1A', push: .05, end: true });

  // every shot: who's talking, the camera (a framing per shot + a slow push-in), a short dip in, a fade out at the very end
  shots(S.map(([t0, f, o], i) => [t0, (t, lt, d) => {
    if (typeof setTalk === 'function') setTalk(t);
    camBegin(o.cx ?? W / 2, (o.cy ?? H / 2) + (o.panY || 0) * lt / d, (o.zoom ?? 1) * (1 + (o.push ?? .035) * lt / d));
    f(t, lt, d);
    camEnd();
    if (o.dip !== false && t0 > 0) { const k = 1 - lt / .45; if (k > 0) flash(ease(k), o.dipCol || '#0A0C1A'); }
    if (t0 === 0) { const k = 1 - lt / 1.2; if (k > 0) flash(ease(k), '#0A0C1A'); }
    if (o.end) flash(ease(seg(lt, d - 1.6, d - .2)), '#0A0C1A');
  }]));
})();
