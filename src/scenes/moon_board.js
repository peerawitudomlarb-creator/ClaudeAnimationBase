// moon_board.js: the vertical (1080x1920) storyboard for "ทะเลที่หลงรักพระจันทร์": one key composition per shot, timed to
// moon_dialogue.js. The cast (seaChar, moonChar, reflection, moonBridge, giggleStar) is in moon.js; the set pieces below
// are the same as somo_board.js.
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
  const DAYSEA = '#5F9BC8', DUSKSEA = '#6A8FB8', NIGHTSEA = '#2C4670', MIRROR = '#33507C';
  const sun = (x, y, r) => { boilSeed('sun'); glow(x, y, r * 3, '#FFE9A0', .5); wc(ellPts(x, y, r, r, 20), '#F7D57A', { base: .3 }); };
  const gulls = (key, n, x0, y0, t) => { for (let i = 0; i < n; i++) { const x = x0 + i * 90 + 30 * Math.sin(t * .7 + i), y = y0 + 40 * hash(i) + 10 * Math.sin(t * 2 + i), f = 8 * Math.sin(t * 6 + i); boilSeed(key + i); pen([[x - 22, y - f], [x - 10, y - 4], [x, y + 2], [x + 10, y - 4], [x + 22, y - f]], .45, INKB, .5); } };
  const spray = (key, x, y, s, t, n = 8) => { for (let i = 0; i < n; i++) { const ph = frac(t * .8 + hash(i * 3.3 + x)); const a = -Math.PI / 2 + (hash(i * 1.7 + x) - .5) * 2.2; boilSeed(key + i); wc(ellPts(x + Math.cos(a) * ph * s, y + Math.sin(a) * ph * s + ph * ph * s * .6, 10 * (1 - ph * .6), 9 * (1 - ph * .6), 8), SEA.foam, { base: .1, sw: .3, d: 0 }); } };
  const front = (key, y, col, o = {}) => sea(key, y, col, { depth: o.depth ?? (H - y), waves: o.waves ?? 8, drift: o.drift });
  const mirror = (key, y) => { boilSeed(key); flatW([[-40, y], [W + 40, y], [W + 40, H + 40], [-40, H + 40]], MIRROR); for (let i = 0; i < 5; i++) pen([[100 + hash(i) * 700, y + 60 + i * 120], [260 + hash(i) * 700, y + 60 + i * 120]], .3, '#6A86B0', 0); };
  const fishy = (key, x, y, s, flip) => { boilSeed(key); push(); translate(x, y); scale(flip ? -1 : 1, 1); wc([[-s, 0], [-.3 * s, -.45 * s], [.6 * s, -.1 * s], [s, -.4 * s], [s, .4 * s], [.6 * s, .1 * s], [-.3 * s, .45 * s]], '#F2A04E', { base: .3, sw: .35, curv: .4 }); paint(ellPts(-.55 * s, -.05 * s, .07 * s, .08 * s, 8), { wash: INKB, ink: null }); pop(); };
  const words = (key, x0, y0, x1, y1, k) => { for (let i = 0; i < 5; i++) { const f = clamp(k - i * .12); if (f <= 0) continue; const x = lerp(x0, x1, f) + Math.sin(f * 8 + i) * 50, y = lerp(y0, y1, f); boilSeed(key + i); pen([[x - 60, y], [x - 20, y - 16], [x + 15, y + 8], [x + 60, y - 8]], .8, '#DCE6F0', .6); } };

  // ---------- shots (times follow src/scenes/moon_dialogue.js) ----------
  const S = [];
  const AT = id => DIALOGUE.find(d => d.id === id).at, REL = (a, b) => AT(b) - AT(a) + .5;   // REL: when line b starts, in shot-local time of a shot opening on line a
  const shot = (t0, f, o = {}) => S.push([t0, f, o]);

  // 1 a bright day, the sea that never sits still (title)
  shot(0, (t, lt) => {
    sky(DAY, -40, 1000); sun(820, 260, 70); gulls('g1', 3, 160, 320, t);
    sea('s1', 900, DAYSEA, { depth: 300 });
    seaChar('k1', 520, 1400, 135, { t, eyes: 'happy', mouth: 'laugh', blush: .3 });
    spray('sp1', 760, 1080, 220, t);
    front('f1', 1390, DAYSEA);
  }, { push: .06, dipCol: '#FBF7EE' });
  // 2 Khram up close, laughing: "ฮ่าๆ! วันนี้ลมดีจัง!"
  shot(AT('02') - .5, (t, lt) => {
    sky(DAY, -40, 900); gulls('g2', 4, 120, 260, t);
    sea('s2', 820, DAYSEA, { depth: 200 });
    const E = lt > REL('02', '03') ? { eyes: 'squeeze', mouth: 'laugh' } : { eyes: 'happy', mouth: 'open' };
    seaChar('k2', 520, 1600, 190, { t, ...E, blush: .4 });
    spray('sp2', 860, 1000, 260, t, 10); spray('sp2b', 200, 1120, 200, t + .4, 6);
    front('f2', 1590, DAYSEA);
  }, { push: .05, dip: false });
  // 3 the whole coast hears him: a wave crashes on the beach, palms and a village
  shot(AT('04') - .5, (t, lt) => {
    sky(DAY, -40, 1100); sun(200, 240, 55);
    house('h3a', 830, 1060, 90, {}); palm('p3a', 980, 1120, 80, { lean: -.4 });
    ground('b3', hill(1100, 20), SAND);
    sea('s3', 1180, DAYSEA, { depth: 800 });
    seaChar('k3', 480, 1600, 110, { t, eyes: 'squeeze', mouth: 'laugh', blush: .3 });
    spray('sp3', 640, 1280, 260, t, 12);
    front('f3', 1590, DAYSEA);
    palm('p3b', 60, 1300, 120, { lean: .5 + .04 * Math.sin(t * 1.3) });
  }, { dipCol: '#FBF7EE' });
  // 4 dusk: the sea goes quiet, the moon is about to rise
  shot(AT('05') - .5, (t, lt) => {
    sky(DUSK, -40, 1150);
    const k = ease(seg(lt, REL('05', '06') - .2, REL('05', '06') + 4)); glow(540, 1150, 300 * k + 40, '#FFF1C2', .5 * k);
    sea('s4', 1100, DUSKSEA, { depth: 800, waves: 5, drift: 6 });
    seaChar('k4', 540, 1700, 120, { t, eyes: lt > REL('05', '06') ? 'shine' : 'normal', mouth: lt > REL('05', '06') ? 'o' : 'smile', calm: .45, lookY: -1, blush: .3 * k });
    front('f4', 1690, DUSKSEA, { waves: 4, drift: 6 });
  }, { panY: -60, dipCol: '#C9C2D6' });
  // 5 Nuan, alone in the whole sky
  shot(AT('07') - .5, (t, lt) => {
    sky(NIGHT, -40, H + 40); starField('st5', 18, 60, 1700, { r: 7, seed: 3 });
    const rise = ease(seg(lt, 0, 5));
    moonChar('m5', 540, lerp(1150, 820, rise), 230, { t, eyes: 'lash', mouth: 'flat', light: .9 });
  }, { panY: -80, dipCol: '#141830' });
  // 6 she lights trees, hills and rooftops, and nothing shines back
  shot(AT('08') - .5, (t, lt) => {
    sky(NIGHT, -40, 1200); starField('st6', 22, 60, 900, { r: 7, seed: 5 });
    moonChar('m6', 760, 330, 120, { t, eyes: lt > 3.5 ? 'down' : 'lash', mouth: 'flat', light: .85 });
    ground('hl6', hill(1150, 160, -40, W + 40, .3), '#3A4A6E');
    ground('hl6b', hill(1350, 60, -40, W + 40, 1.3), '#2E3E5C');
    tree('t6a', 140, 1480, 70, { col: '#2D4560', trunk: '#3E3654' }); tree('t6b', 950, 1500, 60, { col: '#2D4560', trunk: '#3E3654' });
    house('h6', 540, 1720, 150, { night: 1 });
    veil('#141A36', 30);
  }, { dipCol: '#141830' });
  // 7 Khram looks up: "เธอสวยจัง... อยากแตะเธอสักครั้งก็ยังดี"
  shot(AT('09') - .5, (t, lt) => {
    sky(NIGHT, -40, 1100); starField('st7', 20, 60, 800, { r: 7, seed: 7 });
    moonChar('m7', 760, 280, 95, { t, eyes: 'lash', mouth: 'flat' });
    sea('s7', 1000, NIGHTSEA, { depth: 900, waves: 5, drift: 6 });
    reflection('r7', 760, 1180, 110, { t, broken: .6 });
    seaChar('k7', 460, 1750, 160, { t, eyes: 'shine', mouth: 'cat', blush: .9, lookY: -1, lookX: .5, night: 1, emote: 'heart', emoteAge: lt });
    front('f7', 1740, NIGHTSEA, { waves: 4 });
  }, { push: .05, dipCol: '#141830' });
  // 8 he lifts his waves, higher and higher, over the sand
  shot(AT('10') - .5, (t, lt) => {
    sky(NIGHT, -40, 1400); starField('st8', 16, 60, 600, { r: 7, seed: 9 });
    moonChar('m8', 820, 230, 80, { t, eyes: 'down', mouth: 'o' });
    const up = ease(seg(lt, 0, 5));
    ground('b8', hill(1500, 20), '#5A5E7A');
    sea('s8', lerp(1300, 1080, up), NIGHTSEA, { depth: 900, waves: 6 });
    seaChar('k8', 500, 1620, 140, { t, eyes: 'determined', mouth: 'flat', reach: up, lookY: -1, night: 1 });
    front('f8', 1610, NIGHTSEA);
  }, { panY: -120, dip: false });
  // 9 people on the shore call it high tide; nobody knows the sea is on tiptoe
  shot(AT('11') - .5, (t, lt) => {
    sky(NIGHT, -40, 1000); starField('st9', 18, 60, 700, { r: 7, seed: 11 }); moonChar('m9', 200, 250, 70, { t, eyes: 'lash', mouth: 'smile' });
    sea('s9', 950, NIGHTSEA, { depth: 500, waves: 5 });
    seaChar('k9', 600, 1300, 85, { t, eyes: 'shine', mouth: 'cat', reach: .8 + .1 * Math.sin(t * 2), blush: .7, lookY: -1, night: 1 });
    front('f9', 1290, NIGHTSEA, { depth: 200, waves: 3 });
    ground('b9', hill(1480, 20), '#6A6A82');
    kid('kd9a', 300, 1760, 95, { flip: false, shirt: '#B06A5A' }); kid('kd9b', 460, 1790, 80, { girl: true, shirt: '#6A8AB0', reach: true });
    boilSeed('man9'); kid('kd9c', 150, 1740, 110, { shirt: '#7A8A6A' });
    veil('#141A36', 35);
  }, { dipCol: '#141830' });
  // 10 the little stars giggle all over the sky
  shot(AT('12') - .5, (t, lt) => {
    sky(NIGHT, -40, H + 40); starField('st10', 30, 60, 1800, { r: 5, seed: 13, glow: false });
    [[220, 360, 60], [700, 260, 48], [860, 640, 56], [320, 820, 44], [600, 1020, 64], [180, 1240, 40], [880, 1380, 50], [460, 1560, 46]].forEach(([x, y, s], i) => { glow(x, y, s * 3, '#FFE9A0', .35); giggleStar('gs10' + i, x, y, s, { t, seed: i * 1.7 }); });
  }, { dipCol: '#141830' });
  // 11 Khram doesn't give up: bigger and harder every night
  shot(AT('13') - .5, (t, lt) => {
    sky(NIGHT, -40, 1000); starField('st11', 16, 60, 700, { r: 7, seed: 17 });
    moonChar('m11', 760, 260, 85, { t, eyes: 'down', mouth: 'flat' });
    sea('s11', 1000, NIGHTSEA, { depth: 800, waves: 8, drift: 30 });
    seaChar('k11', 480, 1620, 160, { t, eyes: 'determined', mouth: 'grin', reach: .7 + .3 * Math.sin(t * 3), night: 1 });
    spray('sp11', 780, 1150, 300, t, 14);
    front('f11', 1610, NIGHTSEA, { drift: 30 });
  }, { dipCol: '#141830' });
  // 12 the harder he tries, the more her reflection shatters into a thousand pieces
  shot(AT('14') - .5, (t, lt) => {
    sky(NIGHT, -40, 520); moonChar('m12', 540, 260, 110, { t, eyes: 'down', mouth: 'flat', light: .8 });
    flatW([[-40, 500], [W + 40, 500], [W + 40, H + 40], [-40, H + 40]], NIGHTSEA);
    sea('s12', 500, NIGHTSEA, { depth: 1400, waves: 14, drift: 30 });
    glow(540, 1150, 420, '#FFF1C2', .35);
    reflection('r12', 540, 1150, 330, { t, broken: .4 + .6 * ease(seg(lt, 0, 5)) });
  }, { dipCol: '#141830', push: .05 });
  // 13 Nuan sighs: "ทุกครั้งที่ฉันมองลงไป..." / "ไม่เคยมีใครเห็นฉันทั้งดวงเลย"
  shot(AT('15') - .5, (t, lt) => {
    sky(NIGHT, -40, H + 40); starField('st13', 14, 60, 1800, { r: 6, seed: 19 });
    const low = lt > REL('15', '16');
    moonChar('m13', 540, 900, 330, { t, eyes: low ? 'lash' : 'down', mouth: low ? 'frown' : 'o', light: low ? .6 : .75 });
  }, { dipCol: '#141830', push: .06 });
  // 14 the wind carries her words down; Khram hears, and understands
  shot(AT('17') - .5, (t, lt) => {
    sky(NIGHT, -40, 1000); starField('st14', 16, 60, 700, { r: 7, seed: 23 });
    moonChar('m14', 820, 230, 75, { t, eyes: 'lash', mouth: 'flat', light: .7 });
    words('w14', 760, 320, 480, 1250, seg(lt, 0, 4));
    sea('s14', 1000, NIGHTSEA, { depth: 800, waves: 4, drift: 6 });
    const und = lt > REL('17', '18');
    seaChar('k14', 500, 1700, 150, { t, eyes: und ? 'closed' : 'sad', mouth: und ? 'flat' : 'frown', tear: !und || lt < REL('17', '18') + 3, night: 1, calm: .2 * seg(lt, REL('17', '18'), REL('17', '18') + 6) });
    front('f14', 1690, NIGHTSEA, { waves: 4, drift: 6 });
  }, { dipCol: '#141830' });
  // 15 the next night he does what he has never done: he stays still. A mirror; a little fish swims slowly
  shot(AT('19') - .5, (t, lt) => {
    sky(NIGHT, -40, 820); starField('st15', 20, 60, 700, { r: 7, seed: 29 });
    moonChar('m15', 540, 330, 90, { t, eyes: 'lash', mouth: 'flat' });
    const c = ease(seg(lt, 1, 6));
    mirror('mi15', 800);
    starField('st15r', 10, 860, 1300, { r: 5, seed: 29, glow: false });
    seaChar('k15', 540, 1700, 150, { t, eyes: 'closed', mouth: 'smile', calm: c, night: 1 });
    fishy('fi15', 200 + lt * 25, 1820, 30, true);
    flatW([[-40, 1690], [W + 40, 1690], [W + 40, H + 40], [-40, H + 40]], MIRROR);
    fishy('fi15b', 900 - lt * 18, 1800, 24, false);
  }, { dipCol: '#141830' });
  // 16 Nuan looks down and, for the first time, sees herself whole
  shot(AT('21') - .5, (t, lt) => {
    sky(NIGHT, -40, 960); starField('st16', 18, 60, 900, { r: 7, seed: 31 });
    moonChar('m16', 540, 470, 210, { t, eyes: lt > 2.5 ? 'dot' : 'down', lookY: 1, mouth: lt > 2.5 ? 'o' : 'flat', light: lerp(.8, 1, seg(lt, 2, 5)) });
    mirror('mi16', 960);
    reflection('r16', 540, 1450, 210, { t, broken: 0 });
  }, { dipCol: '#141830' });
  // 17 "นี่ฉันหรือ... ฉันไม่เคยรู้เลยว่าตัวเองเป็นแบบนี้"
  shot(AT('22') - .5, (t, lt) => {
    sky(NIGHT, -40, H + 40); starField('st17', 12, 60, 1800, { r: 6, seed: 37 });
    moonChar('m17', 540, 900, 340, { t, eyes: 'teary', mouth: 'wobble', blush: .7, tear: true });
  }, { dipCol: '#141830', push: .05 });
  // 18 Khram, gently: "เธอเป็นแบบนี้มาตลอด..." holding her whole reflection
  shot(AT('23') - .5, (t, lt) => {
    sky(NIGHT, -40, 760); starField('st18', 14, 60, 600, { r: 6, seed: 41 });
    moonChar('m18', 820, 250, 70, { t, eyes: 'happy', mouth: 'smile', blush: .7 });
    mirror('mi18', 760);
    seaChar('k18', 540, 1500, 170, { t, eyes: 'happy', mouth: 'smile', blush: .7, calm: 1, night: 1 });
    flatW([[-40, 1490], [W + 40, 1490], [W + 40, H + 40], [-40, H + 40]], MIRROR);
    reflection('r18', 540, 1700, 130, { t, broken: 0 });
  }, { dipCol: '#141830' });
  // 19 the moon bridge; a fishing boat glides across it
  shot(AT('24') - .5, (t, lt) => {
    sky(NIGHT, -40, 820); starField('st19', 20, 60, 700, { r: 7, seed: 43 });
    moonChar('m19', 540, 350, 120, { t, eyes: 'lash', mouth: 'smile', blush: .4 });
    mirror('mi19', 800);
    moonBridge('br19', 540, 820, 1900, 700, ease(seg(lt, 0, 4)));
    boat('bt19', 160 + lt * 40, 1350 + Math.sin(t * 1.4) * 4, 60, { lamp: true, col: '#7A4A3A' });
    veil('#141A36', 20);
  }, { dipCol: '#141830' });
  // 20 every full moon: the calmest sea, the brightest moon
  shot(AT('26') - .5, (t, lt) => {
    sky(NIGHT, -40, 1000); starField('st20', 26, 60, 900, { r: 7, seed: 47 });
    moonChar('m20', 540, 480, 200, { t, eyes: 'happy', mouth: 'open', blush: .5, light: 1 });
    mirror('mi20', 1000);
    reflection('r20', 540, 1420, 150, { t, broken: 0 });
    seaChar('k20', 540, 1880, 110, { t, eyes: 'closed', mouth: 'smile', calm: 1, blush: .5, night: 1 });
  }, { dipCol: '#141830' });
  // 21 the tides: Nuan quietly pulls the sea toward her too
  shot(AT('27') - .5, (t, lt) => {
    sky(NIGHT, -40, 1000); starField('st21', 20, 60, 800, { r: 7, seed: 53 });
    moonChar('m21', 720, 320, 130, { t, eyes: 'lash', mouth: 'cat', blush: 1 });
    sea('s21', 1000, NIGHTSEA, { depth: 900, waves: 4, drift: 6 });
    const tide = .5 + .5 * Math.sin(lt * 1.1);
    seaChar('k21', 440, 1650, 140, { t, eyes: 'shine', mouth: 'cat', blush: .9, reach: .35 * tide, lookY: -1, lookX: .6, night: 1, emote: 'heart', emoteAge: lt });
    front('f21', 1640, NIGHTSEA, { waves: 4 });
  }, { dipCol: '#141830' });
  // 22 the end: moon, bridge, the still sea
  shot(AT('28') - .5, (t, lt) => {
    sky(NIGHT, -40, 900); starField('st22', 30, 60, 800, { r: 7, seed: 59 });
    moonChar('m22', 540, 380, 140, { t, eyes: 'happy', mouth: 'smile', blush: .5 });
    mirror('mi22', 900);
    moonBridge('br22', 540, 900, 1700, 620, 1);
    seaChar('k22', 540, 1900, 120, { t, eyes: 'closed', mouth: 'smile', calm: 1, blush: .5, night: 1 });
  }, { dipCol: '#141830', push: .05 });
  // 23 the ending song: the sea and the moon, together at last (no words; "จบ")
  shot(AT('28') + DIALOGUE[DIALOGUE.length - 1].max + .4, (t, lt) => {
    sky(NIGHT, -40, 1060); starField('st23', 34, 60, 1000, { r: 7, seed: 61 });
    [[180, 300, 30], [900, 420, 26], [300, 760, 22]].forEach(([x, y, s], i) => { glow(x, y, s * 3, '#FFE9A0', .3); giggleStar('gs23' + i, x, y, s, { t, seed: i * 2.1, giggle: .4, eyes: 'closed', mouth: 'smile' }); });
    moonChar('m23', 540, 560, 170, { t, eyes: 'closed', mouth: 'smile', blush: .8, light: 1 });
    mirror('mi23', 1060);
    moonBridge('br23', 540, 1060, 1920, 640, 1);
    reflection('r23', 540, 1330, 120, { t, broken: 0 });
    seaChar('k23', 540, 1880, 150, { t, eyes: 'closed', mouth: 'smile', calm: 1, blush: .8, night: 1, emote: 'heart', emoteAge: lt });
  }, { dipCol: '#141830', push: .06, panY: -80, end: true });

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
