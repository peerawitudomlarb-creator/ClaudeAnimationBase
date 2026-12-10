// somo_board.js: the vertical (1080x1920) storyboard for "ส้มโอกับถ่าน": one key composition per shot, timed to the
// dubbing script. Sets, props and extras live here; the cast (cat, catSide, catLoaf, littleStar, fish) is in somo.js.
(() => {
  const INKB = '#3A2C2A', PAPER = '#FDFCF8';
  // watercolour storybook paint: a pale base (hides what's behind), pigment a little off the line, a wobbly sepia line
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
    wc([[-40, y + 6], [W * .3, y], [W * .7, y + 4], [W + 40, y - 2], [W + 40, H + 40], [-40, H + 40]], col, { base: .35, sw: .5 });
    for (let i = 0; i < (o.waves ?? 9); i++) {
      const wy = y + 30 + hash(i * 2.3) * ((o.depth ?? 360) - 40), wx = hash(i * 4.1) * W, L = 40 + 50 * hash(i);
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
      if (o.reach && k === 1) a = -1.25;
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
  const veil = (col, op, key = 'veil') => { boilSeed(key); flatW(R(-40, -40, W + 80, H + 80), col, op); };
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

  // ---------- shots (times follow out/บทพากย์_ส้มโอกับถ่าน.txt) ----------
  const S = [];
  const shot = (t0, f) => S.push([t0, f]);

  // 1 village at dusk (title)
  shot(0, (t, lt) => {
    sky(DUSK, -40, 1250); starField('st1', 6, 120, 600, { r: 7, seed: 3 });
    sea('sea1', 1180, '#6E9EC2', { depth: 300 });
    lighthouse('lh1', 860, 1240, 62, { lit: .4 });
    ground('beach1', hill(1430, 40, -40, W + 40, .4), SAND);
    palm('pa1', 120, 1520, 95, { lean: .45 }); palm('pa2', 980, 1560, 80, { lean: -.4 });
    house('h1', 480, 1640, 175, { lit: true });
    ground('fg1', hill(1790, 20, -40, W + 40, 1.1), mixCol(SAND, '#C9A878', .4));
  });
  // 2 the house, both cats: Som-O under it, Than on the roof
  shot(7.5, (t, lt) => {
    sky(DUSK, -40, 1400); starField('st2', 5, 100, 500, { r: 7, seed: 5 });
    sea('sea2', 1250, '#6E9EC2', { depth: 200, waves: 5 });
    ground('beach2', hill(1450, 20), SAND);
    const H1 = house('h2', 540, 1640, 300, { lit: true });
    cat('c2s', 'somo', 470, 1630, 42, { ...feel('happy', t), t });
    cat('c2t', 'than', 540, H1.ridge + 14, 30, { eyes: 'normal', mouth: 'cat', t, lookUp: 1 });
    palm('pa3', 60, 1700, 110, { lean: .5 });
  });
  // 3 Som-O close: belly up, a fish, a laugh
  shot(13.5, (t, lt) => {
    underHouse('u3', DUSK, 1420);
    cat('c3', 'somo', 540, 1400, 118, { ...feel('laugh', t), t, fish: true });
  });
  // 4 Than on the roof under the first stars
  shot(24, (t, lt) => {
    sky(['#3A4580', '#6C6FA0', '#C3A8B8'], -40, 1500); starField('st4', 22, 80, 1000, { r: 10, seed: 9 }); moon(820, 330, 70);
    boilSeed('roof4'); wc([[-60, 1400], [540, 1180], [1140, 1400], [1140, H + 40], [-60, H + 40]], '#A4553E', { sw: .7 });
    for (let i = 0; i < 9; i++) pen([[i * 130 - 40, 1400 - i * 30 + (i > 4 ? (i - 4) * 60 : 0)], [i * 130 + 10, H]], .4, '#7A3326', 0);
    cat('c4', 'than', 540, 1200, 105, { eyes: 'normal', mouth: 'cat', t, lookUp: 1, lookY: -1 });
  });
  // 5 the village lane: children run from Than
  shot(31, (t, lt) => {
    sky(DAY, -40, 1100);
    house('h5a', 180, 1180, 150, {}); house('h5b', 900, 1150, 140, {});
    ground('lane5', hill(1150, 10), SAND);
    pen([[0, 1500], [W, 1480]], .35, mixCol(SAND, INKB, .3), .5);
    kid('k5a', 760, 1600, 120, { run: lt * 1.5, scared: true, shirt: '#E07A5F' });
    kid('k5b', 960, 1660, 110, { run: lt * 1.5 + .3, scared: true, shirt: '#7FB0D0', girl: true });
    catSide('c5', 'than', 300, 1640, 60, { eyes: 'sad', mouth: 'flat', t, walk: lt * 1.1, earDown: .5, tailUp: .2 });
  });
  // 6 under the house: "I'm used to it" / Som-O shares half a fish
  shot(42.5, (t, lt) => {
    underHouse('u6', DUSK, 1450);
    cat('c6t', 'than', 330, 1430, 72, { eyes: 'sad', mouth: 'flat', earDown: .7, t, lookX: .6 });
    cat('c6s', 'somo', 760, 1440, 78, { ...feel('happy', t), t, paw: .35, mouth: 'open' });
    fish('f6', 545, 1395, 34, -.1);
  });
  // 7 night on the roof, both watching the sky
  shot(57, (t, lt) => {
    sky(NIGHT, -40, 1500); starField('st7', 40, 60, 1150, { r: 10, seed: 11 }); moon(200, 300, 60);
    boilSeed('roof7'); wc([[-60, 1420], [540, 1250], [1140, 1420], [1140, H + 40], [-60, H + 40]], '#7A4A52', { sw: .7 });
    cat('c7s', 'somo', 390, 1300, 72, { eyes: 'normal', mouth: 'cat', t, lookUp: 1 });
    cat('c7t', 'than', 700, 1290, 68, { eyes: 'normal', mouth: 'cat', t, lookUp: 1 });
    veil('#1E2550', 40);
  });
  // 8 a star falls into the forest behind the village
  shot(63.5, (t, lt) => {
    sky(NIGHT, -40, 1300); starField('st8', 30, 60, 900, { r: 9, seed: 13 });
    ground('hill8', hill(1050, 90, -40, W + 40, .2), '#24304A');
    for (let i = 0; i < 7; i++) tree('t8' + i, 80 + i * 160, 1120 + 20 * hash(i), 55, { col: '#22344A', trunk: '#2A2840' });
    const k = clamp(lt / 4);
    littleStar('fs8', lerp(820, 640, k), lerp(300, 980, k), 26, { t, eyes: 'wide', mouth: 'O' });
    fallingStar('tr8', lerp(820, 640, k), lerp(300, 980, k), 26);
    const H8 = house('h8', 380, 1700, 210, { lit: true, night: 1 });
    cat('c8s', 'somo', 330, H8.ridge + 40, 30, { ...feel('surprised', t), t, emote: null, lookUp: 1 });
    cat('c8t', 'than', 440, H8.ridge + 46, 28, { eyes: 'wide', mouth: 'o', t, lookUp: 1 });
    veil('#1E2550', 35);
  });
  // 9 "let's go!": Som-O jumps off the roof; Than sighs
  shot(69, (t, lt) => {
    sky(NIGHT, -40, H + 40); starField('st9', 24, 60, 900, { r: 9, seed: 17 });
    ground('g9', hill(1820, 10), '#34405A');
    const H9 = house('h9', 360, 1820, 250, { lit: true, night: 1 });
    cat('c9t', 'than', 360, H9.ridge + 16, 52, { ...feel('bored', t), t, emote: 'sweat', emoteAge: 1 });
    catSide('c9s', 'somo', 800, 1050 + 140 * Math.sin(clamp(lt / 3) * 2), 64, { ...feel('excited', t), t, leap: 1, rot: .35, noShadow: true, emote: null });
    veil('#1E2550', 40);
  });
  // 10 the dark forest: Som-O bumps a tree; Than's eyes are all you can see of him
  shot(77, (t, lt) => {
    flatW(R(-40, -40, W + 80, H + 80), '#1B2036');
    for (let i = 0; i < 5; i++) tree('t10' + i, 100 + i * 230, 1500 + 120 * hash(i * 2), 110, { col: '#253650', trunk: '#2E2A44' });
    tree('t10x', 760, 1760, 150, { col: '#2C4058', trunk: '#3A3456' });
    ground('g10', hill(1700, 30), '#242A3E');
    cat('c10s', 'somo', 560, 1760, 70, { ...feel('dizzy', t), t, emote: 'stars', emoteAge: 1 });
    veil('#0E1226', 120);
    eyesGlow(250, 1440, 34, { lookX: 1 });
  });
  // 11 "hold on to my tail"
  shot(85, (t, lt) => {
    flatW(R(-40, -40, W + 80, H + 80), '#1B2036');
    for (let i = 0; i < 6; i++) tree('t11' + i, 60 + i * 200, 1300 + 140 * hash(i * 3), 100, { col: '#253650', trunk: '#2E2A44' });
    ground('g11', hill(1540, 20), '#242A3E');
    catSide('c11t', 'than', 700, 1560, 64, { eyes: 'normal', mouth: 'cat', t, walk: lt * 1.1, tailUp: .15 });
    catSide('c11s', 'somo', 260, 1580, 62, { eyes: 'closed', mouth: 'cat', t, walk: lt * 1.1, blush: .5 });
    veil('#0E1226', 95);
    eyesGlow(800, 1340, 26, { lookX: 1 });
  });
  // 12 the little star in the bush, crying
  shot(95.5, (t, lt) => {
    flatW(R(-40, -40, W + 80, H + 80), '#1B2036');
    for (let i = 0; i < 4; i++) tree('t12' + i, 120 + i * 280, 1150, 90, { col: '#223248', trunk: '#2A2840' });
    ground('g12', hill(1500, 20), '#242A3E');
    bush('b12', 540, 1520, 150, '#2F5047');
    veil('#0E1226', 70);
    glow(540, 1300, 600, '#FFE9A0', .45);
    littleStar('ls12', 540, 1300, 80, { t, eyes: 'sad', mouth: 'wobble', cry: true, light: .7 });
    cat('c12s', 'somo', 220, 1680, 62, { eyes: 'sad', mouth: 'frown', t, lookX: 1 });
    cat('c12t', 'than', 870, 1680, 58, { eyes: 'normal', mouth: 'flat', t, lookX: -1 });
  });
  // 13 the idea: the lighthouse!
  shot(108, (t, lt) => {
    sky(NIGHT, -40, 1200); starField('st13', 20, 60, 700, { r: 8, seed: 19 });
    sea('sea13', 980, '#2E4870', { depth: 200, waves: 4 });
    lighthouse('lh13', 820, 990, 48, { lit: 1, beam: .8, night: .8 });
    ground('g13', hill(1250, 60), '#283446');
    tree('t13a', 60, 1350, 120, { col: '#223248', trunk: '#2A2840' }); tree('t13b', 1040, 1380, 110, { col: '#223248', trunk: '#2A2840' });
    littleStar('ls13', 680, 1590, 40, { t, eyes: 'wide', mouth: 'o', light: .7 });
    cat('c13s', 'somo', 420, 1760, 92, { ...feel('idea', t), t, paw: .95, mouth: 'open', emote: 'bulb', emoteAge: 1 });
    veil('#141A36', 45);
  });
  // 14 back through the dark: Than leads, Som-O hugs the star warm
  shot(116, (t, lt) => {
    flatW(R(-40, -40, W + 80, H + 80), '#1B2036');
    for (let i = 0; i < 5; i++) tree('t14' + i, 80 + i * 240, 1250 + 100 * hash(i * 5), 95, { col: '#253650', trunk: '#2E2A44' });
    ground('g14', hill(1600, 20), '#242A3E');
    catSide('c14t', 'than', 760, 1520, 52, { eyes: 'normal', mouth: 'cat', t, walk: lt * 1.1 });
    veil('#0E1226', 80);
    eyesGlow(838, 1340, 21, { lookX: 1 });
    glow(380, 1560, 420, '#FFE9A0', .4);
    cat('c14s', 'somo', 380, 1760, 88, { eyes: 'happy', mouth: 'cat', blush: .6, t, hug: true, dy: -Math.abs(Math.sin(lt * 4)) * .3 });
  });
  // 15 the top of the lighthouse: Som-O boosts Than onto the rail
  shot(124, (t, lt) => {
    sky(['#1E2552', '#2E3A70', '#4A4E86'], -40, H + 40); starField('st15', 26, 60, 900, { r: 9, seed: 23 });
    const L = lighthouse('lh15', 540, 3300, 470, { lit: .3, night: .7, rock: false });
    cat('c15s', 'somo', 600, L.gal - 30, 64, { ...feel('determined', t), t, paw: 1, mouth: 'open' });
    catSide('c15t', 'than', 360, L.rail - 6, 52, { ...feel('determined', t), t, carry: 'star', noShadow: true, tailUp: .5 });
  });
  // 16 Than leaps with the star in his mouth
  shot(134, (t, lt) => {
    sky(['#1E2552', '#2E3A70', '#5A5A92'], -40, H + 40); starField('st16', 34, 60, 1500, { r: 10, seed: 29 });
    const L = lighthouse('lh16', 760, 3500, 470, { lit: .3, night: .7, rock: false });
    catSide('c16t', 'than', 430, 1000 - 80 * Math.sin(clamp(lt / 3) * Math.PI), 88, { ...feel('determined', t), t, carry: 'star', leap: 1, rot: -.55, noShadow: true });
  });
  // 17 the star goes home; dawn on its way
  shot(140, (t, lt) => {
    sky(DAWN, -40, H + 40); starField('st17', 12, 60, 600, { r: 8, seed: 31 });
    const k = clamp(lt / 6);
    littleStar('ls17', 560, lerp(700, 280, k), 46, { t, eyes: 'happy', mouth: 'open', blush: .7 });
    for (let i = 0; i < 3; i++) pen([[560 + (i - 1) * 18, lerp(700, 280, k) + 70], [560 + (i - 1) * 26, lerp(700, 280, k) + 380]], .45, '#E6B23E', .3);
    const L = lighthouse('lh17', 540, 3300, 470, { lit: .2, night: .4, rock: false });
    cat('c17s', 'somo', 420, L.gal - 30, 60, { ...feel('happy', t), t, lookUp: 1 });
    cat('c17t', 'than', 660, L.gal - 30, 56, { eyes: 'happy', mouth: 'cat', t, lookUp: 1 });
  });
  // 18 morning: the fishermen find two cats asleep on top of the lighthouse
  shot(148.5, (t, lt) => {
    sky(DAY, -40, 1300);
    sea('sea18', 1150, '#76A8C8', { depth: 800, waves: 12 });
    const L = lighthouse('lh18', 700, 1260, 120, { night: 0 });
    catLoaf('c18s', 'somo', 650, L.gal - 6, 18, { t, zzz: false }); catLoaf('c18t', 'than', 760, L.gal - 6, 16, { t, flip: true, zzz: false });
    boat('bt18', 330, 1560, 95, {});
    kid('k18', 330, 1520, 40, { reach: true, shirt: '#5C7FA8' });
  });
  // 19 every night since: the bright star guides the boats home
  shot(155, (t, lt) => {
    sky(NIGHT, -40, 1250); starField('st19', 30, 60, 1000, { r: 8, seed: 37 });
    glow(540, 300, 380, '#FFE9A0', .65); littleStar('ls19', 540, 300, 42, { t, eyes: 'closed', mouth: 'smile', blush: .5 });
    sea('sea19', 1180, '#2C4670', { depth: 700, waves: 10 });
    lighthouse('lh19', 880, 1200, 55, { lit: 1, beam: .7, night: .8 });
    house('h19', 140, 1220, 70, { lit: true, night: 1, ladder: false });
    boat('bt19a', 380, 1480, 70, { lamp: true, col: '#7A4A3A' }); boat('bt19b', 760, 1680, 85, { lamp: true, col: '#7A4A3A' });
    veil('#141A36', 30);
  });
  // 20 the children aren't afraid of Than any more
  shot(163, (t, lt) => {
    sky(DAY, -40, 1100);
    house('h20', 540, 1260, 230, {});
    ground('g20', hill(1230, 10), SAND);
    kid('k20a', 380, 1700, 110, { reach: true, shirt: '#E07A5F' });
    kid('k20b', 880, 1720, 105, { girl: true, shirt: '#7FB0D0', flip: true });
    cat('c20t', 'than', 560, 1700, 62, { eyes: 'happy', mouth: 'cat', blush: .6, t });
    cat('c20s', 'somo', 740, 1730, 60, { ...feel('laugh', t), t });
  });
  // 21 the end: both on the roof under their star
  shot(171, (t, lt) => {
    sky(NIGHT, -40, 1500); starField('st21', 36, 60, 1150, { r: 9, seed: 41 });
    glow(780, 420, 420, '#FFE9A0', .7); littleStar('ls21', 780, 420, 48, { t, eyes: 'closed', mouth: 'smile', blush: .5 });
    boilSeed('roof21'); wc([[-60, 1420], [540, 1250], [1140, 1420], [1140, H + 40], [-60, H + 40]], '#7A4A52', { sw: .7 });
    cat('c21s', 'somo', 430, 1310, 70, { eyes: 'closed', mouth: 'cat', blush: .5, t, lookUp: 1 });
    cat('c21t', 'than', 650, 1300, 66, { eyes: 'normal', mouth: 'cat', t, lookUp: 1 });
    veil('#1E2550', 35);
  });

  shots(S);
})();
