// sh_board.js: the vertical (1080x1920) storyboard for "เงาใจดี": one key composition per shot, timed to sh_dialogue.js.
// The cast (nil, glare, glareSwarm, namwan, namwanBed, nightLight, sparkleStream) is in shadow.js.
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
  const veil = (col, op, key = 'veil') => { boilSeed(key); flatW(R(-600, -600, W + 1200, H + 1200), col, op); };

  // ---------- the bedroom ----------
  const WALL = '#2B3156', FLOORC = '#3A3352', FY = 1560, WOOD = '#6A4C3C';
  const BED = { x: 560, y: 1640, w: 760 };
  function room(key, t, o = {}) {
    const L = clamp(o.lit || 0);   // how much the glare lights the room
    boilSeed(key + ' wall'); flatW(R(-600, -600, W + 1200, FY + 604), mixCol(WALL, '#C8C2B8', L * .7));
    // the window: the moon, stars, the town's dark rooftops
    const wx = 640, wy = 300, ww = 300, wh = 380;
    boilSeed(key + ' window'); flatW(R(wx, wy, ww, wh), mixCol('#1A2148', '#9AA6C8', L * .5));
    glow(wx + ww * .72, wy + wh * .28, 90, '#FFF1C0', .5); paint(ellPts(wx + ww * .72, wy + wh * .28, 30, 30, 14), { wash: '#F6E8B8', ink: null });
    for (let i = 0; i < 5; i++) paint(starPts(wx + 30 + hash(i * 3.3) * (ww - 60), wy + 30 + hash(i * 7.1) * wh * .5, 5, .4, 4), { wash: '#F7F1D8', ink: null });
    flatW([[wx, wy + wh], [wx, wy + wh * .78], [wx + 70, wy + wh * .7], [wx + 120, wy + wh * .78], [wx + 190, wy + wh * .66], [wx + 260, wy + wh * .76], [wx + ww, wy + wh * .72], [wx + ww, wy + wh]], '#141833');
    if (o.windowLight) { glow(wx + ww / 2, wy + wh / 2, 320 * o.windowLight, '#FFF6D0', .9 * o.windowLight); }
    paint(R(wx, wy, ww, wh), { ink: INKB, sw: .6, br: 'sketch' });
    pen([[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], .5); pen([[wx, wy + wh / 2], [wx + ww, wy + wh / 2]], .5);
    for (const sd of [-1, 1]) { boilSeed(key + ' curtain' + sd); const cx = sd < 0 ? wx - 40 : wx + ww - 50; wc([[cx, wy - 40], [cx + 90, wy - 40], [cx + 80 + sd * 10, wy + wh + 60], [cx + 10, wy + wh + 60]], mixCol('#6A5A9A', '#D8D0E8', L * .5), { sw: .5, bleed: .04, base: .3 }); }
    pen([[wx - 70, wy - 40], [wx + ww + 70, wy - 40]], .7, WOOD, 0);
    // the wardrobe on the left, a shelf with toys, a rug
    boilSeed(key + ' wardrobe'); wc(R(-60, 760, 300, FY - 760), mixCol(WOOD, '#C8A888', L * .5), { sw: .6, bleed: .04 });
    pen([[90, 790], [90, FY - 30]], .5); for (const kx of [70, 110]) paint(ellPts(kx, 1150, 7, 7, 8), { wash: '#D9B46A', ink: INKB, sw: .3 });
    boilSeed(key + ' shelf'); wc(R(330, 820, 220, 22), WOOD, { sw: .45, bleed: .04 });
    wc(ellPts(380, 790, 26, 30, 10), '#E27A8E', { sw: .4, base: .3 }); wc(R(430, 770, 40, 50), '#6FA8D8', { sw: .4, base: .3 }); wc(ellPts(505, 795, 22, 25, 10), '#F2C94C', { sw: .4, base: .3 });
    boilSeed(key + ' floor'); flatW(R(-600, FY, W + 1200, 900), mixCol(FLOORC, '#B8A898', L * .6)); pen([[-600, FY], [W + 600, FY]], .5);
    boilSeed(key + ' rug'); wc(ellPts(560, FY + 220, 380, 70, 24), mixCol('#7A5A8A', '#E8D8E8', L * .4), { sw: .45, bleed: .04, base: .3 });
    if (o.dark !== false) veil('#0A0C24', 90 * (1 - L), key + ' night');
    if (L > .02) veil('#FFF8E0', 70 * L, key + ' lit');
  }
  const bed = (key, t, o = {}) => namwanBed(key, BED.x, BED.y, BED.w, { t, ...o });
  const HEAD = { x: BED.x - BED.w / 2 + .17 * BED.w, y: BED.y - .32 * BED.w - .13 * BED.w };   // Namwan's face on the pillow
  const sparks = (key, x, y, t, k, n = 16) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + hash(i) * .5, r = k * (120 + 260 * hash(i * 2.3)); boilSeed(key + i); paint(starPts(x + Math.cos(a) * r, y + Math.sin(a) * r, 30 * (1 - k * .5), .3, 4), { wash: i % 3 ? '#FFF6CF' : '#FFE27A', ink: null }); } };
  const castShadow = (key, x, y, h, op = 150) => { boilSeed(key); paint([[x - .25 * h, y], [x - .3 * h, y - .6 * h], [x - .15 * h, y - h], [x + .15 * h, y - h], [x + .3 * h, y - .6 * h], [x + .25 * h, y]], { wash: NILCOL.body, washOp: op, ink: NILCOL.edge, sw: .4 }); paint(starPts(x - .07 * h, y - .82 * h, .05 * h, .35, 4), { wash: NILCOL.eye, ink: null }); paint(starPts(x + .07 * h, y - .82 * h, .05 * h, .35, 4), { wash: NILCOL.eye, ink: null }); };
  function town(key, t, o = {}) {   // the ending: the night town, little warm night-lights in every window
    boilSeed(key + ' sky'); const st = ['#141A40', '#232B5E', '#3A4478']; for (let i = 0; i < 20; i++) flatW(R(-600, -600 + i * 160, W + 1200, 164), mixCol(st[Math.min(1, Math.floor(i / 10))], st[Math.min(2, Math.floor(i / 10) + 1)], (i % 10) / 10));
    glow(820, 320, 220, '#FFF1C0', .5); paint(ellPts(820, 320, 60, 60, 18), { wash: '#F6E8B8', ink: INKB, sw: .4 });
    for (let i = 0; i < 40; i++) { boilSeed(key + 's' + i); paint(starPts(-300 + hash(i * 3.1) * (W + 600), -200 + hash(i * 7.7) * 900, 4 + 5 * hash(i), .4, 4), { wash: '#F7F1D8', ink: null }); }
    const houses = [[120, 1500, 230], [430, 1560, 260], [760, 1480, 240], [1010, 1550, 220]];
    houses.forEach(([hx, gy, s], i) => {
      boilSeed(key + ' house' + i);
      wc(R(hx - s * .5, gy - s * .8, s, s * .8), ['#5A5A8A', '#6A5A7A', '#4E6A8A', '#6A6A8A'][i], { sw: .5, bleed: .04, base: .25 });
      wc([[hx - s * .6, gy - s * .8], [hx, gy - s * 1.3], [hx + s * .6, gy - s * .8]], '#7A4A5A', { sw: .5, bleed: .04, base: .25 });
      glow(hx, gy - s * .45, s * .5, '#FFD98A', .6); flatW(R(hx - s * .18, gy - s * .6, s * .36, s * .3), '#FFE7A8'); paint(R(hx - s * .18, gy - s * .6, s * .36, s * .3), { ink: INKB, sw: .4, br: 'sketch' });
      castShadow(key + ' g' + i, hx + s * .32, gy - s * .8, s * .5 * (1 + .05 * Math.sin(t * 2 + i)), 200);
    });
    boilSeed(key + ' ground'); flatW(R(-600, 1500, W + 1200, 900), '#1E2240');
  }

  // ---------- shots (times follow src/scenes/sh_dialogue.js) ----------
  const S = [];
  const AT = id => DIALOGUE.find(d => d.id === id).at;
  const shot = (t0, f, o = {}) => S.push([t0, f, o]);

  // 1 the house lights go out; in the dark corner, two star eyes open (title)
  shot(0, (t, lt) => { room('r1', t); bed('b1', t, { eyes: 'closed' }); const k = ease(clamp((lt - 3) / 3)); nil('n1', 140, 1500, 420 * (.4 + .6 * k), { t, eyes: k > .5 ? 'star' : 'closed', mouth: 'smile' }); }, { push: .05 });
  // 2 Nil, dark as night, star-eyed, tucks the darkness round the children
  shot(AT('02') - .5, (t, lt) => { room('r2', t); nil('n2', 860, 1520, 560, { t, eyes: 'happy', mouth: 'smile', lean: -.35, cape: .4 }); bed('b2', t, { eyes: 'closed' }); }, { cx: 560, cy: 1200, zoom: 1.25, push: .04 });
  // 3 but that night, a flash at the window: "Glare"
  shot(AT('03') - .5, (t, lt, d) => { const k = ease(clamp(lt / d * 1.5)); room('r3', t, { lit: .25 * k, windowLight: k }); bed('b3', t, { eyes: 'closed' }); nil('n3', 140, 1500, 380, { t, eyes: 'star', mouth: 'o', lookX: 1 }); glare('g3', 790, 490, 40 + 20 * k, { t, mood: 'sly' }); }, { push: .05 });
  // 4 "Ha ha ha! Children's sparkle is my food!" - he whirls round the room
  shot(AT('04') - .5, (t, lt) => { room('r4', t, { lit: .35 }); const a = lt * 1.6; glare('g4', 540 + Math.cos(a) * 220, 900 + Math.sin(a) * 160, 110, { t, mood: 'laugh' }); }, { push: .04 });
  // 5 he dives at Namwan and sucks the rainbow sparkles out of her
  shot(AT('05') - .5, (t, lt) => { room('r5', t, { lit: .4 }); const gx = 620, gy = 1000; bed('b5', t, { eyes: 'sleepy', mouth: 'wobble', pale: clamp(lt / 5), drain: [gx, gy] }); glare('g5', gx, gy, 80 + 6 * lt, { t, mood: 'sly' }); }, { cx: 520, cy: 1150, zoom: 1.2, push: .05 });
  // 6 "Mm... so bright... why am I so tired..."
  shot(AT('06') - .5, (t, lt) => { room('r6', t, { lit: .4 }); bed('b6', t, { eyes: 'sleepy', mouth: 'wobble', pale: .7, drain: [700, 900] }); }, { cx: HEAD.x + 180, cy: HEAD.y + 40, zoom: 2.2, push: .05 });
  // 7 "STOP! Don't you touch this child!"
  shot(AT('07') - .5, (t, lt, d) => { room('r7', t, { lit: .3 }); const k = ease(clamp(lt / .8)); nil('n7', lerp(-200, 420, k), 1450, 620, { t, eyes: 'stern', mouth: 'open', cape: k, lean: .3 * (1 - k) }); }, { push: .05, shake: 1 });
  // 8 Nil spreads his cloak in the way; Glare smashes into it - BOOM! sparks everywhere
  shot(AT('08') - .5, (t, lt, d) => { room('r8', t, { lit: .45 }); const hit = AT('08') - .5 + 2.2 - (AT('08') - .5), k = clamp((lt - 2.2) / 1.6);
    nil('n8', 360, 1500, 560, { t, eyes: 'stern', mouth: 'flat', cape: 1 });
    glare('g8', lt < 2.2 ? lerp(1100, 720, lt / 2.2) : 720 + 60 * k, lt < 2.2 ? lerp(500, 900, lt / 2.2) : 900 - 40 * k, 90, { t, mood: 'angry' });
    if (lt > 2.2) { sparks('sp8', 620, 950, t, ease(k)); if (lt < 2.6) flash(1 - (lt - 2.2) / .4, '#FFFFFF'); } }, { push: .03, shakeAt: 2.2 });
  // 9 "You're only a shadow! Where there's light, shadows have to hide!"
  shot(AT('09') - .5, (t, lt) => { room('r9', t, { lit: .5 }); glare('g9', 540, 820, 170, { t, mood: 'angry', power: .3 }); }, { push: .07 });
  // 10 beams - zing! zing! - Nil rolls aside, then spreads into a wall of dark
  shot(AT('10') - .5, (t, lt, d) => { room('r10', t, { lit: .5 }); const k = lt / d, sp = k > .6 ? ease(clamp((k - .6) / .25)) : 0;
    const nx = k < .6 ? 400 + Math.sin(lt * 5) * 160 : 520; nil('n10', nx, 1500, 460, { t, eyes: 'stern', mouth: 'flat', spin: k < .6 ? 1 : 0, spread: sp, lean: k < .6 ? Math.sin(lt * 5) * .5 : 0 });
    glare('g10', 820, 520, 80, { t, mood: 'angry', beam: frac(lt * 1.4) < .5 ? [nx - 820 + Math.sin(lt * 9) * 120, 700] : null }); }, { push: .03, shake: .5 });
  // 11 Glare splits into a hundred little fire-orbs, flying into every corner
  shot(AT('11') - .5, (t, lt) => { room('r11', t, { lit: .45 }); glareSwarm('sw11', 540, 980, 420, 22, t, { s: 20 }); bed('b11', t, { eyes: 'sleepy', mouth: 'flat', pale: .6 }); }, { push: .04 });
  // 12 "Wherever you shine, I'll be right there"
  shot(AT('12') - .5, (t, lt) => { room('r12', t, { lit: .3 }); glareSwarm('sw12', 540, 700, 600, 12, t, { s: 14 }); nil('n12', 540, 1700, 900, { t, eyes: 'star', mouth: 'smile' }); }, { cx: 540, cy: 1000, zoom: 1.15, push: .05 });
  // 13 wherever an orb dives, Nil's shadow stretches after it: by the wardrobe, under the bed, behind the bunny
  shot(AT('13') - .5, (t, lt, d) => { room('r13', t, { lit: .5 }); bed('b13', t, { eyes: 'closed', pale: .6 });
    const spots = [[120, 1520, 420], [560, 1700, 260], [880, 1480, 380], [430, 860, 160]];
    spots.forEach(([x, y, h], i) => { const k = ease(clamp((lt / d) * 4 - i)); if (k > 0) castShadow('cs13' + i, x, y, h * k, 235); });
    glareSwarm('sw13', 560, 900, 480, 16, t, { s: 16 }); }, { push: .04 });
  // 14 "Then I'll shine even brighter! So bright you'll have nowhere to hide!"
  shot(AT('14') - .5, (t, lt, d) => { room('r14', t, { lit: .5 }); const k = ease(clamp(lt / d)); glareSwarm('sw14', 540, 900, 500 * (1 - k) + 40, Math.round(16 * (1 - k)) + 1, t, { s: 16 }); glare('g14', 540, 900, 80 + 80 * k, { t, mood: 'angry', power: .4 * k }); }, { push: .05, shake: .4 });
  // 15 he blazes until the room is white... but how strange
  shot(AT('15') - .5, (t, lt, d) => { const k = ease(clamp(lt / (d * .6))); room('r15', t, { lit: .5 + .5 * k }); glare('g15', 540, 760, 120, { t, mood: 'angry', power: k }); veil('#FFFFFF', 140 * k * (1 - .5 * clamp((lt - d * .7) / (d * .3))), 'w15'); }, { push: .05, shake: .6 });
  // 16 the brighter Glare blazes, the bigger Nil's shadow grows - till it fills the wall
  shot(AT('16') - .5, (t, lt, d) => { room('r16', t, { lit: .85 }); const k = ease(clamp(lt / d)); nil('n16', 540, 1600, 600 + 900 * k, { t, eyes: 'star', mouth: 'smile', cape: .5 + .5 * k }); glare('g16', 540, 1400, 70, { t, mood: 'angry', power: 1, lookX: 0 }); }, { cx: 540, cy: 900, zoom: 1, push: -.05 });
  // 17 "Have you forgotten? Wherever there is light, there is always a shadow"
  shot(AT('17') - .5, (t, lt) => { room('r17', t, { lit: .7 }); nil('n17', 540, 2000, 1400, { t, eyes: 'happy', mouth: 'smile' }); }, { cx: 540, cy: 900, push: .05 });
  // 18 Nil folds the shadow round Glare; the light dims, and the rainbow sparkles fly home to Namwan
  shot(AT('18') - .5, (t, lt, d) => { const k = ease(clamp(lt / d)); room('r18', t, { lit: .5 * (1 - k) });
    glare('g18', 760, 880, 70 * (1 - .5 * k), { t, mood: 'sorry', dim: k }); nil('n18', 760, 1180, 520, { t, eyes: 'closed', mouth: 'smile', wrap: k, wrapAt: [0, -300] });
    bed('b18', t, { eyes: 'closed', mouth: 'smile', pale: .7 * (1 - k), sparkles: k }); sparkleStream('home18', 760, 880, HEAD.x, HEAD.y, t, 1.2, 18); }, { push: .04 });
  // 19 "Let me go... I only wanted to shine like children's smiles..."
  shot(AT('19') - .5, (t, lt) => { room('r19', t); nil('n19', 540, 1500, 700, { t, eyes: 'star', mouth: 'smile', cape: .6 }); glare('g19', 540, 1000, 70, { t, mood: 'sorry', dim: .3 }); }, { cx: 540, cy: 1050, zoom: 1.3, push: .05 });
  // 20 "Sparkle can't be stolen. But if you shine for them, they'll smile for you"
  shot(AT('20') - .5, (t, lt) => { room('r20', t); nil('n20', 420, 1500, 620, { t, eyes: 'happy', mouth: 'smile', lean: .3 }); glare('g20', 760, 1000, 60, { t, mood: 'cute' }); }, { push: .05 });
  // 21 that night, Glare became a little lamp by the bed, shining softly for Namwan
  shot(AT('21') - .5, (t, lt) => { room('r21', t, { lit: .15 }); bed('b21', t, { eyes: 'closed', mouth: 'smile' }); boilSeed('nl21'); glow(1010, 1350, 300, '#FFE7A8', .5); nightLight('nl21', 1010, 1560, 150, { t }); }, { push: .05 });
  // 22 "Good night, little light... good night, kind shadow"
  shot(AT('22') - .5, (t, lt) => { room('r22', t, { lit: .15 }); glow(HEAD.x + 120, HEAD.y, 260, '#FFE7A8', .4); bed('b22', t, { eyes: 'happy', mouth: 'smile', blush: 1 }); nightLight('nl22', 1010, 1560, 150, { t }); nil('n22', 800, 1280, 380, { t, eyes: 'happy', mouth: 'smile', lean: -.3 }); }, { cx: 520, cy: 1250, zoom: 1.4, push: .04 });
  // 23 from then on, light and shadow watch over the children together
  shot(AT('23') - .5, (t, lt) => { room('r23', t, { lit: .1 }); bed('b23', t, { eyes: 'closed', mouth: 'smile' }); glow(1010, 1350, 300, '#FFE7A8', .45); nightLight('nl23', 1010, 1560, 150, { t }); nil('n23', 140, 1500, 460, { t, eyes: 'star', mouth: 'smile' }); }, { cx: 540, cy: 960, zoom: .95, push: -.05 });
  // 24 the ending song: the whole town at night, a little light and a kind shadow at every window
  shot(AT('23') + DIALOGUE[DIALOGUE.length - 1].max + 1.5, (t, lt) => { town('t24', t); }, { push: .05, end: true });

  // every shot: who's talking, the camera (a framing per shot + a slow push-in + shake on impacts), a short dip in, a fade out at the very end
  shots(S.map(([t0, f, o], i) => [t0, (t, lt, d) => {
    if (typeof setTalk === 'function') setTalk(t);
    let sh = o.shake || 0; if (o.shakeAt != null) sh = Math.max(0, 1 - Math.abs(lt - o.shakeAt - .25) / .5);
    const jx = sh * 14 * Math.sin(t * 53), jy = sh * 10 * Math.cos(t * 47);
    camBegin((o.cx ?? W / 2) + jx, (o.cy ?? H / 2) + (o.panY || 0) * lt / d + jy, (o.zoom ?? 1) * (1 + (o.push ?? .035) * lt / d));
    f(t, lt, d);
    camEnd();
    if (o.dip !== false && t0 > 0) { const k = 1 - lt / .35; if (k > 0) flash(ease(k), o.dipCol || '#0A0C1A'); }
    if (t0 === 0) { const k = 1 - lt / 1.2; if (k > 0) flash(ease(k), '#0A0C1A'); }
    if (o.end) flash(ease(seg(lt, d - 1.6, d - .2)), '#0A0C1A');
  }]));
})();
