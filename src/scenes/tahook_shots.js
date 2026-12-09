// tahook_shots.js: the 23 shots of "Ta-Hook and the Night's Basket" (180 s, vertical 1080x1920).
// Watercolour sets (Prao's look D) with the knitted dolls from tahook.js on top. See STORYBOARD_TAHOOK.md.
// Every shot has one character action. Frames are pure functions of t.
(() => {
  const INK = PAL.ink, DEEP = '#232A55', SKY = '#3E4C86', PINE = '#2F4A5E', PINE2 = '#3B5D6E', PINE3 = '#4F7280';
  const WOOD = '#B9895E', WOODDK = '#8A5E3E', WARM = '#E9B46E', FIRE = '#FFB347', MOSS = '#7FA35A', CLAY = '#B86E4B', STONE = '#9C8F86';
  const OS = 100, SS = 95;   // character units in the room (owl ~ 510 px tall, squirrel ~ 270 px)

  // ---------- the look (Prao's look D) ----------
  const bgP = (pts, c, o = {}) => paint(pts, { wash: c, washOp: 150, fill: mixCol(c, '#2E3C78', .25), fillOp: 140, bleed: .3, tex: .55, border: .6, ink: null, ...o });
  const warmP = (pts, c, o = {}) => paint(pts, { wash: c, washOp: 160, fill: mixCol(c, '#7A3E22', .2), fillOp: 120, bleed: .3, tex: .55, border: .6, ink: null, ...o });
  const soft = (pts, c, op = 120, o = {}) => paint(pts, { fill: c, fillOp: op, bleed: .3, tex: .4, border: .5, ink: null, ...o });
  const penP = (pts, c, o = {}) => paint(pts, { wash: mixCol(c, PAL.paper, .3), fill: mixCol(c, INK, .15), fillOp: 45, bleed: .1, tex: .4, border: .5, ink: INK, sw: .5, br: 'inkfine', ...o });
  const pen = (pts, sw = .45, col = INK, curv = .5) => inkLine(pts, sw, col, 'inkfine', curv);
  const rect = (x, y, w, h) => rectPts(x, y, w, h, 3);

  // ---------- exterior: the pine forest, the home tree (window up the trunk, door at its foot) ----------
  const EX = { ground: 2250, tree: 540, win: [610, 1430], door: [470, 2250] };
  function pine(key, x, base, h, w, col, sway = 0) {
    boilSeed(key);
    const tiers = 5;
    for (let i = 0; i < tiers; i++) {
      const k = i / tiers, ty = base - h * (k * .82), tw = w * (1 - k * .75), top = base - h * (k * .82 + .3), sx = sway * k * k * h * .08;
      bgP([[x - tw / 2 + sx * .5, ty], [x + sx, top], [x + tw / 2 + sx * .5, ty], [x + sx * .6, ty - h * .05]], mixCol(col, '#1C2346', k * .15), { curv: .15 });
    }
  }
  function sky(t, o = {}) {
    bgP(rect(-200, -600, W + 400, 3400), DEEP);
    bgP(rect(-200, 300, W + 400, 2400), SKY, { washOp: 110, fillOp: 90 });
    if (o.dawn > .01) soft(ellPts(540, 2050, 1100, 380, 26), '#F2B8C6', 200 * o.dawn);
    boilSeed('stars');
    for (let i = 0; i < 60; i++) { const x = hash(i) * 1080, y = hash(i + 50) * 1700 - 300, a = .5 + .5 * Math.sin(t * 2 + i); flat0(x, y, 2 + 2 * hash(i + 9), a); }
  }
  const flat0 = (x, y, r, a) => soft(ellPts(x, y, r, r, 6), '#FFF6D8', 200 * a, { bleed: 0 });
  function moonAt(x, y, r) { glow(x, y, r * 3.2, '#FFF1C8', .5); paint(ellPts(x, y, r, r, 26), { wash: '#FFF4D6', washOp: 230, fill: '#F3DFA6', fillOp: 60, bleed: .1, ink: null }); soft(ellPts(x - r * .3, y + r * .2, r * .22, r * .18, 10), '#E8D08F', 120); }
  function exterior(t, o = {}) {
    sky(t, o);
    moonAt(300, 330, 95);
    const wind = o.wind || 0, sw = i => wind * Math.sin(t * 2.2 + i) + .3 * Math.sin(t * .7 + i);
    for (let i = 0; i < 9; i++) pine('far' + i, -60 + i * 150 + 40 * hash(i), EX.ground - 260, 900 + 300 * hash(i + 2), 360, PINE3, sw(i));
    for (let i = 0; i < 6; i++) pine('mid' + i, -40 + i * 230 + 60 * hash(i + 7), EX.ground - 80, 1300 + 300 * hash(i + 3), 480, PINE2, sw(i + 3) * 1.2);
    // the home tree: a fat old pine trunk, slightly wavy, going out of the top of the frame
    boilSeed('home tree');
    const X = EX.tree, TR = '#6B5B72', edge = (sd, y) => X + sd * (150 + 45 * clamp((y - 400) / 1850) + 10 * Math.sin(y * .006 + sd));
    const tp = []; for (let y = EX.ground + 20; y >= -700; y -= 120) tp.push([edge(-1, y), y]);
    for (let y = -700; y <= EX.ground + 20; y += 120) tp.push([edge(1, y), y]);
    paint(tp, { wash: TR, washOp: 220, fill: mixCol(TR, '#2E3C78', .3), fillOp: 120, bleed: .2, tex: .6, border: .6, ink: null });
    soft(tp.filter((_, i) => i < tp.length / 2).map(([x, y]) => [x + 60, y]).concat(tp.filter((_, i) => i < tp.length / 2).reverse().map(([x, y]) => [x + 10, y])), '#8C7C93', 90);   // moonlit left side
    for (let i = 0; i < 6; i++) {   // bark: broken wavy strokes
      const bx = X - 100 + i * 40, y0 = -650 + 300 * hash(i);
      for (let y = y0; y < EX.ground - 100; y += 420 + 200 * hash(i + y)) pen([[bx + 6 * Math.sin(y), y], [bx - 8 + 10 * hash(y), y + 140], [bx + 4, y + 260]], .35, mixCol(TR, INK, .3), .6);
    }
    penP(ellPts(X + 70, 1900, 26, 38, 12), mixCol(TR, INK, .25));   // a knot
    // pine boughs drooping from the trunk, swaying in the wind
    for (let i = 0; i < 4; i++) {
      const by = 120 + i * 280, sd = i % 2 ? 1 : -1, s0 = sw(i + 11) * 20, x0 = edge(sd, by) - sd * 20, x1 = x0 + sd * (420 - i * 40) + s0;
      const P = [[x0, by - 40]]; const n = 7;
      for (let k = 1; k <= n; k++) { const f = k / n, x = lerp(x0, x1, f), y = by - 40 + 60 * f * f; P.push([x, y - 22 * (1 - f)]); }
      for (let k = n; k >= 0; k--) { const f = k / n, x = lerp(x0, x1, f), y = by - 40 + 60 * f * f; P.push([x - sd * 18, y + (60 + 40 * (1 - f)) * (k % 2 ? 1 : .55)]); }
      bgP(P, PINE, { washOp: 200 });
      pen([[x0, by - 30], [lerp(x0, x1, .5), by - 18], [x1, by + 20]], .8, '#3E3346', .5);
    }
    // the round window, warm, with a wooden frame and curtains
    const [wx, wy] = EX.win, WR = 78;
    glow(wx, wy, 320, '#FFB55A', .6 * (o.winLight ?? 1));
    paint(ellPts(wx, wy, WR + 16, WR + 16, 26), { wash: '#5A3E34', washOp: 240, ink: INK, sw: .7, br: 'inkfine' });
    paint(ellPts(wx, wy, WR, WR, 26), { wash: mixCol(WARM, '#FFE2A0', .45), washOp: 245, fill: FIRE, fillOp: 60, bleed: .1, ink: null });
    if (o.winOwl != null) {   // Ta-Hook's shadow passes the window, then the curtains open
      const k = o.winOwl, ox = lerp(wx - 110, wx + 10, k);
      if (k < 1) soft(ellPts(ox, wy + 22, 40, 56, 16), '#7A4A2E', 210);
    }
    const c = o.winOwl != null ? (o.curtain || 0) : 1, cw = lerp(WR, 20, c);
    for (const sd of [-1, 1]) {
      const P = []; for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + Math.PI * i / 16; P.push([wx + sd * Math.cos(a) * WR, wy + Math.sin(a) * WR]); }
      const Q = P.filter(([x]) => Math.abs(x - wx) >= WR - cw).concat([[wx + sd * (WR - cw), wy + WR * .9], [wx + sd * (WR - cw * (.6 + .4 * (1 - c))), wy], [wx + sd * (WR - cw), wy - WR * .9]]);
      soft(Q, '#C9573A', 190, { bleed: .1 });
    }
    pen([[wx - WR, wy], [wx + WR, wy]], .8, '#5A3E34', .1); pen([[wx, wy - WR], [wx, wy + WR]], .8, '#5A3E34', .1);
    pen(ellPts(wx, wy, WR, WR, 26).concat([[wx + WR, wy]]), .8);
    // the door at the foot of the tree
    const [dx, dy] = EX.door, op = o.doorOpen || 0;
    paint([[dx - 90, dy], [dx - 90, dy - 150], [dx - 60, dy - 210], [dx, dy - 232], [dx + 60, dy - 210], [dx + 90, dy - 150], [dx + 90, dy]], { wash: op > .02 ? '#FFD38A' : '#5A3A2E', washOp: 240, ink: INK, sw: .7, br: 'inkfine', curv: .5 });
    if (op > .02) {
      glow(dx, dy - 100, 420, '#FFB55A', .7 * op);
      soft([[dx - 85, dy], [dx + 85, dy], [dx + 260 * op + 160, dy + 220], [dx - 120, dy + 220]], '#FFD38A', 150 * op);   // light spilled on the ground
      penP([[dx - 90, dy], [dx - 90, dy - 170], [dx - 90 - 60 * op, dy - 160], [dx - 90 - 60 * op, dy + 10]], WOODDK);
    } else { penP([[dx - 84, dy], [dx - 84, dy - 148], [dx - 56, dy - 204], [dx, dy - 224], [dx + 56, dy - 204], [dx + 84, dy - 148], [dx + 84, dy]], WOODDK, { curv: .5 }); flat0(dx + 50, dy - 100, 7, 1); for (const k of [-1, 0, 1]) pen([[dx + k * 42, dy - 6], [dx + k * 42, dy - 200 + Math.abs(k) * 30]], .4, mixCol(WOODDK, INK, .4), .1); }
    // ground: moss, roots, snow-pale patches
    boilSeed('ground');
    bgP([[-200, EX.ground], [300, EX.ground - 30], [800, EX.ground - 10], [1300, EX.ground - 40], [1300, 2900], [-200, 2900]], '#3E5A52');
    for (let i = 0; i < 7; i++) soft(ellPts(hash(i) * 1080, EX.ground + 60 + hash(i + 3) * 200, 110, 22, 12), '#8FA7A0', 110);
    for (const sd of [-1, 1]) pen([[X + sd * 180, EX.ground - 10], [X + sd * 260, EX.ground + 20], [X + sd * 330, EX.ground + 15]], 1.1, '#4A3B4E', .5);
  }

  // ---------- interior: the hollow (floor at y 1650) ----------
  const IN = { floor: 1650, win: [430, 620], winR: 235, fire: 230, pot: [240, 1500], cushion: 760, chair: 1110, door: 1520, shelf: [1260, 1000] };
  // camera that keeps the floor line low in the vertical frame (k = where the floor sits, 0 top .. 1 bottom)
  const camF = (cx, zoom, k = .8, dy = 0) => camBegin(cx, IN.floor - (k - .5) * H / zoom + dy, zoom);
  function windowView(t, o = {}) {   // the round window: night sky + moon, or the night as a wicker basket
    const [wx, wy] = IN.win, R = IN.winR;
    paint(ellPts(wx, wy, R + 26, R + 26, 30), { wash: WOODDK, washOp: 220, ink: INK, sw: .7, br: 'inkfine' });
    paint(ellPts(wx, wy, R, R, 30), { wash: o.dawn ? mixCol(DEEP, '#E9A8B8', o.dawn * .5) : DEEP, washOp: 240, fill: SKY, fillOp: 120, bleed: .2, ink: null });
    boilSeed('win stars');
    for (let i = 0; i < 14; i++) { const a = hash(i) * TAU, r = R * .85 * Math.sqrt(hash(i + 4)); flat0(wx + Math.cos(a) * r, wy + Math.sin(a) * r, 2.5, .5 + .5 * Math.sin(t * 2 + i)); }
    moonAt(wx + 70, wy - 70, 45);
    for (let i = 0; i < 3; i++) pine('wp' + i, wx - 150 + i * 120, wy + R, 220 + 50 * hash(i), 150, PINE, Math.sin(t + i) * .3);
    const B = o.basket || 0;
    if (B > .01) {   // the sky bends into a big soft wicker basket, the moon sits on its rim
      boilSeed('basket');
      const bw = R * .95, top = wy - 10, bot = wy + R * .8;
      const bowl = []; for (let i = 0; i <= 20; i++) { const a = Math.PI * i / 20; bowl.push([wx - bw * Math.cos(a), top + (bot - top) * Math.sin(a)]); }
      paint(bowl, { wash: '#C99A5E', washOp: 200 * B, fill: '#A8743F', fillOp: 90 * B, bleed: .15, ink: INK, sw: .6 * B, br: 'inkfine' });
      for (let r = 1; r < 5; r++) { const yy = top + (bot - top) * r / 5, hw = bw * Math.sqrt(1 - Math.pow(r / 5, 2)); pen([[wx - hw, yy], [wx, yy + 8], [wx + hw, yy]], .4 * B, '#6B4423', .5); }
      for (let c = -4; c <= 4; c++) { const xx = wx + c * bw / 5; pen([[xx, top], [xx * .9 + wx * .1, top + (bot - top) * Math.sqrt(1 - Math.pow(c / 5, 2)) * .95]], .35 * B, '#6B4423', .3); }
      pen([[wx - bw, top], [wx - bw * .6, top - 120], [wx, top - 160], [wx + bw * .6, top - 120], [wx + bw, top]], 1.2 * B, '#8A5E3E', .5);   // handle
      // worries resting in the basket
      (o.inBasket || []).forEach(([kind, k], i) => { if (k > .01) bubble(wx - 70 + i * 70, top + 25, 34 * k, 1, kind, true); });
    }
    pen(ellPts(wx, wy, R, R, 30).concat([[wx + R, wy]]), .6);
    pen([[wx - R, wy], [wx + R, wy]], .5, WOODDK); pen([[wx, wy - R], [wx, wy + R]], .5, WOODDK);
  }
  function fireplace(t, o = {}) {
    const x = IN.fire, f = IN.floor;
    boilSeed('fireplace');
    paint([[x - 190, f], [x - 190, f - 300], [x - 120, f - 400], [x + 120, f - 400], [x + 190, f - 300], [x + 190, f]], { wash: STONE, washOp: 200, fill: mixCol(STONE, INK, .2), fillOp: 90, bleed: .2, tex: .6, ink: INK, sw: .6, br: 'inkfine', curv: .2 });
    for (let i = 0; i < 9; i++) pen(ellPts(x - 150 + (i % 3) * 150, f - 330 + Math.floor(i / 3) * 110, 40, 26, 10), .3, mixCol(STONE, INK, .4), .5);
    paint([[x - 120, f], [x - 120, f - 200], [x, f - 270], [x + 120, f - 200], [x + 120, f]], { wash: '#3A2530', washOp: 240, ink: INK, sw: .5, br: 'inkfine', curv: .3 });
    // fire
    const fl = i => Math.sin(t * 9 + i * 1.7) * .5 + Math.sin(t * 5.3 + i) * .5;
    glow(x, f - 60, 520, '#FF9A3C', .75);
    for (let i = 0; i < 5; i++) {
      const fx = x - 70 + i * 35, h = 110 + 35 * fl(i);
      soft([[fx - 30, f - 15], [fx + 4 * fl(i + 3), f - 15 - h], [fx + 30, f - 15]], i % 2 ? '#FFC65C' : '#FF8A3D', 220, { bleed: .15 });
    }
    glow(x, f - 50, 140, '#FFE7A8', .9);
    for (let i = 0; i < 3; i++) pen([[x - 80 + i * 60, f - 8], [x - 20 + i * 60, f - 22]], 1.4, '#4A2E2A', .2);   // logs
    if (o.sparks) for (let i = 0; i < 6; i++) { const k = frac(t * .6 + hash(i)); if (k < .8) flat0(x - 60 + 120 * hash(i + 2) + 20 * Math.sin(k * 9), f - 120 - k * 300, 3, 1 - k); }
    // the clay pot on the grate, bubbling
    pot(t, IN.pot[0], IN.pot[1], o.potBoil ?? 1);
  }
  function pot(t, x, y, boil = 1, tilt = 0) {
    boilSeed('pot');
    push(); translate(x, y); rotate(tilt);
    paint([[-85, -70], [85, -70], [100, 0], [70, 70], [-70, 70], [-100, 0]], { wash: CLAY, washOp: 220, fill: mixCol(CLAY, INK, .25), fillOp: 80, bleed: .15, ink: INK, sw: .6, br: 'inkfine', curv: .4 });
    const hop = boil * Math.max(0, Math.sin(t * 7)) * 6;
    penP(ellPts(0, -72 - hop, 88, 16, 16), mixCol(CLAY, '#FFFFFF', .15));
    penP(ellPts(0, -92 - hop, 14, 10, 8), WOODDK);
    for (const sd of [-1, 1]) pen([[sd * 85, -40], [sd * 115, -30], [sd * 100, -5]], .6);
    pop();
    for (let k = 0; k < 3; k++) {   // steam
      const ph = frac(t * .35 + k / 3), sx = x - 30 + k * 30 + 20 * Math.sin(t + k);
      if (boil > .1) pen([[sx, y - 100 - ph * 60], [sx + 15 * Math.sin(ph * 6 + k), y - 150 - ph * 120], [sx - 10, y - 200 - ph * 160]], .4 * (1 - ph) * boil, mixCol(PAL.paper, INK, .2), .6);
    }
  }
  function chair(t, x, rock = 0) {   // a small wooden rocking chair: rockers, seat, spindle back with a round top rail
    boilSeed('chair');
    const C = '#8A5A3A', CD = '#5E3A26';
    push(); translate(x, IN.floor); rotate(rock);
    pen([[-230, -20], [-120, 6], [120, 6], [240, -24]], 3, CD, .6);
    for (const sd of [-1, 1]) { pen([[sd * 140, 0], [sd * 145, -210]], 2.4, CD, .1); pen([[sd * 150, -230], [sd * 165, -560]], 2.6, CD, .2); }
    paint([[-170, -210], [170, -210], [180, -250], [-180, -250]], { wash: C, washOp: 235, fill: CD, fillOp: 60, bleed: .1, ink: INK, sw: .55, br: 'inkfine' });
    for (let i = -2; i <= 2; i++) pen([[i * 55, -255], [i * 58, -540]], 1.5, C, .1);
    paint([[-180, -520], [-150, -600], [0, -640], [150, -600], [180, -520], [150, -545], [0, -585], [-150, -545]], { wash: C, washOp: 235, fill: CD, fillOp: 60, bleed: .1, ink: INK, sw: .55, br: 'inkfine', curv: .4 });
    pop();
  }
  function cushion(x) { boilSeed('cushion'); paint(ellPts(x, IN.floor - 5, 190, 50, 22, 5), { wash: MOSS, washOp: 210, fill: mixCol(MOSS, '#2E5A2A', .3), fillOp: 110, bleed: .25, tex: .7, ink: INK, sw: .55, br: 'inkfine' }); for (let i = 0; i < 12; i++) pen([[x - 160 + i * 28, IN.floor - 30 + 10 * hash(i)], [x - 155 + i * 28, IN.floor - 45]], .4, '#3F6B2E', .3); }
  function room(t, o = {}) {
    // warm hollow: wooden walls curving in, a dome ceiling, a plank floor and a round rug
    boilSeed('room');
    warmP(rect(-300, -900, 2300, 3800), '#C98E5E', { washOp: 200 });
    warmP([[-300, -900], [2000, -900], [2000, 0], [1400, -250], [700, -300], [0, -250], [-300, 0]], '#9C6A45');
    for (let i = 0; i < 14; i++) pen([[-200 + i * 160, -300], [-180 + i * 160 + 30 * Math.sin(i), 700], [-200 + i * 160, IN.floor - 20]], .3, mixCol('#C98E5E', INK, .35), .5);
    glow(IN.fire, IN.floor - 150, 1100, '#FFB062', .35);
    warmP(rect(-300, IN.floor, 2300, 1300), '#9B6B48');
    for (let i = 0; i < 9; i++) pen([[-300, IN.floor + 40 + i * 70], [2000, IN.floor + 60 + i * 70]], .3, mixCol('#9B6B48', INK, .35), .3);
    paint(ellPts(800, IN.floor + 90, 520, 90, 30, 4), { wash: '#C96A5A', washOp: 150, fill: '#A04A44', fillOp: 70, bleed: .25, ink: null });
    // herbs and chamomile hanging from the ceiling
    for (let i = 0; i < 4; i++) {
      const hx = 640 + i * 130, hy = 420 + 50 * hash(i), sw = 6 * Math.sin(t * .8 + i);
      pen([[hx, -250], [hx + sw, hy]], .4, '#5A3A2E', .2);
      for (let k = 0; k < 6; k++) soft(ellPts(hx + sw + (k - 2.5) * 18, hy + 45 + 30 * hash(k + i), 14, 40, 8), i % 2 ? '#8DAA6A' : '#D9C88A', 200);
      if (i % 2) for (let k = 0; k < 4; k++) { const cx = hx + sw + (k - 1.5) * 24, cy = hy + 105 + 14 * hash(k); soft(ellPts(cx, cy, 14, 14, 8), '#FFF8E8', 230); soft(ellPts(cx, cy, 6, 6, 6), '#F2C14E', 255); }
    }
    // shelf with honey jar
    const [sx, sy] = IN.shelf;
    pen([[sx - 150, sy], [sx + 150, sy]], 1.6, WOODDK, .1);
    penP([[sx - 60, sy], [sx - 70, sy - 90], [sx - 40, sy - 110], [sx + 40, sy - 110], [sx + 70, sy - 90], [sx + 60, sy]], '#E8A43A', { curv: .4 });
    penP(rect(sx - 45, sy - 130, 90, 24), '#C96A5A');
    penP([[sx + 90, sy], [sx + 90, sy - 70], [sx + 140, sy - 70], [sx + 140, sy]], CLAY);
    windowView(t, o);
    fireplace(t, o);
    door(t, o.doorShake || 0, o.doorOpen || 0);
    if (o.chair !== false) chair(t, o.chairX ?? IN.chair, o.rock || 0);
    cushion(IN.cushion);
    if (o.sack) sack(...o.sack);
  }
  function door(t, shake = 0, open = 0) {
    const x = IN.door, f = IN.floor, j = shake * Math.sin(t * 60) * 4;
    boilSeed('door in');
    paint([[x - 130, f], [x - 130, f - 300], [x - 90, f - 390], [x, f - 425], [x + 90, f - 390], [x + 130, f - 300], [x + 130, f]], { wash: '#3A2A3A', washOp: 230, ink: INK, sw: .6, br: 'inkfine', curv: .5 });
    push(); translate(j, 0);
    penP([[x - 122, f], [x - 122, f - 296], [x - 84, f - 382], [x, f - 415], [x + 84, f - 382], [x + 122, f - 296], [x + 122, f]].map(([px, py]) => [lerp(px, x - 122, open * .8), py]), WOODDK, { curv: .5 });
    for (let i = -1; i <= 1; i++) pen([[x + i * 60 * (1 - open * .8), f - 10], [x + i * 60 * (1 - open * .8), f - 360 + Math.abs(i) * 40]], .4, mixCol(WOODDK, INK, .4), .1);
    flat0(x + 80 * (1 - open * .8), f - 180, 8, 1);
    pop();
  }
  function sack(x, y, k = 1, lean = 0) {   // the bag of heavy thoughts
    boilSeed('sack');
    push(); translate(x, y); rotate(lean); scale(k);
    penP([[-70, 0], [-85, -80], [-40, -140], [-25, -170], [25, -170], [40, -140], [85, -80], [70, 0]], '#B79A6B', { curv: .4 });
    pen([[-30, -150], [0, -140], [30, -150]], 1.1, '#6B4A2E', .5);
    pen([[-40, -60], [-10, -40]], .4, '#6B4A2E', .2); pen([[20, -90], [45, -70]], .4, '#6B4A2E', .2);
    pop();
  }
  // a thought bubble with a little picture in it: 'acorn', 'rain' (a leaking nest), 'x', 'sun', 'moon', 'heart'
  function bubble(x, y, r, k, kind, bare = false) {
    if (k < .01) return;
    boilSeed('bubble ' + kind);
    r *= backOut(clamp(k));
    if (!bare) {
      const P = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; P.push([x + Math.cos(a) * r * (1 + .08 * Math.sin(a * 7)), y + Math.sin(a) * r * .85 * (1 + .08 * Math.sin(a * 7))]); }
      paint(P, { wash: '#FFFDF6', washOp: 235, ink: INK, sw: .5, br: 'inkfine' });
    }
    const u = r / 60;
    if (kind === 'acorn') { penP(ellPts(x, y + 8 * u, 22 * u, 28 * u, 14), '#C98A3E'); penP([[x - 26 * u, y - 8 * u], [x, y - 26 * u], [x + 26 * u, y - 8 * u]], '#7A5A3A', { curv: .4 }); pen([[x, y - 26 * u], [x + 6 * u, y - 36 * u]], .5); if (!bare) letter('?', x + 34 * u, y - 18 * u, 30 * u, INK, { ink: false }); }
    if (kind === 'rain') { penP([[x - 38 * u, y + 5 * u], [x + 38 * u, y + 5 * u], [x + 26 * u, y + 30 * u], [x - 26 * u, y + 30 * u]], '#8A6A4A', { curv: .4 }); soft(ellPts(x, y - 28 * u, 34 * u, 16 * u, 12), '#7C88B0', 230); for (let i = 0; i < 3; i++) pen([[x - 18 * u + i * 18 * u, y - 12 * u], [x - 22 * u + i * 18 * u, y]], .5, '#4E6AA8', .1); }
    if (kind === 'x') { pen([[x - 26 * u, y - 26 * u], [x + 26 * u, y + 26 * u]], 2.2 * u, '#D2453F', .1); pen([[x + 26 * u, y - 26 * u], [x - 26 * u, y + 26 * u]], 2.2 * u, '#D2453F', .1); }
    if (kind === 'sun') { glow(x, y, 60 * u, '#FFD36A', .7); penP(ellPts(x, y, 22 * u, 22 * u, 14), '#F6C445'); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; pen([[x + Math.cos(a) * 30 * u, y + Math.sin(a) * 30 * u], [x + Math.cos(a) * 42 * u, y + Math.sin(a) * 42 * u]], .6, '#E0A030', .1); } }
    if (kind === 'moon') { penP([[x - 10 * u, y - 30 * u], [x + 22 * u, y - 15 * u], [x + 22 * u, y + 15 * u], [x - 10 * u, y + 30 * u], [x + 8 * u, y]], '#F3DFA6', { curv: .5 }); }
    if (kind === 'heart') { paint(heartPts(x, y, 22 * u), { wash: '#E2476E', ink: INK, sw: .5 }); }
    if (!bare) { soft(ellPts(x - r * .9, y + r * .95, r * .14, r * .12, 8), '#FFFDF6', 230, { ink: INK, sw: .4, br: 'inkfine' }); }
  }
  // the soft knitted blanket round Jiw's shoulders and back (he faces left at x, ground y); flies in from the right with k
  function blanket(x, y, s, k = 1, sleep = 0) {
    if (k < .01) return;
    const cy = y - (1.3 - .35 * sleep) * s, cx = x + .3 * s;
    const P = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = 1 + .06 * Math.sin(a * 9); P.push([cx + Math.cos(a) * .95 * s * r, cy + Math.sin(a) * (.95 - .25 * sleep) * s * r - (Math.sin(a) < 0 ? .25 * s * Math.max(0, -Math.cos(a)) : 0)]); }
    const fly = 1 - ease(k), Q = P.map(([px, py]) => [px + fly * 2.5 * s, py - fly * 2.2 * s + Math.sin(fly * Math.PI) * -.6 * s]);
    knitPiece(Q, '#F1E2CB', s, { st: .2 });
    const L = (f, g) => [cx + fly * 2.5 * s + (f - .5) * 1.7 * s, cy - fly * 2.2 * s + g * s];
    for (const g of [-.35, .3]) { const hw = Math.sqrt(Math.max(0, 1 - g * g)) * .85; pen([L(.5 - hw / 1.7 * .95, g), L(.5, g + .1), L(.5 + hw / 1.7 * .95, g)], 2.2, '#E59A9A', .5); }   // two pink stripes
  }
  const owlFeel = (t, keys) => emotions(t, keys);

  // ===================== the shots =====================
  const fadeIn = (lt, d = 1.4) => { if (lt < d) flash(1 - ease(lt / d), PAL.paper); };

  // 1 (0–8): the forest goes to sleep; a hare yawns and dives into its burrow
  function s1(t, lt) {
    camBegin(540, kf(lt, [[0, 1200], [8, 1300]]), .84);
    exterior(t, { winLight: .6 });
    // deer settle down, far
    boilSeed('deer');
    const d = ease(seg(lt, 1, 3));
    soft(ellPts(220, EX.ground - 40 + 20 * d, 70, 40 - 12 * d, 14), '#2E3C5E', 200);
    soft(ellPts(270, EX.ground - 90 + 40 * d, 18, 30, 8), '#2E3C5E', 200);
    // hare: yawn (3–5), then dives (5.5–6.6)
    const hx = 850, hy = EX.ground + 30, dive = ease(seg(lt, 5.5, 6.6)), yawn = Math.sin(Math.PI * seg(lt, 3, 5));
    boilSeed('burrow'); paint(ellPts(hx + 70, hy + 14, 110, 32, 16), { wash: '#1E1A2A', washOp: 240, ink: null });
    if (dive < .98) {
      push(); translate(hx - 20 + 60 * dive, hy - 40 + 90 * dive); rotate(dive * 1.2); scale(1.7 * (1 - .5 * dive));
      penP(ellPts(0, 0, 55, 38, 16), '#B8AFA8'); penP(ellPts(40, -30, 30, 26, 14), '#C9C1BA');
      for (const k of [0, 1]) penP(ellPts(30 + k * 16, -80 + 8 * k, 9, 34, 10, 0, .2 * k), '#C9C1BA');
      if (yawn > .1) paint(ellPts(60, -22, 7, 10 * yawn, 8), { wash: '#5A2A3A', ink: null }); else pen([[54, -24], [64, -22]], .4);
      pen([[44, -36], [52, -34]], .5); soft(ellPts(-55, -5, 14, 14, 8), '#FFFFFF', 230);
      pop();
    }
    camEnd();
    fadeIn(lt);
  }
  // 2 (8–14): tilt up the old pine to the one warm window; Ta-Hook's shadow passes, he opens the curtain
  function s2(t, lt) {
    camBegin(kf(lt, [[0, 540], [3.5, 600]]), kf(lt, [[0, 1900], [3.5, 1430]]), kf(lt, [[0, .8], [3.5, 1.7], [6, 1.9]]));
    exterior(t, { winOwl: seg(lt, 3, 4.4), curtain: ease(seg(lt, 4.4, 5.4)) });
    camEnd();
  }
  // 3 (14–21): inside: Ta-Hook pushes up his glasses, then turns and smiles at us
  function s3(t, lt) {
    camF(510, kf(lt, [[0, 1.25], [7, 1.35]]), .84);
    room(t);
    const push = Math.sin(Math.PI * seg(lt, 1.2, 2.6));
    owl(520, IN.floor, OS, { ...owlFeel(lt, [[0, 'neutral', { lookX: -.6 }], [3.2, 'happy', { emote: null }]]), glassesUp: push, wingR: 1.1 * push, lookX: lt < 3.2 ? -.6 : 0 });
    camEnd();
    if (lt < .6) flash(1 - lt / .6, '#FFD9A0');
  }
  // 4 (21–27): a young owl hunts past the window; Ta-Hook lifts the milk pot onto the fire instead
  function s4(t, lt) {
    camF(440, 1.0, .86);
    const lift = ease(seg(lt, 3, 5));
    room(t, { potBoil: lift });
    const k = seg(lt, .4, 2.6);   // the hunter's silhouette crosses the moon
    if (k > 0 && k < 1) { const [wx, wy] = IN.win; push(); translate(wx - 230 + 460 * k, wy - 60 + 70 * Math.sin(k * Math.PI)); rotate(.2 - .4 * k); soft([[-60, 0], [-10, -20], [0, -40], [10, -20], [60, 0], [10, 10], [-10, 10]], '#141A33', 240); pop(); }
    owl(560, IN.floor, OS, { ...feel('neutral', lt), eyes: lift > .1 && lift < .95 ? 'closed' : 'dot', mouth: 'smile', wingL: -.4 + 1.2 * Math.sin(Math.PI * lift), wingR: -.4 + 1.2 * Math.sin(Math.PI * lift), lookX: -.8 });
    camEnd();
  }
  // 5 (27–35): close on the pot: honey ribbons in, chamomile flowers fall; Ta-Hook breathes in the smell, eyes shut
  function s5(t, lt) {
    camBegin(360, 1340, 2.3);
    room(t, { chair: false });
    const hk = seg(lt, .5, 3.2), ck = seg(lt, 3.4, 5.6);
    if (hk > 0 && hk < 1) { pen([[260, 1290], [262 + 4 * Math.sin(t * 3), 1350], [250, 1420]], 1.4, '#E8A43A', .4); penP(ellPts(262, 1280, 26, 10, 10), '#D9C2A0'); }
    for (let i = 0; i < 6; i++) { const f = seg(lt, 3.4 + i * .3, 4.6 + i * .3); if (f > 0 && f < 1) { const fx = 300 - i * 14 + 18 * Math.sin(f * 6 + i), fy = 1300 + f * 120; soft(ellPts(fx, fy, 8, 8, 8), '#FFF8E8', 240); soft(ellPts(fx, fy, 3.5, 3.5, 6), '#F2C14E', 255); } }
    const sniff = seg(lt, 5.4, 6.6);
    owl(500, IN.floor, OS, { eyes: sniff > .2 ? 'closed' : 'dot', mouth: 'smile', blush: .4 * sniff, lean: -.12 - .06 * Math.sin(Math.PI * sniff), wingL: ck > 0 && ck < 1 ? 1.2 : .1, wingR: .1, lookX: -1, sq: -.05 * Math.sin(Math.PI * sniff), emote: sniff > .5 ? 'hearts' : null, emoteAge: lt - 6 });
    camEnd();
  }
  // 6 (35–40): outside, cold wind bends the pine tops; a pinecone drops
  function s6(t, lt) {
    camBegin(540, 520, 1.0);
    exterior(t, { wind: 1.6 });
    for (let i = 0; i < 4; i++) { const k = frac(lt * .4 + i / 4), y = 200 + i * 160; pen([[-100 + k * 1300, y], [100 + k * 1300, y - 20 + 10 * Math.sin(t * 3 + i)], [260 + k * 1300, y - 5]], .5, '#DCE3F2', .5); }
    const c = seg(lt, 1.5, 3.2); if (c < 1) { boilSeed('cone'); push(); translate(770 + 60 * c, 560 + 1000 * c * c); rotate(c * 6); penP(ellPts(0, 0, 16, 26, 10), '#7A5238'); pop(); }
    camEnd();
  }
  // 7 (40–45): knock... knock; Ta-Hook's head comes up from the pot, the door jumps
  function s7(t, lt) {
    camF(1010, .85, .85);
    const knock = lt > 2.46 && lt < 2.74 || lt > 3.10 && lt < 3.38 ? 1 : 0;
    room(t, { doorShake: knock });
    if (knock) for (let i = 0; i < 3; i++) pen([[IN.door - 160 - i * 18, IN.floor - 220 + i * 30], [IN.door - 200 - i * 22, IN.floor - 230 + i * 34]], .9, INK, .2);
    const m = owlFeel(lt, [[0, 'neutral', { lookX: -.8, lookY: .5 }], [2.5, 'surprised', { lookX: 1 }]]);
    owl(560, IN.floor, OS, { ...m, brow: seg(lt, 2.5, 3.0), sq: (m.sq || 0) - .05, lookX: lt > 2.5 ? 1 : -.8 });
    camEnd();
  }
  // 8 (45–53): the door opens on the cold: Jiw hugs himself and shivers in the spill of light, ears flat
  function s8(t, lt) {
    camBegin(560, 2060, 1.65);
    const open = ease(seg(lt, .3, 2));
    exterior(t, { doorOpen: open });
    if (open > .5) owl(EX.door[0], EX.door[1] - 2, 46, { eyes: 'dot', mouth: null, wingL: .2, lookX: .7, lookY: .5 });
    const sniff = Math.sin(Math.PI * seg(lt, 4, 5)) + Math.sin(Math.PI * seg(lt, 6, 7));
    squirrel(700, EX.ground + 40, 62, { eyes: 'sad', mouth: 'wobble', ears: 0, tail: 0, redEyes: .8, hug: 1, shiver: 1, flip: true, sq: .06 * sniff, lookY: lt < 3 ? 0 : -.6 });
    for (let i = 0; i < 5; i++) { const k = frac(lt * .3 + i / 5); flat0(200 + 900 * hash(i), 1700 + k * 700, 3, 1 - k); }   // a few snowflakes
    camEnd();
  }
  // 9 (53–58): over Jiw's shoulder up to Ta-Hook, who opens his wings wide: come in
  function s9(t, lt) {
    camBegin(520, 2000, 1.45);
    exterior(t, { doorOpen: 1 });
    const op = ease(seg(lt, .6, 2));
    owl(EX.door[0], EX.door[1] - 2, 50, { ...feel('happy', lt), wingL: .2 + 1.1 * op, wingR: .2 + 1.1 * op, mouth: lt > 1 && lt < 3.5 ? (Math.sin(t * 15) > 0 ? 'open' : 'o') : 'smile' });
    squirrel(760, EX.ground + 150, 95, { eyes: 'look', mouth: 'flat', ears: .2 + .3 * op, tail: 0, hug: 1, shiver: .5, flip: true, lookY: -1, lookX: -.4 });
    camEnd();
  }
  // 10 (58–66): inside, Jiw walks to the moss cushion, drops onto it, and lets out a huge sigh
  function s10(t, lt) {
    camF(1000, .62, .86);
    room(t);
    const w = ease(seg(lt, .3, 3.6)), sit = ease(seg(lt, 3.6, 4.3)), sigh = Math.sin(Math.PI * seg(lt, 4.8, 6.8));
    squirrel(lerp(1360, IN.cushion, w), IN.floor - 30 * sit, SS, { eyes: lt > 4.6 ? 'closed' : 'look', mouth: sigh > .2 ? 'o' : 'wobble', ears: .3, tail: .15, hug: .5, flip: true,
      dy: -.15 * Math.abs(Math.sin(lt * 7)) * (1 - sit) * (w < 1 ? 1 : 0), sq: .12 * sigh, lookY: .4 });
    if (sigh > .05) soft(ellPts(IN.cushion - 150 - 40 * sigh, IN.floor - 230, 40 * sigh, 26 * sigh, 12), '#FFFFFF', 200 * sigh);
    owl(520, IN.floor, OS, { eyes: 'dot', mouth: null, lookX: 1, wingL: .1, wingR: .1 });
    camEnd();
  }
  // 11 (66–73): Ta-Hook pours warm milk into a clay cup and holds it out
  function s11(t, lt) {
    camF(620, 1.05, .84);
    room(t);
    const pour = seg(lt, .8, 3.2), give = ease(seg(lt, 3.6, 5.2));
    const cupX = lerp(470, 640, give), cupY = lerp(1430, 1460, give);
    owl(470, IN.floor, OS, { ...feel('neutral', lt), mouth: lt < 1.4 ? (Math.sin(t * 15) > 0 ? 'open' : 'o') : 'smile', wingR: lerp(-.1, .55, give), wingL: pour > 0 && pour < 1 ? .9 : .1, lookX: .8 });
    pot(t, 330, 1360, 0, pour > 0 && pour < 1 ? .6 : 0);
    if (pour > 0 && pour < 1) pen([[395, 1330], [cupX - 10, cupY - 60], [cupX, cupY - 30]], 1.6, '#FFF6E6', .5);
    boilSeed('cup'); penP([[cupX - 34, cupY - 30], [cupX + 34, cupY - 30], [cupX + 26, cupY + 30], [cupX - 26, cupY + 30]], CLAY, { curv: .2 });
    squirrel(IN.cushion, IN.floor - 30, SS, { eyes: 'look', mouth: 'flat', ears: .3, tail: .15, hug: .3, flip: true, lookX: -1, lookY: -.3 });
    camEnd();
  }
  // 12 (73–80): close on Jiw: he hugs the cup to his chest; his little heart drums fast
  function s12(t, lt) {
    camF(IN.cushion, 2.3, .92);
    room(t);
    squirrel(IN.cushion, IN.floor - 30, SS, { eyes: 'sad', mouth: Math.sin(t * 14) > .3 && lt < 2.5 ? 'open' : 'wobble', ears: .2, tail: .15, hug: 1, cup: true, flip: true, lookY: .3 });
    const beat = Math.pow(Math.abs(Math.sin(t * 7.5)), 8);
    if (lt > 2.4) bubble(IN.cushion - 150, 1360, 70 * (1 + .25 * beat), 1, 'heart', true);
    camEnd();
  }
  // 13 (80–92): the worries pop up one by one around his head until they fill the frame
  function s13(t, lt) {
    camF(IN.cushion, kf(lt, [[0, 1.8], [12, 2.2]]), .92);
    room(t);
    squirrel(IN.cushion, IN.floor - 30, SS, { ...feel('nervous', lt), ears: lerp(.3, 0, seg(lt, 0, 8)), tail: lerp(.15, 0, seg(lt, 0, 8)), hug: 1, cup: true, flip: true });
    bubble(IN.cushion - 210, 1250, 70, seg(lt, .4, 1.0), 'acorn');
    bubble(IN.cushion + 150, 1180, 70, seg(lt, 4.4, 5.0), 'rain');
    bubble(IN.cushion - 40, 1090, 80, seg(lt, 8.4, 9.0), 'x');
    camEnd();
  }
  // 14 (92–98): Ta-Hook drags the rocking chair over and drapes a soft blanket round Jiw's shoulders
  function s14(t, lt) {
    camF(920, .95, .84);
    const drag = ease(seg(lt, 0, 1.6)), drape = ease(seg(lt, 2.0, 3.6));
    room(t, { chairX: lerp(1360, IN.chair, drag) });
    owl(lerp(1300, 1000, drag), IN.floor, OS, { ...feel('happy', lt), wingL: lerp(.3, 1.0, Math.sin(Math.PI * drape)), wingR: .1, lookX: -1 });
    squirrel(IN.cushion, IN.floor - 30, SS, { eyes: 'look', mouth: 'flat', ears: .1 + .2 * drape, tail: .1, hug: 1, cup: true, flip: true, lookX: 1 });
    blanket(IN.cushion, IN.floor - 30, SS, drape);
    bubble(IN.cushion - 160, 1200, 60 * (1 - .4 * drape), 1, 'acorn'); bubble(IN.cushion + 130, 1130, 60 * (1 - .4 * drape), 1, 'rain'); bubble(IN.cushion - 20, 1050, 66 * (1 - .4 * drape), 1, 'x');
    camEnd();
  }
  const sitOwl = (o = {}) => owl(IN.chair, IN.floor - 230, OS * .95, { ...o });
  // 15 (98–104): in the rocking chair, Ta-Hook sweeps one wing in a half circle: the day's sun turns into the moon
  function s15(t, lt) {
    camF(960, 1.0, .84);
    room(t);
    const sw = ease(seg(lt, .8, 3.5));
    sitOwl({ eyes: 'dot', mouth: Math.sin(t * 14) > 0 && lt < 5 ? 'open' : 'smile', wingR: .2 + 1.3 * Math.sin(Math.PI * sw), wingL: .1, lookX: -.4, lookY: -.4 });
    bubble(IN.chair - 80, 820, 95, seg(lt, .4, .9), sw < .5 ? 'sun' : 'moon');
    squirrel(IN.cushion, IN.floor - 30, SS, { eyes: 'look', mouth: 'flat', ears: .3, tail: .15, hug: 1, cup: true, flip: true, lookX: 1, lookY: -.3 });
    blanket(IN.cushion, IN.floor - 30, SS);
    camEnd();
  }
  // 16 (104–108): Jiw looks up, head tilted, ears up for the first time: "what is the night for?"
  function s16(t, lt) {
    camF(IN.cushion, 2.3, .92);
    room(t);
    const up = ease(seg(lt, .3, 1));
    squirrel(IN.cushion, IN.floor - 30, SS, { eyes: 'shine', mouth: lt > 1.2 && lt < 3.4 ? (Math.sin(t * 15) > 0 ? 'open' : 'o') : 'o', ears: lerp(.2, 1, up), tail: .3, hug: 1, cup: true, flip: true, lookY: -1, lookX: .6, lean: -.12 * up, emote: lt > .8 ? '?' : null, emoteAge: lt - .8 });
    blanket(IN.cushion, IN.floor - 30, SS);
    camEnd();
  }
  // 17 (108–118): both look out of the window; the night sky bends into a big soft wicker basket; Ta-Hook cradles the shape
  function s17(t, lt) {
    camF(kf(lt, [[0, 720], [10, 660]]), kf(lt, [[0, .78], [10, .84]]), .86);
    const b = ease(seg(lt, 3, 7));
    room(t, { basket: b });
    sitOwl({ eyes: lt > 5 ? 'closed' : 'dot', mouth: 'smile', wingL: lerp(.1, -.7, b), wingR: lerp(.1, -.7, b), lookX: -1, lookY: -1 });
    squirrel(IN.cushion, IN.floor - 30, SS, { eyes: 'shine', mouth: 'o', ears: 1, tail: .4, hug: 1, cup: true, flip: true, lookX: -1, lookY: -1 });
    blanket(IN.cushion, IN.floor - 30, SS);
    camEnd();
  }
  // 18 (118–128): Jiw blows his worries out of the window, one by one: they drift into the basket and rest there
  function s18(t, lt) {
    camF(580, .88, .86);
    const W3 = [['acorn', 1], ['rain', 3.2], ['x', 5.4]].map(([k, t0]) => [k, seg(lt, t0, t0 + 2.4)]);
    room(t, { basket: 1, inBasket: W3.map(([k, p]) => [k, p >= 1 ? 1 : 0]) });
    W3.forEach(([kind, p], i) => {
      if (p <= 0 || p >= 1) return;
      const s = [IN.cushion - 120, 1300], e = [IN.win[0] - 70 + i * 70, IN.win[1] - 10], m = [lerp(s[0], e[0], .5) + 80, Math.min(s[1], e[1]) - 220];
      const q = ease(p), a = [lerp(lerp(s[0], m[0], q), lerp(m[0], e[0], q), q), lerp(lerp(s[1], m[1], q), lerp(m[1], e[1], q), q)];
      bubble(...a, lerp(60, 34, q), 1, kind, q > .85);
    });
    const blow = [1, 3.2, 5.4].some(t0 => lt > t0 - .4 && lt < t0 + .5);
    sitOwl({ eyes: 'closed', mouth: 'smile', wingL: -.7, wingR: -.7 });
    squirrel(IN.cushion, IN.floor - 30, SS, { eyes: blow ? 'closed' : 'shine', mouth: blow ? 'o' : 'smile', ears: 1, tail: .5 + .05 * lt, hug: 1, cup: true, flip: true, lookX: -1, lookY: -1, sq: blow ? -.06 : 0 });
    blanket(IN.cushion, IN.floor - 30, SS);
    camEnd();
  }
  // 19 (128–135): the last worry becomes a heavy little sack; Jiw lugs it to the door and sets it down (and bounces lighter)
  function s19(t, lt) {
    camF(1150, .85, .86);
    const go = ease(seg(lt, .6, 3.4)), drop = seg(lt, 3.4, 3.9), back = ease(seg(lt, 4.6, 6.8));
    const x = lt < 4.6 ? lerp(IN.cushion, IN.door - 230, go) : lerp(IN.door - 230, IN.cushion, back);
    room(t, { basket: 1, inBasket: [['acorn', 1], ['rain', 1], ['x', 1]], sack: drop > 0 ? [IN.door - 150, IN.floor + 5, .8, 0] : null });
    sitOwl({ eyes: 'dot', mouth: 'smile', lookX: .6, wingL: .1, wingR: .1 });
    const bounce = drop > 0 && drop < 1 ? -.5 * Math.sin(Math.PI * drop) : 0, walking = (go > 0 && go < 1) || (back > 0 && back < 1);
    squirrel(x, IN.floor, SS, { eyes: drop > 0 ? 'happy' : 'look', mouth: drop > 0 ? 'smile' : 'wobble', ears: drop > 0 ? 1 : .6, tail: drop > 0 ? .8 : .5, hug: lt < 3.4 ? 1 : .2, flip: lt >= 4.6, lean: lt < 3.4 ? .15 : 0,
      dy: bounce - (walking ? .15 * Math.abs(Math.sin(lt * 8)) : 0), sq: lt < 3.4 ? .08 : 0 });
    if (lt < 3.4 && lt > .3) sack(x + 60, IN.floor - 95, .55, .2);
    camEnd();
  }
  // 20 (135–145): close: Jiw sips the warm milk; warmth runs down to the tip of his tail, which fluffs up big
  function s20(t, lt) {
    camF(IN.cushion + 40, kf(lt, [[0, 2.3], [10, 2.0]]), .92);
    room(t, { sack: [IN.door - 150, IN.floor + 5, .8, 0] });
    const sip = Math.sin(Math.PI * seg(lt, .6, 3)), warm = ease(seg(lt, 2.5, 7)), fluff = ease(seg(lt, 5, 8.5));
    squirrel(IN.cushion, IN.floor - 30, SS, { eyes: lt > 2 ? 'closed' : 'dot', mouth: 'smile', blush: .6 * warm, ears: .6 + .4 * warm, tail: lerp(.3, 1, fluff), hug: 1, cup: true, flip: true, lean: -.1 * sip, lookY: -.3 });
    if (warm > .01 && warm < 1) glow(IN.cushion + 20, lerp(1350, 1620, warm), 120, '#FFB45A', .5 * Math.sin(Math.PI * warm));
    blanket(IN.cushion, IN.floor - 30, SS);
    camEnd();
  }
  // 21 (145–155): Ta-Hook rocks slowly and hums; notes drift up, the fire crackles
  function s21(t, lt) {
    camF(950, .68, .86);
    const rock = .05 * Math.sin(lt * 1.6);
    room(t, { rock, sparks: true, sack: [IN.door - 150, IN.floor + 5, .8, 0] });
    push(); translate(IN.chair, IN.floor); rotate(rock); translate(-IN.chair, -IN.floor);
    sitOwl({ eyes: 'closed', mouth: Math.sin(lt * 2) > 0 ? 'o' : 'smile', wingL: .1, wingR: .1, emote: 'music', emoteAge: lt });
    pop();
    squirrel(IN.cushion, IN.floor - 30, SS, { eyes: 'sleepy', mouth: 'smile', ears: .7, tail: 1, hug: 1, cup: true, flip: true });
    blanket(IN.cushion, IN.floor - 30, SS);
    camEnd();
  }
  // 22 (155–165): Jiw's eyelids get heavy; he curls up under his own fluffy tail and sleeps
  function s22(t, lt) {
    camF(IN.cushion, 1.9, .9);
    room(t, { sack: [IN.door - 150, IN.floor + 5, .8, 0] });
    const c = ease(seg(lt, 3.5, 6.5));
    squirrel(IN.cushion, IN.floor - 30, SS, { eyes: lt < 2 ? 'sleepy' : 'closed', mouth: 'smile', squint: lt < 3.5 ? .3 + .3 * Math.sin(lt * 2) : 0, ears: .6, tail: 1, curl: c, hug: 1 - c, cup: c < .3, flip: true, emote: c > .8 ? 'zzz' : null, emoteAge: lt - 6.5 });
    blanket(IN.cushion, IN.floor - 30, SS, 1, c);
    camEnd();
  }
  // 23 (165–180): Ta-Hook tucks the blanket up to Jiw's chin, turns to the window; we pull back outside: the window still glows, dawn is coming
  function s23(t, lt) {
    if (lt < 6.5) {
      camF(900, 1.15, .86);
      room(t, { sack: [IN.door - 150, IN.floor + 5, .8, 0], dawn: .3 * seg(lt, 3, 6.5) });
      const tuck = Math.sin(Math.PI * seg(lt, .4, 2.6)), turn = ease(seg(lt, 3, 4.2));
      owl(IN.cushion + 230, IN.floor, OS, { eyes: 'happy', mouth: 'smile', blush: .4, lean: -.18 * tuck, wingL: .2 + .9 * tuck, wingR: .1, lookX: lerp(-1, -.8, turn), lookY: lerp(.6, -1, turn) });
      squirrel(IN.cushion, IN.floor - 30, SS, { eyes: 'closed', mouth: 'smile', ears: .6, tail: 1, curl: 1, flip: true });
      blanket(IN.cushion, IN.floor - 30, SS, 1, 1.2);
      camEnd();
      if (lt > 5.6) flash(seg(lt, 5.6, 6.5), PAL.paper);
    } else {
      const k = ease(seg(lt, 6.5, 13));
      camBegin(lerp(EX.win[0], 540, k), lerp(EX.win[1], 1350, k), lerp(2.4, .78, k));
      exterior(t, { dawn: seg(lt, 8, 14), winLight: 1, winOwl: 1, curtain: 1 });
      camEnd();
      if (lt < 7.4) flash(1 - seg(lt, 6.5, 7.4), PAL.paper);
      if (lt > 13.4) flash(seg(lt, 13.4, 15), PAL.paper);
    }
  }

  window.TAHOOK_SHOTS = [[0, s1], [8, s2], [14, s3], [21, s4], [27, s5], [35, s6], [40, s7], [45, s8], [53, s9], [58, s10], [66, s11], [73, s12], [80, s13], [92, s14], [98, s15], [104, s16], [108, s17], [118, s18], [128, s19], [135, s20], [145, s21], [155, s22], [165, s23]];
  // every frame first sets who is talking (tahook_dialogue.js), so the mouths flap with the lines
  shots(window.TAHOOK_SHOTS.map(([t0, f]) => [t0, (t, lt, d) => { if (typeof setTalk === 'function') setTalk(t); return f(t, lt, d); }]));
})();
