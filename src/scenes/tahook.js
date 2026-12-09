// tahook.js: "Ta-Hook and the Night's Basket", a 180 s vertical (1080x1920) bedtime short, look D like Prao
// (thin shaky pen line, pale see-through watercolour, bare paper). See STORYBOARD_TAHOOK.md.
// Characters: owl(x, y, s, o) = old owl Ta-Hook, squirrel(x, y, s, o) = little squirrel Jiw. (x, y) = ground point
// under the feet, s = unit. The owl stands about 6.4 s tall, the squirrel about 3.4 s (without the tail).
// Model sheet: studio_tahook.html?loop=tahookSheet
(() => {
  const INK = PAL.ink;
  const OWL = { body: '#8C7B6B', back: '#76685C', disc: '#E8DCC6', belly: '#EFE3CC', brow: '#FBF7EE', beak: '#D9A441', glass: '#5B4E44' };
  const SQ = { fur: '#C9773F', dark: '#9A5530', belly: '#F2DEC0', ear: '#E9A07A', nose: '#4A2E2A' };

  // ---------- the look ----------
  // LOOK 'yarn' (default): the characters are knitted amigurumi dolls: knit V-stitches, a fuzzy wool edge, felt beak and
  // cheeks, shiny black safety-button eyes, embroidered mouths. LOOK 'pen': look D like Prao (pen line + watercolour).
  // Switch with ?look=pen or window.TAHOOK_LOOK = 'pen'.
  const LOOK = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('look')) || window.TAHOOK_LOOK || 'yarn';
  const YARN = LOOK === 'yarn';
  let U = 40;   // the unit of the character being drawn (stitch size follows it)
  const soft = (pts, c, op = 120, o = {}) => paint(pts, { fill: c, fillOp: op, bleed: .3, tex: .4, border: .5, ink: null, ...o });
  const penP = (pts, c, o = {}) => paint(pts, { wash: mixCol(c, PAL.paper, .3), fill: mixCol(c, INK, .15), fillOp: 45, bleed: .1, tex: .4, border: .5, ink: INK, sw: .5, br: 'inkfine', ...o });
  const chP = (pts, c, o = {}) => YARN ? knit(pts, c, U, o) : penP(pts, c, o);
  const flat = (pts, c, o = {}) => YARN ? felt(pts, c, U) : paint(pts, { wash: mixCol(c, PAL.paper, .25), ink: INK, sw: .4, br: 'inkfine', ...o });
  const rgb = c => { const k = color(c); return [red(k), green(k), blue(k)]; };
  const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const poly = P => { beginShape(); for (const p of P) vertex(p[0], p[1]); endShape(CLOSE); };
  // A knitted piece: yarn colour, rows of V stitches (lit from the top left), a fuzzy halo of wool, a soft darker seam.
  //   o.st (stitch size in s, default .2), o.fuzz (0..2, mohair amount), o.dir (stitch angle)
  function knit(P, col, s, o = {}) {
    flushBrush();
    const st = (o.st || .2) * s, rowH = st * .8, colW = st, fz = o.fuzz ?? 1;
    const base = rgb(col), lt = rgb(mixCol(col, '#FFFFFF', .28)), dk = rgb(mixCol(col, '#2B2233', .38));
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [x, y] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    // a soft contact shadow under the piece, then a wool halo
    push(); translate(s * .05, s * .07); noStroke(); fill(43, 34, 51, 45); poly(P); pop();
    noFill(); stroke(...base, 90); strokeWeight(Math.max(1, s * .05)); poly(P);
    // body of yarn
    noStroke(); fill(...rgb(mixCol(col, '#2B2233', .12))); poly(P);
    // stitches
    const m = st * .38;
    for (let r = 0, y = y0 + rowH * .6; y < y1; y += rowH, r++) {
      const v = (y - y0) / Math.max(1, y1 - y0);
      for (let x = x0 + colW * .5; x < x1; x += colW) {
        if (!inside(P, x, y) || !inside(P, x - m, y - m) || !inside(P, x + m, y + m) || !inside(P, x + m, y - m) || !inside(P, x - m, y + m)) continue;
        const h = hash(Math.floor(x * 7.1) + Math.floor(y * 13.3)), u = (x - x0) / Math.max(1, x1 - x0);
        const ex = (x - (x0 + x1) / 2) / Math.max(1, (x1 - x0) / 2), ey = (y - (y0 + y1) / 2) / Math.max(1, (y1 - y0) / 2), rr = ex * ex + ey * ey;
        const k = clamp(1.0 - .35 * v - .2 * u - .45 * rr + (h - .5) * .15, 0, 1);   // puffy: lit top-left, darker toward the edge
        const c = lt.map((a, i) => lerp(dk[i], a, k));
        for (const sd of [-1, 1]) {
          push(); translate(x + sd * colW * .21, y); rotate(sd * -.5 + (o.dir || 0));
          fill(...c); stroke(...dk, 90); strokeWeight(Math.max(.6, s * .012)); ellipse(0, 0, colW * .46, rowH * 1.25, 10);
          pop();
        }
      }
    }
    // fuzzy wool fibres along the edge
    stroke(...lt, 75); strokeWeight(Math.max(.5, s * .01));
    const n = P.length;
    for (let i = 0; i < n; i++) {
      const a = P[i], b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), cnt = Math.ceil(L / (st * .45) * fz);
      for (let j = 0; j < cnt; j++) {
        const f = j / cnt, px = lerp(a[0], b[0], f), py = lerp(a[1], b[1], f), h = hash(i * 31 + j), ang = h * TAU, len = st * (.15 + .3 * hash(i * 17 + j * 3));
        const mx = px + Math.cos(ang) * len * .5 + Math.cos(ang + 1.4) * len * .25, my = py + Math.sin(ang) * len * .5 + Math.sin(ang + 1.4) * len * .25;
        line(px, py, mx, my); line(mx, my, px + Math.cos(ang + .5) * len, py + Math.sin(ang + .5) * len);   // a curly fibre
      }
    }
    // seam
    noFill(); stroke(...dk, 130); strokeWeight(Math.max(.8, s * .025)); poly(P);
    noStroke();
  }
  // Felt: smooth flat colour, a soft cut edge (beaks, noses, cheeks, feet)
  function felt(P, col, s) {
    flushBrush();
    noStroke(); fill(...rgb(col)); poly(P);
    noFill(); stroke(...rgb(mixCol(col, '#2B2233', .35)), 150); strokeWeight(Math.max(.8, s * .025)); poly(P); noStroke();
  }
  // Safety-button eyes (round, black, glossy) for open eyes; embroidered thread for the rest.
  const BUTTON = new Set(['dot', 'normal', 'look', 'wide', 'shine', 'spark', 'blank']);
  function yEye(kind, sd, eu, o, sw) {
    if (!YARN || !BUTTON.has(kind || 'dot')) return eye(kind, sd, eu, o, sw);
    flushBrush();
    const r = eu * (kind === 'wide' ? 1.0 : .8), lx = (o.lookX || 0) * eu * .45, ly = (o.lookY || 0) * eu * .45;
    noStroke(); fill(20, 16, 24); ellipse(lx, ly, r * 2, r * 2, 20);
    fill(255, 255, 255, 230); ellipse(lx - r * .35, ly - r * .38, r * .55, r * .5, 12);
    fill(255, 255, 255, 140); ellipse(lx + r * .35, ly + r * .4, r * .22, r * .2, 8);
  }
  const cheek = (x, y, rx, ry, k) => YARN ? (flushBrush(), noStroke(), fill(...rgb('#EF8EA8'), 200 * clamp(k)), ellipse(x, y, rx * 2, ry * 2, 16)) : soft(ellPts(x, y, rx, ry, 10), PAL.rose, 170 * clamp(k));
  const pen = (pts, sw = .45, col = INK, curv = .5) => inkLine(pts, sw, col, 'inkfine', curv);
  const rot = ([x, y], a, [cx, cy] = [0, 0]) => { const c = Math.cos(a), s = Math.sin(a); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };
  const shapePts = (n, f) => { const p = []; for (let i = 0; i < n; i++) p.push(f(i / n * TAU)); return p; };
  // A fluffy tail: thin at the root, full in the middle, a rounded tip, with a soft scalloped edge.
  function plume(P, wmax, s, t) {
    const C = through(P, 10), n = C.length, L = [], R = [];
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), a = C[Math.max(0, i - 1)], b = C[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      const w = wmax * (.38 + .62 * Math.sin(Math.min(1, u * 1.6) * Math.PI / 2)) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, u - .72) / .28, 2)));
      const fz = 1 + .07 * Math.sin(u * 40 + t * .7);
      L.push([C[i][0] - dy / d * w / 2 * fz, C[i][1] + dx / d * w / 2 * fz]); R.push([C[i][0] + dy / d * w / 2 * fz, C[i][1] - dx / d * w / 2 * fz]);
    }
    return L.concat(R.reverse());
  }
  const talking = key => typeof TALK !== 'undefined' && TALK[key];

  // ---------- Ta-Hook, the old owl ----------
  //   eyes, squint 0..1 (slow kind blink), lookX/lookY, mouth ('smile' | 'open' | 'o' | null: the beak opens to talk),
  //   blush, wingL / wingR (radians: 0 rest, + raises the wing out and up, - folds it across the belly),
  //   glasses (true), glassesUp 0..1 (pushed up the beak), lean (rad), dy (in s), sq (squash), brow 0..1 (raised),
  //   emote / emoteK / emoteAge. Faces the viewer; flip mirrors.
  function owl(x, y, s, o = {}) {
    const t = o.t ?? T, sw = clamp(s / 40, .4, 1.3), dir = o.flip ? -1 : 1, sq = o.sq || 0; U = s;
    if (talking('owl')) o = { ...o, mouth: talkMouth('owl', o.mouth) };
    boilSeed('owl shadow');
    soft(ellPts(x, y + .1 * s, 2.3 * s, .32 * s, 18), INK, 60);
    push(); translate(x, y + (o.dy || 0) * s); rotate(o.lean || 0); scale(dir * (1 + sq * .5), 1 - sq);
    const cy = -3.1 * s, breathe = .03 * Math.sin(t * 1.6);
    // feet
    boilSeed('owl feet');
    for (const sd of [-1, 1]) for (const k of [-1, 0, 1]) pen([[sd * .6 * s, -.25 * s], [sd * .6 * s + k * .28 * s, .02 * s]], sw * .9, mixCol(OWL.beak, INK, .35), .2);
    // wings behind the body when raised
    const wing = (sd, a, front) => {
      boilSeed('owl wing ' + sd);
      const sh = [sd * 1.75 * s, cy - .1 * s];
      const P = shapePts(16, u => { const r = Math.sin(u) > 0 ? 1 : .55; return [Math.cos(u) * .55 * s * r, (Math.sin(u) * 1.45 + 1.2) * s]; })
        .map(p => rot([p[0] + sh[0], p[1] + sh[1]], -sd * a, sh));
      chP(P, front ? OWL.body : OWL.back, { sw: sw * .5 });
      for (const k of [-.25, 0, .25]) {   // primaries
        const a0 = rot([sh[0] + k * s, sh[1] + 1.5 * s], -sd * a, sh), a1 = rot([sh[0] + k * 1.1 * s, sh[1] + 2.45 * s], -sd * a, sh);
        pen([a0, a1], sw * .35, mixCol(OWL.body, INK, .5), .2);
      }
    };
    const wL = o.wingL || 0, wR = o.wingR || 0;
    if (wL > .35) wing(-1, wL, false); if (wR > .35) wing(1, wR, false);
    // body: a soft pear, wider at the bottom; ear tufts are part of the outline
    boilSeed('owl body');
    const body = shapePts(40, u => {
      const sy = Math.sin(u), bx = Math.cos(u), wide = 1 + .14 * sy;
      return [bx * 2.05 * s * wide * (1 + breathe), cy + sy * 2.85 * s * (1 - breathe * .5)];
    });
    // add the two ear tufts at the top
    const tuft = sd => [[sd * 1.05 * s, cy - 2.55 * s], [sd * 1.45 * s, cy - 3.45 * s], [sd * 1.7 * s, cy - 2.25 * s]];
    chP(body, OWL.body, { sw: sw * .55 });
    for (const sd of [-1, 1]) chP(tuft(sd).concat([[sd * 1.3 * s, cy - 2.0 * s]]), OWL.back, { sw: sw * .45, curv: .25 });
    // belly with scallops
    boilSeed('owl belly');
    chP(ellPts(0, cy + 1.05 * s, 1.35 * s, 1.55 * s, 22), OWL.belly, { sw: sw * .35, fillOp: 25 });
    if (!YARN) for (let r = 0; r < 4; r++) for (let c = -2; c <= 2; c++) {
      const bx = (c + (r % 2) * .5 - .25) * .48 * s, by = cy + (.15 + r * .48) * s;
      if (Math.abs(bx) > (1.15 - r * .05) * s) continue;
      pen([[bx - .14 * s, by], [bx, by + .12 * s], [bx + .14 * s, by]], sw * .3, mixCol(OWL.body, INK, .2), .5);
    }
    // facial disc
    boilSeed('owl disc');
    const fy = cy - 1.25 * s;
    for (const sd of [-1, 1]) chP(ellPts(sd * .78 * s, fy, .92 * s, .88 * s, 20), OWL.disc, { sw: sw * .35, fillOp: 25 });
    // brows: soft white tufts, drooping outward (raised with o.brow)
    boilSeed('owl brows');
    const br = clamp(o.brow || 0);
    for (const sd of [-1, 1]) {
      const b0 = [sd * .25 * s, fy - .72 * s - br * .2 * s], b1 = [sd * .95 * s, fy - (1.0 + br * .3) * s], b2 = [sd * 1.55 * s, fy - (.55 - br * .25) * s];
      chP(ribbon([b0, b1, b2], .32 * s, .12 * s), OWL.brow, { sw: sw * .35 });
    }
    // eyes
    boilSeed('owl face');
    const eu = .3 * s, sqz = clamp(o.squint || 0);
    if (o.blush > .02) for (const sd of [-1, 1]) cheek(sd * 1.15 * s, fy + .55 * s, .3 * s, .15 * s, o.blush);
    for (const sd of [-1, 1]) {
      push(); translate(sd * .78 * s, fy - .05 * s);
      if (sqz > .8) pen([[-.3 * s, -.02 * s], [0, .1 * s], [.3 * s, -.02 * s]], sw * .9, INK, .5);
      else { scale(1, 1 - sqz * .8); yEye(o.eyes || 'dot', sd, eu, o, sw); }
      pop();
    }
    // beak (opens to talk), small smile creases beside it
    boilSeed('owl beak');
    const by = fy + .45 * s, open = o.mouth === 'open' ? 1 : o.mouth === 'o' ? .55 : 0;
    flat([[-.24 * s, by - .2 * s], [.24 * s, by - .2 * s], [0, by + .42 * s]], OWL.beak, { sw: sw * .45, curv: .2 });
    if (open > 0) flat([[-.16 * s, by + .2 * s], [.16 * s, by + .2 * s], [0, by + (.42 + .28 * open) * s]], mixCol(OWL.beak, INK, .25), { sw: sw * .4, curv: .2 });
    if (o.mouth === 'smile') for (const sd of [-1, 1]) pen([[sd * .32 * s, by + .2 * s], [sd * .48 * s, by + .1 * s]], sw * .4, INK, .3);
    // little round glasses perched on the beak
    if (o.glasses !== false) {
      boilSeed('owl glasses');
      const gy = fy + lerp(.3, -.05, clamp(o.glassesUp || 0)) * s;
      for (const sd of [-1, 1]) {
        soft(ellPts(sd * .55 * s, gy, .4 * s, .36 * s, 16), '#DDEBF2', 70);
        pen(ellPts(sd * .55 * s, gy, .4 * s, .36 * s, 18).concat([[sd * .55 * s + .4 * s, gy]]), sw * .55, OWL.glass, .5);
      }
      pen([[-.15 * s, gy - .05 * s], [0, gy - .12 * s], [.15 * s, gy - .05 * s]], sw * .5, OWL.glass, .5);
    }
    // wings in front (rest / folded across the belly)
    if (wL <= .35) wing(-1, wL, true); if (wR <= .35) wing(1, wR, true);
    pop();
    if (o.emote) emote(o.emote, x + 1.6 * s, y - 7.2 * s, s * .45, o.emoteK ?? 1, o.emoteAge ?? t);
  }

  // ---------- Jiw, the little squirrel (sits upright; faces right, flip faces left) ----------
  //   eyes, mouth, blush, squint, lookX/lookY, ears 0..1 (1 up, 0 flat and droopy), tail 0..1 (0 limp on the ground,
  //   1 big and fluffy), redEyes 0..1 (red rims from crying), shiver 0..1, hug 0..1 (paws together at the chest),
  //   cup (draws a clay cup in the paws), lean, dy, sq, curl 0..1 (curled up asleep), emote / emoteK / emoteAge
  function squirrel(x, y, s, o = {}) {
    const t = o.t ?? T, sw = clamp(s / 40, .4, 1.3), dir = o.flip ? -1 : 1, sq = o.sq || 0; U = s;
    if (talking('squirrel')) o = { ...o, mouth: talkMouth('squirrel', o.mouth) };
    const tl = clamp(o.tail ?? 1), ea = clamp(o.ears ?? 1), sh = (o.shiver || 0) * Math.sin(t * 55) * .05 * s;
    boilSeed('sq shadow');
    soft(ellPts(x - dir * .5 * s, y + .08 * s, 1.9 * s, .25 * s, 16), INK, 60);
    push(); translate(x + sh, y + (o.dy || 0) * s); scale(dir * (1 + sq * .5), 1 - sq); rotate(o.lean || 0);
    // tail: limp lies along the ground, fluffy curls up tall behind the back
    boilSeed('sq tail');
    const limp = [[-.6 * s, -.35 * s], [-1.5 * s, -.2 * s], [-2.4 * s, -.15 * s], [-3.1 * s, -.3 * s]];
    const fluffy = [[-.6 * s, -.45 * s], [-1.7 * s, -1.2 * s], [-1.75 * s, -2.9 * s], [-1.05 * s, -3.85 * s]];
    const cu0 = clamp(o.curl || 0), wrap = [[-.5 * s, -.4 * s], [-1.5 * s, -1.4 * s], [-.4 * s, -2.35 * s], [1.0 * s, -1.75 * s]];
    const wag = .06 * Math.sin(t * 1.3) * tl * (1 - cu0);
    const TP = limp.map((p, i) => { const a = [lerp(p[0], fluffy[i][0], tl) + wag * i * s, lerp(p[1], fluffy[i][1], tl)]; return [lerp(a[0], wrap[i][0], cu0), lerp(a[1], wrap[i][1], cu0)]; });
    chP(plume(TP, lerp(.75, 1.45, tl) * s, s, t), SQ.fur, { sw: sw * .5, fuzz: 2.2, st: .24 });
    if (!YARN) for (let i = 1; i < 6; i++) {   // fur ticks along the tail
      const k = i / 6, a = TP[Math.floor(k * 3)], b = TP[Math.ceil(k * 3)], f = k * 3 - Math.floor(k * 3);
      const p = [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
      pen([[p[0] - .18 * s, p[1] - .05 * s], [p[0] + .05 * s, p[1] + .12 * s]], sw * .3, SQ.dark, .3);
    }
    // body: a bean, sitting
    const cu = clamp(o.curl || 0), by = -1.25 * s * (1 - .3 * cu);
    boilSeed('sq body');
    chP(ellPts(0, by, 1.0 * s * (1 + .2 * cu), 1.3 * s * (1 - .25 * cu), 22, 0, -.15), SQ.fur, { sw: sw * .55 });
    chP(ellPts(.35 * s, by + .15 * s, .55 * s, .85 * s * (1 - .25 * cu), 16, 0, -.15), SQ.belly, { sw: sw * .35, fillOp: 25 });
    // feet
    for (const k of [0, 1]) flat(ellPts(.15 * s + k * .5 * s, -.08 * s, .32 * s, .14 * s, 10), SQ.dark, { sw: sw * .35 });
    // head
    const hx = .55 * s + (o.lean || 0) * s, hy = (-2.75 + 1.0 * cu) * s;
    // ears: up and pointy, or flattened back and drooping
    boilSeed('sq ears');
    for (const k of [0, 1]) {
      const bx = hx + (-.45 + k * .55) * s, base = [bx, hy - .7 * s];
      const up = [bx + .05 * s, hy - 1.65 * s], down = [bx - .75 * s, hy - .75 * s];
      const tip = [lerp(down[0], up[0], ea), lerp(down[1], up[1], ea)];
      const ear = [[base[0] - .25 * s, base[1] + .05 * s], tip, [base[0] + .25 * s, base[1] + .05 * s]];
      chP(ear, k ? SQ.fur : SQ.dark, { sw: sw * .45, curv: .4 });
      soft([[base[0] - .12 * s, base[1]], [lerp(base[0], tip[0], .7), lerp(base[1], tip[1], .7)], [base[0] + .12 * s, base[1]]], SQ.ear, 120);
    }
    boilSeed('sq head');
    chP(ellPts(hx, hy, 1.0 * s, .9 * s, 20), SQ.fur, { sw: sw * .55 });
    chP(ellPts(hx + .5 * s, hy + .35 * s, .55 * s, .42 * s, 14), SQ.belly, { sw: sw * .3, fillOp: 20 });   // muzzle
    flat(ellPts(hx + 1.0 * s, hy + .12 * s, .13 * s, .1 * s, 8), SQ.nose, { sw: sw * .3 });
    // face
    boilSeed('sq face');
    const eu = .18 * s, ex = hx + .35 * s, ey = hy - .12 * s, sqz = clamp(o.squint || 0);
    if (o.blush > .02) cheek(hx + .05 * s, hy + .35 * s, .25 * s, .13 * s, o.blush);
    for (const [k, sd] of [[0, -1], [1, 1]]) {
      const px = ex + (k ? .42 : -.3) * s;
      if (o.redEyes > .02) soft(ellPts(px, ey, .3 * s, .32 * s, 12), '#E05A5A', 150 * clamp(o.redEyes));
      push(); translate(px, ey);
      if (sqz > .8) pen([[-.2 * s, 0], [0, .1 * s], [.2 * s, 0]], sw * .8, INK, .5); else { scale(1, 1 - sqz * .8); yEye(o.eyes || 'dot', sd, eu, o, sw); }
      pop();
    }
    push(); translate(hx + .62 * s, hy + .35 * s + 4.35 * eu * .9); scale(.9); mouth(eu, o.mouth, sw); pop();
    // paws: resting at the sides, or hugging at the chest (with the cup)
    boilSeed('sq paws');
    const hg = clamp(o.hug || 0);
    if (o.cup) {
      const cx = .75 * s, cyy = by - .35 * s;
      chP([[cx - .42 * s, cyy - .4 * s], [cx + .42 * s, cyy - .4 * s], [cx + .32 * s, cyy + .38 * s], [cx - .32 * s, cyy + .38 * s]], '#B86E4B', { sw: sw * .45, curv: .2 });
      soft(ellPts(cx, cyy - .4 * s, .4 * s, .1 * s, 12), PAL.cream, 200);
      for (const k of [0, 1]) {   // steam
        const sx = cx + (k - .5) * .3 * s, wv = Math.sin(t * 2 + k * 2) * .08 * s;
        pen([[sx, cyy - .55 * s], [sx + wv + .08 * s, cyy - .85 * s], [sx - wv, cyy - 1.15 * s]], sw * .35, mixCol(PAL.paper, INK, .35), .6);
      }
    }
    for (const k of [0, 1]) {   // short stubby arms from the chest; paws meet in front when hugging
      const sx = (k ? .75 : .15) * s, sy = by - .6 * s;
      const rest = [sx + .25 * s, by - .05 * s], hugP = [.75 * s + (k ? .3 : -.3) * s, by - .3 * s];
      const p = [lerp(rest[0], hugP[0], hg), lerp(rest[1], hugP[1], hg)];
      chP(ribbon([[sx, sy], [lerp(sx, p[0], .5) + .08 * s, lerp(sy, p[1], .5)], p], .34 * s, .26 * s), k ? SQ.fur : SQ.dark, { sw: sw * .4 });
      flat(ellPts(...p, .15 * s, .13 * s, 8), SQ.dark, { sw: sw * .3 });
    }
    pop();
    if (o.emote) emote(o.emote, x + dir * 1.6 * s, y - 5.0 * s, s * .4, o.emoteK ?? 1, o.emoteAge ?? t);
  }
  window.owl = owl; window.squirrel = squirrel; window.knitPiece = (P, col, s, o) => knit(P, col, s, o);

  // ---------- model sheet (vertical 1080 x 1920); labels are added afterwards by tools/sheet_labels.py ----------
  const floor = (y, x0 = 40, x1 = W - 40) => pen([[x0, y + 4], [(x0 + x1) / 2, y + 2], [x1, y + 5]], .5, mixCol(PAL.paper, INK, .35), .5);
  LOOPS.tahookSheet = t => {
    // Ta-Hook: hero pose + three acting poses
    owl(300, 700, 62, { eyes: 'dot', mouth: 'smile', blush: .3, wingL: .08, wingR: .08 });
    owl(700, 470, 28, { eyes: 'happy', mouth: 'open', wingL: 1.25, wingR: 1.25, brow: .6 });   // invite
    owl(930, 470, 28, { eyes: 'closed', mouth: 'smile', wingL: -.75, wingR: -.75 });               // basket / hold
    owl(815, 790, 28, { eyes: 'dot', mouth: 'smile', wingR: .9, wingL: .05, lookX: .5, glassesUp: 1 }); // point / explain
    floor(700, 60, 560); floor(470, 590, 1040); floor(790, 640, 1000);
    // Ta-Hook expressions
    [['dot', 'smile', 0, {}], ['happy', 'smile', 0, { blush: .5 }], ['dot', 'open', 0, { brow: .8 }], ['wide', 'o', 0, { brow: 1 }], ['dot', null, .9, {}]]
      .forEach(([e, m, sqz, x], i) => owl(120 + i * 210, 1060, 22, { eyes: e, mouth: m, squint: sqz, ...x }));
    floor(1060);
    // Jiw: hero pose + three states
    squirrel(330, 1480, 68, { eyes: 'dot', mouth: 'smile', ears: 1, tail: 1, blush: .4 });
    squirrel(790, 1270, 34, { eyes: 'sad', mouth: 'wobble', ears: 0, tail: 0, redEyes: .8, hug: 1, shiver: 1 });   // cold at the door
    squirrel(790, 1480, 34, { eyes: 'look', mouth: 'flat', ears: .5, tail: .4, hug: 1, cup: true, lookY: .4 });    // holds the milk
    squirrel(790, 1690, 34, { eyes: 'closed', mouth: 'smile', ears: .6, tail: 1, curl: 1, blush: .4 });            // asleep
    floor(1480, 60, 600); floor(1270, 640, 1040); floor(1480, 640, 1040); floor(1690, 640, 1040);
    // Jiw expressions
    [['look', 'wobble', { ears: .3, tail: .2 }], ['sad', 'frown', { ears: 0, tail: 0, redEyes: .7 }], ['shine', 'o', { ears: 1, tail: .7 }], ['happy', 'smile', { ears: .8, tail: 1, blush: .5 }], ['sleepy', 'o', { ears: .5, tail: .9 }]]
      .forEach(([e, m, x], i) => squirrel(135 + i * 205, 1850, 20, { eyes: e, mouth: m, ...x }));
    floor(1850);
  };
  LOOPS.tahookSheet.len = 4;

  // Size comparison (both at the same unit): the squirrel is about half the owl's height.
  LOOPS.tahookSize = t => {
    owl(360, 1500, 90, { eyes: 'dot', mouth: 'smile', wingR: .5 });
    squirrel(800, 1500, 90, { eyes: 'dot', mouth: 'smile', tail: 1, flip: true });
    floor(1500);
  };
  LOOPS.tahookSize.len = 4;
})();
