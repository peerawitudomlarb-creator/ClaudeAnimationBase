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

  // ---------- shots (times follow src/scenes/somo_dialogue.js) ----------
  const S = [];
  const shot = (t0, f, o = {}) => S.push([t0, f, o]);
  const FOREST = (key, n, x0, dx, y, s, scroll = 0, o = {}) => { for (let i = 0; i < n; i++) { const x = ((x0 + i * dx - scroll) % (n * dx) + n * dx) % (n * dx) - dx * .6; tree(key + i, x, y + (o.dy ?? 120) * hash(i * 2 + (o.seed || 0)), s, { col: '#253650', trunk: '#2E2A44' }); } };

  // 1 village at dusk (title)
  shot(0, (t, lt) => {
    sky(DUSK, -40, 1250); starField('st1', 6, 120, 600, { r: 7, seed: 3 });
    sea('sea1', 1180, '#6E9EC2', { depth: 300 });
    lighthouse('lh1', 860, 1240, 62, { lit: .3 + .15 * Math.sin(t * 2) });
    ground('beach1', hill(1430, 40, -40, W + 40, .4), SAND);
    palm('pa1', 120, 1520, 95, { lean: .45 + .04 * Math.sin(t * 1.3) }); palm('pa2', 980, 1560, 80, { lean: -.4 + .04 * Math.sin(t * 1.1 + 1) });
    house('h1', 480, 1640, 175, { lit: true });
    ground('fg1', hill(1790, 20, -40, W + 40, 1.1), mixCol(SAND, '#C9A878', .4));
  }, { push: .06, dipCol: '#FBF7EE' });
  // 2 the house, both cats: Som-O under it, Than on the roof
  shot(7.5, (t, lt) => {
    sky(DUSK, -40, 1400); starField('st2', 5, 100, 500, { r: 7, seed: 5 });
    sea('sea2', 1250, '#6E9EC2', { depth: 200, waves: 5 });
    ground('beach2', hill(1450, 20), SAND);
    const H1 = house('h2', 540, 1640, 300, { lit: true });
    cat('c2s', 'somo', 470, 1630, 42, { ...feel('happy', t), t, rot: 0 });
    cat('c2t', 'than', 540, H1.ridge + 14, 30, { eyes: 'normal', mouth: 'cat', t, lookUp: 1 });
    palm('pa3', 60, 1700, 110, { lean: .5 + .04 * Math.sin(t * 1.3) });
  }, { dip: false });
  // 3 Som-O close: a fish, a big laugh, "ปลาทูหอมจังเลย!"
  shot(13.5, (t, lt) => {
    underHouse('u3', DUSK, 1420);
    const E = emotions(lt, [[0, 'happy'], [3.3, 'laugh'], [6.9, 'excited'], [8.8, 'happy']]);
    cat('c3', 'somo', 540, 1400, 118, { ...E, rot: (E.rot || 0) * .5, t, fish: true, emote: null });
  }, { dip: false, push: .05 });
  // 4 Than on the roof under the first stars
  shot(24, (t, lt) => {
    sky(['#3A4580', '#6C6FA0', '#C3A8B8'], -40, 1500); starField('st4', 22, 80, 1000, { r: 10, seed: 9 }); moon(820, 330, 70);
    boilSeed('roof4'); wc([[-60, 1400], [540, 1180], [1140, 1400], [1140, H + 40], [-60, H + 40]], '#A4553E', { sw: .7 });
    for (let i = 0; i < 9; i++) pen([[i * 130 - 40, 1400 - i * 30 + (i > 4 ? (i - 4) * 60 : 0)], [i * 130 + 10, H]], .4, '#7A3326', 0);
    cat('c4', 'than', 540, 1200, 105, { eyes: 'normal', mouth: 'cat', t, lookUp: clamp(lt / 1.5), lookY: -clamp(lt / 1.5) });
  }, { panY: -140, dipCol: '#3A4580' });
  // 5 the village lane: the children see Than and run
  shot(31, (t, lt) => {
    sky(DAY, -40, 1100);
    house('h5a', 180, 1180, 150, {}); house('h5b', 900, 1150, 140, {});
    ground('lane5', hill(1150, 10), SAND);
    pen([[0, 1500], [W, 1480]], .35, mixCol(SAND, INKB, .3), .5);
    const see = 5.6, go = 6.4, run = lt > go ? lt - go : 0;
    kid('k5a', 720 + run * 280, 1600, 120, lt < go ? { flip: true, scared: lt > see, shirt: '#E07A5F' } : { run: run * 1.6, scared: true, shirt: '#E07A5F' });
    kid('k5b', 920 + run * 300, 1660, 110, lt < go ? { flip: lt > 1.5, scared: lt > see, shirt: '#7FB0D0', girl: true } : { run: run * 1.6 + .3, scared: true, shirt: '#7FB0D0', girl: true });
    const wk = seg(lt, 0, 4.6), sad = seg(lt, go, go + 1.5);
    catSide('c5', 'than', lerp(-140, 330, wk), 1640, 60, { eyes: lt > go ? 'sad' : 'normal', mouth: 'flat', t, walk: wk < 1 ? lt * 1.1 : null, earDown: .7 * sad, tailUp: lerp(.7, .1, sad), headDown: sad * .4 });
  }, { dipCol: '#FBF7EE' });
  // 6 under the house: "ไม่เป็นไร ฉันชินแล้ว" / Som-O shares half a fish
  shot(42.5, (t, lt) => {
    underHouse('u6', DUSK, 1450);
    const give = seg(lt, 10.6, 12.2), glad = seg(lt, 12.6, 13.4);
    cat('c6t', 'than', 330, 1430, 72, { eyes: glad > .5 ? 'happy' : 'sad', mouth: 'flat', earDown: .7 * (1 - glad), blush: .6 * glad, t, lookX: .6 });
    cat('c6s', 'somo', 760, 1440, 78, { ...feel(lt > 4 && lt < 9 ? 'happy' : 'neutral', t), rot: 0, dy: 0, t, paw: lt > 10.2 && lt < 12.4 ? .35 : 0, mouth: 'cat' });
    fish('f6', lerp(640, 470, ease(give)), 1395, 34, -.1);
  }, { dip: false });
  // 7 night on the roof, both watching the sky
  shot(57, (t, lt) => {
    sky(NIGHT, -40, 1500); starField('st7', 40, 60, 1150, { r: 10, seed: 11 }); moon(200, 300, 60);
    boilSeed('roof7'); wc([[-60, 1420], [540, 1250], [1140, 1420], [1140, H + 40], [-60, H + 40]], '#7A4A52', { sw: .7 });
    cat('c7s', 'somo', 390, 1300, 72, { eyes: 'normal', mouth: 'cat', t, lookUp: 1, seed: 1 });
    cat('c7t', 'than', 700, 1290, 68, { eyes: 'normal', mouth: 'cat', t, lookUp: 1, seed: 2 });
    veil('#1E2550', 40);
  }, { panY: -100, dipCol: '#141830' });
  // 8 a star falls into the forest behind the village
  shot(63.5, (t, lt) => {
    sky(NIGHT, -40, 1300); starField('st8', 30, 60, 900, { r: 9, seed: 13 });
    ground('hill8', hill(1050, 90, -40, W + 40, .2), '#24304A');
    for (let i = 0; i < 7; i++) tree('t8' + i, 80 + i * 160, 1120 + 20 * hash(i), 55, { col: '#22344A', trunk: '#2A2840' });
    const k = clamp(lt / 4), sx = lerp(820, 640, k), sy = lerp(300, 1000, ease(k));
    if (k < 1) { littleStar('fs8', sx, sy, 26, { t, eyes: 'wide', mouth: 'O', rot: t * 6 }); fallingStar('tr8', sx, sy, 26); }
    else glow(640, 1040, 120, '#FFE9A0', .6 * (1 - seg(lt, 4, 5.5)) + .2);
    const H8 = house('h8', 380, 1700, 210, { lit: true, night: 1 }), sp = lt > 1 ? 'surprised' : 'neutral';
    cat('c8s', 'somo', 330, H8.ridge + 40, 30, { ...feel(sp, t), t, emote: null, lookUp: 1 });
    cat('c8t', 'than', 440, H8.ridge + 46, 28, { eyes: lt > 1.2 ? 'wide' : 'normal', mouth: lt > 1.2 ? 'o' : 'cat', t, lookUp: 1 });
    veil('#1E2550', 35);
  }, { dip: false, push: .03 });
  // 9 "ไปดูกัน!": Som-O jumps off the roof; Than sighs and follows
  shot(69, (t, lt) => {
    sky(NIGHT, -40, H + 40); starField('st9', 24, 60, 900, { r: 9, seed: 17 });
    ground('g9', hill(1820, 10), '#34405A');
    const H9 = house('h9', 360, 1820, 250, { lit: true, night: 1 }), top = H9.ridge + 20;
    const p2 = seg(lt, 5.6, 6.7);
    if (p2 <= 0) cat('c9t', 'than', 420, top, 46, { ...feel(lt > 2.5 ? 'bored' : 'neutral', t), rot: 0, dy: 0, t, emote: lt > 2.8 ? 'sweat' : null, emoteAge: lt - 2.8 });
    else if (p2 < 1) catSide('c9t', 'than', lerp(420, 820, p2), lerp(top, 1820, p2) - 200 * Math.sin(p2 * Math.PI), 50, { ...feel('determined', t), t, leap: 1 - Math.abs(p2 - .5), rot: lerp(-.3, .4, p2), noShadow: true });
    else catSide('c9t', 'than', 820 + (lt - 6.7) * 380, 1820, 50, { eyes: 'normal', mouth: 'cat', t, walk: lt * 1.6 });
    const p = seg(lt, 1.0, 2.3);
    if (p <= 0) cat('c9s', 'somo', 300, top, 48, { ...feel('excited', t), rot: 0, t, emote: null });
    else if (p < 1) catSide('c9s', 'somo', lerp(300, 860, p), lerp(top, 1820, p) - 260 * Math.sin(p * Math.PI), 52, { ...feel('excited', t), t, leap: 1 - Math.abs(p - .5), rot: lerp(-.3, .4, p), noShadow: true, emote: null });
    else catSide('c9s', 'somo', 860 + (lt - 2.3) * 420, 1820, 52, { ...feel('excited', t), t, walk: lt * 1.8, emote: null });
    veil('#1E2550', 40);
  }, { dip: false });
  // 10 the dark forest: Som-O bumps into a tree, again and again ("โอ๊ย!"); Than is only two amber eyes
  shot(77, (t, lt) => {
    flatW(R(-40, -40, W + 80, H + 80), '#1B2036');
    for (let i = 0; i < 4; i++) tree('t10' + i, 100 + i * 230, 1500 + 120 * hash(i * 2), 110, { col: '#253650', trunk: '#2E2A44' });
    ground('g10', hill(1700, 30), '#242A3E');
    const B = [2.0, 3.7, 5.95], hitX = 560;
    let i = -1; while (i + 1 < B.length && lt >= B[i + 1]) i++;
    const since = i >= 0 ? lt - B[i] : 0;
    let x, moving = false;
    if (i < 0) { x = lerp(100, hitX, lt / B[0]); moving = true; }
    else if (i < 2 && since > .9) { x = lerp(hitX - 90, hitX, clamp((since - .9) / (B[i + 1] - B[i] - .9))); moving = true; }
    else x = hitX - 90 * easeOut(clamp(since / .35));
    if (i === 2 && since > .5) cat('c10s', 'somo', 470, 1760, 70, { ...feel('dizzy', t), t, emote: 'stars', emoteAge: since });
    else catSide('c10s', 'somo', x, 1760, 62, { ...feel(i >= 0 && since < .9 ? 'dizzy' : 'neutral', t), rot: 0, dy: 0, t, walk: moving ? lt * 1.6 : null, sq: i >= 0 ? .3 * Math.exp(-since * 8) : 0, emote: i >= 0 && since < .9 ? 'stars' : null, emoteAge: since });
    tree('t10x', 760, 1780, 150, { col: '#2C4058', trunk: '#3A3456' });
    veil('#0E1226', 120);
    eyesGlow(230, 1440, 34, { lookX: 1 });
  }, { dipCol: '#0E1226' });
  // 11 "เกาะหางฉันไว้": Than leads through the dark; Som-O follows
  shot(85, (t, lt) => {
    flatW(R(-40, -40, W + 80, H + 80), '#1B2036');
    FOREST('t11', 6, 60, 220, 1300, 100, lt * 70, { dy: 140, seed: 3 });
    ground('g11', hill(1540, 20), '#242A3E');
    const close = seg(lt, 9.4, 10.2);
    catSide('c11t', 'than', 700, 1560, 64, { eyes: 'normal', mouth: 'cat', t, walk: lt * 1.1, tailUp: .15 });
    catSide('c11s', 'somo', lerp(250, 360, close), 1580, 62, { eyes: lt > 9.4 ? 'closed' : 'normal', mouth: 'cat', t, walk: lt * 1.1, blush: .5 * close });
    veil('#0E1226', 95);
    eyesGlow(800, 1340, 26, { lookX: TALK.than ? -1 : 1 });
  }, { dip: false });
  // 12 the little star in the bush, crying
  shot(95.5, (t, lt) => {
    flatW(R(-40, -40, W + 80, H + 80), '#1B2036');
    for (let i = 0; i < 4; i++) tree('t12' + i, 120 + i * 280, 1150, 90, { col: '#223248', trunk: '#2A2840' });
    ground('g12', hill(1500, 20), '#242A3E');
    bush('b12', 540, 1520, 150, '#2F5047');
    veil('#0E1226', 70);
    const L = .62 + .1 * Math.sin(t * 3);
    glow(540, 1300, 600, '#FFE9A0', .45 * L / .7);
    littleStar('ls12', 540, 1300, 80, { t, eyes: 'sad', mouth: 'wobble', cry: !TALK.star || true, light: L });
    const come = ease(seg(lt, 0, 2.6));
    cat('c12s', 'somo', lerp(-100, 220, come), 1680, 62, { eyes: lt > 10.5 ? 'normal' : 'sad', mouth: lt > 10.5 ? 'flat' : 'frown', t, lookX: lt > 10.5 ? 0 : 1, lookY: lt > 10.5 ? -1 : 0, dy: -Math.abs(Math.sin(lt * 6)) * .3 * (1 - seg(lt, 2.4, 2.6)) });
    cat('c12t', 'than', lerp(1180, 870, come), 1680, 58, { eyes: 'normal', mouth: 'flat', t, lookX: -1, dy: -Math.abs(Math.sin(lt * 6 + 1)) * .3 * (1 - seg(lt, 2.4, 2.6)) });
  }, { dip: false });
  // 13 "ประภาคาร!"
  shot(108, (t, lt) => {
    sky(NIGHT, -40, 1200); starField('st13', 20, 60, 700, { r: 8, seed: 19 });
    sea('sea13', 980, '#2E4870', { depth: 200, waves: 4 });
    lighthouse('lh13', 820, 990, 48, { lit: 1, beam: .6 + .3 * Math.sin(t * 1.5), night: .8 });
    ground('g13', hill(1250, 60), '#283446');
    tree('t13a', 60, 1350, 120, { col: '#223248', trunk: '#2A2840' }); tree('t13b', 1040, 1380, 110, { col: '#223248', trunk: '#2A2840' });
    const idea = lt > 3.4, up = seg(lt, 3.4, 3.8);
    littleStar('ls13', 680, 1590, 40, { t, eyes: idea ? 'wide' : 'sad', mouth: idea ? 'o' : 'wobble', light: idea ? .75 : .6 });
    cat('c13s', 'somo', 420, 1760, 92, { ...feel(idea ? 'idea' : 'thinking', t), t, paw: .95 * up, emote: idea ? 'bulb' : 'dots', emoteAge: idea ? lt - 3.4 : lt, emoteK: 1 });
    veil('#141A36', 45);
  }, { dipCol: '#141830' });
  // 14 back through the dark: Than leads, Som-O hugs the star warm
  shot(116, (t, lt) => {
    flatW(R(-40, -40, W + 80, H + 80), '#1B2036');
    FOREST('t14', 5, 80, 240, 1250, 95, lt * 60, { dy: 100, seed: 5 });
    ground('g14', hill(1600, 20), '#242A3E');
    catSide('c14t', 'than', 760, 1520, 52, { eyes: 'normal', mouth: 'cat', t, walk: lt * 1.1 });
    veil('#0E1226', 80);
    eyesGlow(838, 1340, 21, { lookX: 1 });
    glow(380, 1560, 420, '#FFE9A0', .4);
    cat('c14s', 'somo', 380, 1760, 88, { eyes: 'happy', mouth: 'cat', blush: .6, t, hug: true, dy: -Math.abs(Math.sin(lt * 4)) * .3 });
  }, { dip: false });
  // 15 the top of the lighthouse: Som-O boosts Than onto the rail ("ไปเลย ถ่าน!")
  shot(124, (t, lt) => {
    sky(['#1E2552', '#2E3A70', '#4A4E86'], -40, H + 40); starField('st15', 26, 60, 900, { r: 9, seed: 23 });
    const L = lighthouse('lh15', 540, 3300, 470, { lit: .3, night: .7, rock: false });
    const up = ease(seg(lt, 2.0, 4.6)), crouch = seg(lt, 8.2, 9.6);
    cat('c15s', 'somo', 600, L.gal - 30, 64, { ...feel(lt > 7 ? 'excited' : 'determined', t), rot: 0, dy: 0, t, paw: lt > 1.6 && lt < 5 ? 1 : lt > 7 ? .8 : 0, emote: null });
    catSide('c15t', 'than', lerp(470, 360, up), lerp(L.gal - 30, L.rail - 6, up) - 60 * Math.sin(up * Math.PI), 52, { ...feel('determined', t), rot: 0, dy: 0, t, carry: 'star', noShadow: true, tailUp: .5, sq: .18 * crouch });
  }, { dipCol: '#141830' });
  // 16 Than leaps with the star in his mouth, and lets it go at the top
  shot(134, (t, lt) => {
    sky(['#1E2552', '#2E3A70', '#5A5A92'], -40, H + 40); starField('st16', 34, 60, 1500, { r: 10, seed: 29 });
    lighthouse('lh16', 760, 3500, 470, { lit: .3, night: .7, rock: false });
    const p = seg(lt, 0, 3.6), rel = 2.2, s = 88;
    const x = lerp(260, 760, p), y = lerp(1250, 1500, p) - 650 * Math.sin(Math.min(p, 1) * Math.PI * .85), rot = lerp(-.7, .5, p);
    catSide('c16t', 'than', x, y, s, { ...feel(lt < rel ? 'determined' : 'happy', t), rot, dy: 0, t, carry: lt < rel ? 'star' : null, leap: 1, noShadow: true });
    if (lt >= rel) {
      const k = lt - rel, x0 = lerp(260, 760, rel / 3.6), y0 = lerp(1250, 1500, rel / 3.6) - 650 * Math.sin(rel / 3.6 * Math.PI * .85);
      const sx = x0 + 1.2 * s, sy = y0 - 2.4 * s - k * 220;
      for (let i = 0; i < 3; i++) pen([[sx + (i - 1) * 14, sy + 60], [sx + (i - 1) * 20, sy + 60 + Math.min(260, k * 220)]], .45, '#E6B23E', .3);
      littleStar('ls16', sx, sy, 40 + 10 * clamp(k), { t, eyes: 'happy', mouth: 'open', blush: .6 });
    }
  }, { dip: false });
  // 17 the star goes home before dawn ("ขอบคุณนะ!")
  shot(140, (t, lt) => {
    sky(DAWN, -40, H + 40); starField('st17', 12, 60, 600, { r: 8, seed: 31 });
    const k = ease(clamp(lt / 5.5)), y = lerp(760, 300, k), thx = lt > 4.8 && lt < 6.2;
    littleStar('ls17', 560, y, 46 * (thx ? 1.15 : 1), { t, eyes: 'happy', mouth: 'open', blush: .7, sq: thx ? .08 * Math.sin(lt * 14) : 0 });
    for (let i = 0; i < 3; i++) pen([[560 + (i - 1) * 18, y + 70], [560 + (i - 1) * 26, y + 70 + 300 * (1 - k * .6)]], .45, '#E6B23E', .3);
    const L = lighthouse('lh17', 540, 3300, 470, { lit: .2, night: .4, rock: false });
    cat('c17s', 'somo', 420, L.gal - 30, 60, { ...feel('happy', t), rot: 0, t, lookUp: 1 });
    cat('c17t', 'than', 660, L.gal - 30, 56, { eyes: 'happy', mouth: 'cat', t, lookUp: 1 });
  }, { dipCol: '#3E4C88', panY: -60 });
  // 18 morning: the fishermen find two cats asleep on top of the lighthouse
  shot(148.5, (t, lt) => {
    sky(DAY, -40, 1300);
    sea('sea18', 1150, '#76A8C8', { depth: 800, waves: 12 });
    const L = lighthouse('lh18', 700, 1260, 120, { night: 0 });
    catLoaf('c18s', 'somo', 650, L.gal - 6, 18, { t, zzz: false }); catLoaf('c18t', 'than', 760, L.gal - 6, 16, { t, flip: true, zzz: false });
    const bx = 250 + lt * 22, bob = Math.sin(t * 1.6) * 6;
    boat('bt18', bx, 1560 + bob, 95, {});
    kid('k18', bx, 1520 + bob, 40, { reach: lt > 2, shirt: '#5C7FA8' });
  }, { dipCol: '#FBF7EE' });
  // 19 every night since: the bright star guides the boats home
  shot(155, (t, lt) => {
    sky(NIGHT, -40, 1250); starField('st19', 30, 60, 1000, { r: 8, seed: 37 });
    const tw = 1 + .08 * Math.sin(t * 3);
    glow(540, 300, 380 * tw, '#FFE9A0', .65); littleStar('ls19', 540, 300, 42 * tw, { t, eyes: 'closed', mouth: 'smile', blush: .5 });
    sea('sea19', 1180, '#2C4670', { depth: 700, waves: 10 });
    lighthouse('lh19', 880, 1200, 55, { lit: 1, beam: .5 + .3 * Math.sin(t * 1.2), night: .8 });
    house('h19', 140, 1220, 70, { lit: true, night: 1, ladder: false });
    boat('bt19a', 420 - lt * 18, 1480 + Math.sin(t * 1.5) * 5, 70, { lamp: true, col: '#7A4A3A' }); boat('bt19b', 820 - lt * 24, 1680 + Math.sin(t * 1.3 + 1) * 6, 85, { lamp: true, col: '#7A4A3A' });
    veil('#141A36', 30);
  }, { dipCol: '#141830' });
  // 20 the children aren't afraid of Than any more
  shot(163, (t, lt) => {
    sky(DAY, -40, 1100);
    house('h20', 540, 1260, 230, {});
    ground('g20', hill(1230, 10), SAND);
    kid('k20a', 380, 1700, 110, { reach: true, pat: true, shirt: '#E07A5F' });
    kid('k20b', 880, 1720, 105, { girl: true, shirt: '#7FB0D0', flip: true, wave: lt > 3 });
    cat('c20t', 'than', 560, 1700, 62, { eyes: 'happy', mouth: 'cat', blush: .6, t, sq: .04 * Math.sin(T * 7) });
    cat('c20s', 'somo', 740, 1730, 60, { ...feel('laugh', t), t });
  }, { dipCol: '#FBF7EE' });
  // 21 the end: both on the roof under their star
  shot(171, (t, lt) => {
    sky(NIGHT, -40, 1500); starField('st21', 36, 60, 1150, { r: 9, seed: 41 });
    const tw = 1 + .06 * Math.sin(t * 2.5);
    glow(780, 420, 420 * tw, '#FFE9A0', .7); littleStar('ls21', 780, 420, 48 * tw, { t, eyes: 'closed', mouth: 'smile', blush: .5 });
    boilSeed('roof21'); wc([[-60, 1420], [540, 1250], [1140, 1420], [1140, H + 40], [-60, H + 40]], '#7A4A52', { sw: .7 });
    const lean = ease(seg(lt, 3, 5));
    cat('c21s', 'somo', 430 + 25 * lean, 1310, 70, { eyes: 'closed', mouth: 'cat', blush: .5, t, lookUp: 1, rot: .08 * lean });
    cat('c21t', 'than', 650, 1300, 66, { eyes: lt > 5 ? 'closed' : 'normal', mouth: 'cat', blush: .4 * lean, t, lookUp: 1 });
    veil('#1E2550', 35);
  }, { dipCol: '#141830', push: .07, end: true });

  // every shot: who's talking, a slow push-in, a short dip in from the scene colour, and a fade out at the very end
  shots(S.map(([t0, f, o], i) => [t0, (t, lt, d) => {
    if (typeof setTalk === 'function') setTalk(t);
    camBegin(W / 2, H / 2 + (o.panY || 0) * lt / d, 1 + (o.push ?? .035) * lt / d);
    f(t, lt, d);
    camEnd();
    if (o.dip !== false && t0 > 0) { const k = 1 - lt / .45; if (k > 0) flash(ease(k), o.dipCol || '#141830'); }
    if (t0 === 0) { const k = 1 - lt / 1.2; if (k > 0) flash(ease(k), '#FBF7EE'); }
    if (o.end) flash(ease(seg(lt, d - 1.6, d - .2)), '#141830');
  }]));
})();
