// Shared geometry for the flat – stair, steel, bookshelf, kitchen and bathroom.
// World units: cm. x = along the load-bearing wall (refend) from the party wall (mitoyen),
// y = away from the refend into the room, z = up from the 5th-floor finished floor.
(function (root) {
const C = {
  F2F: 297, CEIL: 270.8, N: 15, G: 21.3, W: 73, TL: 286, // trémie length
  T: 4, RT: 2, NOSE: 2.5,
};
C.R = C.F2F / C.N;

function prism(poly, plane, a0, a1) {
  // poly: convex polygon [[u,v],...] in plane 'xy' (extrude z a0..a1) or 'xz' (extrude y a0..a1)
  const P = (u, v, w) => plane === 'xy' ? [u, v, w] : plane === 'yz' ? [w, u, v] : [u, w, v];
  const tris = [];
  const n = poly.length;
  for (let i = 1; i < n - 1; i++) {
    tris.push([P(...poly[0], a0), P(...poly[i + 1], a0), P(...poly[i], a0)]);
    tris.push([P(...poly[0], a1), P(...poly[i], a1), P(...poly[i + 1], a1)]);
  }
  for (let i = 0; i < n; i++) {
    const p = poly[i], q = poly[(i + 1) % n];
    tris.push([P(...p, a0), P(...q, a0), P(...q, a1)]);
    tris.push([P(...p, a0), P(...q, a1), P(...p, a1)]);
  }
  return tris;
}
const box = (x0, x1, y0, y1, z0, z1) => prism([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 'xy', z0, z1);

function build(p) {
  p = Object.assign({ alignSteps: true, stair: 'builder3', nRows: 7, baseH: 50, riserCol: 0xc99a3a, deep: 50, spacing: 30, bays: 4, stairBack: true, varied: true, passage: true, baseDoors: true, cupL: 60, wallDist: 100.5, cupDoors: true }, p || {});
  const { W, T, CEIL, F2F } = C;
  // stair version: Walrave study (15 risers, starter step + 3 winders) or the builder's drawing (11 risers of 27 cm, 4 winders)
  const BLD = p.stair === 'builder', V3 = p.stair === 'builder3', V2 = p.stair === 'builder2' || V3;   // v3: v2 with joist 4 cut too, hole back to 287, one more straight step
  // V2: 13 risers of 22.8 cm, treads 25.07 cm; 2 straight steps coming out into the room, 3 winders, 7 straight treads
  const NR = BLD ? 11 : V3 ? 14 : V2 ? 13 : C.N, R = F2F / NR, G = BLD ? 24.08 : V2 ? 25.07 : C.G, X5 = BLD ? 110 : V2 ? 79.5 : 73, K0 = V2 ? 6 : 5, XA = X5 + (NR - K0) * G;
  const parts = [];
  const add = (name, group, tris, info, col) => parts.push({ name, group, tris, info: info || '', col });

  // ---------- context ----------
  const RW = 286.5 + p.wallDist;            // inner face of the right-hand wall
  const D1 = RW - 5, D0 = D1 - 83;          // entrance door in the load-bearing wall, 5 cm from the right wall
  const DH = 204;
  const DP = 500;                            // séjour depth, refend to façade
  add('5th floor (existing)', 'context', box(-20, RW + 20, -20, DP + 37, -6, 0));
  add('Load-bearing wall (refend)', 'walls', box(-20, D0, -20, 0, 0, F2F));
  add('Load-bearing wall (refend)', 'walls', box(D1, RW + 20, -20, 0, 0, F2F));
  add('Load-bearing wall (refend)', 'walls', box(D0, D1, -20, 0, DH, F2F));
  add('Party wall (mitoyen)', 'walls', box(-20, 0, 0, DP + 37, 0, F2F));
  add('Partition (kitchen side)', 'walls', box(RW, RW + 9, 0, DP - 180, 0, F2F), 'Partition to the kitchen · 1.80 m opening at the window end');
  add('Partition (kitchen side)', 'walls', box(RW, RW + 9, DP - 180, DP, CEIL, F2F));
  // façade: windows ~55–158 and ~230–333 cm from the party wall (from the plan)
  const W1 = [55, 158], W2 = [230, 333], WS = 95, WT = 245;
  [[0, W1[0]], [W1[1], W2[0]], [W2[1], RW + 9]].forEach(([a, b]) => add('Façade', 'facade', box(a, b, DP, DP + 37, 0, F2F)));
  [W1, W2].forEach(([a, b]) => { add('Façade', 'facade', box(a, b, DP, DP + 37, 0, WS)); add('Façade', 'facade', box(a, b, DP, DP + 37, WT, F2F)); });
  add('6th floor slab', 'slab', box(C.TL, RW, 0, DP, CEIL, F2F));
  add('6th floor slab', 'slab', box(0, C.TL, 83, DP, CEIL, F2F));
  add('6th floor slab', 'slab', box(0, C.TL, 73, 83, 277.6, F2F));
  // entrance door: frame + leaf, hinged on the right-hand-wall side, shown ajar into the room
  const di = `Entrance door · 83 × 204 cm · ${(D0 - 286.5).toFixed(0)} cm from the right post`;
  add('Entrance door frame', 'door', box(D0, D0 + 4, -20, 0, 0, DH), di);
  add('Entrance door frame', 'door', box(D1 - 4, D1, -20, 0, 0, DH), di);
  add('Entrance door frame', 'door', box(D0, D1, -20, 0, DH - 4, DH), di);
  { const hx = D1 - 4, L = 75, a = 30 * Math.PI / 180, ex = hx - L * Math.cos(a), ey = L * Math.sin(a), t = 4;
    const nx = Math.sin(a) * t, ny = Math.cos(a) * t;
    add('Entrance door leaf', 'door', prism([[hx, 0], [hx + nx, ny], [ex + nx, ey + ny], [ex, ey]], 'xy', 1, DH - 4), di); }

  // ---------- stair ----------
  const tread = (k, poly) => add(`Tread ${k}`, 'stair', prism(poly, 'xy', k * R - T, k * R),
    `Tread ${k} · top at ${(k * R).toFixed(1)} cm`);
  const P0 = [73, 73], A = [0, 73], B = [0, 29], Cc = [0, 0], D = [37, 0], E = [73, 0];
  const riserAlong = (k, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L * 1.5, ny = dx / L * 1.5;
    add(`Riser ${k}`, 'stair', prism([a, b, [b[0] + nx, b[1] + ny], [a[0] + nx, a[1] + ny]].reverse(), 'xy', (k - 1) * R - T, k * R - T));
  };
  if (V2) {
    // builder v2 (approximate): entry leg 77 cm wide reaching 1.40 m into the room, winders pivot on the inner corner
    const P = [77, 75], y1 = 140, y2 = y1 - G, y3 = y2 - G;
    tread(1, [[0, y2], [77, y2], [77, y1 + C.NOSE], [0, y1 + C.NOSE]]); add('Riser 1', 'stair', box(0, 77, y1 - C.RT, y1, 0, R - T));
    tread(2, [[0, y3], [77, y3], [77, y2 + C.NOSE], [0, y2 + C.NOSE]]); add('Riser 2', 'stair', box(0, 77, y2 - C.RT, y2, R - T, 2 * R - T));
    // closed side on the room side of the entry steps, following the steps
    add('Stair side panel', 'stair', box(77, 79, y2, y1 + C.NOSE, 0, R - T), 'Closed side of the entry steps');
    add('Stair side panel', 'stair', box(77, 79, y3, y2, 0, 2 * R - T), 'Closed side of the entry steps');
    add('Stair side panel', 'stair', box(77, 79, 75, y3, 0, 3 * R - T), 'Closed side of the entry steps');
    add('Riser 3', 'stair', box(0, 77, y3 - C.RT, y3, 2 * R - T, 3 * R - T));
    tread(3, [[0, y3], [77, y3], P, [0, 46.2]]);
    tread(4, [P, [0, 46.2], [0, 0], [28.3, 0]]); tread(5, [P, [28.3, 0], [X5, 0], [X5, 75]]);
    riserAlong(4, [0, 46.2], P); riserAlong(5, [28.3, 0], P);
  } else if (!BLD) {
    // starter step (1): in front of the quarter turn, outside the opening
    tread(1, [[0, 73], [73, 73], [73, 94.3 + C.NOSE], [0, 94.3 + C.NOSE]]);
    add('Riser 1', 'stair', box(0, 73, 94.3 - C.RT, 94.3, 0, R - T));
    // quarter turn: 3 winders as drawn (lines from inner corner P), to be balanced on site
    tread(2, [P0, A, B]); tread(3, [P0, B, Cc, D]); tread(4, [P0, D, E]);
    add('Riser 2', 'stair', box(0, 73, 73, 74.5, R - T, 2 * R - T));
    riserAlong(3, B, P0); riserAlong(4, D, P0);
  } else {
    // builder's drawing (approximate): 4 winders over the first ~110 cm, entry from the room side
    const D2 = [40, 0], E2 = [80, 0], F2 = [X5, 0], G2 = [X5, 73];
    tread(1, [P0, A, B]); tread(2, [P0, B, Cc, D2]); tread(3, [P0, D2, E2]); tread(4, [P0, E2, F2, G2]);
    add('Riser 1', 'stair', box(0, 73, 73, 74.5, 0, R - T));
    riserAlong(2, B, P0); riserAlong(3, D2, P0); riserAlong(4, E2, P0);
  }
  // straight flight
  for (let k = K0; k <= NR - 1; k++) {
    const x0 = X5 + (k - K0) * G, sw = V2 ? 75 : W;
    tread(k, [[x0 - C.NOSE, 0], [x0 + G, 0], [x0 + G, sw], [x0 - C.NOSE, sw]]);
    add(`Riser ${k}`, 'stair', box(x0 - C.RT, x0, 0, sw, (k - 1) * R - T, k * R - T));
  }
  add(`Riser ${NR}`, 'stair', box(XA - C.RT, XA, 0, V2 ? 75 : W, (NR - 1) * R - T, F2F));
  if (XA < C.TL - 1) add('Floor extension (builder version)', 'slab', box(XA, C.TL, 0, W, CEIL, F2F), `The builder's stair arrives at ${XA.toFixed(0)} cm: the opening would close ${(C.TL - XA).toFixed(0)} cm earlier`);
  // stringers + soffit under the straight flight
  const zn = x => R * (K0 + (x - X5) / G); // nosing line
  const S = 32;                           // nosing line to soffit, vertical
  // stair underside: sloped (closed stair on stringers) or, with alignSteps, the stair sits on the bookcase and its
  // underside is stepped: under tread k it is k·R minus the tread thickness
  const kAt = x => x < X5 ? K0 - 1 : K0 + Math.floor((x - X5) / G);
  const zs = x => !p.alignSteps ? zn(x) - S : (x >= XA ? hz : kAt(x) * R - T);
  const xa = X5, xb = XA;
  const string = (y0, y1, name) => add(name, 'stair', prism([[xa, Math.max(0, zs(xa))], [xb, zs(xb)], [xb, F2F], [xb - 10, F2F], [xa, zn(xa) + 6]].map(q => q), 'xz', y0, y1));
  if (!p.alignSteps) { string(0, 3.5, 'Wall stringer');
  string(69.5, 73, 'Outer stringer');
  add('Stair soffit (underside)', 'stair', prism([[xa, zs(xa)], [xb, zs(xb)], [xb, zs(xb) + 1.5], [xa, zs(xa) + 1.5]], 'xz', 3.5, 69.5)); }
  add('Handrail (wall side)', 'stair', prism([[X5, zn(X5) + 88], [XA, zn(XA) + 88], [XA, zn(XA) + 93], [X5, zn(X5) + 93]], 'xz', 5, 9), 'Handrail ~90 cm above the nosing line');

  // ---------- steel (variant 15 risers, 2 posts) ----------
  // HEA 100: 96 × 100, flanges 8 mm, web 5 mm. Soffit flush with ceiling (268).
  const JB = 273.7, JH = 14;   // existing steel joists: underside at 2.737 m (measured), 14 cm high
  const hx0 = V2 ? 57 : 73, hx1 = V2 && !V3 ? 261 : 286.5, hy = 73, hz = JB - 9.6;   // v2: from joist 1 (57 cm) to joist 4 (261 cm)   // HEA 100 sits under the cut joists   // option: runs to the party wall, 12 cm bearing in the wall
  add('HEA 100 trimmer (chevêtre)', 'steel', box(hx0, hx1, hy, hy + 10, hz, hz + 0.8), V3 ? 'HEA 100 · 16.7 kg/m · under the 4 cut joists, from joist 1 to the end of the hole; post at the far end, left-end support to confirm' : V2 ? 'HEA 100 · 16.7 kg/m · under the cut joists, from joist 1 to joist 4; post under joist 4, left-end support to confirm' : 'HEA 100 · 16.7 kg/m');
  add('HEA 100 trimmer (chevêtre)', 'steel', box(hx0, hx1, hy + 4.75, hy + 5.25, hz + 0.8, hz + 8.8));
  add('HEA 100 trimmer (chevêtre)', 'steel', box(hx0, hx1, hy, hy + 10, hz + 8.8, hz + 9.6));
  // IPE 100 posts: 100 deep (y) × 55 wide (x), flange 5.7 mm, web 4.1 mm
  const post = (x0, label) => {
    const n = `IPE 100 post – ${label}`, i = 'IPE 100 · 8.1 kg/m · on welded 15 mm plate 63 × 15 cm';
    add(n, 'steel', box(x0, x0 + 5.5, 73, 73.57, 1.5, hz), i);
    add(n, 'steel', box(x0 + 2.55, x0 + 2.95, 73.57, 82.43, 1.5, hz), i);
    add(n, 'steel', box(x0, x0 + 5.5, 82.43, 83, 1.5, hz), i);
    add(`Base plate – ${label}`, 'steel', box(x0 + 2.75 - 31.5, x0 + 2.75 + 31.5, 70.5, 85.5, 0, 1.5), '15 mm plate, 63 × 15 cm, welded to 2 existing joists');
  };
  if (!V2) post(73, 'party-wall side');   // v2's entry steps come out where this post stands
  post(V2 && !V3 ? 255.75 : 281, V2 && !V3 ? 'under joist 4' : 'far side');

  // ---------- existing joists (measured from the party wall: 57-62, 126-131, 192-197, 256-261) ----------
  { const opEnd = V3 ? C.TL : V2 || BLD ? XA : C.TL;   // where the opening stops for this stair
    [[57, 62], [126, 131], [192, 197], [256, 261]].forEach(([a, b], k) => {
      const cut = a < opEnd - 1, nm = `Joist ${k + 1} (${a}–${b} cm)`;
      const inf = cut ? `Existing steel joist, 14 cm · cut at the opening, now resting on the HEA` : `Existing steel joist, 14 cm · stays whole with this stair`;
      add(nm, 'joists', box(a, b, cut ? 73 : 0, 500, JB, JB + JH), inf);
    });
    if (opEnd < C.TL - 1) add('Opening ends at joist 4', 'joists', box(opEnd, 256, 0, 73, JB, JB + JH), 'The shorter stair stops against joist 4, so it can stay uncut', 0x8a6a48);
  }
  // casing over the beam above the bookshelf (fire protection board)
  add('Beam casing (Placoflam)', 'shelf', box(Math.min(hx0, 73), V2 && !V3 ? 262.6 : 286.5, 73, 94.3 + C.NOSE, hz, CEIL), 'Plasterboard casing over the HEA, flush with the ceiling', 0xe9e7e1);

  // ---------- coat cupboard under the top of the flight ----------
  // 73 wide (the stair width), p.cupL long, doors in its end face at the far post, towards the entrance door.
  const XE = V2 && !V3 ? 262.6 : 286.5, CX0 = XE - p.cupL,   // v2: everything stops at the post under joist 4
  CW = 73, dT = 1.9, th = 2.2;
  const ci = `Coat cupboard under the stair · ${CW} cm wide × ${p.cupL} cm deep · opens towards the entrance door`;
  add('Cupboard panel (room side)', 'cupboard', prism([[CX0, 0], [XE, 0], [XE, Math.min(zs(XE), hz)], [CX0, Math.min(zs(CX0), hz)]], 'xz', CW - th, CW), ci);
  add('Cupboard base', 'cupboard', box(CX0, XE, 0, CW - th, 0, 10), ci);
  add('Hat shelf', 'cupboard', box(CX0, XE, 0, CW - th, 182, 182 + th), 'Hat shelf at 182 cm');
  add('Shoe shelf', 'cupboard', box(CX0, XE, 0, CW - th, 30, 30 + th), 'Shoe shelf at 30 cm');
  const mid = (CX0 + XE) / 2, hw = Math.min(25, p.cupL / 2 - 3);
  add('Hanging rail', 'cupboard', box(mid - 1.2, mid + 1.2, 0, CW - th, 174, 176.4), 'Rail at 175 cm, front to back: coats face the doors');
  for (let c = 0; c < 6; c++) { const cy = 7 + c * (CW - th - 14) / 5; add('Coat (for scale)', 'coats', box(mid - hw, mid + hw, cy - 3, cy + 3, 80, 173)); }
  if (p.cupDoors) {
    const dw = (CW - 0.4 * 3) / 2, dh = Math.min(zs(XE), hz) - 0.4;
    for (let d = 0; d < 2; d++) { const y = 0.4 + d * (dw + 0.4); add('Cupboard door', 'cupboard', box(XE, XE + dT, y, y + dw, 10.4, dh), `Door ${dw.toFixed(0)} × ${(dh - 10.4).toFixed(0)} cm, facing the entrance`); }
  }

  // ---------- bookshelf framed by the two posts ----------
  const FY = 94.3 + C.NOSE;        // front face, in line with the nosing of the starter step
  const BX0 = V2 ? 79 : 73, L0 = BX0 + 7.3, L1 = V2 && !V3 ? 254.6 : 279.2;     // inner faces of the clad posts (v2: left upright moves past the entry steps)
  add(V2 ? 'Left upright (no post behind it in v2)' : 'Cladding – left upright', 'shelf', box(BX0, L0, 73, FY, 0, hz), V2 ? 'Bookshelf end panel' : 'Clads the IPE post (fire board + finish)');
  if (!V2 || V3) add('Cladding – right upright', 'shelf', box(L1, 286.5, 73, FY, 0, hz), 'Clads the IPE post (fire board + finish)');
  if (V2 && !V3) add('Cladding – post under joist 4', 'shelf', box(254.6, 262.6, 73, FY, 0, hz), 'Clads the IPE post under joist 4: the right end of the bookshelf');
  const nb = p.bays, SW = L1 - L0, cwid = SW / nb;
  const yDeep = FY - p.deep, yS = p.stairBack ? 74 : 73, dlim = CX0 - th, deepOn = p.deep > 12;
  // a board at height h can go deep (under the flight) from xs(h) to the cupboard
  const xs = h => Math.min(Math.max(p.alignSteps ? X5 + (Math.ceil((h + th + 1 + T) / R - 1e-6) - K0) * G : X5 + ((h + th + 1 + S) / R - K0) * G, L0), dlim);
  // shelf heights, continuous across the width. Bottom row: closed cabinets (58 cm). Rows that are mostly
  // deep (under the flight) get tall openings; mostly-shallow rows stay at 25 cm max (poche, standard books).
  const TALL = [35, 42, 30, 38], SHORT = [26, 30, 24, 28, 30, 25];
  const n0 = 2;   // bottom row: two cabinets (orange and ochre)
  const B0 = p.baseDoors ? 0 : 8, levels = [B0];   // with floor-length doors the cabinets sit right on the floor
  const CUS = Array.isArray(p.layout) && p.layout.length ? p.layout : null;
  if (CUS) {   // custom rows, bottom to top: { h: clear height, n: compartments, s: shifted by half }
    let h = B0;
    for (let r = 0; r < CUS.length - 1; r++) { const nh = h + th + Math.max(12, +CUS[r].h || 0); if (nh + th > hz - 12) break; levels.push(nh); h = nh; }
  } else if (p.alignSteps) {
    // the layout Theo chose: cabinets, then from the bottom up the biggest row, a bit smaller, the smallest,
    // two of the same height, and the last row takes what is left under the beam
    let h = B0;
    if (p.passage || p.baseDoors) { h = B0 + th + Math.min(61, p.baseH); levels.push(h); }
    let seq = [45, 42, 26, 29, 29];
    const avail = hz - (h + th) - seq.length * th, want = seq.reduce((x, y) => x + y, 0);
    if (avail - want < 22) { const k = (avail - 26) / want; seq = seq.map(v => v * k); }
    seq.forEach(g => { h += th + g; levels.push(h); });
  } else {
    // automatic: the cabinet row, then p.nRows open rows sharing the rest of the height.
    // With "varied" on, the lowest open row (deep, under the flight) is a bit taller and the others vary slightly.
    let h = B0;
    if (p.passage || p.baseDoors) { h = B0 + th + Math.min(61, p.baseH); levels.push(h); }
    const N = Math.max(2, Math.round(p.nRows)), rem = hz - (h + th) - (N - 1) * th;
    const WV = [1.25, 0.96, 1.04, 0.97, 1.02, 0.95, 1.03, 0.98, 1.01, 0.96, 1.02, 0.99];
    const w = Array.from({ length: N }, (_, i) => p.varied ? WV[i % WV.length] : 1), ws = w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < N - 1; i++) { h += th + rem * w[i] / ws; levels.push(h); }
  }
  // like brickwork: every other row is shifted by half a compartment
  const posFor = r => {
    const out = [];
    if (CUS) {
      const c = CUS[Math.min(r, CUS.length - 1)], n = Math.max(1, Math.min(8, Math.round(+c.n || 1))), o = c.s ? 0.5 : 0;
      for (let i = 1; i < n + 1; i++) { const f = i - o; if (f > 0 && f < n) out.push(L0 + f * SW / n - th / 2); }
      if (r === 0 && p.passage && out.length) out[0] = Math.max(out[0], L0 + 45);
      return out.filter((x, i, a) => x > L0 + 12 && x < L1 - 12 - th && (i === 0 || x - a[i - 1] > 12)).sort((a, b) => a - b);
    }
    const off = p.varied && r % 2 ? 0.5 : 0;
    if (r === 0 && (p.baseDoors || p.passage)) { for (let i = 1; i < n0; i++) out.push(L0 + i * SW / n0 - th / 2); return out; }
    for (let i = 1; i < nb + 1; i++) { const f = i - off; if (f > 0 && f < nb) out.push(L0 + f * cwid - th / 2); }
    return out.filter((x, i, a) => x > L0 + 15 && x < L1 - 15 - th && (i === 0 || x - a[i - 1] > 18)).sort((a, b) => a - b);
  };
  if (!p.baseDoors) add('Kick plate', 'shelf', box(L0, L1, FY - th, FY, 0, 8));
  const rows = [], deepTops = [];
  let maxDeepTop = 0;
  levels.forEach((h, r) => {
    // board (the bottom one sits behind the sliding doors when they go to the floor)
    const xd = xs(h), bf = r === 0 && p.baseDoors ? FY - 4.4 : FY;
    if (deepOn && xd < dlim - 5) {
      if (xd > L0) add('Shelf', 'shelf', box(L0, xd, yS, bf, h, h + th), `${(FY - yS).toFixed(0)} cm usable, beside the flight`);
      add('Deep shelf (under stair)', 'shelf', box(xd, dlim, yDeep, bf, h, h + th), `${p.deep} cm deep under the flight · 22 mm board`);
      add('Shelf', 'shelf', box(dlim, L1, yS, bf, h, h + th), `In front of the coat cupboard · ${(FY - yS).toFixed(0)} cm usable`);
    } else add('Shelf', 'shelf', box(L0, L1, yS, bf, h, h + th), `${(FY - yS).toFixed(0)} cm usable`);
    // row above this board
    const zb = h + th, zt = r + 1 < levels.length ? levels[r + 1] : hz;
    const P = posFor(r);
    // deep zone of this row starts and ends on an upright, so its edges hide behind them
    const xr0 = r + 1 < levels.length && deepOn ? xs(levels[r + 1]) : dlim;
    // start on an upright when that costs little, otherwise exactly where the stair allows (with a small side panel);
    // run right up to the coat cupboard
    const snap = P.find(x => x >= xr0 - 5) ?? dlim;   // up to 5 cm: the top board is scribed to the stair underside
    const xr = xr0 <= L0 + 1 ? L0 : (snap - xr0 > 12 ? xr0 : snap);
    const dEnd = dlim;
    const deep = dEnd - xr > 12;
    const onUp = x => P.some(u => Math.abs(u - x) < 0.5);
    rows.push({ zb, zt, P, deepFrom: deep ? xr : null });
    if (deep) {
      maxDeepTop = zt;
      const pEnd = r === 0 && p.passage && xr <= L0 + 1 && p.deep <= 60 ? (P[0] ?? L0) : xr;
      if (pEnd > xr) add('Secret passage', 'passage', box(xr + 2, pEnd - 2, yDeep - 1.2, yDeep - 0.6, zb, zb + 0.6),
        `Open at the back: ${(pEnd - xr).toFixed(0)} × ${(zt - zb).toFixed(0)} cm, through to the space under the stair and the coat cupboard`);
      add('Back panel (under stair)', 'shelf', box(pEnd, dEnd, yDeep - 1.2, yDeep, zb, zt));
      if (xr <= L0 + 1) add('Side panel (under stair)', 'shelf', box(L0 - th, L0, yDeep - 1.2, 73, zb, zt));
      else if (!onUp(xr)) add('Side panel (under stair)', 'shelf', box(xr, xr + th, yDeep - 1.2, 73, zb, zt), 'Closes the deep part where the stair gets too low');
      const tunnel = r === 0 && p.passage && p.deep > 60;
      if (tunnel) add('Secret passage', 'passage', box(xr + 2, dEnd - 2, yDeep + 1, FY - 47, zb, zb + 0.6), `Tunnel behind the cabinets, ${(FY - 46 - yDeep).toFixed(0)} cm deep × ${(zt - zb).toFixed(0)} cm high, from the left cabinet to the coat cupboard`);
      if (!onUp(dEnd) && !tunnel) add('Side panel (deep shelves / cupboard)', 'shelf', box(dEnd, dEnd + th, yDeep - 1.2, CW - th, zb, zt), 'Separates the deep shelves from the coat cupboard');
    }
    if (p.stairBack) {
      const a0 = deep ? xr : L1;
      if (a0 > L0) add('Back panel (stair side)', 'shelf', box(L0, a0, 73, 74, zb, zt), 'Closes the shelf on the stair side – also acts as the guard');
      if (deep) add('Back panel (stair side)', 'shelf', box(dEnd + th, L1, 73, 74, zb, zt));
    }
    P.forEach(x => {
      const dd = deep && x >= xr - 0.1 && x <= dEnd + 0.1;
      add('Upright', 'shelf', box(x, x + th, dd ? (r === 0 && p.passage && p.deep > 60 ? FY - 46 : yDeep) : yS, r === 0 && p.baseDoors ? FY - 4.4 : FY, zb, zt));
    });
  });
  // bottom row: cabinet doors with a round finger hole, colours as in the inspiration photo
  if (p.baseDoors && rows.length) {
    const r0 = rows[0], edges = [L0, ...r0.P.flatMap(x => [x, x + th]), L1];
    const COLS = [0xe2572b, 0xc99a3a, 0x6fa3c7, 0xd9662f, 0xc99a3a];
    for (let i = 0; i < edges.length; i += 2) {
      const xa = edges[i] + 0.2, xb = edges[i + 1] - 0.2, c = COLS[(i / 2) % COLS.length];
      const isPass = i === 0 && p.passage, half = (xb - xa) / 2, ov = 1.5;
      // two sliding panels in a double track, set just behind the front face
      const pan = [[xa, xa + half + ov, FY - 4.2, FY - 2.4, 'back'], [xb - half - ov, xb, FY - 2.2, FY - 0.4, 'front']];
      pan.forEach(([x0, x1, y0, y1, w], j) => {
        add(isPass ? 'Sliding door – secret passage behind' : 'Sliding door', 'shelf', box(x0, x1, y0, y1, 0.8, r0.zt - 0.4),
          isPass ? 'Slides open like the others: behind it, the passage under the stair' : `Sliding door ${(x1 - x0).toFixed(0)} × ${(r0.zt - 1.2).toFixed(0)} cm, down to the floor (${w} track)`, c);
        const cx = j === 0 ? x0 + 6 : x1 - 6, cz = r0.zt - 14, rr = 1.9, circ = [];
        for (let k2 = 0; k2 < 16; k2++) circ.push([cx + rr * Math.cos(-k2 * Math.PI / 8), cz + rr * Math.sin(-k2 * Math.PI / 8)]);
        add('Finger hole', 'shelf', prism(circ, 'xz', y1, y1 + 0.2), 'Round finger pull', 0x1c1c1c);
      });
      add('Door track', 'shelf', box(xa, xb, FY - 4.4, FY, 0, 0.6), 'Double sliding track, set in the floor', 0x8a6a48);
    }
  }
  // bottom row under the first board: plinth zone 0..8 closed
  deepTops.push(maxDeepTop);
  const allLevels = [levels], bws = rows.map(rw => rw.P.length + 1), bw = cwid;
  add('Under-stair storage (open to the cupboard)', 'cupboard', box(L0, CX0, 0, 0.6, 0, 1), `Open space behind the deep shelves, about ${(yDeep - 1.2).toFixed(0)} cm deep, reached from the coat cupboard`);
  const clear = D0 - (XE + dT);
  // ---------- a little one playing hide and seek in the space under the stair, behind the cupboard ----------
  { const bx = CX0 - 30, by = 19, skin = 0xf2c7a5, suit = 0x8fc1d9, i = 'Hide-and-seek champion';
    const cyl = (cx, cy, r, z0, z1, n = 14) => prism(Array.from({ length: n }, (_, k) => [cx + r * Math.cos(-k * 2 * Math.PI / n), cy + r * Math.sin(-k * 2 * Math.PI / n)]), 'xy', z0, z1);
    add('Baby', 'baby', box(bx - 6, bx + 6, by - 8, by + 8, 2, 25), i, suit);                 // onesie
    add('Baby', 'baby', box(bx + 2, bx + 19, by - 7, by - 1.5, 0, 8), i, suit);               // legs
    add('Baby', 'baby', box(bx + 2, bx + 19, by + 1.5, by + 7, 0, 8), i, suit);
    add('Baby', 'baby', box(bx + 19, bx + 22, by - 7, by - 1.5, 0, 6), i, skin);              // feet
    add('Baby', 'baby', box(bx + 19, bx + 22, by + 1.5, by + 7, 0, 6), i, skin);
    add('Baby', 'baby', box(bx, bx + 12, by - 11, by - 8, 13, 21), i, suit);                  // arms
    add('Baby', 'baby', box(bx, bx + 12, by + 8, by + 11, 13, 21), i, suit);
    add('Baby', 'baby', box(bx + 12, bx + 15, by - 11, by - 8, 13, 19), i, skin);             // hands
    add('Baby', 'baby', box(bx + 12, bx + 15, by + 8, by + 11, 13, 19), i, skin);
    add('Baby', 'baby', cyl(bx, by, 4, 25, 28), i, skin);                                     // neck
    add('Baby', 'baby', cyl(bx, by, 6.5, 27, 30), i, skin);                                   // head, layered
    add('Baby', 'baby', cyl(bx, by, 8, 30, 38), i, skin);
    add('Baby', 'baby', cyl(bx, by, 6.5, 38, 41), i, skin);
    add('Baby', 'baby', cyl(bx - 1, by, 4, 41, 42.5), i, 0x9a6b45);                           // a tuft of hair
    add('Baby', 'baby', box(bx + 7.6, bx + 8.4, by - 4, by - 2, 33.5, 35.5), i, 0x2a2a2a);   // eyes
    add('Baby', 'baby', box(bx + 7.6, bx + 8.4, by + 2, by + 4, 33.5, 35.5), i, 0x2a2a2a);
    add('Baby', 'baby', box(bx + 7.5, bx + 8.3, by - 2, by + 2, 30.5, 31.5), i, 0xc86a6a);   // smile
  }

  // =====================================================================
  // ---------- rest of the flat (walls from the surveyed plan) ----------
  // plan pixels -> world cm: x = (992 - px) / s, y = (700 - py) / s
  const s_ = 1.162, X = px => (992 - px) / s_, Y = py => (700 - py) / s_, FH = CEIL;
  const Wl = (n, a, b, c, d, z0 = 0, z1 = FH) => add(n, 'flat', box(X(b), X(a), Y(d), Y(c), z0, z1));
  // floor of the whole flat
  add('5th floor (flat)', 'context', box(-37, X(105), Y(1375), -20, -6, 0));
  // load-bearing wall: full 37 cm thickness behind the séjour (the séjour model shows its first 20 cm)
  add('Load-bearing wall (refend)', 'flat', box(-37, D0, Y(745), -20, 0, FH));
  add('Load-bearing wall (refend)', 'flat', box(D1, X(519), Y(745), -20, 0, FH));
  add('Load-bearing wall (refend)', 'flat', box(D0, D1, Y(745), -20, DH, FH));
  Wl('Façade (bedroom)', 105, 262, 75, 120); Wl('Façade (bedroom)', 262, 383, 75, 120, 0, 95); Wl('Façade (bedroom)', 262, 383, 75, 120, 245, FH); Wl('Façade (bedroom)', 383, 532, 75, 120);
  Wl('Outer wall', 105, 149, 120, 900);
  Wl('Load-bearing wall (bedroom)', 149, 437, 700, 745); Wl('Load-bearing wall (bedroom)', 437, 519, 700, 745, 204, FH);
  Wl("Partition (salle d'eau)", 410, 422, 745, 755); Wl("Partition (salle d'eau)", 410, 422, 845, 857); Wl("Partition (salle d'eau)", 410, 422, 755, 845, 204, FH);
  Wl("Wall (salle d'eau)", 105, 425, 857, 900);
  Wl('Wall to the landing (entrance)', 380, 425, 880, 895); Wl('Wall to the landing (entrance)', 380, 425, 975, 985); Wl('Wall to the landing (entrance)', 380, 425, 895, 975, 204, FH);
  Wl('Partition (bathroom door)', 380, 432, 985, 998); Wl('Partition (bathroom door)', 505, 657, 985, 998); Wl('Partition (bathroom door)', 432, 505, 985, 998, 204, FH);
  Wl('Wall (bathroom)', 380, 425, 998, 1170);
  Wl('Wall (bathroom, step)', 412, 457, 1170, 1375);
  [[457, 475], [505, 548], [617, 733], [852, 1035]].forEach(([a, b]) => Wl('Façade (courtyard)', a, b, 1330, 1375));
  [[475, 505, 228, 258], [548, 617, 105, 258], [733, 852, 95, 245]].forEach(([a, b, lo, hi]) => { Wl('Façade (courtyard)', a, b, 1330, 1375, 0, lo); Wl('Façade (courtyard)', a, b, 1330, 1375, hi, FH); });
  Wl('Partition (bedroom 2)', 657, 669, 745, 820); Wl('Partition (bedroom 2)', 657, 669, 905, 1330); Wl('Partition (bedroom 2)', 657, 669, 820, 905, 204, FH);
  Wl('Party wall (mitoyen)', 992, 1035, 700, 1375);

  // ---------- bathroom (old kitchen + WC), from the sketch ----------
  const bxL = X(657), bxR = X(425), bxJ = X(457), byT = Y(998), byJ = Y(1170), byF = Y(1330);   // inner faces
  const TT = 0.8, TH = 210;   // tiles stop one row above the relief row                                     // tile skin thickness, tiled height
  const tile = (n, b, g = 'tile') => add(n, g, b, '10 × 10 cm glazed tiles, a row of relief tiles at 1.90–2.00 m, one plain row above');
  add('Bathroom floor', 'tilefloor', box(bxL, bxR, byJ, byT, 0, 0.4), '30 cm floor tiles');
  add('Bathroom floor', 'tilefloor', box(bxL, bxJ, byF, byJ, 0, 0.4), '30 cm floor tiles');
  { const wins = [[X(617), X(548), 105, 258], [X(505), X(475), 228, 258]].sort((a, b) => a[0] - b[0]); let x = bxL;
    wins.forEach(([a, b, lo, hi]) => { tile('Tiles – window wall', box(x, a, byF, byF + TT, 0, TH)); tile('Tiles – window wall', box(a, b, byF, byF + TT, 0, Math.min(lo, TH))); if (hi < TH) tile('Tiles – window wall', box(a, b, byF, byF + TT, hi, TH)); x = b; });
    tile('Tiles – window wall', box(x, bxJ - TT, byF, byF + TT, 0, TH)); }
  tile('Tiles – shower wall', box(bxJ - TT, bxJ, byF + TT, byJ, 0, TH));
  // bath across the window wall, wall to wall, tiled front with the patterned band
  const ba0 = bxL + TT, ba1 = bxJ - TT, bb0 = byF + TT + 10, bb1 = bb0 + 70, BH = 62;
  // one row of flat tiles along the window wall, at the bath rim, then the bath
  tile('Tiled ledge along the window wall', box(ba0, ba1, byF + TT, bb0, 0, BH), 'tileFix');
  add('Bath front (tiled)', 'tileApron', box(ba0, ba1, bb1 - 1.8, bb1, 0, BH - 2), 'Bath front: 6 rows of 10 cm tiles, the second row from the top in relief tiles');
  const ix0 = ba0 + 10, ix1 = ba1 - 10, iy0 = bb0 + 8, iy1 = bb1 - 8, bi = 'Bath 170 × 70 cm';
  add('Bath rim', 'bath', box(ba0, ba1, iy1, bb1, BH - 2, BH), bi); add('Bath rim', 'bath', box(ba0, ba1, bb0, iy0, BH - 2, BH), bi);
  add('Bath rim', 'bath', box(ba0, ix0, iy0, iy1, BH - 2, BH), bi); add('Bath rim', 'bath', box(ix1, ba1, iy0, iy1, BH - 2, BH), bi);
  add('Bath', 'bath', box(ix0, ix1, iy0, iy1, 14, 16), bi);
  add('Bath', 'bath', box(ix0, ix1, iy0, iy0 + 1.5, 16, BH - 2), bi); add('Bath', 'bath', box(ix0, ix1, iy1 - 1.5, iy1, 16, BH - 2), bi);
  add('Bath', 'bath', box(ix0, ix0 + 1.5, iy0, iy1, 16, BH - 2), bi); add('Bath', 'bath', box(ix1 - 1.5, ix1, iy0, iy1, 16, BH - 2), bi);
  // shower over the bath, on the step wall
  const blk = 0x222222, sy = bb0 + 30, sx = bxJ - TT;
  add('Shower rail', 'bath', box(sx - 3, sx - 1.5, sy - 1, sy + 1, 80, 205), 'Shower over the bath', blk);
  add('Shower arm', 'bath', box(sx - 22, sx, sy - 1, sy + 1, 205, 207), 'Shower over the bath', blk);
  add('Shower head', 'bath', box(sx - 30, sx - 14, sy - 8, sy + 8, 200, 202.5), 'Shower head', blk);
  add('Bath mixer', 'bath', box(sx - 6, sx, sy - 15, sy + 15, 72, 77), 'Bath and shower mixer', blk);
  add('Bath spout', 'bath', box(sx - 14, sx, sy - 1, sy + 1, 64, 66), 'Bath spout', blk);
  // low tiled boxing along the left wall with a ledge on top, the vanity in front of it
  const lx0 = bxL + TT, lx1 = lx0 + 10, wood = 0xd8b48a, vy0 = bb1, vy1 = byT, LH = 110;
  // left wall tiled around the bath, up to the low wall
  tile('Tiles – left wall (bath)', box(bxL, bxL + TT, byF, vy0 + 10, 0, TH));
  // low wall at the bath end and the boxing behind the sink: same height, 1 tile deep, 3 tiles above the vanity top
  tile('Low wall at the end of the bath', box(lx0, lx0 + 62, vy0, vy0 + 10, 0, LH), 'tileFix');
  tile('Shelf behind the basin (tiled upstand on the worktop)', box(lx0, lx1, vy0 + 10, vy1, 90, LH), 'tileFix');
  const vx1 = lx0 + 62;
  add('Vanity top', 'bath', box(lx0, vx1, vy0 + 10, vy1, 86, 90), `Wooden worktop ${(vy1 - vy0 - 10).toFixed(0)} × 62 cm at 90 cm, over the washing machine`, wood);
  // wooden cabinet doors with small brass knobs under the worktop (the washing machine stays open)
  { const ply = 0xa86a3e, brass = 0xc9a24a, dx = vx1 - 3, c0 = vy0 + 10, c1 = byT - 62.5, n = 3, w = (c1 - c0) / n;
    add('Cabinet plinth', 'bath', box(lx0, dx - 6, c0, c1, 0, 9), 'Recessed plinth', 0x6f4a2e);
    add('Cabinet side', 'bath', box(lx0, dx, c1, c1 + 1.8, 0, 86), 'Cabinet side next to the washing machine', ply);
    for (let i = 0; i < n; i++) {
      const a = c0 + i * w + 0.2, z1 = 85.5;
      add('Cabinet door', 'bath', box(dx, dx + 1.9, a, a + w - 0.4, 9.5, z1), `Wooden door ${(w - 0.4).toFixed(0)} × ${(z1 - 9.5).toFixed(0)} cm`, ply);
      const ky = i % 2 ? a + 4 : a + w - 4.4;
      add('Brass knob', 'bath', box(dx + 1.9, dx + 3.4, ky - 0.9, ky + 0.9, z1 - 7.5, z1 - 5.7), 'Small brass knob', brass);
    } }
  const bcy = (vy0 + 10 + vy1 - 62) / 2;
  add('Basin', 'bath', box(lx1 + 6, vx1 - 4, bcy - 28, bcy + 28, 90, 102), 'Countertop basin 56 × 42 cm');
  add('Basin bowl', 'bath', box(lx1 + 9, vx1 - 7, bcy - 25, bcy + 25, 102, 102.2), 'Basin', 0xdfe3e6);
  add('Basin tap', 'bath', box(lx1, lx1 + 15, bcy - 1, bcy + 1, 104.5, 106.5), 'Wall-mounted tap', blk);
  add('Basin tap', 'bath', box(lx1 + 13, lx1 + 15, bcy - 1, bcy + 1, 103, 106.5), 'Wall-mounted tap', blk);
  add('Tap handle', 'bath', box(lx1, lx1 + 2.5, bcy - 18, bcy - 14, 102.5, 106.5), 'Tap handle', blk);
  add('Tap handle', 'bath', box(lx1, lx1 + 2.5, bcy + 14, bcy + 18, 102.5, 106.5), 'Tap handle', blk);
  // washing machine in the corner by the door, on the vanity side (from the new plan)
  { const mx0 = bxL + TT + 1, my1 = byT - 1;
    add('Washing machine', 'bath', box(mx0, mx0 + 60, my1 - 60, my1, 0, 85), 'Washing machine 60 × 60 cm');
    const cx = mx0 + 60.1, cyy = my1 - 30, rr = 15, c = [];
    for (let k2 = 0; k2 < 24; k2++) c.push([cyy + rr * Math.cos(k2 * Math.PI / 12), 45 + rr * Math.sin(k2 * Math.PI / 12)]);
    add('Washing machine door', 'bath', prism(c.map(([y, z]) => [y, z]), 'xy', 0, 1).map(t => t.map(([y, z, w]) => [cx + w * 0.4, y, z])), 'Washing machine', 0x3a3f44); }

  {
  // ---------- kitchen (old bedroom), from the IKEA plan ----------
  // IKEA dimensions in mm: along the outer wall from the façade, and along the refend from the outer wall
  const KX = e => X(149) - e / 10, KY = d => Y(120) - d / 10, WTP = 0xc49a6c, FR = 0xf1efe9, APP = 0x2a2c2f;
  const kz = 88, kd = 60;
  const kInfo = { 7: 'Base unit 60', 6: 'Oven 60, hob above', 5: 'Base unit 60', 4: 'Dishwasher 45', 3: 'Sink unit 60', 2: 'Corner unit' };
  [[7, 884, 1484], [6, 1484, 2084], [5, 2084, 2684], [4, 2684, 3134], [3, 3134, 3734], [2, 3734, 5010]].forEach(([n, d0, d1]) => {
    const y0 = KY(d1), y1 = KY(d0), x1 = KX(0), x0 = KX(kd * 10);
    add(`Kitchen unit ${n}`, 'kitchen', box(x0 + 2, x1, y0, y1, 10, kz), kInfo[n], 0xe6e3dc);
    add(`Kitchen front ${n}`, 'kitchen', box(x0, x0 + 2, y0 + 0.2, y1 - 0.2, 10, kz - 0.3), kInfo[n], n === 6 ? APP : 0xc99a3a);
    if (n === 6) add('Oven', 'kitchen', box(x0 - 0.2, x0, y0 + 4, y1 - 4, 50, 80), 'Oven', 0x111214);
  });
  [[1, 675, 1475]].forEach(([n, e0, e1]) => {
    add(`Kitchen unit ${n}`, 'kitchen', box(KX(e1), KX(e0), 0, kd - 2, 10, kz), 'Base unit 80', 0xe6e3dc);
    add(`Kitchen front ${n}`, 'kitchen', box(KX(e1) + 0.2, KX(e0) - 0.2, kd - 2, kd, 10, kz - 0.3), 'Base unit 80', 0xc99a3a);
  });
  add('Plinth', 'kitchen', box(KX(kd * 10) + 4, KX(0), 0, KY(884), 0, 10), 'Plinth', 0xcfcac0);
  add('Plinth', 'kitchen', box(KX(1475), KX(kd * 10), 0, kd - 4, 0, 10), 'Plinth', 0xcfcac0);
  add('Worktop', 'kitchen', box(KX(kd * 10 + 20), KX(0), 0, KY(884), kz, kz + 3), 'Worktop, top at 91 cm', WTP);
  add('Worktop', 'kitchen', box(KX(1475), KX(kd * 10 + 20), 0, kd + 2, kz, kz + 3), 'Worktop, top at 91 cm', WTP);
  // hob over the oven, sink over unit 3
  const hy = (KY(1484) + KY(2084)) / 2, hx = KX(310);
  add('Hob', 'kitchen', box(hx - 26, hx + 26, hy - 29, hy + 29, kz + 3, kz + 3.6), 'Induction hob', 0x111214);
  const sy_ = (KY(3134) + KY(3734)) / 2;
  add('Sink', 'kitchen', box(hx - 22, hx + 22, sy_ - 25, sy_ + 25, kz + 3, kz + 3.2), 'Sink', 0xb9bec4);
  add('Kitchen tap', 'kitchen', box(KX(0) - 9, KX(0) - 6, sy_ - 1.5, sy_ + 1.5, kz + 3, kz + 35), 'Tap', APP);
  add('Kitchen tap', 'kitchen', box(KX(0) - 24, KX(0) - 6, sy_ - 1.5, sy_ + 1.5, kz + 32, kz + 35), 'Tap', APP);
  // 60 cm splashback all along, shelf on top, hood over the hob
  const sz0 = kz + 3, sz1 = sz0 + 60;
  add('Splashback', 'splash', box(KX(0) - 1, KX(0), 0, KY(884), sz0, sz1), '60 cm splashback');
  add('Splashback', 'splash', box(KX(1475), KX(0) - 1, 0, 1, sz0, sz1), '60 cm splashback');
  const sh = (x0, x1, y0, y1) => add('Shelf over the splashback', 'kitchen', box(x0, x1, y0, y1, sz1, sz1 + 3), 'Shelf at the top of the splashback, 20 cm deep', WTP);
  sh(KX(200), KX(0) - 1, 0, hy - 32); sh(KX(200), KX(0) - 1, hy + 32, KY(884)); sh(KX(1475), KX(200), 1, 21);
  add('Hood', 'kitchen', box(hx - 25, KX(0) - 1, hy - 30, hy + 30, sz1, sz1 + 12), 'Hood over the hob, its underside level with the shelf', 0x8d9399);
  add('Hood chimney', 'kitchen', box(KX(0) - 26, KX(0) - 1, hy - 13, hy + 13, sz1 + 12, CEIL), 'Hood chimney', 0x8d9399);

  // fridge column at the end of the run along the load-bearing wall, before the door
  { const fx0 = KX(2085), fx1 = KX(1480);
    add('Fridge', 'kitchen', box(fx0, fx1, 0, 63, 0, 200), 'Fridge-freezer column 60 × 65 × 200 cm', FR);
    add('Fridge door line', 'kitchen', box(fx0 + 0.5, fx1 - 0.5, 63, 63.3, 129.5, 130.5), 'Fridge', 0xbdb8ae);
    add('Fridge handle', 'kitchen', box(fx0 + 4, fx0 + 6, 63, 65, 80, 120), 'Fridge', APP);
    add('Fridge handle', 'kitchen', box(fx0 + 4, fx0 + 6, 63, 65, 140, 175), 'Fridge', APP); }
  // rounded open oak shelves at the window end of the run, worktop following the curve
  { const x0 = KX(kd * 10), x1 = KX(0), y0 = KY(884), L = 35, r = 35, oak = 0xc89a66;
    const shape = (inset, ext) => { const pts = [[x1, y0], [x1, y0 + L + ext]];
      for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 + i * Math.PI / 16; pts.push([x0 + inset - ext + r + r * Math.cos(a) * 1, y0 + (L + ext - r) + r * Math.sin(a)]); }
      pts.push([x0 + inset - ext, y0]); return pts; };
    const sp = shape(0, 0);
    [10, 40, 70].forEach(z => add('Rounded open shelf', 'kitchen', prism(sp, 'xy', z, z + 2.5), 'Open oak shelves with a rounded end', oak));
    add('Worktop (rounded end)', 'kitchen', prism(shape(-2, 2), 'xy', kz, kz + 3), 'Worktop, rounded at the window end', WTP);
    add('Plinth (rounded end)', 'kitchen', prism(shape(4, -3), 'xy', 0, 10), 'Plinth', 0xcfcac0);
    add('Shelf side panel', 'kitchen', box(x0 + 2, x1, y0 - 1.8, y0, 10, kz), 'Side of the last unit', oak);
    // floating oak shelf above, rounded at the window end
    const fs = []; const fx0 = KX(250), fy0 = KY(884) - 80, fy1 = y0 + L, fr = 22;
    fs.push([x1, fy0], [x1, fy1]);
    for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 + i * Math.PI / 16; fs.push([fx0 + fr + fr * Math.cos(a), fy1 - fr + fr * Math.sin(a)]); }
    fs.push([fx0, fy0]);
  }

  // ---------- salle d'eau: WC and small basin (from the new plan) ----------
  const sx0 = X(149), sTop = Y(745), sBot = Y(857);
  add("Cupboard (salle d'eau)", 'bath', box(sx0 - 50, sx0, sBot, sTop, 0, 220), 'Storage cupboard', FR);
  const wcx = sx0 - 88;
  add('WC cistern', 'bath', box(wcx - 19, wcx + 19, sBot, sBot + 18, 0, 80), 'WC');
  add('WC', 'bath', box(wcx - 18, wcx + 18, sBot + 18, sBot + 66, 0, 40), 'WC');
  add('WC seat', 'bath', box(wcx - 18, wcx + 18, sBot + 18, sBot + 66, 40, 42.5), 'WC');
  const bsx = sx0 - 144;
  add("Basin (salle d'eau)", 'bath', box(bsx - 22, bsx + 22, sTop - 32, sTop, 78, 90), 'Small basin');

  }
  // ---------- upstairs: the room above the séjour (6th floor) ----------
  if (p.upstairs !== false) {
    const F = F2F, UH = 266, UD = 457, URW = 387, top = F + UH;
    const gi = 'Upstairs room 3.87 × 4.57 m, ceiling 2.66 m (from the plan)';
    // walls (see-through)
    add('Party wall (upstairs)', 'upstairs', box(-20, 0, 0, UD, F, top), gi);
    add('Load-bearing wall (upstairs)', 'upstairs', box(-20, URW + 20, -20, 0, F, top), gi + ' · the old door here is closed off (next-door flat)');
    // partition to the other bedroom, with a doorway straight ahead from the landing
    const BD0 = 4, BD1 = 80, DHT = 204;
    add('Partition (upstairs)', 'upstairs', box(URW, URW + 9, BD1, UD, F, top), gi);
    add('Partition (upstairs)', 'upstairs', box(URW, URW + 9, 0, BD0, F, top), gi);
    add('Partition (upstairs)', 'upstairs', box(URW, URW + 9, BD0, BD1, F + DHT, top), 'Doorway to the other bedroom');
    // mansard on the window side: 1.80 m high about 57 cm from the façade (plan), sloping up to the ceiling
    const m = Math.tan(70 * Math.PI / 180), y18 = UD - 57, yC = y18 - (UH - 180) / m, yK = UD, zK = F + 180 - 57 * m;
    add('Mansard slope', 'upstairs', prism([[yC, top], [yK, Math.max(F, zK)], [yK, Math.max(F, zK) - 3], [yC, top - 3]], 'yz', 0, URW), 'Mansard: 1.80 m high about 57 cm from the façade');
    // high cupboard over the turn of the stair (party-wall corner): it starts 65 cm above the landing,
    // which leaves more than 2 m above every step underneath it
    // verrière: 7 panes of 40 × 40 cm glass, 3 cm stiles and bottom rail, 10 cm top rail; the cupboard width takes what is left
    const NP = 7, PW = 40, ST = 3, RB = 3, RTP = 10, VL = NP * PW + (NP + 1) * ST;   // 304 cm
    const CX1 = URW - VL, CY1 = 83, PZ = F + 65;   // cupboard 83 cm wide
    const headMin = Math.min(PZ - (K0 - 1) * R, PZ - R * K0);   // above the top winder and above the nosing line at its edge
    const ci2 = `High cupboard over the turn of the stair: from ${(PZ - F).toFixed(0)} cm above the landing to the ceiling · at least ${(headMin / 100).toFixed(2)} m of headroom on the stair below`;
    add('Cupboard bottom', 'landing', box(0, CX1, 0, CY1, PZ - 4, PZ), ci2, 0xf1efe9);
    add('Cupboard back', 'landing', box(0, CX1, 0, 2, PZ, top), ci2, 0xf1efe9);
    add('Cupboard side', 'landing', box(CX1 - 2, CX1, 0, CY1, PZ - 4, top), ci2, 0xf1efe9);
    add('Cupboard top', 'landing', box(0, CX1, 0, CY1, top - 2, top), ci2, 0xf1efe9);
    add('Cupboard shelf', 'landing', box(2, CX1 - 2, 2, CY1 - 4, PZ + 110, PZ + 112), 'Shelf', 0xf1efe9);
    add('Cupboard rail', 'landing', box(4, CX1 - 4, CY1 / 2 - 1, CY1 / 2 + 1, PZ + 100, PZ + 102), 'Hanging rail', 0x8d9399);
    const dw = (CX1 - 1.2) / 2;
    for (let i = 0; i < 2; i++) add('Cupboard door', 'landing', box(0.4 + i * (dw + 0.4), 0.4 + i * (dw + 0.4) + dw, CY1, CY1 + 1.9, PZ - 4, top - 0.5), `Door ${dw.toFixed(0)} × ${(top - PZ + 3).toFixed(0)} cm`, 0xf1efe9);
    // wall along the opening, with a 50 cm verrière of square panes on top (wood frame, as in the inspiration photo)
    const WX0 = CX1, WX1 = URW, WY0 = 73, WY1 = 83, VH = PW + RB + RTP, WH = UH - VH, wi = `Wall along the opening: solid to ${(WH / 100).toFixed(2)} m, then a ${VH} cm verrière to the ceiling`;
    // door into the room, in the middle of the landing (turn right)
    const RD0 = (XA + URW) / 2 - 39, RD1 = RD0 + 78;   // centred on the landing
    add('Wall along the opening', 'landing', box(WX0, RD0, WY0, WY1, F, F + WH), wi, 0xf4f2ec);
    add('Wall along the opening', 'landing', box(RD1, WX1, WY0, WY1, F, F + WH), wi, 0xf4f2ec);
    add('Wall along the opening', 'landing', box(RD0, RD1, WY0, WY1, F + DHT, F + WH), 'Lintel over the door to the room', 0xf4f2ec);
    add('Wall under the cupboard', 'landing', box(0, WX0, WY0, WY1, F, PZ - 4), `Partition under the high cupboard, in line with the wall along the opening (${(PZ - 4 - F).toFixed(0)} cm)`, 0xf4f2ec);
    const vz0 = F + WH, vz1 = top, fr = 0x6b3f22, vinfo = `Verrière ${VL} × ${VH} cm, wood frame: ${RTP} cm top rail, ${RB} cm bottom rail and stiles`;
    add('Verrière frame', 'landing', box(WX0, WX1, WY0 + 2, WY1 - 2, vz0, vz0 + RB), vinfo, fr);
    add('Verrière frame', 'landing', box(WX0, WX1, WY0 + 2, WY1 - 2, vz1 - RTP, vz1), vinfo, fr);
    for (let i = 0; i <= NP; i++) { const x = WX0 + i * (PW + ST); add('Verrière frame', 'landing', box(x, x + ST, WY0 + 2, WY1 - 2, vz0, vz1), vinfo, fr); }
    add('Verrière glass', 'glass', box(WX0, WX1, 77.6, 78.4, vz0 + RB, vz1 - RTP), `${NP} panes of ${PW} × ${PW} cm glass (visible)`);
    // door leaves, both drawn half open
    const leaf = (hx, hy, L, ang, plane, info) => { const t = 4, c = Math.cos(ang), sn = Math.sin(ang);
      const pts = plane === 'x' ? [[hx, hy], [hx - L * c, hy + L * sn], [hx - L * c + sn * t, hy + L * sn + c * t], [hx + sn * t, hy + c * t]]
                                : [[hx, hy], [hx + L * sn, hy - L * c], [hx + L * sn + c * t, hy - L * c - sn * t + 0], [hx + c * t, hy]];
      add('Door', 'landing', prism(pts, 'xy', F + 1, F + DHT - 1), info, 0xe9e3d6); };
    leaf(RD1, WY1, RD1 - RD0, 35 * Math.PI / 180, 'x', 'Door to the room above the séjour · 78 cm');
    leaf(URW + 9, BD1, BD1 - BD0, 35 * Math.PI / 180, 'y', 'Door to the other bedroom · 76 cm');
  }

  // ---------- books on the shelves (optional) ----------
  if (p.books) {
    let sd = 7; const rnd = () => { sd = (sd + 0x6D2B79F5) | 0; let t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const PAL = [0x8c3b2e, 0x2f4a6b, 0xd8c9a3, 0x5e7d5a, 0x222222, 0xe7e2d6, 0xb5813a, 0x7a5c8a, 0xc8553d, 0x3d6e70, 0xf0d98c, 0x9aa5ad];
    const maxD = FY - yS - 1.5;
    rows.forEach((w, r) => {
      if (r === 0 && p.baseDoors) return;
      const H = w.zt - w.zb, ed = [L0, ...w.P.flatMap(x => [x, x + th]), L1];
      for (let i = 0; i < ed.length; i += 2) {
        const a = ed[i] + 0.6, b = ed[i + 1] - 0.6; if (b - a < 8) continue;
        let x = a + rnd() * 1.5, stop = b - 0.5;
        const deepC = w.deepFrom != null && a >= w.deepFrom - 0.5 && b <= dlim + 2.5;
        const col = () => PAL[Math.floor(rnd() * PAL.length)];
        if (deepC) {
          // deep shelves: big books only - art and coffee-table books (often lying flat) and BDs
          while (x < stop - 6) {
            const flat = H < 33 || rnd() < 0.35;
            if (flat) {
              const bw = Math.min(stop - x - 0.5, 26 + rnd() * 8), d = Math.min(p.deep - 3, 24 + rnd() * 8); if (bw < 18) break;
              let z = w.zb; for (let k = 0; k < 1 + Math.floor(rnd() * 4) && z + 3 < w.zt - 4; k++) { const t = 2 + rnd() * 3.5;
                add('Art book', 'books', box(x + rnd() * 1.5, x + bw - rnd() * 2, FY - 1 - d + rnd() * 2, FY - 1, z, z + t), 'Art / coffee-table book', col()); z += t; }
              x += bw + 1.5;
            } else {
              const bd = rnd() < 0.4, n = 3 + Math.floor(rnd() * 8);
              for (let k = 0; k < n && x < stop; k++) {
                const bh = Math.min(H - 1.5, bd ? 31.5 : 28 + rnd() * 7), t = bd ? 1.1 : 1.5 + rnd() * 3, d = Math.min(p.deep - 3, bd ? 24 : 23 + rnd() * 8);
                if (x + t > stop) break;
                add(bd ? 'BD' : 'Art book', 'books', box(x, x + t, FY - 1 - d, FY - 1, w.zb, w.zb + bh), bd ? 'BD' : 'Art book', bd ? PAL[(k + 3) % PAL.length] : col());
                x += t + 0.05;
              }
              x += 1;
            }
          }
          continue;
        }
        if (rnd() < 0.15) {                               // a small stack lying flat
          let z = w.zb; const bw = Math.min(b - a - 2, 18 + rnd() * 8), d = Math.min(maxD, 14 + rnd() * 6);
          for (let k = 0; k < 2 + Math.floor(rnd() * 4) && z + 4 < w.zt - 2; k++) { const t = 1.5 + rnd() * 2.5;
            add('Book', 'books', box(x, x + bw - rnd() * 3, FY - 1 - d, FY - 1, z, z + t), 'Books', col()); z += t; }
          x += bw + 1.5;
        }
        while (x < stop) {
          const poche = H < 24 || rnd() < 0.3;
          const bh = Math.min(H - 1.5, poche ? 17 + rnd() * 2 : 21 + rnd() * 10), t = poche ? 1.2 + rnd() * 2.3 : 1.8 + rnd() * 3.5;
          const d = Math.min(maxD, poche ? 11 : 15 + rnd() * 8);
          if (x + t > b) break;
          add('Book', 'books', box(x, x + t, FY - 1 - d, FY - 1, w.zb, w.zb + bh), 'Books', col());
          x += t + 0.05;
        }
      }
    });
  }
  for (const pt of parts) if (pt.name.startsWith('Riser')) { pt.col = p.riserCol; pt.info = 'Riser (contremarche) · painted yellow'; }
  const layoutUsed = rows.map((w, r) => ({ h: Math.round((w.zt - w.zb) * 10) / 10, n: CUS ? Math.round(+CUS[Math.min(r, CUS.length - 1)].n || 1) : (r === 0 && (p.baseDoors || p.passage) ? n0 : nb), s: CUS ? !!(CUS[Math.min(r, CUS.length - 1)].s) : !!(p.varied && r % 2 === 1) }));
  return { stairInfo: { head: hz - R, cutJoists: [57, 126, 192, 256].filter(a => a < (V3 ? C.TL : V2 || BLD ? XA : C.TL) - 1).length, NR, R, G, pitch: Math.atan(R / G) * 180 / Math.PI, blondel: 2 * R + G }, shelfFront: FY, shelfLeft: L0, shelfRight: L1, layoutUsed, parts, C, levels, rows, allLevels, bws, deepTops, bw, zs, clear, RW, D0 };
}

const api = { C, build };
if (typeof module !== 'undefined') module.exports = api; else root.STAIR = api;
})(this);
