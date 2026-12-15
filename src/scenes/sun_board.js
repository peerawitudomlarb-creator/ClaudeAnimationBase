// sun_board.js: the vertical (1080x1920) storyboard for "ตะวันกับโลกน้อย": one key composition per shot, timed to sun_dialogue.js.
// The cast (sunChar, earthChar, comet, littleMoon) is in sun.js (littleMoon uses moonChar from moon.js).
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
  const veil = (col, op, key = 'veil') => { boilSeed(key); flatW(R(-600, -600, W + 1200, H + 1200), col, op); };

  // ---------- space ----------
  const SPACE = ['#0F1330', '#1A2050', '#262C66'];
  function space(key, o = {}) {
    const st = o.stops || SPACE, n = 24, y0 = -700, h = (H + 1400) / n;
    boilSeed(key + ' sky');
    for (let i = 0; i < n; i++) { const k = i / (n - 1) * (st.length - 1), j = Math.min(st.length - 2, Math.floor(k)); flatW(R(-700, y0 + i * h - 2, W + 1400, h + 4), mixCol(st[j], st[j + 1], k - j)); }
    blot(R(-700, -700, W + 1400, 900), st[0], 60, .3);
    for (let i = 0; i < (o.n ?? 70); i++) {
      const x = -500 + hash(i * 3.1 + 2) * (W + 1000), y = -500 + hash(i * 7.7 + 5) * (H + 1000), tw = .55 + .45 * Math.sin(T * (1 + hash(i) * 2) + i);
      boilSeed(key + 's' + i); paint(starPts(x, y, (3 + 7 * hash(i * 1.3)) * tw, .4, 4), { wash: '#F7F1D8', ink: null });
    }
    if (o.dust) { boilSeed(key + ' dust'); soft(ellPts(W * .3, H * .4, 520, 260, 16, 0, -.4), '#4A4A8A', 50); soft(ellPts(W * .8, H * .75, 420, 200, 16, 0, .3), '#5A3E7A', 40); }
  }
  const sunGlow = (x, y, r, a = .7) => { boilSeed('sunglow'); glow(x, y, r, SUNCOL.glow, a); };
  const sparkles = (key, x, y, w, h, n, t, col = '#FFE9A0') => { for (let i = 0; i < n; i++) { const f = frac(hash(i * 2.7) + t * .3); boilSeed(key + i); paint(starPts(x + hash(i * 5.1) * w, y + f * h, 7 * (1 - f) + 2, .4, 4), { wash: col, ink: null }); } };
  const birds = (key, x, y, s, t, n = 3) => { for (let i = 0; i < n; i++) { const bx = x + i * s * 1.6, by = y + Math.sin(t * 2 + i) * s * .4, f = Math.sin(t * 9 + i) * .4 * s; boilSeed(key + i); pen([[bx - s, by - f], [bx, by], [bx + s, by - f]], .5, INKB, .5); } };
  const zzz = (key, x, y, s, t) => { for (let i = 0; i < 3; i++) { const p = frac(t * .4 + i / 3); letter('z', x + p * s * 1.5, y - p * s * 2.5, s * (.6 + .4 * p), '#EDE6F2', { ink: false, alpha: .8 * (1 - p), screen: false, font: `${Math.round(s * (.6 + .4 * p))}px Mali, sans-serif` }); } };
  const beam = (pts, w, col, op = 150) => paint(ribbon(pts, w, w), { wash: col, washOp: op, ink: null });
  function orbit(key, cx, cy, rx, ry, op = 140) { boilSeed(key); for (let i = 0; i < 48; i += 2) { const a0 = i / 48 * TAU, a1 = (i + 1) / 48 * TAU; beam([[cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry], [cx + Math.cos(a1) * rx, cy + Math.sin(a1) * ry]], 5, '#F6E2A0', 120); } }

  // ---------- shots (times follow src/scenes/sun_dialogue.js) ----------
  const S = [];
  const AT = id => DIALOGUE.find(d => d.id === id).at;
  const shot = (t0, f, o = {}) => S.push([t0, f, o]);

  // 1 deep, wide space; one light brighter than all the rest wakes up (title)
  shot(0, (t, lt, d) => { space('sp1', { dust: true }); const k = ease(clamp(lt / 5)); sunGlow(540, 1250, 900 * k + 100, .4 + .5 * k); sunChar('sun1', 540, 1250, 120 + 90 * k, { t, eyes: lt < 3 ? 'closed' : 'happy', mouth: 'smile', calm: 1 - k }); }, { push: .06 });
  // 2 not far away: a little blue-green star, spinning
  shot(AT('02') - .5, (t, lt) => { space('sp2'); sunGlow(40, 1620, 900, .8); sunChar('sun2', 40, 1620, 300, { t, eyes: 'happy', mouth: 'smile' }); earthChar('e2', 660, 760, 170, { t, eyes: 'big', mouth: 'smile', arms: 'wave', lookX: -1, lookY: 1 }); }, { push: .05 });
  // 3 close on Little Earth: seas, forests, little creatures everywhere
  shot(AT('03') - .5, (t, lt) => { space('sp3'); sunGlow(-200, 600, 900, .6); earthChar('e3', 540, 1000, 360, { t, eyes: 'happy', mouth: 'smile', arms: 'down', spin: t * .3 }); birds('b3', 230, 560, 22, t); birds('b3b', 700, 640, 16, t + 1, 2); }, { push: .05 });
  // 4 "your light makes the flowers bloom: thank you!"
  shot(AT('04') - .5, (t, lt) => { space('sp4'); sunGlow(540, 150, 900, .8); sunChar('sun4', 540, 170, 230, { t, eyes: 'happy', mouth: 'smile' }); sparkles('k4', 200, 420, 680, 700, 18, t); earthChar('e4', 540, 1250, 230, { t, eyes: 'happy', mouth: 'open', arms: 'up', hop: 1, blush: .9 }); }, { push: .04 });
  // 5 the sun laughs: "my pleasure"
  shot(AT('05') - .5, (t, lt) => { space('sp5'); sunGlow(540, 900, 1100, .8); sunChar('sun5', 540, 900, 280, { t, eyes: 'happy', mouth: 'laugh', laugh: 1 }); }, { push: .06 });
  // 6 every time she turns, half of her goes dark and cold
  shot(AT('06') - .5, (t, lt, d) => { space('sp6'); sunGlow(-300, 960, 1000, .7); earthChar('e6', 600, 960, 300, { t, eyes: 'big', mouth: lt / d > .6 ? 'wobble' : 'smile', arms: lt / d > .6 ? 'hug' : 'down', night: lerp(.05, .5, ease(clamp(lt / d * 1.4))), spin: t * .5, lookX: -1 }); }, { push: .05 });
  // 7 "where did you go... why leave me in the dark?"
  shot(AT('07') - .5, (t, lt) => { space('sp7', { stops: ['#0B0E24', '#141A40', '#1C2252'] }); earthChar('e7', 540, 1000, 320, { t, eyes: 'sad', mouth: 'wobble', arms: 'hug', night: .5, shiver: true, blush: .3 }); veil('#3A5A9A', 25, 'c7'); }, { cy: 1000, zoom: 1.05, push: .05 });
  // 8 one night, a rascal comet streaks past
  shot(AT('08') - .5, (t, lt, d) => { space('sp8'); earthChar('e8', 260, 1500, 120, { t, eyes: 'big', mouth: 'o', arms: 'down', night: .5, lookX: 1, lookY: -1 }); const k = clamp(lt / d); comet('c8', lerp(1200, 520, ease(k)), lerp(150, 800, ease(k)), 110, { t, eyes: 'big', mouth: 'grin', dir: -Math.PI * .25 }); }, { push: .03 });
  // 9 "if the sun really loved you, why doesn't he come closer? watch me!"
  shot(AT('09') - .5, (t, lt) => { space('sp9'); earthChar('e9', 830, 1450, 150, { t, eyes: 'sad', mouth: 'flat', arms: 'hug', night: .5, lookX: -1, lookY: -1 }); comet('c9', 470, 820, 170, { t, eyes: 'wink', mouth: 'smirk', dir: Math.PI * .1 }); }, { push: .05 });
  // 10 he dives at the sun: the closer he gets, the more his icy tail melts
  shot(AT('10') - .5, (t, lt, d) => { space('sp10'); sunGlow(540, 220, 1200, .9); sunChar('sun10', 540, 230, 280, { t, eyes: 'soft', mouth: 'o' }); const k = ease(clamp(lt / d)); comet('c10', lerp(760, 560, k), lerp(1550, 760, k), 120, { t, eyes: 'big', mouth: 'grin', dir: Math.PI * .6, tail: 1 - .8 * k, steam: k }); }, { push: .03 });
  // 11 "ow ow, hot hot hot! my tail's all gone! I'm off!"
  shot(AT('11') - .5, (t, lt, d) => { space('sp11'); sunGlow(200, -100, 1200, .9); const k = clamp(lt / d); comet('c11', lerp(520, 980, ease(k)), lerp(800, 1250, ease(k)), 170, { t, eyes: 'squeeze', mouth: 'wail', dir: -Math.PI * .8, tail: .2, steam: 1 }); }, { push: .04 });
  // 12 "I want to be closer to you... why are you so far away?"
  shot(AT('12') - .5, (t, lt) => { space('sp12'); sunGlow(150, 250, 700, .6); sunChar('sun12', 150, 250, 90, { t, eyes: 'soft', mouth: 'flat' }); earthChar('e12', 620, 1250, 250, { t, eyes: 'teary', mouth: 'frown', arms: 'reach', lookX: -1, lookY: -1, blush: .4 }); }, { push: .05 });
  // 13 the sun is still for a moment
  shot(AT('13') - .5, (t, lt) => { space('sp13'); sunGlow(540, 960, 900, .55); sunChar('sun13', 540, 960, 300, { t, eyes: 'closed', mouth: 'flat', calm: 1, blush: .3 }); }, { push: .05 });
  // 14 "closer: your seas would boil. further: you'd freeze to ice"
  shot(AT('14') - .5, (t, lt, d) => {
    space('sp14'); sunGlow(540, 170, 900, .8); sunChar('sun14', 540, 190, 150, { t, eyes: 'soft', mouth: 'o' });
    const k = lt / d;
    boilSeed('hot14'); glow(540, 620, 260, '#FF8A3A', .5);
    earthChar('d14a', 540, 620, 120, { t, eyes: 'squeeze', mouth: 'wail', arms: 'up', blush: 1 });
    for (let i = 0; i < 4; i++) soft(ellPts(470 + i * 45, 470 - 30 * Math.sin(t * 3 + i), 30, 22, 10), '#E9EEF2', 130);
    earthChar('d14b', 540, 1040, 120, { t, eyes: 'big', mouth: 'smile', arms: 'down' }); veil('#1A2050', 0, 'n');
    earthChar('d14c', 540, 1540, 120, { t, eyes: 'squeeze', mouth: 'wobble', arms: 'hug', shiver: true });
    boilSeed('ice14'); paint(ellPts(540, 1540, 124, 124, 24), { fill: '#E4F2FB', fillOp: 120 * clamp(k * 2 - .6), bleed: .05, ink: null });
  }, { push: .02 });
  // 15 "so I stay right here: just the right distance, so you're warm"
  shot(AT('15') - .5, (t, lt) => { space('sp15'); sunGlow(80, 420, 1000, .8); sunChar('sun15', 80, 420, 260, { t, eyes: 'soft', mouth: 'smile', calm: .3 }); boilSeed('warm15'); glow(640, 1220, 420, '#FFD99A', .45); earthChar('e15', 640, 1220, 250, { t, eyes: 'big', mouth: 'o', arms: 'down', lookX: -1, lookY: -1 }); }, { push: .05 });
  // 16 "and at night... why do you leave me?"
  shot(AT('16') - .5, (t, lt) => { space('sp16', { stops: ['#0B0E24', '#141A40', '#1C2252'] }); earthChar('e16', 540, 1000, 300, { t, eyes: 'sad', mouth: 'flat', arms: 'hug', night: .5, blush: .3 }); }, { push: .05 });
  // 17 "I never go anywhere. Night is when you turn your back to rest; on your other side, I'm still shining"
  shot(AT('17') - .5, (t, lt) => {
    space('sp17'); sunGlow(-60, 960, 1100, .9); sunChar('sun17', -60, 960, 330, { t, eyes: 'soft', mouth: 'smile' });
    for (let i = 0; i < 5; i++) { boilSeed('beam' + i); beam([[300, 700 + i * 130], [560, 760 + i * 100]], 5, '#F6E2A0', 120); }
    earthChar('e17', 760, 960, 200, { t, eyes: 'big', mouth: 'o', arms: 'down', night: .5, spin: t * .4, lookX: -1 });
  }, { push: .04 });
  // 18 she turns slowly: on one side children sleep, on the other they play in the sun
  shot(AT('18') - .5, (t, lt) => {
    space('sp18'); sunGlow(-300, 900, 1000, .8);
    earthChar('e18', 540, 1150, 400, { t, eyes: 'closed', mouth: 'smile', arms: 'down', night: .5, spin: t * .35, blush: .5 });
    kid('k18', 330, 770, 46, { run: t * 1.4, shirt: '#E2B347' }); kid('k18b', 230, 830, 40, { run: t * 1.4 + .3, girl: true, shirt: '#E27A8E', flip: true });
    zzz('z18', 760, 760, 46, t); zzz('z18b', 850, 880, 34, t + .8);
  }, { cy: 1050, push: .04 });
  // 19 and at night, the moon catches the sun's light and lights her way
  shot(AT('19') - .5, (t, lt) => {
    space('sp19', { stops: ['#0B0E24', '#141A40', '#1C2252'] }); sunGlow(-200, -100, 800, .6);
    for (let i = 0; i < 4; i++) { boilSeed('mb' + i); beam([[60 + i * 40, 60], [740 - i * 10, 560 + i * 12]], 5, '#F6E2A0', 120); }
    littleMoon('m19', 800, 640, 95, { t });
    for (let i = 0; i < 4; i++) { boilSeed('mb2' + i); beam([[760 - i * 25, 740], [560 - i * 40, 1060]], 5, '#F2E6BC', 120); }
    earthChar('e19', 420, 1300, 260, { t, eyes: 'happy', mouth: 'smile', arms: 'down', night: .6, lookX: 1, lookY: -1 });
  }, { push: .05 });
  // 20 "so... you've been right here all along"
  shot(AT('20') - .5, (t, lt) => { space('sp20'); sunGlow(-100, 500, 1000, .7); earthChar('e20', 560, 1000, 330, { t, eyes: 'happy', mouth: 'smile', arms: 'hug', tear: true, blush: 1, lookX: -1 }); }, { push: .06 });
  // 21 "forever"
  shot(AT('21') - .5, (t, lt) => { space('sp21'); sunGlow(540, 960, 1100, .8); sunChar('sun21', 540, 960, 300, { t, eyes: 'soft', mouth: 'smile', calm: .3, blush: 1 }); }, { push: .07 });
  // 22 from that day on she dances round the sun: one full turn is one year
  shot(AT('22') - .5, (t, lt) => {
    space('sp22', { dust: true }); sunGlow(540, 960, 900, .8); orbit('o22', 540, 960, 400, 640); sunChar('sun22', 540, 960, 160, { t, eyes: 'happy', mouth: 'smile' });
    const a = .6 + lt * .18, ex = 540 + Math.cos(a) * 400, ey = 960 + Math.sin(a) * 640;
    earthChar('e22', ex, ey, 100, { t, eyes: 'happy', mouth: 'open', arms: 'wave', hop: .6, spin: t * .6 });
    littleMoon('m22', ex + Math.cos(t * 1.3) * 160, ey + Math.sin(t * 1.3) * 90, 30, { t });
  }, { push: .03 });
  // 23 "sometimes, loving someone means staying at just the right distance"
  shot(AT('23') - .5, (t, lt) => {
    space('sp23', { dust: true }); sunGlow(540, 960, 900, .8); orbit('o23', 540, 960, 400, 640); sunChar('sun23', 540, 960, 160, { t, eyes: 'soft', mouth: 'smile', blush: 1 });
    const a = 2.4 + lt * .14, ex = 540 + Math.cos(a) * 400, ey = 960 + Math.sin(a) * 640;
    earthChar('e23', ex, ey, 100, { t, eyes: 'happy', mouth: 'smile', arms: 'hug', blush: 1 });
    littleMoon('m23', ex + Math.cos(t * 1.3) * 160, ey + Math.sin(t * 1.3) * 90, 30, { t });
  }, { cx: 540, cy: 960, zoom: .9, push: -.08 });
  // 24 the ending song: the whole little family of the sky, the comet waving as it passes (tail grown back)
  shot(AT('23') + DIALOGUE[DIALOGUE.length - 1].max + 1.5, (t, lt, d) => {
    space('sp24', { dust: true }); sunGlow(540, 900, 900, .8); orbit('o24', 540, 900, 380, 560); sunChar('sun24', 540, 900, 170, { t, eyes: 'happy', mouth: 'smile', laugh: .3 });
    const a = 4.2 + lt * .12, ex = 540 + Math.cos(a) * 380, ey = 900 + Math.sin(a) * 560;
    earthChar('e24', ex, ey, 105, { t, eyes: 'happy', mouth: 'open', arms: 'wave', hop: .5, spin: t * .5 });
    littleMoon('m24', ex + Math.cos(t * 1.3) * 160, ey + Math.sin(t * 1.3) * 90, 30, { t });
    const k = clamp(lt / d); comet('c24', lerp(-200, 1300, k), lerp(1650, 1350, k), 70, { t, eyes: 'happy', mouth: 'smile', dir: Math.PI * 1.05 });
  }, { push: .04, end: true });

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
