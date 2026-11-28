// Paper Samurai: the village. One stage: a Meiji-era village in autumn, built in the papercraft pop-up style.
//
// PAPER SPEC (SKILL.md section 3)
// BRIEF    a samurai game, one stage, starting in a village in the Meiji era (1868-1912), male samurai hero. Autumn,
//          late afternoon; calm, lived-in, the old world meeting the new (a rickshaw, a telegraph pole).
// SUBJECT  a riverside village street of machiya townhouses, a plaster storehouse, a small shrine behind a vermilion
//          torii, harvested paddies with drying racks. The eye goes to the samurai on the street, then the bridge.
// STOCK    cardstock throughout, quiet fibre; kraft backs.
// PALETTE  ground packed earth #d3c7a2 (washes #bdb68c / #d8c79c), street #ece0c0; lead family dark clay-tile slate
//          #59616b with cedar #7b4f31 and plaster #ece4d0; accents indigo #2d4a72 (noren, the hero), vermilion
//          #c8462f (torii, lanterns), persimmon #e8892e; greens muted pine #4f6e45, bamboo #7d9a4e; straw #d8b45c;
//          water #6f9e98 / #477a76; ink #2a1d14; shadow leak warm umber #9a5a2c; lit panes #ffc45a.
// LIGHT    the harness day key from the upper left (warm), frontal fill ~1/4; dusk and night via ?mood= with the
//          lanterns and house panes lit.
// LENS     harness default: fov 26, pitch 47, sharp band on the street, big blurred trees across the bottom edge.
// FORMAT   16:9 authored; ?aspect=9:16 for a vertical frame.
// GROUND   packed earth with washes; a pale torn street (the leading line), a stream crossing it once (the bridge),
//          stubble paddies with furrows and one flooded paddy, stepping stones to the shrine.
// LAYOUT   street bottom right -> top left; stream bottom left -> top right; they cross at the bridge in the middle.
//          Townhouses line the street, the shrine sits right of it, paddies far right; the hero starts lower right.
// TYPES    box folds (machiya, storehouse, shrine), slotted crosses (pines, maples, persimmons, lanterns, telegraph
//          pole), cards (torii, rickshaw, racks, barrels, fences, villagers, cat), layered hills, built bridge.
// MOTION   harness hinges; sway on foliage; villagers and the cat wander.
// LIFE     falling maple leaves, red dragonflies over the paddies, crows crossing, cloud shadows, a cat, villagers.
// SOUND    harness paper flaps and steps.
// BANNED   the countryside example's palette, river formula, cottages and critters; anything glossy; Edo clichés with
//          no Meiji sign.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { bridge } from 'papercraft/examples/built-ground.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { createStory } from './story.js';

const { shade, mix, rgba, drawnPiece, fillLeaf, fillLimb } = P2;
const D = P2.draw2;

// ---- 1. palette --------------------------------------------------------------------------------------------------
const C = {
  ground: '#d3c7a2', wash: '#bdb68c', washWarm: '#d8c79c', street: '#ece0c0',
  paddy: '#d4b768', water: '#6f9e98', waterDeep: '#477a76', foam: '#eef0e2',
  tile: '#59616b', cedar: '#7b4f31', cedarDark: '#55361f', plaster: '#ece4d0', indigo: '#2d4a72', vermilion: '#c8462f',
  stone: '#a9a291', pine: '#4f6e45', bamboo: '#7d9a4e', maple: '#c9452c', persimmon: '#e8892e', olive: '#6b7a3a',
  straw: '#d8b45c', ink: '#2a1d14', paper: '#f2e6c8', pane: '#ffc45a', moss: '#8f9a52',
};

// the leading lines: the street (bottom right -> top left) and the stream (bottom left -> top right), crossing once
const streetX = (z) => 2 + z * 0.55 + Math.sin(z * 0.13 + 1) * 2.6 + Math.sin(z * 0.21 + 0.4) * 2.4;
const streamX = (z) => -24 - z * 0.75 + Math.sin(z * 0.15) * 3 + Math.sin(z * 0.27 + 1.3) * 1.2;
const HERO_AT = [streetX(3) + 0.3, 3];

// the houses' plan, made before the ground is printed (each gets a yard printed under it). Every house checks its whole
// footprint, roof overhang included, against the street, the stream and the houses before it, and steps back from the
// street until it is clear, so none ever stands on the road however the street bends
const nearLine = (fx, x, z) => { let d = 1e9; for (let s = -7; s <= 7; s += 0.25) d = Math.min(d, Math.hypot(x - fx(z + s), s)); return d; };
const HOUSE_LIST = [[-3, 1, 'shop'], [-10, 1, 'minka'], [-16, 1, 'kura'], [-22, 1, 'inn'], [-29, 1, 'machiya'], [-35, 1, 'yakisugi'],
  [-6, -1, 'machiya'], [-12.5, -1, 'yakisugi'], [-26, -1, 'minka'], [-32.5, -1, 'shop']];
const KURA = { dims: { w: 5.0, d: 4.0, wallH: 5.2, roofH: 1.9 } };
const PLAN = [];
HOUSE_LIST.forEach(([z0, sd, kind], i) => {
  const dims = kind === 'kura' ? KURA.dims : null;
  const w = dims ? dims.w : { machiya: 6.3, minka: 7.0, shop: 6.6, inn: 7.6, yakisugi: 5.4 }[kind], d = dims ? dims.d : { machiya: 4.4, minka: 5.2, shop: 4.6, inn: 5.0, yakisugi: 4.2 }[kind];
  const side = sd * (Math.sign(streetX(z0) - streamX(z0)) || 1);
  const slope = (streetX(z0 + 0.5) - streetX(z0 - 0.5)), nl = Math.hypot(1, slope), nx = side / nl, nz = -side * slope / nl;   // away from the street
  const yaw = -side * 0.16 + ((i * 7919) % 13 - 6) / 6 * 0.05;
  const corners = (x, z) => { const out = [], ca = Math.cos(yaw), sa = Math.sin(yaw);
    for (let u = -w / 2 - 0.45; u <= w / 2 + 0.46; u += 0.9) for (let v = -d - 0.4; v <= 0.5; v += 0.9) if (Math.abs(u) > w / 2 || v < -d || v > 0) out.push([x + u * ca + v * sa, z - u * sa + v * ca]);
    return out; };
  for (let off = w / 2 + 2.6; off < w / 2 + 12; off += 0.4) {
    const x = streetX(z0) + nx * off, z = z0 + nz * off, pts = corners(x, z);
    const cx = x - Math.sin(yaw) * d / 2, cz = z - Math.cos(yaw) * d / 2;
    if (pts.some(([px, pz]) => nearLine(streetX, px, pz) < 2.4 || nearLine(streamX, px, pz) < 3.4)) continue;
    if (PLAN.some((q) => Math.hypot(q.cx - cx, q.cz - cz) < (Math.max(q.w, q.d) + Math.max(w, d)) / 2 + 0.6)) continue;
    PLAN.push({ kind, i, x, z, yaw, w, d, cx, cz, side }); break;
  }
});

const H = createHarness({ ground: C.ground, view: { pitch: 47, dist: 66, target: [2, 1.5, -6] }, bounds: { x0: -64, x1: 64, z0: -62, z1: 38 },
  play: true, walkArea: { x0: -22, x1: 26, z0: -34, z1: 8 }, subject: HERO_AT,
  light: { leak: '#9a5a2c' }, clickFolds: false, walkSpeed: 0.7 });
const { walk, flags } = H;

// ---- 2. the printed ground -----------------------------------------------------------------------------------------
const PADDIES = [[24, -22, 11, 7, 0.15, false], [26, -10, 10, 6, -0.1, true], [13, -34, 12, 6, 0.1, false]];   // x, z, w, d, angle, flooded
const SHRINE = { x: 18, z: -2 };
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, ribbon, drifts }) => {
  washes([C.wash, C.wash, C.washWarm, C.washWarm, '#c9bf95']);
  // paddies: torn straw-coloured paper with stubble rows; one still flooded, the sky's pale teal in it
  for (const [px, pz, w, d, a, wet] of PADDIES) {
    const ca = Math.cos(a), sa = Math.sin(a), at = ([u, v]) => [px + u * ca - v * sa, pz + u * sa + v * ca];
    torn([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(at), '#e6dcb8');                       // the raised bund
    torn([[-w / 2 + 0.5, -d / 2 + 0.5], [w / 2 - 0.5, -d / 2 + 0.5], [w / 2 - 0.5, d / 2 - 0.5], [-w / 2 + 0.5, d / 2 - 0.5]].map(at), wet ? mix(C.water, '#d8e2d6', 0.35) : rgba(C.paddy, 0.85));
    g.save(); g.translate(X(px), Z(pz)); g.rotate(a);
    for (let k = -d / 2 + 1; k < d / 2 - 0.7; k += 0.7) for (let u = -w / 2 + 1; u < w / 2 - 1; u += 0.55 + rnd() * 0.2) {
      g.fillStyle = wet ? rgba('#f2f1e4', 0.7) : rgba(shade(C.paddy, -0.35), 0.6);
      g.beginPath(); g.ellipse(u * ppu, (k + (rnd() - 0.5) * 0.12) * ppu, 0.12 * ppu, (wet ? 0.04 : 0.08) * ppu, 0, 0, 7); g.fill();
    }
    g.restore();
  }
  // the stream: a pale torn bank, the water, a deeper channel, light-ink ripples
  torn(band(streamX, (z) => 3.0 + Math.sin(z * 0.37) * 0.2), '#ece3c8');
  torn(band(streamX, (z) => 2.4 + Math.sin(z * 0.29 + 1) * 0.2), C.water, 'rgba(250,244,228,0.4)');
  ribbon(streamX, 2.0, rgba(C.waterDeep, 0.55), undefined, undefined, 0.35);
  for (let k = 0, n = Math.round(2.4 * (H.bounds.z1 - H.bounds.z0)); k < n; k++) {
    const z = H.bounds.z0 + rnd() * (H.bounds.z1 - H.bounds.z0), x = streamX(z) + (rnd() - 0.5) * 3.4, l = (0.5 + rnd() * 1.0) * ppu;
    g.strokeStyle = k % 3 ? rgba(C.foam, 0.85) : rgba(C.waterDeep, 0.7); g.lineWidth = 0.11 * ppu;
    g.beginPath(); g.moveTo(X(x) - l / 2, Z(z)); g.quadraticCurveTo(X(x), Z(z) - 0.1 * ppu, X(x) + l / 2, Z(z)); g.stroke();
  }
  // each house's yard: packed earth a little wider than its footprint; beside a farmhouse, a vegetable patch (dark soil,
  // rows of greens) on the side away from the street
  for (const q of PLAN) {
    const ca = Math.cos(q.yaw), sa = Math.sin(q.yaw), at = (u, v) => [q.x + u * ca + v * sa, q.z - u * sa + v * ca];
    torn([at(-q.w / 2 - 1.2, 1.6), at(q.w / 2 + 1.2, 1.6), at(q.w / 2 + 1.0, -q.d - 1.0), at(-q.w / 2 - 1.0, -q.d - 1.0)], rgba('#e6dab8', 0.9));
    if (q.kind !== 'minka') continue;
    const u0 = q.side > 0 ? q.w / 2 + 1.6 : -q.w / 2 - 5.4, pts = [at(u0, 0.5), at(u0 + 3.8, 0.5), at(u0 + 3.8, -q.d), at(u0, -q.d)];
    torn(pts, '#7a5a3c', 'rgba(240,226,196,0.5)');
    for (let r0 = 0; r0 < 5; r0++) for (let k = 0; k < 6; k++) { const [px, pz] = at(u0 + 0.5 + k * 0.56, 0.1 - r0 * (q.d + 0.4) / 5); g.fillStyle = r0 % 2 ? '#7f9a4a' : '#5f8a3e'; g.beginPath(); g.ellipse(X(px), Z(pz), 0.22 * ppu, 0.16 * ppu, 0, 0, 7); g.fill(); g.fillStyle = rgba('#c9d88a', 0.7); g.beginPath(); g.ellipse(X(px) - 0.05 * ppu, Z(pz) - 0.04 * ppu, 0.08 * ppu, 0.05 * ppu, 0, 0, 7); g.fill(); }
  }
  // a stone-edged water channel along the street, as village streets had for washing and fire
  ribbon((z) => streetX(z) - 2.15, 0.42, '#d8cdb0', undefined, undefined, 0.05);
  ribbon((z) => streetX(z) - 2.15, 0.24, mix(C.water, '#c8d6cc', 0.2), undefined, undefined, 0.05);
  for (let z = H.bounds.z0; z < H.bounds.z1; z += 0.55) for (const e of [-0.24, 0.24]) { const x = streetX(z) - 2.15 + e; g.fillStyle = rnd() < 0.5 ? '#b9ae96' : '#cfc4aa'; g.beginPath(); g.ellipse(X(x), Z(z), 0.13 * ppu, 0.1 * ppu, rnd(), 0, 7); g.fill(); }
  // the street: packed pale earth, a darker fringe, cart ruts and grit
  torn(band(streetX, (z) => 1.6 + Math.sin(z * 0.45) * 0.15), C.street);
  for (const sd of [-1, 1]) ribbon((z) => streetX(z) + sd * 1.82, 0.32, rgba(shade(C.ground, -0.18), 0.3), undefined, undefined, 0.15);
  for (const sd of [-0.55, 0.55]) ribbon((z) => streetX(z) + sd, 0.16, rgba(shade(C.street, -0.22), 0.35), undefined, undefined, 0.08);
  for (let k = 0, n = Math.round(22 * (H.bounds.z1 - H.bounds.z0)); k < n; k++) {
    const z = H.bounds.z0 + rnd() * (H.bounds.z1 - H.bounds.z0), x = streetX(z) + (rnd() - 0.5) * 2.8, r = (0.05 + rnd() * 0.06) * ppu;
    g.fillStyle = rnd() < 0.6 ? rgba(shade(C.street, -0.3), 0.5) : rgba('#fff8e6', 0.7);
    g.beginPath(); g.ellipse(X(x), Z(z), r * 1.3, r, rnd() * 3, 0, 7); g.fill();
  }
  // stepping stones from the street to the shrine
  for (let t = 0.08; t < 0.92; t += 0.11) {
    const x0 = streetX(SHRINE.z + 3) + 1.6, x = x0 + (SHRINE.x - 2.6 - x0) * t, z = SHRINE.z + 3 - 1.4 * t + Math.sin(t * 6) * 0.4, r = (0.42 + rnd() * 0.12) * ppu;
    g.fillStyle = shade(C.stone, 0.12); g.beginPath(); g.ellipse(X(x), Z(z), r * 1.2, r, rnd(), 0, 7); g.fill();
    g.strokeStyle = rgba(shade(C.stone, -0.4), 0.45); g.lineWidth = 0.05 * ppu; g.stroke();
  }
  drifts((x, y) => {   // grass ticks and fallen maple leaves gathered in drifts
    if (rnd() < 0.8) { g.strokeStyle = rgba(rnd() < 0.5 ? '#7c8150' : '#9a9a5e', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 4 - rnd() * 5); g.stroke(); }
    else { g.fillStyle = rnd() < 0.5 ? C.maple : C.persimmon; g.beginPath(); g.ellipse(x, y, 2.4, 1.4, rnd() * 3, 0, 7); g.fill(); }
  });
});

// ---- 3. prints ---------------------------------------------------------------------------------------------------
let rnd = P2.rng(311);
const between = (a, b) => a + rnd() * (b - a);
const plain = (c, felt = 0.8) => (P) => { P.gradient(shade(c, 0.1), shade(c, -0.1), 0.5); P.felt(felt); P.innerShade(shade(c, -0.55), { alpha: 0.28, blurPx: 8 }); };
// wooden planks, every plank its own layer
const planks = (c, n, vertical = false) => (P) => {
  const { box, U } = P; P.gradient(shade(c, 0.1), shade(c, -0.12), 0.5); P.felt(0.9);
  P.layer((g) => { for (let i = 0; i < n; i++) { const f0 = i / n, f1 = (i + 1) / n; g.fillStyle = i % 2 ? shade(c, -0.07) : shade(c, 0.06);
    if (vertical) g.fillRect(box.x0 + box.w * f0 + box.w * 0.008, box.y0 - 1, box.w * (f1 - f0) - box.w * 0.016, box.h + 2);
    else g.fillRect(box.x0 - 1, box.y0 + box.h * f0 + box.h * 0.008, box.w + 2, box.h * (f1 - f0) - box.h * 0.016); } }, c, { lip: 0.7, depth: 0.75 });
  P.marks('tick', { color: shade(c, -0.4), alpha: 0.3, size: 0.04, angle: vertical ? 0 : 1.4, density: 0.4 });
  P.innerShade(shade(c, -0.6), { alpha: 0.3, blurPx: 6 });
  void U;
};
// clay roof tiles (kawara): rows laid from the eave up, each row a cut layer of rounded tile ridges in three tones
const kawara = (P) => {
  const { box } = P, c = C.tile, rows = 6, rh = box.h / rows, tones = [c, shade(c, -0.12), shade(c, 0.1)];
  P.gradient(shade(c, 0.08), shade(c, -0.12), 0); P.felt(0.5);
  for (let k = 0; k < rows; k++) {
    const y = box.y0 + k * rh, tw = rh * 0.62, n = Math.ceil(box.w / tw) + 1;
    P.layer((g) => { for (let i = -1; i < n; i++) { g.fillStyle = tones[(i + k * 2 + 3) % 3]; D.rect(g, box.x0 + i * tw + tw * 0.08, y, tw * 0.84, rh * 1.18, tw * 0.4); } }, c, { lip: 0.6, shade: 0.4, depth: 0.7 });
  }
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, rh * 0.5), shade(c, -0.3), { rim: 0.6, lip: 0.5 });   // the eave's end tiles
  P.innerShade(shade(c, -0.6), { alpha: 0.25, blurPx: 8 });
};
// a hanging paper lantern printed on a wall (lit by the mood)
const wallLantern = (P, x, y, s) => {
  P.layer((g) => { g.fillStyle = C.paper; D.ell(g, x, y, s * 0.45, s * 0.6); g.fillStyle = C.vermilion; g.fillRect(x - s * 0.38, y - s * 0.58, s * 0.76, s * 0.14); g.fillRect(x - s * 0.38, y + s * 0.44, s * 0.76, s * 0.14); }, C.paper, { lip: 0.6, depth: 0.6 });
  P.glow((gc) => { gc.beginPath(); gc.ellipse(x, y, s * 0.36, s * 0.42, 0, 0, 7); gc.fill(); });
};
// machiya front: a cedar ground floor with a slatted lattice (koshi) and an indigo shop curtain (noren) at the door,
// a plaster upper band crossed by a dark beam, a lit lantern by the door
const machiyaFront = (curtain = C.indigo) => (P) => {
  const { box } = P, h = box.h, w = box.w;
  P.gradient(shade(C.cedar, 0.08), shade(C.cedar, -0.1), 0.4); P.felt(0.8);
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 + h * 0.62, w + 2, h), C.plaster, { lip: 0.8, rim: 0.4, depth: 0.8 });              // plaster upper band
  P.layer((g) => { g.fillRect(box.x0 - 1, box.y0 + h * 0.6, w + 2, h * 0.07); g.fillRect(box.x0 - 1, box.y1 - h * 0.06, w + 2, h * 0.07); }, C.cedarDark, { lip: 0.7, depth: 0.7 });   // beams
  P.layer((g) => { for (const fx of [0.18, 0.82]) { g.fillRect(box.x0 + w * fx - w * 0.07, box.y0 + h * 0.72, w * 0.14, h * 0.14); } }, C.cedarDark, { lip: 0.5, depth: 0.6 });   // mushiko windows
  P.draw((g) => { g.fillStyle = rgba(C.ink, 0.65); for (const fx of [0.18, 0.82]) for (let k = 0; k < 4; k++) g.fillRect(box.x0 + w * fx - w * 0.06 + k * w * 0.035, box.y0 + h * 0.73, w * 0.012, h * 0.12); });
  const lx0 = box.x0 + w * 0.08, lx1 = box.x0 + w * 0.5;                                                                           // the lattice (koshi)
  P.layer((g) => { const n = 9; for (let i = 0; i <= n; i++) g.fillRect(lx0 + (lx1 - lx0) * i / n - w * 0.009, box.y0 + h * 0.1, w * 0.018, h * 0.42); g.fillRect(lx0 - w * 0.01, box.y0 + h * 0.5, lx1 - lx0 + w * 0.02, h * 0.035); }, shade(C.cedar, -0.28), { lip: 0.6, depth: 0.55 });
  const dx0 = box.x0 + w * 0.6, dx1 = box.x0 + w * 0.9;                                                                             // the doorway and its curtain
  P.layer((g) => g.fillRect(dx0, box.y0 - 1, dx1 - dx0, h * 0.55), shade(C.cedar, -0.45), { lip: 0, shadow: 0.6, depth: 0.6 });
  P.layer((g) => { const n = 3, pw = (dx1 - dx0) / n; for (let i = 0; i < n; i++) g.fillRect(dx0 + i * pw + pw * 0.04, box.y0 + h * 0.3, pw * 0.92, h * 0.27); }, curtain, { lip: 0.7, depth: 0.7 });
  P.draw((g) => { g.strokeStyle = rgba('#f2ead8', 0.9); g.lineWidth = h * 0.018; g.beginPath(); g.arc((dx0 + dx1) / 2, box.y0 + h * 0.44, h * 0.065, 0, 7); g.stroke(); g.beginPath(); g.moveTo((dx0 + dx1) / 2, box.y0 + h * 0.39); g.lineTo((dx0 + dx1) / 2, box.y0 + h * 0.49); g.stroke(); });   // a shop crest
  wallLantern(P, box.x0 + w * 0.55, box.y0 + h * 0.46, h * 0.13);
  P.innerShade(shade(C.cedar, -0.6), { alpha: 0.3, blurPx: 10 });
};
const machiyaGable = (P) => {
  const { box } = P, h = box.h, w = box.w;
  P.gradient(shade(C.plaster, 0.04), shade(C.plaster, -0.08), 0.4); P.felt(0.7);
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, w + 2, h * 0.42), C.cedar, { lip: 0.7, depth: 0.8 });
  P.layer((g) => { g.fillRect(box.x0 - 1, box.y0 + h * 0.4, w + 2, h * 0.05); for (const fx of [0.33, 0.66]) g.fillRect(box.x0 + w * fx - w * 0.03, box.y0 + h * 0.42, w * 0.06, h * 0.5); }, C.cedarDark, { lip: 0.6, depth: 0.65 });
  P.marks('dot', { color: shade(C.plaster, -0.25), alpha: 0.35, size: 0.03, density: 0.3 });
  P.innerShade(shade(C.plaster, -0.6), { alpha: 0.25, blurPx: 10 });
};
// ---- house variety: five kinds of building, each its own front, gable and roof print --------------------------------
// clay tiles in another colour (the warm brown of fired Sekishu tiles)
const kawaraIn = (c) => (P) => {
  const { box } = P, rows = 6, rh = box.h / rows, tones = [c, shade(c, -0.12), shade(c, 0.1)];
  P.gradient(shade(c, 0.08), shade(c, -0.12), 0); P.felt(0.5);
  for (let k = 0; k < rows; k++) {
    const y = box.y0 + k * rh, tw = rh * 0.62, n = Math.ceil(box.w / tw) + 1;
    P.layer((g) => { for (let i = -1; i < n; i++) { g.fillStyle = tones[(i + k * 2 + 3) % 3]; D.rect(g, box.x0 + i * tw + tw * 0.08, y, tw * 0.84, rh * 1.18, tw * 0.4); } }, c, { lip: 0.6, shade: 0.4, depth: 0.7 });
  }
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, rh * 0.5), shade(c, -0.3), { rim: 0.6, lip: 0.5 });
  P.innerShade(shade(c, -0.6), { alpha: 0.25, blurPx: 8 });
};
// thatch: thick golden straw laid in courses, combed strands, a heavy trimmed eave and a dark ridge cap
const thatch = (P) => {
  const { box, r } = P, c = '#b8955a', rows = 5, rh = box.h / rows;
  P.gradient(shade(c, 0.12), shade(c, -0.14), 0); P.felt(1);
  for (let k = 0; k < rows; k++) P.layer((g) => { const y = box.y0 + k * rh; g.beginPath(); g.moveTo(box.x0 - 1, y + rh * 1.1);
    for (let i = 0; i <= 24; i++) { const x = box.x0 + box.w * i / 24; g.lineTo(x, y + (i % 2 ? rh * 0.06 : 0)); } g.lineTo(box.x1 + 1, y + rh * 1.1); g.closePath(); g.fill(); }, k % 2 ? shade(c, 0.06) : shade(c, -0.04), { lip: 0.7, shade: 0.5, depth: 0.9 });
  P.draw((g) => { g.strokeStyle = rgba(shade(c, -0.4), 0.45); g.lineWidth = box.w * 0.004; for (let k = 0; k < 260; k++) { const x = box.x0 + r() * box.w, y = box.y0 + r() * box.h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * box.w * 0.01, y + rh * (0.3 + r() * 0.3)); g.stroke(); } });
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, rh * 0.45), shade(c, -0.22), { lip: 0.8, rim: 0.5, depth: 0.9 });   // the thick cut eave
  P.layer((g) => { g.fillRect(box.x0 - 1, box.y1 - rh * 0.35, box.w + 2, rh * 0.4); for (let i = 0; i < 7; i++) g.fillRect(box.x0 + box.w * (0.08 + 0.14 * i), box.y1 - rh * 0.6, box.w * 0.03, rh * 0.6); }, '#3a2e24', { lip: 0.6, depth: 0.8 });   // the ridge cap and its cross pieces
  P.innerShade(shade(c, -0.6), { alpha: 0.3, blurPx: 10 });
};
// a paper sliding door (shoji): cream panes in a dark grid
const shoji = (g, x, y, w, h, glow = null) => { g.fillStyle = '#3a2a1e'; g.fillRect(x, y, w, h); g.fillStyle = '#f3ead2';
  const cx = 3, cy = 4; for (let i = 0; i < cx; i++) for (let j = 0; j < cy; j++) g.fillRect(x + w * (0.05 + 0.9 * i / cx) + w * 0.01, y + h * (0.05 + 0.9 * j / cy) + h * 0.01, w * 0.9 / cx - w * 0.02, h * 0.9 / cy - h * 0.02); void glow; };
// the thatched farmhouse (minka): dark timber below, earthen plaster above, open sliding doors, persimmons drying
const minkaFront = (P) => {
  const { box } = P, h = box.h, w = box.w;
  P.gradient('#dcc69a', '#c8ae80', 0.4); P.felt(1);
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, w + 2, h * 0.45), '#5e4630', { lip: 0.7, depth: 0.8 });
  P.layer((g) => { for (const fx of [0.02, 0.36, 0.64, 0.98]) g.fillRect(box.x0 + w * fx - w * 0.025, box.y0 - 1, w * 0.05, h + 2); g.fillRect(box.x0 - 1, box.y0 + h * 0.44, w + 2, h * 0.06); g.fillRect(box.x0 - 1, box.y1 - h * 0.08, w + 2, h * 0.08); }, '#3e2c1e', { lip: 0.6, depth: 0.7 });
  P.layer((g) => { shoji(g, box.x0 + w * 0.39, box.y0, w * 0.23, h * 0.42); g.fillStyle = '#2a1e14'; g.fillRect(box.x0 + w * 0.08, box.y0, w * 0.25, h * 0.42); }, '#3a2a1e', { lip: 0.5, depth: 0.6 });
  P.layer((g) => shoji(g, box.x0 + w * 0.7, box.y0 + h * 0.55, w * 0.2, h * 0.28), '#3a2a1e', { lip: 0.5, depth: 0.6 });
  P.layer((g) => { for (let s = 0; s < 4; s++) { const x = box.x0 + w * (0.1 + s * 0.06); g.fillStyle = '#6a4a2a'; g.fillRect(x - w * 0.003, box.y0 + h * 0.62, w * 0.006, h * 0.34); g.fillStyle = C.persimmon; for (let k = 0; k < 5; k++) D.ell(g, x, box.y0 + h * (0.66 + k * 0.06), w * 0.018, h * 0.024); } }, C.persimmon, { lip: 0.7, depth: 0.5 });
  P.innerShade('#3e2c1e', { alpha: 0.3, blurPx: 10 });
};
const minkaGable = (P) => { const { box } = P, h = box.h, w = box.w; P.gradient('#dcc69a', '#c8ae80', 0.4); P.felt(1);
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, w + 2, h * 0.38), '#5e4630', { lip: 0.7, depth: 0.8 });
  P.layer((g) => { g.fillRect(box.x0 - 1, box.y0 + h * 0.37, w + 2, h * 0.05); for (const fx of [0.5]) g.fillRect(box.x0 + w * fx - w * 0.03, box.y0, w * 0.06, h); }, '#3e2c1e', { lip: 0.6, depth: 0.7 });
  P.innerShade('#3e2c1e', { alpha: 0.28, blurPx: 10 }); };
// the merchant's shop: white plaster and dark timber, a black lacquered signboard with gold brush marks (decoration,
// not writing), a wide brown curtain, goods on show
const shopFront = (P) => {
  const { box, r } = P, h = box.h, w = box.w;
  P.gradient('#f4eee0', '#e2d8c4', 0.4); P.felt(0.6);
  P.layer((g) => { g.fillRect(box.x0 - 1, box.y0 - 1, w + 2, h * 0.5); }, '#4a3424', { lip: 0.7, depth: 0.8 });
  P.layer((g) => { for (const fx of [0.0, 0.33, 0.67, 1.0]) g.fillRect(box.x0 + w * fx - w * 0.02, box.y0 - 1, w * 0.04, h + 2); g.fillRect(box.x0 - 1, box.y0 + h * 0.5, w + 2, h * 0.05); }, '#2e2018', { lip: 0.6, depth: 0.7 });
  P.layer((g) => { g.fillStyle = '#1a1614'; D.rect(g, box.x0 + w * 0.3, box.y0 + h * 0.62, w * 0.4, h * 0.2, w * 0.01); g.fillStyle = '#c9a24a'; g.fillRect(box.x0 + w * 0.3, box.y0 + h * 0.62, w * 0.4, h * 0.015); g.fillRect(box.x0 + w * 0.3, box.y0 + h * 0.805, w * 0.4, h * 0.015); }, '#1a1614', { lip: 0.8, rim: 0.4, depth: 0.8 });
  P.draw((g) => { g.strokeStyle = '#d9b04a'; g.lineCap = 'round'; g.lineWidth = h * 0.02; for (let k = 0; k < 3; k++) { const x = box.x0 + w * (0.38 + k * 0.12); g.beginPath(); g.moveTo(x, box.y0 + h * 0.79); g.quadraticCurveTo(x + w * 0.04 * (r() - 0.5), box.y0 + h * 0.72, x + w * 0.02, box.y0 + h * 0.65); g.stroke(); g.beginPath(); g.moveTo(x - w * 0.03, box.y0 + h * 0.74); g.lineTo(x + w * 0.04, box.y0 + h * 0.73); g.stroke(); } });
  P.layer((g) => { const n = 4, x0 = box.x0 + w * 0.36, pw = w * 0.28 / n; for (let i = 0; i < n; i++) g.fillRect(x0 + i * pw + pw * 0.05, box.y0 + h * 0.26, pw * 0.9, h * 0.22); }, '#7a4a2a', { lip: 0.7, depth: 0.7 });
  P.layer((g) => { for (let i = 0; i < 3; i++) { g.fillStyle = ['#d8c48a', '#c8452d', '#d8c48a'][i]; D.rect(g, box.x0 + w * (0.05 + i * 0.085), box.y0 + h * 0.02, w * 0.075, h * 0.16, w * 0.02); } for (let i = 0; i < 2; i++) { g.fillStyle = '#e8dcc0'; D.rect(g, box.x0 + w * (0.73 + i * 0.1), box.y0 + h * 0.02, w * 0.08, h * 0.2, w * 0.01); } }, '#d8c48a', { lip: 0.7, depth: 0.6 });
  wallLantern(P, box.x0 + w * 0.17, box.y0 + h * 0.36, h * 0.12);
  P.innerShade('#4a3424', { alpha: 0.28, blurPx: 10 });
};
const plasterGable = (P) => { const { box } = P, h = box.h, w = box.w; P.gradient('#f2ecde', '#e0d6c2', 0.4); P.felt(0.6);
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, w + 2, h * 0.3), '#4a3424', { lip: 0.7, depth: 0.8 });
  P.layer((g) => { g.fillRect(box.x0 - 1, box.y0 + h * 0.3, w + 2, h * 0.04); g.fillRect(box.x0 + w * 0.48, box.y0, w * 0.04, h); }, '#2e2018', { lip: 0.6, depth: 0.7 });
  P.innerShade('#4a3424', { alpha: 0.25, blurPx: 10 }); };
// the inn: two storeys, a balcony rail, lit paper windows, a row of red lanterns along the eave
const innFront = (P) => {
  const { box } = P, h = box.h, w = box.w;
  P.gradient(shade(C.cedar, 0.1), shade(C.cedar, -0.08), 0.4); P.felt(0.8);
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 + h * 0.5, w + 2, h * 0.5), '#e8dcc4', { lip: 0.7, depth: 0.8 });
  P.layer((g) => { for (let i = 0; i < 4; i++) shoji(g, box.x0 + w * (0.06 + i * 0.235), box.y0 + h * 0.56, w * 0.2, h * 0.3); }, '#3a2a1e', { lip: 0.5, depth: 0.6 });
  P.glow((gc) => { for (let i = 0; i < 4; i++) gc.fillRect(box.x0 + w * (0.07 + i * 0.235), box.y0 + h * 0.57, w * 0.18, h * 0.28); });
  P.layer((g) => { g.fillRect(box.x0 - 1, box.y0 + h * 0.48, w + 2, h * 0.04); g.fillRect(box.x0 - 1, box.y0 + h * 0.62, w + 2, h * 0.025); for (let i = 0; i <= 24; i++) g.fillRect(box.x0 + w * i / 24 - w * 0.004, box.y0 + h * 0.5, w * 0.008, h * 0.12); }, '#3a2618', { lip: 0.6, depth: 0.7 });
  P.layer((g) => { const n = 9; for (let i = 0; i <= n; i++) g.fillRect(box.x0 + w * (0.05 + 0.5 * i / n), box.y0, w * 0.012, h * 0.4); }, shade(C.cedar, -0.3), { lip: 0.5, depth: 0.55 });
  P.layer((g) => { g.fillRect(box.x0 + w * 0.62, box.y0 - 1, w * 0.3, h * 0.4); }, shade(C.cedar, -0.5), { shadow: 0.6, lip: 0, depth: 0.6 });
  P.layer((g) => { const n = 3, x0 = box.x0 + w * 0.62, pw = w * 0.3 / n; for (let i = 0; i < n; i++) g.fillRect(x0 + i * pw + pw * 0.05, box.y0 + h * 0.18, pw * 0.9, h * 0.2); }, '#f2ead8', { lip: 0.7, depth: 0.7 });
  for (let i = 0; i < 5; i++) wallLantern(P, box.x0 + w * (0.1 + i * 0.2), box.y1 - h * 0.08, h * 0.08);
  P.innerShade(shade(C.cedar, -0.6), { alpha: 0.28, blurPx: 10 });
};
// the charred-cedar house (yakisugi): black vertical boards under a white plaster band, an indigo curtain
const yakisugiFront = (curtain) => (P) => {
  const { box, r } = P, h = box.h, w = box.w;
  P.gradient('#3a3430', '#26221f', 0.4); P.felt(0.6);
  P.layer((g) => { const n = 14; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#2c2724' : '#363029'; g.fillRect(box.x0 + w * i / n + w * 0.003, box.y0 - 1, w / n - w * 0.006, h * 0.72); } }, '#2c2724', { lip: 0.4, depth: 0.5 });
  P.draw((g) => { g.strokeStyle = rgba('#5a5048', 0.6); g.lineWidth = w * 0.003; for (let k = 0; k < 40; k++) { const x = box.x0 + r() * w, y = box.y0 + r() * h * 0.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * 0.005, y + h * 0.08); g.stroke(); } });
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 + h * 0.72, w + 2, h * 0.3), '#efe8da', { lip: 0.8, rim: 0.4, depth: 0.8 });
  P.layer((g) => g.fillRect(box.x0 + w * 0.15, box.y0 + h * 0.78, w * 0.2, h * 0.13), '#2a2420', { lip: 0.5, depth: 0.6 });
  P.layer((g) => { const n = 3, x0 = box.x0 + w * 0.55, pw = w * 0.3 / n; for (let i = 0; i < n; i++) g.fillRect(x0 + i * pw + pw * 0.05, box.y0 + h * 0.3, pw * 0.9, h * 0.3); }, curtain, { lip: 0.7, depth: 0.7 });
  wallLantern(P, box.x0 + w * 0.45, box.y0 + h * 0.5, h * 0.11);
  P.innerShade('#100c0a', { alpha: 0.3, blurPx: 10 });
};
const yakisugiGable = (P) => { const { box } = P, h = box.h, w = box.w; P.gradient('#36302b', '#26221f', 0.4); P.felt(0.6);
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 + h * 0.6, w + 2, h), '#efe8da', { lip: 0.8, depth: 0.8 });
  P.innerShade('#100c0a', { alpha: 0.28, blurPx: 10 }); };
// the kinds, their proportions and their prints
const HOUSE = {
  machiya: (i) => ({ dims: { w: 6.0 + (i % 2) * 0.6, d: 4.4, wallH: 4.0, roofH: 2.0 }, paints: { front: machiyaFront([C.indigo, '#6a3a5a', '#3a5a4a', '#7a3a2a'][i % 4]), gable: machiyaGable, roof: kawara } }),
  minka: () => ({ dims: { w: 7.0, d: 5.2, wallH: 3.0, roofH: 3.6 }, paints: { front: minkaFront, gable: minkaGable, roof: thatch } }),
  shop: () => ({ dims: { w: 6.6, d: 4.6, wallH: 4.8, roofH: 1.8 }, paints: { front: shopFront, gable: plasterGable, roof: kawaraIn('#5a6470') } }),
  inn: () => ({ dims: { w: 7.6, d: 5.0, wallH: 5.6, roofH: 2.2 }, paints: { front: innFront, gable: plasterGable, roof: kawaraIn('#8a4a32') } }),
  yakisugi: (i) => ({ dims: { w: 5.4, d: 4.2, wallH: 3.8, roofH: 1.9 }, paints: { front: yakisugiFront(['#2d4a72', '#5a3a2a'][i % 2]), gable: yakisugiGable, roof: kawaraIn('#4e555e') } }),
};
// the storehouse (kura): white plaster, a lower band of grey tiles with a raised white grid (namako), a barred window
const kuraFront = (P) => {
  const { box } = P, h = box.h, w = box.w;
  P.gradient('#f4eee0', shade(C.plaster, -0.08), 0.4); P.felt(0.6);
  const top = box.y0 + h * 0.38, s = h * 0.13;
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, w + 2, top - box.y0 + 1), '#6c737a', { lip: 0.6, rim: 0.5, depth: 0.8 });
  P.layer((g) => { g.lineWidth = s * 0.16; for (let k = -12; k < 24; k++) { const x = box.x0 + k * s; g.beginPath(); g.moveTo(x, box.y0); g.lineTo(x + (top - box.y0), top); g.stroke(); g.beginPath(); g.moveTo(x + (top - box.y0), box.y0); g.lineTo(x, top); g.stroke(); } g.fillRect(box.x0 - 1, top - h * 0.03, w + 2, h * 0.05); }, '#f2ede0', { lip: 0.5, shade: 0.4, depth: 0.55 });
  P.layer((g) => g.fillRect(box.x0 + w * 0.36, box.y0 + h * 0.6, w * 0.28, h * 0.22), '#3e3a36', { lip: 0.6, rim: 0.6, depth: 0.7 });
  P.draw((g) => { g.fillStyle = rgba('#b8b2a4', 0.95); for (let k = 1; k < 4; k++) g.fillRect(box.x0 + w * (0.36 + 0.07 * k) - w * 0.008, box.y0 + h * 0.6, w * 0.016, h * 0.22); });
  P.innerShade('#5a5448', { alpha: 0.28, blurPx: 10 });
};
// trees: a crown on a trunk (persimmon, maple), each with its own leaves and accents
const broadleaf = ({ crown, leaves, fruit = null }) => (P) => {
  const { box, r } = P, cx = (box.x0 + box.x1) / 2, cy0 = box.y0 + box.h * 0.3, rx = box.w / 2, ry = (box.y1 - cy0) / 2, cy = cy0 + ry, T = box.w * 0.13;
  P.gradient(shade(crown, 0.12), shade(crown, -0.12), 0.6); P.felt(1);
  const tips = [];
  P.layer((g) => {
    const sx = cx + (r() - 0.5) * T * 0.3, sy = cy0 + ry * 0.3;
    fillLimb(g, cx, box.y0 - box.h * 0.03, cx, (box.y0 + sy) / 2, sx, sy, T, T * 0.5);
    for (let i = 0; i < 6; i++) { const a = (i / 5 - 0.5) * 2.3 + (r() - 0.5) * 0.2, ex = sx + Math.sin(a) * rx * 0.78, ey = sy + Math.cos(a) * (cy + ry * 0.62 - sy) * 0.8;
      fillLimb(g, sx, sy, sx + (ex - sx) * 0.3, sy + (ey - sy) * 0.72, ex, ey, T * 0.36, T * 0.1); tips.push([ex, ey]); }
  }, '#5a3a24', { lip: 0.8 });
  const L = box.w * 0.15, pts = [...tips.map(([x, y]) => [x, y, r() * 6])];
  for (let guard = 0; pts.length < 22 && guard < 600; guard++) { const a = r() * 6.28, rr = Math.sqrt(r()) * 0.85, x = cx + Math.cos(a) * rx * rr, y = cy + Math.sin(a) * ry * rr; if (pts.every(([px, py]) => Math.hypot(px - x, py - y) > L * 0.85)) pts.push([x, y, r() * 6]); }
  P.layer((g) => pts.forEach(([x, y, a], i) => { g.fillStyle = leaves[i % leaves.length]; fillLeaf(g, x, y, L * (0.85 + r() * 0.3), a); }), leaves[0], { lip: 0.7, depth: 0.8 });
  if (fruit) P.layer((g) => { for (let i = 0; i < 9; i++) { const [x, y] = pts[(i * 7 + 3) % pts.length]; g.fillStyle = fruit; D.ell(g, x + L * 0.3, y - L * 0.2, L * 0.24, L * 0.21); } }, fruit, { lip: 0.8, depth: 0.7 });
  P.innerShade(shade(crown, -0.65), { alpha: 0.3, blurPx: 12 });
};
const crownOutline = (w, h) => P2.roughen(P2.shape.radial(rnd, { cx: 0, cy: h - (h * 0.66) / 2, rx: w / 2, ry: (h * 0.66) / 2, lobes: 7 + Math.floor(rnd() * 3), depth: 0.15, wobble: 0.05, stalk: { w: w * 0.13, base: 0 } }), rnd);

// ---- 4. the kinds of piece (each returns [outline, print]) ---------------------------------------------------------
const K = {
  persimmon: () => { const h = between(7, 8.5), w = h * 0.78; return [crownOutline(w, h), broadleaf({ crown: C.olive, leaves: [shade(C.olive, -0.25), '#a7a24a', shade(C.olive, -0.4)], fruit: C.persimmon })]; },
  maple: () => { const h = between(6.5, 8), w = h * 0.82; return [crownOutline(w, h), broadleaf({ crown: C.maple, leaves: ['#e8a33a', shade(C.maple, -0.3), '#f0c45a'] })]; },
  // a cloud-pruned black pine: a leaning trunk and three or four needle pads
  pine: () => { const s = between(0.95, 1.15), lean = rnd() < 0.5 ? -1 : 1; return drawnPiece((g, ink) => {
    const pads = [[-lean * 1.6, 3.0, 2.8], [lean * 1.2, 4.4, 3.2], [lean * 0.3, 5.7, 2.4]].map(([x, y, w]) => [x * s, y * s, w * s]);
    g.fillStyle = ink('#5a3a26');
    fillLimb(g, 0, 0.0, lean * 0.2 * s, 2.6 * s, lean * 0.5 * s, 5.4 * s, 0.75 * s, 0.25 * s);
    for (const [x, y] of pads) fillLimb(g, lean * 0.25 * s, y - 0.9 * s, (x + lean * 0.25 * s) / 2, y - 0.3 * s, x, y - 0.1 * s, 0.28 * s, 0.14 * s);
    for (const [x, y, w] of pads) {
      g.fillStyle = ink(C.pine); D.rect(g, x - w / 2, y - 0.25 * s, w, 0.4 * s, 0.2 * s); D.ell(g, x - w * 0.25, y + 0.15 * s, w * 0.3, 0.45 * s); D.ell(g, x + w * 0.22, y + 0.12 * s, w * 0.28, 0.42 * s); D.ell(g, x, y + 0.35 * s, w * 0.26, 0.42 * s);
      g.fillStyle = ink(shade(C.pine, 0.22)); D.ell(g, x - w * 0.15, y + 0.45 * s, w * 0.22, 0.2 * s); D.ell(g, x + w * 0.2, y + 0.3 * s, w * 0.16, 0.16 * s);
    }
    g.fillStyle = ink('#c9d08a', 'print'); for (const [x, y, w] of pads) for (let k = 0; k < 9; k++) D.ell(g, x + (k / 8 - 0.5) * w * 0.8, y + (k % 2 ? 0.05 : 0.25) * s, 0.1 * s, 0.025 * s, 0.25);
  }, { w: 7.6 * s, h: 7.0 * s, name: 'pine' }); },
  bamboo: () => drawnPiece((g, ink) => {
    for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.55 + (rnd() - 0.5) * 0.15, h = 6 + rnd() * 2.5; g.fillStyle = ink(i % 2 ? C.bamboo : shade(C.bamboo, -0.12)); D.rect(g, x - 0.14, 0, 0.28, h, 0.1);
      g.fillStyle = ink(shade(C.bamboo, -0.35), 'print'); for (let y = 0.9; y < h - 0.3; y += 0.9) D.rect(g, x - 0.15, y, 0.3, 0.05);
      g.fillStyle = ink(i % 2 ? '#a3b25e' : '#6f8a3e'); for (let k = 0; k < 4; k++) { const y = h - 0.3 - k * 0.8, sd = k % 2 ? 1 : -1; fillLeaf(g, x, y, 1.1, Math.PI / 2 - sd * 1.0, 0.22); fillLeaf(g, x, y - 0.2, 0.9, Math.PI / 2 - sd * 1.4, 0.22); } }
  }, { w: 4.4, h: 9.2, name: 'bamboo' }),
  // the shrine gate: vermilion posts and tie beam, a black top rail with upturned ends, a cream name plaque
  torii: () => drawnPiece((g, ink) => {
    g.fillStyle = ink(C.ink); D.rect(g, -1.7, 0, 0.5, 0.35); D.rect(g, 1.2, 0, 0.5, 0.35);
    g.fillStyle = ink(C.vermilion); D.rect(g, -1.62, 0.3, 0.34, 4.1); D.rect(g, 1.28, 0.3, 0.34, 4.1); D.rect(g, -2.2, 3.15, 4.4, 0.3);
    D.rect(g, -2.45, 4.15, 4.9, 0.32); g.fillStyle = ink(C.ink); D.poly(g, [[-2.9, 4.75], [-2.4, 4.45], [2.4, 4.45], [2.9, 4.75], [2.6, 4.85], [-2.6, 4.85]]);
    g.fillStyle = ink(C.vermilion); D.rect(g, -0.18, 3.4, 0.36, 0.8); g.fillStyle = ink(C.paper); D.rect(g, -0.28, 3.55, 0.56, 0.5, 0.04);
  }, { w: 6.0, h: 5.0, name: 'torii' }),
  // a stone lantern (toro): base, shaft, fire box with a lit window, roof with a knob
  toro: () => { const [pts, paint] = drawnPiece((g, ink) => {
    const s = C.stone; g.fillStyle = ink(shade(s, -0.1)); D.rect(g, -0.6, 0, 1.2, 0.3, 0.06); g.fillStyle = ink(s); D.rect(g, -0.22, 0.28, 0.44, 1.2); D.rect(g, -0.55, 1.45, 1.1, 0.22, 0.05);
    g.fillStyle = ink(shade(s, 0.08)); D.rect(g, -0.42, 1.65, 0.84, 0.62); g.fillStyle = ink(shade(s, -0.15)); D.poly(g, [[-0.85, 2.25], [0.85, 2.25], [0.35, 2.7], [-0.35, 2.7]]); D.ell(g, 0, 2.78, 0.16, 0.14);
    g.fillStyle = ink('#3a2a1a', 'print'); D.rect(g, -0.2, 1.78, 0.4, 0.36, 0.05);
  }, { w: 1.9, h: 3.0, name: 'toro' }); return [pts, (P) => { paint(P); P.glow((gc) => gc.fillRect(-0.17, 1.8, 0.34, 0.32)); P.draw((g) => { g.fillStyle = rgba(C.pane, 0.95); g.fillRect(-0.15, 1.82, 0.3, 0.28); }); }]; },
  // a paper lantern on a post by the street (chochin)
  lantern: () => { const [pts, paint] = drawnPiece((g, ink) => {
    g.fillStyle = ink(C.cedarDark); D.rect(g, -0.08, 0, 0.16, 2.6); D.rect(g, -0.4, 0, 0.8, 0.14); D.rect(g, -0.32, 3.45, 0.64, 0.12);
    g.fillStyle = ink(C.paper); D.ell(g, 0, 3.0, 0.42, 0.55); g.fillStyle = ink(C.vermilion); D.rect(g, -0.32, 2.45, 0.64, 0.12); D.rect(g, -0.32, 3.42, 0.64, 0.08);
    g.fillStyle = ink(C.vermilion, 'print'); D.ell(g, 0, 3.0, 0.16, 0.16);
  }, { w: 1.0, h: 3.7, name: 'lantern' }); return [pts, (P) => { paint(P); P.glow((gc) => { gc.beginPath(); gc.ellipse(0, 3.0, 0.36, 0.46, 0, 0, 7); gc.fill(); }); }]; },
  // the new era: a telegraph pole with a cross-arm and white insulators
  telegraph: () => drawnPiece((g, ink) => {
    g.fillStyle = ink('#6a4a32'); D.rect(g, -0.15, 0, 0.3, 8.2, 0.08); D.rect(g, -1.25, 7.2, 2.5, 0.22, 0.05); D.rect(g, -0.9, 6.5, 1.8, 0.18, 0.05);
    g.fillStyle = ink('#f2eee4'); for (const x of [-1.05, -0.45, 0.45, 1.05]) D.ell(g, x, 7.55, 0.1, 0.14); for (const x of [-0.7, 0.7]) D.ell(g, x, 6.8, 0.09, 0.12);
  }, { w: 2.8, h: 8.4, name: 'telegraph pole' }),
  // a rickshaw (jinrikisha): a big spoked wheel, a black hood, a red seat, long shafts down to the ground
  rickshaw: () => drawnPiece((g, ink) => {
    g.fillStyle = ink('#3a2c22'); D.poly(g, [[0.3, 1.0], [2.5, 0.1], [2.6, 0.22], [0.4, 1.15]]);
    g.fillStyle = ink('#2a2420'); D.ell(g, -0.2, 1.1, 1.1, 1.1); g.fillStyle = ink('#8a6a48'); D.ell(g, -0.2, 1.1, 0.95, 0.95);
    g.fillStyle = ink('#2a2420', 'print'); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 8; D.poly(g, [[-0.2 + Math.cos(a) * 0.9, 1.1 + Math.sin(a) * 0.9], [-0.2 + Math.cos(a) * 0.9 + 0.04, 1.1 + Math.sin(a) * 0.9 + 0.04], [-0.2 - Math.cos(a) * 0.9 + 0.04, 1.1 - Math.sin(a) * 0.9 + 0.04], [-0.2 - Math.cos(a) * 0.9, 1.1 - Math.sin(a) * 0.9]]); }
    g.fillStyle = ink('#9c2f22'); D.rect(g, -0.7, 1.7, 1.2, 0.5, 0.08); g.fillStyle = ink('#1e1a18'); D.poly(g, [[-0.85, 1.9], [-0.95, 3.0], [-0.3, 3.3], [0.25, 2.9], [-0.2, 2.6], [-0.4, 1.9]]);
  }, { w: 5.6, h: 3.6, name: 'rickshaw' }),
  // a rice-drying rack (hazakake): X legs, a pole, sheaves hung over it
  rack: () => drawnPiece((g, ink) => {
    g.fillStyle = ink('#6a4a32'); for (const x of [-2.2, 2.2]) { D.poly(g, [[x - 0.5, 0], [x - 0.3, 0], [x + 0.35, 2.4], [x + 0.15, 2.45]]); D.poly(g, [[x + 0.3, 0], [x + 0.5, 0], [x - 0.15, 2.45], [x - 0.35, 2.4]]); } D.rect(g, -2.6, 2.0, 5.2, 0.16);
    for (let i = 0; i < 9; i++) { const x = -1.9 + i * 0.48; g.fillStyle = ink(i % 2 ? C.straw : shade(C.straw, -0.12)); D.rect(g, x - 0.2, 0.9, 0.4, 1.35, 0.12); }
    g.fillStyle = ink(shade(C.straw, -0.45), 'print'); for (let i = 0; i < 9; i++) D.rect(g, -1.9 + i * 0.48 - 0.21, 1.75, 0.42, 0.06);
  }, { w: 5.6, h: 2.7, name: 'rack' }),
  // sake barrels (taru): cream staves, red crest band, dark rope bands, a stack of three
  barrels: () => drawnPiece((g, ink) => {
    for (const [x, y] of [[-0.55, 0], [0.55, 0], [0, 1.05]]) { g.fillStyle = ink('#eadfc6'); D.rect(g, x - 0.5, y, 1.0, 1.05, 0.12); g.fillStyle = ink(C.vermilion); D.rect(g, x - 0.5, y + 0.38, 1.0, 0.3); g.fillStyle = ink('#3a2a1e', 'print'); D.rect(g, x - 0.5, y + 0.1, 1.0, 0.05); D.rect(g, x - 0.5, y + 0.9, 1.0, 0.05); g.fillStyle = ink('#f2ead8', 'print'); D.ell(g, x, y + 0.53, 0.1, 0.1); }
  }, { w: 2.3, h: 2.2, name: 'barrels' }),
  well: () => drawnPiece((g, ink) => {
    g.fillStyle = ink(C.stone); D.rect(g, -0.75, 0, 1.5, 0.75, 0.1); g.fillStyle = ink(C.cedarDark); D.rect(g, -0.68, 0.6, 0.12, 1.3); D.rect(g, 0.56, 0.6, 0.12, 1.3);
    g.fillStyle = ink(C.tile); D.poly(g, [[-1.0, 1.85], [1.0, 1.85], [0.6, 2.25], [-0.6, 2.25]]); g.fillStyle = ink('#9a6a44'); D.rect(g, -0.2, 0.7, 0.4, 0.35, 0.05);
    g.fillStyle = ink(shade(C.stone, -0.4), 'print'); for (let k = 0; k < 3; k++) D.rect(g, -0.75, 0.2 + k * 0.2, 1.5, 0.03);
  }, { w: 2.2, h: 2.4, name: 'well' }),
  fence: () => drawnPiece((g, ink) => {
    g.fillStyle = ink('#6a4a32'); D.rect(g, -2.5, 0, 0.2, 1.8); D.rect(g, 2.3, 0, 0.2, 1.8);
    g.fillStyle = ink('#c9b06a'); D.rect(g, -2.4, 0.2, 4.8, 1.4, 0.05); g.fillStyle = ink(shade('#c9b06a', -0.25), 'print'); for (let k = 1; k < 8; k++) D.rect(g, -2.4, 0.2 + k * 0.175, 4.8, 0.03);
    g.fillStyle = ink(C.ink, 'print'); for (const x of [-1.3, 0, 1.3]) D.rect(g, x - 0.04, 0.2, 0.08, 1.4);
  }, { w: 5.2, h: 2.0, name: 'fence' }),
  shrub: () => { const w = between(3.4, 4.6); return [P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.55, lobes: 8, depth: 0.14 }), rnd), (P) => {
    const { box, r } = P; P.gradient(shade('#5f7a45', 0.12), shade('#5f7a45', -0.14), 0.4); P.felt(1);
    P.layer(P2.shape.mound(r, { w: box.w * 0.7, h: box.h * 0.6, lobes: 5, depth: 0.12 }), '#8a9a52', { rim: 0.7, lip: 0.8 });
    P.layer((g) => { for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(box.x0 + box.w * (0.15 + r() * 0.7), box.y0 + box.h * (0.25 + r() * 0.55), box.w * 0.025, 0, 7); g.fill(); } }, '#c23a26', { lip: 0.8, depth: 0.6 });   // nandina berries
    P.innerShade('#2e3a1e', { alpha: 0.3, blurPx: 10 }); }]; },
  rock: () => { const w = between(2.4, 3.6); return [P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.6, lobes: 3, depth: 0.08 }), rnd), (P) => {
    const { box, r } = P, c = C.stone; P.gradient(shade(c, 0.14), shade(c, -0.06), 0.6); P.felt(1.2);
    P.layer([[box.x0 + box.w * 0.55, box.y1 + 1], [box.x1 + 1, box.y1 + 1], [box.x1 + 1, box.y0 - 1], [box.x0 + box.w * 0.7, box.y0 - 1]], shade(c, -0.22), { lip: 0, shadow: 0.4, shade: 0.3 });
    P.layer(P2.shape.mound(r, { w: box.w * 0.6, h: box.h * 0.25, lobes: 5, depth: 0.2 }).map(([x, y]) => [x + box.x0 + box.w * 0.35, box.y1 - box.h * 0.22 + y]), C.moss, { rim: 0.6 });
    P.innerShade(shade(c, -0.6), { alpha: 0.3, blurPx: 10 }); }]; },
  // autumn ground cover: pampas grass (susuki) with silver plumes, cosmos, low grass tufts
  susuki: () => drawnPiece((g, ink) => {
    for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 0.9, h = 2.4 + rnd() * 0.8; g.fillStyle = ink(i % 2 ? '#8a8a4a' : '#a29a5a'); fillLeaf(g, (i - 3) * 0.08, 0, h, Math.PI / 2 - a, 0.06);
      if (i % 2 === 0) { g.fillStyle = ink('#efe6cf'); fillLeaf(g, (i - 3) * 0.08 + Math.sin(a) * h * 0.78, h * 0.78, 0.9, Math.PI / 2 - a * 1.6 + 0.3, 0.2); } }
  }, { w: 5.0, h: 4.4, name: 'susuki' }),
  cosmos: () => { const w = between(3, 4); return [P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.45, lobes: 9, depth: 0.2 }), rnd), (P) => {
    const { box, r } = P; P.gradient(shade('#6f8a4a', 0.1), shade('#6f8a4a', -0.14), 0.4); P.felt(1);
    P.layer((g) => { for (let i = 0; i < 10; i++) { const x = box.x0 + box.w * (0.12 + r() * 0.76), y = box.y0 + box.h * (0.4 + r() * 0.45), rad = box.h * 0.13; g.fillStyle = ['#e8a0b4', '#f4ece6', '#c8507a'][i % 3];
      for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; g.beginPath(); g.ellipse(x + Math.cos(a) * rad * 0.55, y + Math.sin(a) * rad * 0.55, rad * 0.45, rad * 0.2, a, 0, 7); g.fill(); } } }, '#e8a0b4', { lip: 0.7, depth: 0.6 });
    P.innerShade('#2e3a1e', { alpha: 0.28, blurPx: 10 }); }]; },
  tuft: () => [P2.shape.mound(rnd, { w: 2.6, h: 1.6, lobes: 7, depth: 0.42 }), plain('#8a9050', 1)],
  // a trimmed camellia hedge: a squared green block, glossy leaves, a few red flowers
  hedge: () => { const w = between(3.6, 4.6); return [P2.roughen(P2.shape.roundedRect(w, 1.5, 0.45), rnd), (P) => {
    const { box, r } = P, c = '#4e6e3e'; P.gradient(shade(c, 0.14), shade(c, -0.12), 0.3); P.felt(1);
    P.layer((g) => { for (let k = 0; k < 26; k++) { g.fillStyle = k % 3 ? shade(c, 0.2) : shade(c, -0.15); fillLeaf(g, box.x0 + r() * box.w, box.y0 + box.h * (0.2 + r() * 0.75), box.h * 0.26, r() * 6.28, 0.35); } }, c, { lip: 0.7, depth: 0.6 });
    P.layer((g) => { for (let k = 0; k < 6; k++) { const x = box.x0 + box.w * (0.1 + r() * 0.8), y = box.y0 + box.h * (0.45 + r() * 0.45); g.fillStyle = '#c8303a'; D.ell(g, x, y, box.h * 0.09, box.h * 0.08); g.fillStyle = '#f0c84a'; D.ell(g, x, y, box.h * 0.03, box.h * 0.03); } }, '#c8303a', { lip: 0.8, depth: 0.5 });
    P.innerShade('#1e2a16', { alpha: 0.3, blurPx: 10 }); }]; },
  // villagers (extras: one card each)
  woman: () => drawnPiece((g, ink) => {
    g.fillStyle = ink('#3a2a22'); D.rect(g, -0.06, 1.9, 0.06, 1.4);
    g.fillStyle = ink('#7a4a6a'); D.poly(g, [[-0.42, 0], [0.42, 0], [0.34, 1.5], [-0.34, 1.5]]); g.fillStyle = ink('#d9a33a'); D.rect(g, -0.36, 1.0, 0.72, 0.22);
    g.fillStyle = ink('#f1d9b8'); D.ell(g, 0, 1.78, 0.26, 0.28); g.fillStyle = ink('#2a1d16'); D.ell(g, 0, 2.05, 0.24, 0.14); D.ell(g, 0, 2.17, 0.14, 0.1);
    g.fillStyle = ink('#e0b04b'); D.poly(g, [[-1.0, 3.1], [0, 3.55], [1.0, 3.1], [0, 3.2]]); g.fillStyle = ink(shade('#e0b04b', -0.3), 'print'); for (let k = -3; k <= 3; k++) D.poly(g, [[0, 3.53], [k * 0.3 - 0.02, 3.17], [k * 0.3 + 0.02, 3.17]]);
    g.fillStyle = ink(C.ink, 'print'); D.ell(g, -0.09, 1.8, 0.03, 0.035); D.ell(g, 0.09, 1.8, 0.03, 0.035);
  }, { w: 2.2, h: 3.7, name: 'villager' }),
  farmer: () => drawnPiece((g, ink) => {
    g.fillStyle = ink('#3e4a5e'); D.rect(g, -0.3, 0, 0.22, 0.8); D.rect(g, 0.08, 0, 0.22, 0.8); g.fillStyle = ink('#4f6a8a'); D.poly(g, [[-0.4, 0.7], [0.4, 0.7], [0.36, 1.75], [-0.36, 1.75]]);
    g.fillStyle = ink('#f2ead8'); D.rect(g, -0.4, 1.0, 0.8, 0.1); g.fillStyle = ink('#e8c9a6'); D.ell(g, 0, 1.98, 0.25, 0.27);
    g.fillStyle = ink(C.straw); D.poly(g, [[-0.62, 2.12], [0, 2.55], [0.62, 2.12]]); g.fillStyle = ink(C.ink, 'print'); D.ell(g, -0.09, 1.98, 0.03, 0.035); D.ell(g, 0.09, 1.98, 0.03, 0.035);
    g.fillStyle = ink('#6a4a32'); D.rect(g, 0.34, 0, 0.09, 2.0); g.fillStyle = ink('#9aa0a0'); D.poly(g, [[0.3, 2.0], [0.72, 2.05], [0.5, 1.75]]);
  }, { w: 1.7, h: 2.7, name: 'farmer' }),
  cat: () => drawnPiece((g, ink) => {
    g.fillStyle = ink('#f3ece0'); D.ell(g, -0.3, 0.12, 0.22, 0.06, -0.3); D.ell(g, 0, 0.36, 0.26, 0.36); D.ell(g, 0.06, 0.84, 0.22, 0.19);
    D.poly(g, [[-0.1, 0.94], [-0.08, 1.14], [0.03, 1.0]]); D.poly(g, [[0.1, 1.0], [0.2, 1.14], [0.24, 0.94]]);
    g.fillStyle = ink('#e08a3a'); D.ell(g, -0.08, 0.5, 0.14, 0.12); D.ell(g, 0.14, 0.92, 0.09, 0.07); g.fillStyle = ink('#2a2420'); D.ell(g, 0.06, 0.24, 0.1, 0.08);
    g.fillStyle = ink(C.ink, 'print'); D.ell(g, 0.0, 0.86, 0.022, 0.03); D.ell(g, 0.13, 0.86, 0.022, 0.03);
  }, { w: 1.0, h: 1.2, name: 'cat' }),
  // the story's people (cards, like every extra)
  // Constable Mori: the new era's police in a navy Western uniform with brass buttons, a peaked cap, a sabre
  police: () => drawnPiece((g, ink) => {
    g.fillStyle = ink('#1e2638'); D.rect(g, -0.3, 0, 0.24, 1.0); D.rect(g, 0.06, 0, 0.24, 1.0);
    g.fillStyle = ink('#24304a'); D.rect(g, -0.42, 0.9, 0.84, 1.1, 0.12); D.rect(g, -0.58, 1.1, 0.18, 0.85, 0.08); D.rect(g, 0.4, 1.1, 0.18, 0.85, 0.08);
    g.fillStyle = ink('#e8c9a6'); D.ell(g, 0, 2.28, 0.27, 0.29); D.ell(g, -0.49, 1.08, 0.08, 0.08); D.ell(g, 0.49, 1.08, 0.08, 0.08);
    g.fillStyle = ink('#1a2030'); D.rect(g, -0.3, 2.42, 0.6, 0.24, 0.04); D.rect(g, -0.36, 2.4, 0.72, 0.07, 0.03);
    g.fillStyle = ink('#9aa0a8'); D.poly(g, [[0.34, 1.05], [0.42, 1.05], [0.47, 0.1], [0.41, 0.12]]);
    g.fillStyle = ink('#d9b44a', 'print'); for (let k = 0; k < 4; k++) D.ell(g, 0, 1.15 + k * 0.2, 0.035, 0.035); D.rect(g, -0.08, 2.5, 0.16, 0.08);
    g.fillStyle = ink(C.ink, 'print'); D.ell(g, -0.1, 2.3, 0.03, 0.035); D.ell(g, 0.1, 2.3, 0.03, 0.035); D.rect(g, -0.13, 2.16, 0.26, 0.04, 0.02);
  }, { w: 1.4, h: 2.8, name: 'constable' }),
  // the shrine priest: a white robe, pale blue hakama, a tall black court hat
  priest: () => drawnPiece((g, ink) => {
    g.fillStyle = ink('#8fb0c8'); D.poly(g, [[-0.45, 0], [0.45, 0], [0.36, 1.0], [-0.36, 1.0]]);
    g.fillStyle = ink('#f4f0e6'); D.rect(g, -0.4, 0.9, 0.8, 1.0, 0.14); D.rect(g, -0.62, 1.0, 0.24, 0.8, 0.1); D.rect(g, 0.38, 1.0, 0.24, 0.8, 0.1);
    g.fillStyle = ink('#ecd4b4'); D.ell(g, 0, 2.15, 0.26, 0.28);
    g.fillStyle = ink('#1a1a1e'); D.poly(g, [[-0.2, 2.3], [0.2, 2.3], [0.15, 2.85], [-0.06, 2.9]]);
    g.fillStyle = ink('#c9b06a'); D.rect(g, -0.06, 1.0, 0.12, 0.8);
    g.fillStyle = ink(C.ink, 'print'); D.ell(g, -0.09, 2.15, 0.028, 0.02); D.ell(g, 0.09, 2.15, 0.028, 0.02); D.rect(g, -0.06, 2.02, 0.12, 0.025);
  }, { w: 1.5, h: 3.0, name: 'priest' }),
  // little Taro: a short striped kimono, a bowl haircut
  child: () => drawnPiece((g, ink) => {
    g.fillStyle = ink('#e8c9a6'); D.rect(g, -0.18, 0, 0.13, 0.45); D.rect(g, 0.05, 0, 0.13, 0.45);
    g.fillStyle = ink('#5a7a9a'); D.poly(g, [[-0.32, 0.4], [0.32, 0.4], [0.28, 1.15], [-0.28, 1.15]]); g.fillStyle = ink('#c8452d'); D.rect(g, -0.3, 0.7, 0.6, 0.1);
    g.fillStyle = ink('#f0d6b2'); D.ell(g, 0, 1.38, 0.24, 0.25); g.fillStyle = ink('#1a1210'); D.poly(g, [[-0.26, 1.38], [-0.22, 1.6], [0.22, 1.6], [0.26, 1.38], [0.12, 1.5], [-0.12, 1.5]]);
    g.fillStyle = ink(shade('#5a7a9a', -0.3), 'print'); for (let k = 0; k < 4; k++) D.rect(g, -0.2 + k * 0.13, 0.42, 0.03, 0.72);
    g.fillStyle = ink(C.ink, 'print'); D.ell(g, -0.08, 1.36, 0.03, 0.035); D.ell(g, 0.08, 1.36, 0.03, 0.035);
  }, { w: 0.8, h: 1.7, name: 'child' }),
  // the village notice board (kosatsu): two posts, a little roof, the new law posted on it
  board: () => drawnPiece((g, ink) => {
    g.fillStyle = ink(C.cedarDark); D.rect(g, -1.3, 0, 0.2, 2.6); D.rect(g, 1.1, 0, 0.2, 2.6);
    g.fillStyle = ink(C.cedar); D.rect(g, -1.4, 1.0, 2.8, 1.3, 0.04);
    g.fillStyle = ink(C.tile); D.poly(g, [[-1.75, 2.35], [1.75, 2.35], [1.35, 2.85], [-1.35, 2.85]]);
    g.fillStyle = ink('#f4ecd8'); D.rect(g, -1.25, 1.12, 0.75, 1.05, 0.02); D.rect(g, -0.38, 1.12, 0.75, 1.05, 0.02); D.rect(g, 0.5, 1.2, 0.75, 0.95, 0.02);
    g.fillStyle = ink(C.ink, 'print'); for (const x0 of [-1.15, -0.28, 0.6]) for (let k = 0; k < 6; k++) D.rect(g, x0 + k * 0.1, 1.25, 0.035, 0.8 - (k % 3) * 0.12);
    g.fillStyle = ink(C.vermilion, 'print'); D.rect(g, -0.2, 1.2, 0.18, 0.18);
  }, { w: 3.6, h: 3.0, name: 'notice board' }),
  // a tea-house bench with a red felt cover and a tall red parasol
  teaBench: () => drawnPiece((g, ink) => {
    g.fillStyle = ink(C.cedarDark); D.rect(g, -1.1, 0, 0.12, 0.6); D.rect(g, 0.98, 0, 0.12, 0.6); D.rect(g, -0.04, 0, 0.08, 3.2);
    g.fillStyle = ink(C.vermilion); D.rect(g, -1.25, 0.55, 2.5, 0.22, 0.04); D.poly(g, [[-1.6, 3.05], [0, 3.6], [1.6, 3.05], [0, 3.15]]);
    g.fillStyle = ink(shade(C.vermilion, -0.3), 'print'); for (let k = -4; k <= 4; k++) D.poly(g, [[0, 3.58], [k * 0.37 - 0.02, 3.08], [k * 0.37 + 0.02, 3.08]]);
  }, { w: 3.4, h: 3.7, name: 'tea bench' }),
};

// ---- 5. the samurai: a small 3D paper model (mechanisms.md section 12), facing +z -------------------------------------
// Every part is a T: a frontal card with a profile card right behind it. Layers front to back: hair (0.16), face
// (0.08), kimono and arms (0), hakama legs (-0.16). Arms hang beside the body; the katana rides the left hip in its own
// plane outside the arm, so no card ever cuts into another, standing or striding.
const samurai = () => {
  const g = new H.THREE.Group(), body = new H.THREE.Group(); g.add(body);
  const PROFILE = -Math.PI / 2, T = 0.05, GAP = 0.03, SIDE = 0.01;
  const card = ([pts, paint], seed, { x = 0, y = 0, z = 0, ry = 0, parent = body, back = 'mirror', name = '', cut = null } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: T, edgeWidth: 0.04, pxPerUnit: 64, seed, back, folds: [], geomPts: cut });
    m.position.set(x, y, z); m.rotation.y = ry; m.name = name; parent.add(m); return m;
  };
  const ext = ([pts]) => pts.reduce((e, [x, y]) => ({ x0: Math.min(e.x0, x), x1: Math.max(e.x1, x), y0: Math.min(e.y0, y), y1: Math.max(e.y1, y) }), { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity });
  const behind = (piece, z0) => z0 - T / 2 - GAP - ext(piece).x1;
  const band = (pts, lo, hi, k = 1) => [[lo, 1], [hi, -1]].reduce((poly, [v, s]) => {
    const out = [], ok = (p) => s * (p[k] - v) >= 0;
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; if (ok(a)) out.push(a); if (ok(a) !== ok(b)) { const t = (v - a[k]) / (b[k] - a[k]); out.push(k ? [a[0] + (b[0] - a[0]) * t, v] : [v, a[1] + (b[1] - a[1]) * t]); } });
    return out;
  }, pts);
  // a wandering ronin: a wide straw hat (kasa) shading the eyes, long wild hair streaming in the wind, a worn brown
  // travelling kimono over an ochre robe, dark hakama, a katana with a dark hilt and a red cord
  const kimono = '#7a6a50', kimonoSide = '#6a5c46', robe = '#cfa864', chest = '#f2ecdf', collar = '#efe4cc', hakama = '#4e4436', skin = '#e8c49a', hair = '#14100c', cord = '#c0302a', wrap = '#3a5a8c';
  const Z = { hair: 0.16, face: 0.08, kimono: 0, legs: -0.16 };
  // the torso: a big loose olive-brown cloak open over an ochre kimono, white cloth at the chest, a dark sash, the
  // hakama below; dark lapel edges and a mended patch
  const front = drawnPiece((gg, ink) => {
    gg.fillStyle = ink(kimono); D.poly(gg, [[-0.42, 0], [0.42, 0], [0.4, 1.12], [0.3, 1.3], [-0.3, 1.3], [-0.4, 1.12]]);
    gg.fillStyle = ink(hakama); D.rect(gg, -0.42, 0, 0.84, 0.4, 0.08);
    gg.fillStyle = ink('#2e241a'); D.rect(gg, -0.42, 0.38, 0.84, 0.12);
    gg.fillStyle = ink(robe); D.poly(gg, [[-0.28, 1.3], [0.28, 1.3], [0.06, 0.5], [-0.06, 0.5]]);
    gg.fillStyle = ink(chest); D.poly(gg, [[-0.13, 1.18], [0.13, 1.18], [0.09, 0.95], [0.0, 0.82], [-0.09, 0.95]]);
    gg.fillStyle = ink(shade(kimono, -0.28)); D.poly(gg, [[-0.3, 1.3], [-0.22, 1.3], [0.02, 0.5], [-0.04, 0.5]]); D.poly(gg, [[0.3, 1.3], [0.22, 1.3], [-0.02, 0.5], [0.04, 0.5]]);
    gg.fillStyle = ink(shade(kimono, -0.3), 'print'); D.rect(gg, 0.24, 0.62, 0.12, 0.14, 0.02); D.rect(gg, -0.38, 0.55, 0.02, 0.5);
    gg.fillStyle = ink(shade(kimono, 0.18), 'print'); for (let k = 0; k < 3; k++) D.rect(gg, 0.25, 0.65 + k * 0.04, 0.1, 0.012);
  }, { w: 0.86, h: 1.32, name: 'kimono' });
  const torsoY = 0.78, tx = ext(front), torsoTop = torsoY + tx.y1;
  card(front, 401, { y: torsoY, z: Z.kimono, back: plain(shade(kimono, -0.06)), name: 'kimono' });
  const sidePiece = drawnPiece((gg, ink) => { gg.fillStyle = ink(kimonoSide); D.rect(gg, -0.24, 0, 0.48, 1.26, 0.18); gg.fillStyle = ink(hakama); D.rect(gg, -0.24, 0, 0.48, 0.42, 0.1); gg.fillStyle = ink('#2e241a'); D.rect(gg, -0.24, 0.4, 0.48, 0.13); }, { w: 0.55, h: 1.3, name: 'kimono side' });
  const TORSO = 0.32, sideZ = behind(sidePiece, Z.kimono);
  card(sidePiece, 402, { y: 0.8, z: sideZ, ry: PROFILE, name: 'kimono side', cut: band(sidePiece[0], Z.kimono - T / 2 - GAP - TORSO - sideZ, 9, 0) });
  // legs: wide hakama legs with white tabi and straw sandals, on hip pivots a layer behind the kimono
  const legFront = (i) => drawnPiece((gg, ink) => { gg.fillStyle = ink(hakama); D.rect(gg, -0.12, 0.16, 0.24, 0.82, 0.05); gg.fillStyle = ink(shade(hakama, -0.35), 'print'); D.rect(gg, -0.04, 0.2, 0.025, 0.74); D.rect(gg, 0.05, 0.2, 0.025, 0.74); gg.fillStyle = ink('#f4f0e6'); D.rect(gg, -0.09, 0.04, 0.18, 0.16, 0.05); gg.fillStyle = ink('#b08a50'); D.rect(gg, -0.12, 0, 0.24, 0.06, 0.02); }, { w: 0.3, h: 1.0, name: `leg ${i}` });
  const legSide = (i) => drawnPiece((gg, ink) => { gg.fillStyle = ink(shade(hakama, -0.08)); D.rect(gg, -0.12, 0.16, 0.24, 0.82, 0.05); gg.fillStyle = ink('#f4f0e6'); D.rect(gg, -0.08, 0.04, 0.24, 0.15, 0.05); gg.fillStyle = ink('#b08a50'); D.rect(gg, -0.1, 0, 0.3, 0.06, 0.02); }, { w: 0.45, h: 1.0, name: `leg ${i} side` });
  const hipX = ext(legFront(0)).x1 + T / 2 + SIDE;
  const legs = [-hipX, hipX].map((x, i) => {
    const hip = new H.THREE.Group(); hip.position.set(x, 0.95, Z.legs); body.add(hip);
    const side = legSide(i);
    card(legFront(i), 410 + i, { y: -0.97, parent: hip, name: `leg ${i}` });
    card(side, 420 + i, { y: -0.97, z: behind(side, 0), ry: PROFILE, parent: hip, name: `leg ${i} side` });
    return hip;
  });
  // the head: a stern face (thick brows, a small mouth, a shadow of stubble) in front of the kimono; the back of the
  // head printed with hair; its profile trimmed between the collar and the hair cap
  const face = drawnPiece((gg, ink) => {
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.38, 0.35, 0.38);
    gg.fillStyle = ink(hair); D.poly(gg, [[-0.35, 0.44], [-0.3, 0.72], [0.3, 0.72], [0.35, 0.42], [0.24, 0.52], [0.16, 0.38], [0.06, 0.54], [-0.06, 0.4], [-0.16, 0.54], [-0.26, 0.4]]);
    gg.fillStyle = ink(rgba('#2a1608', 0.4), 'print'); D.rect(gg, -0.36, 0.3, 0.72, 0.2);
    gg.fillStyle = ink('#1e140e', 'print'); D.rect(gg, -0.2, 0.36, 0.13, 0.04, 0.02); D.rect(gg, 0.07, 0.36, 0.13, 0.04, 0.02);
    gg.fillStyle = ink('#7a3a26', 'print'); D.rect(gg, -0.08, 0.15, 0.16, 0.03, 0.015);
    gg.fillStyle = ink('#8a6a4a', 'print'); for (let k = 0; k < 18; k++) D.ell(gg, -0.2 + (k % 9) * 0.05, 0.07 + Math.floor(k / 9) * 0.05, 0.012, 0.012);
    gg.fillStyle = ink('#f4efe2', 'print'); D.poly(gg, [[-0.31, 0.42], [-0.28, 0.43], [0.01, 0.02], [-0.02, 0.0]]); D.poly(gg, [[0.31, 0.42], [0.28, 0.43], [-0.01, 0.02], [0.02, 0.0]]);
  }, { w: 0.8, h: 0.8, name: 'face' });
  card(face, 404, { y: 1.88, z: Z.face, back: plain(hair), name: 'face' });
  const hairY = 2.42, headY = 1.86;
  const headSide = drawnPiece((gg, ink) => { gg.fillStyle = ink(shade(skin, -0.04)); D.ell(gg, 0, 0.38, 0.33, 0.38); gg.fillStyle = ink(hair); D.ell(gg, -0.1, 0.48, 0.27, 0.32); D.poly(gg, [[-0.36, 0.5], [-0.3, 0.06], [-0.12, 0.3]]); gg.fillStyle = ink('#1e140e', 'print'); D.ell(gg, 0.22, 0.36, 0.03, 0.045); gg.fillStyle = ink('#e0bfa0', 'print'); D.ell(gg, 0.02, 0.36, 0.06, 0.08); }, { w: 0.75, h: 0.8, name: 'head side' });
  card(headSide, 405, { y: headY, z: behind(headSide, Z.face), ry: PROFILE, name: 'head side', cut: band(band(headSide[0], torsoTop + GAP - headY, hairY - GAP - headY), -0.2, 9, 0) });
  // the hair cap with the topknot (chonmage) laid forward over the crown
  const hairPiece = (c) => drawnPiece((gg, ink) => { gg.fillStyle = ink(c); D.rect(gg, -0.35, 0, 0.7, 0.3, 0.15); gg.fillStyle = ink(shade(c, 0.12)); D.rect(gg, -0.08, 0.24, 0.16, 0.13, 0.05); D.ell(gg, 0, 0.38, 0.11, 0.06); gg.fillStyle = ink('#f2ead8', 'print'); D.rect(gg, -0.08, 0.28, 0.16, 0.03); }, { w: 0.75, h: 0.6, name: 'hair' });
  void hairPiece;
  // the straw hat (kasa): a tall paper cone, folded as a 16-sided pyramid on a thin rim, pale woven straw with dark
  // weave lines running down from the tip. Worn low and tilted forward: from the high camera (47 deg down) the brim's
  // front edge sits between the line from his eyes and the line from his mouth, so the eyes are in shadow and the
  // mouth and jaw still show
  const straw = '#d2b98e', strawB = '#c4aa7e', strawPrint = (c) => (P) => {
    const { box, pts } = P, [ax, ay] = pts[2];
    P.gradient(shade(c, 0.1), shade(c, -0.12), 0); P.felt(0.6);
    P.draw((gg) => { gg.lineCap = 'round'; gg.strokeStyle = rgba(shade(c, -0.42), 0.6); gg.lineWidth = box.w * 0.018;
      for (let k = 0; k <= 4; k++) { const x = box.x0 + box.w * (0.1 + 0.8 * k / 4); gg.beginPath(); gg.moveTo(ax, ay); gg.lineTo(x, box.y0); gg.stroke(); }
      gg.strokeStyle = rgba(shade(c, 0.3), 0.5); gg.lineWidth = box.w * 0.012; for (const t of [0.35, 0.65]) { gg.beginPath(); gg.moveTo(box.x0 + ax * t, box.y0 + ay * t); gg.lineTo(box.x1 + (ax - box.x1) * t, box.y0 + ay * t); gg.stroke(); } });
    P.innerShade(shade(c, -0.5), { alpha: 0.2, blurPx: 6 });
  };
  const hat = prismFold(P2.shape.ngon(16, 0.78), { h: 0.05, roof: 'pyramid', roofH: 0.52, center: true, paper: H.paper, seed: 406, thickness: T, edgeWidth: 0.03,
    paints: { wall: plain(shade(straw, -0.3)), roof: [strawPrint(straw), strawPrint(strawB)] }, print: { pxPerUnit: 64 } });
  const hatTilt = new H.THREE.Group(); hatTilt.add(hat); hatTilt.rotation.x = 0.14; hatTilt.position.set(0, 2.77, -0.2); hatTilt.name = 'hat'; body.add(hatTilt);
  // one rigid folded piece: its panels meet at fold edges and at the tip by design, so they are not checked against each
  // other (the same rule as the planes of one slotted cross); they are still checked against every other card
  hat.traverse((o) => { if (o.userData.card) o.userData.card.slot = 'hat'; });
  // long wild hair: a dark mass hanging past the shoulders behind the body, long strands streaming to one side
  const mane = drawnPiece((gg, ink) => { gg.fillStyle = ink(hair); D.ell(gg, 0, 0.85, 0.82, 0.42);
    D.poly(gg, [[-0.82, 0.85], [0.82, 0.85], [0.78, 0.2], [0.62, 0.32], [0.5, 0.05], [0.3, 0.28], [0.1, 0.02], [-0.1, 0.26], [-0.3, 0.03], [-0.5, 0.3], [-0.66, 0.08], [-0.8, 0.3]]);
    for (let k = 0; k < 8; k++) fillLeaf(gg, -0.5, 0.5 + k * 0.07, 0.6 + (k % 3) * 0.2, Math.PI + 0.35 - k * 0.1, 0.15);
    gg.fillStyle = ink(shade(hair, 0.22), 'print'); for (let k = 0; k < 9; k++) D.rect(gg, -0.7 + k * 0.16, 0.25 + (k % 3) * 0.2, 0.025, 0.4); }, { w: 3.0, h: 1.35, name: 'hair' });
  card(mane, 407, { x: 0, y: 1.36, z: -0.62, back: plain(hair), name: 'hair' });
  // no profile card for the hair: from the high camera its back edge would rise past the cap like a stalk;
  // the head's profile card carries the hair
  // arms: wide kimono sleeves with the hand below, on shoulder pivots just outside the kimono
  const armArt = (c, name) => drawnPiece((gg, ink) => { gg.fillStyle = ink(c); D.rect(gg, -0.13, 0.24, 0.26, 0.58, 0.1); gg.fillStyle = ink(wrap); D.rect(gg, -0.1, 0.13, 0.2, 0.14, 0.04); gg.fillStyle = ink(shade(c, -0.25), 'print'); D.rect(gg, -0.13, 0.3, 0.26, 0.03); gg.fillStyle = ink(skin); D.ell(gg, 0, 0.09, 0.09, 0.09); }, { w: 0.32, h: 0.85, name });
  const shoulderX = tx.x1 + ext(armArt(kimono, 'arm')).x1 + SIDE;
  const arms = [-shoulderX, shoulderX].map((x, i) => {
    const sh = new H.THREE.Group(); sh.position.set(x, 1.98, Z.kimono); body.add(sh);
    const side = drawnPiece((gg, ink) => { gg.fillStyle = ink(kimonoSide); D.rect(gg, -0.12, 0.24, 0.24, 0.22, 0.1); gg.fillStyle = ink(wrap); D.rect(gg, -0.1, 0.13, 0.2, 0.14, 0.04); gg.fillStyle = ink(skin); D.ell(gg, 0, 0.09, 0.09, 0.09); }, { w: 0.3, h: 0.85, name: `arm ${i} side` });
    card(armArt(kimono, `arm ${i}`), 430 + i, { y: -0.8, parent: sh, name: `arm ${i}` });
    card(side, 440 + i, { y: -0.8, z: behind(side, 0), ry: PROFILE, parent: sh, name: `arm ${i} side` });
    return sh;
  });
  // the katana, carried upright beside the right hand as in the reference: a black lacquered scabbard with a pale
  // chape at the tip, a gold guard, the dark wrapped hilt with its diamond pattern, a red cord hanging from the guard.
  // A frontal card on the arm's pivot, just outside the sleeve (it rides the arm, never crosses it) and clear of the hat
  const katana = drawnPiece((gg, ink) => {
    gg.fillStyle = ink('#1c1816'); D.rect(gg, -0.05, 0.06, 0.1, 1.1, 0.04);
    gg.fillStyle = ink('#d8cfb8'); D.rect(gg, -0.055, 0, 0.11, 0.1, 0.04);
    gg.fillStyle = ink(cord); D.poly(gg, [[0.03, 1.12], [0.09, 1.1], [0.16, 0.7], [0.2, 0.5], [0.15, 0.48], [0.1, 0.72]]);
    gg.fillStyle = ink('#c9a24a'); D.ell(gg, 0, 1.18, 0.12, 0.045);
    gg.fillStyle = ink('#1c1a22'); D.rect(gg, -0.045, 1.21, 0.09, 0.36, 0.03);
    gg.fillStyle = ink('#c9a24a'); D.rect(gg, -0.05, 1.55, 0.1, 0.05, 0.02);
    gg.fillStyle = ink('#e8dcc0', 'print'); for (let k = 0; k < 5; k++) D.ell(gg, 0, 1.25 + k * 0.065, 0.022, 0.016);
    gg.fillStyle = ink('#3a302a', 'print'); D.rect(gg, -0.05, 0.85, 0.1, 0.02);
  }, { w: 0.5, h: 1.65, name: 'katana' });
  const swordHand = arms[1], sleeveX = ext(armArt(kimono, 'arm')).x1;
  const sword = card(katana, 450, { x: sleeveX + T + 0.06, y: -1.07, z: 0, parent: swordHand, name: 'katana' });
  g.userData.sword = sword;
  void torsoY;
  // the stride (motion.md section 8): legs linear in distance in the stance, eased in the swing; arms opposite, the
  // sword arm swinging less (it carries the katana); the body bobs twice a stride
  const legLen = 0.97 * 1.25, stepLen = 1.15, R = stepLen / (2 * legLen);
  const leg = (ph, gait) => { const u = (ph / Math.PI) % 2, A = gait * R; if (u >= 1) return A * (3 - 2 * u); const e = u * u * (3 - 2 * u); return A * (2 * e - 1); };
  g.userData.stride = (walked, gait) => {
    const ph = walked / stepLen * Math.PI, l0 = leg(ph, gait), l1 = leg(ph + Math.PI, gait);
    legs[0].rotation.x = -l0; legs[1].rotation.x = -l1;
    arms[0].rotation.x = l0 * 0.7; arms[1].rotation.x = l1 * 0.7 * 0.3;
    body.position.y = Math.abs(Math.sin(ph)) * 0.04 * gait;
  };
  return g;
};

// ---- 6. the world -------------------------------------------------------------------------------------------------------
const popup = (pts, paint, o = {}) => H.popup(pts, paint, o);
const streamDist = (x, z) => { let d = 1e9; for (let s = -7; s <= 7; s += 0.25) d = Math.min(d, Math.hypot(x - streamX(z + s), s)); return d; };
const streetDist = (x, z) => { let d = 1e9; for (let s = -5; s <= 5; s += 0.25) d = Math.min(d, Math.hypot(x - streetX(z + s), s)); return d; };
const keep = [], mark = (x, z, r) => keep.push([x, z, r]);
const inPaddy = (x, z, m = 0) => PADDIES.some(([px, pz, w, d, a]) => { const dx = x - px, dz = z - pz, u = dx * Math.cos(a) + dz * Math.sin(a), v = -dx * Math.sin(a) + dz * Math.cos(a); return Math.abs(u) < w / 2 + m && Math.abs(v) < d / 2 + m; });
const free = (x, z, m = 0) => streamDist(x, z) > 3.6 + m && streetDist(x, z) > 2.0 + m && !inPaddy(x, z, m) && keep.every(([a, b, r]) => Math.hypot(x - a, z - b) > r + m);
const LIFE = { critters: [], flowers: [] };
const STORY = { npcs: {}, sword: null, hero: null, board: null, shrine: SHRINE };

// the street crossing: a built wooden bridge with railed sides, the hero walks over it
let bz = -20; for (let z = -40; z < 10; z += 0.1) if (Math.sign(streetX(z) - streamX(z)) !== Math.sign(streetX(z + 0.1) - streamX(z + 0.1))) { bz = z; break; }
{
  const dxp = streetX(bz + 0.5) - streetX(bz - 0.5), dxr = streamX(bz + 0.5) - streamX(bz - 0.5);
  const yawB = Math.atan2(dxp, 1), cross = Math.abs(Math.sin(yawB - Math.atan2(dxr, 1))), span = Math.min(14, 2 * 3.4 / Math.max(0.4, cross) + 1.6);
  const side = (deckH) => (P) => {
    const { box, U } = P; P.gradient(shade(C.cedar, 0.14), shade(C.cedar, -0.1), 0); P.felt(1);
    P.marks('stripe', { color: shade(C.cedar, -0.3), alpha: 0.3, size: 0.05 });
    P.layer((g) => { g.beginPath(); for (let i = 0; i <= 48; i++) { const x = box.x0 + box.w * i / 48; (i ? g.lineTo : g.moveTo).call(g, x, deckH(x) + U * 0.06); } g.lineTo(box.x1 + 1, box.y1 + 1); g.lineTo(box.x0 - 1, box.y1 + 1); g.closePath(); g.fill(); }, shade(C.cedar, 0.1), { rim: 0.9, lip: 0.8 });
    P.layer((g) => { for (let k = 0; k <= 8; k++) { const x = box.x0 + box.w * (0.04 + 0.92 * k / 8); g.fillRect(x - U * 0.04, deckH(x), U * 0.08, box.h); } }, C.cedarDark, { lip: 0.6, depth: 0.6 });
    P.innerShade(shade(C.cedar, -0.6), { alpha: 0.3, blurPx: 10 });
  };
  const br = popup(null, null, { node: bridge({ span, width: 3.0, paper: H.paper, seed: 91, style: 'wood', colors: { wood: C.cedar },
    paints: { deck: planks(shade(C.cedar, 0.12), 7, true), side: (deckH, arch) => { void arch; return side(deckH); } } }), height: 4, x: streamX(bz), z: bz, yaw: yawB, self: true });
  br.pivot.children[0].name = 'bridge'; walk.add(br.pivot.children[0]); mark(streamX(bz), bz, span / 2 + 1.5); H.spots.bridge = [streamX(bz), bz];
}
walk.block((x, z) => streamDist(x, z) < 2.7);
walk.block((x, z) => inPaddy(x, z, -0.4));

if (flags.TEST) {
  const doll = samurai(); H.setHero(popup(null, null, { node: doll, height: 3.1, x: 2, z: -4, sway: 0.2, scale: 1.25 }), { stride: doll.userData.stride });
  popup(...K.persimmon(), { x: -3, z: -8, cross: true, sway: 0.8 }); popup(...K.toro(), { x: 6, z: -6, cross: true });
} else {
  // the townhouses along the street (machiya), a storehouse, each with a lantern pool at the door at dusk
  const side = (z) => Math.sign(streetX(z) - streamX(z)) || 1;
  // the houses, from the plan: each kind its own fold-up box; a wall along each side of the footprint for the walk
  // (a round solid would leave the corners walkable), a lamp pool at the door at dusk
  for (const q of PLAN) {
    const spec = q.kind === 'kura' ? { dims: KURA.dims, paints: { front: kuraFront, gable: plain('#efe8d8', 0.5), roof: kawara } } : HOUSE[q.kind](q.i);
    const node = boxFold({ ...spec.dims, overhang: 0.4, paper: H.paper, seed: 71 + q.i * 7, paints: spec.paints, print: H.cardOpts(q.x, q.z) });
    const h = popup(null, null, { node, height: spec.dims.wallH + spec.dims.roofH, x: q.x, z: q.z, yaw: q.yaw, level: true });
    H.glowing(h.group); H.lamp(q.x + Math.sin(q.yaw) * 2.6, 2.4, q.z + Math.cos(q.yaw) * 2.6, 1, 10);
    const ca = Math.cos(q.yaw), sa = Math.sin(q.yaw), P0 = (u, v) => [q.x + u * ca + v * sa, q.z - u * sa + v * ca];
    const c = [P0(-q.w / 2, 0), P0(q.w / 2, 0), P0(q.w / 2, -q.d), P0(-q.w / 2, -q.d)];
    for (let k = 0; k < 4; k++) walk.wall(...c[k], ...c[(k + 1) % 4], { r: 0.45, name: q.kind });
    // a hedge or a bamboo fence beside the house, on the side away from the street, where the ground is clear
    { const u = q.side > 0 ? q.w / 2 + 1.4 : -q.w / 2 - 1.4, [hx, hz] = P0(u, -q.d * 0.45);
      if (nearLine(streetX, hx, hz) > 3.2 && nearLine(streamX, hx, hz) > 3.6 && q.kind !== 'minka') { popup(...K[q.i % 2 ? 'hedge' : 'fence'](), { x: hx, z: hz, yaw: q.yaw + Math.PI / 2 * 0.85 * (q.side > 0 ? -1 : 1), sway: 0.2 }); walk.solid(hx, hz, 1.0); } }
    mark(q.cx, q.cz, Math.max(q.w, q.d) / 2 + 1.2);
  }
  // the shrine: torii, a pair of stone lanterns, a small hall behind
  popup(...K.torii(), { x: SHRINE.x - 2.6, z: SHRINE.z + 1.4, yaw: -0.35, scale: 1.05 }); mark(SHRINE.x - 2.6, SHRINE.z + 1.4, 3.4);
  for (const dx of [-1.6, 1.6]) { const x = SHRINE.x + dx, z = SHRINE.z - 0.6; H.glowing(popup(...K.toro(), { x, z, cross: true }).group); H.lamp(x, 2, z, 0.6, 7); mark(x, z, 1.2); }
  { const x = SHRINE.x + 0.5, z = SHRINE.z - 4.2, node = boxFold({ w: 3.4, d: 2.8, wallH: 2.4, roofH: 1.6, overhang: 0.4, paper: H.paper, seed: 151, paints: { front: planks('#9a6a44', 6, true), gable: plain('#8a5a3a'), roof: kawara }, print: H.cardOpts(x, z) });
    popup(null, null, { node, height: 4, x, z, yaw: -0.15, solid: 2.4 }); mark(x, z, 3); }
  // Meiji signs: a rickshaw waiting on the street, telegraph poles along it
  { const z = -3.5, x = streetX(z) + 2.6; popup(...K.rickshaw(), { x, z, yaw: 0.4 }); mark(x, z, 2.2); }
  // the story's people stand where the story needs them (story.js talks to them): the constable at the notice board,
  // Okiku at her tea bench, old Genzo by the paddies, little Taro by the street, the priest before the shrine
  // the nearest clear ground to where a piece is wanted (rings outward, the same free() test as the scenery), so a
  // story prop never lands inside a house when the layout moves
  const spot = (x0, z0, r) => { for (let rr = 0; rr <= 10; rr += 0.5) for (let k = 0, n = Math.max(1, Math.round(rr * 4)); k < n; k++) {
    const a = k / n * 6.283, x = x0 + Math.cos(a) * rr, z = z0 + Math.sin(a) * rr; if (free(x, z, r)) return [x, z]; } return [x0, z0]; };
  const npc = (id, kind, x0, z0, o = {}) => { const [x, z] = o.exact ? [x0, z0] : spot(x0, z0, 0.6); const h = popup(...K[kind](), { x, z, yaw: o.yaw ?? 0, scale: o.scale ?? 1, solid: 0.45 }); STORY.npcs[id] = h; mark(x, z, o.keep ?? 1.4); return h; };
  { const [x, z] = spot(streetX(-12) + 3.2, -12, 1.6); popup(...K.board(), { x, z, yaw: -0.25 }); mark(x, z, 2.2); npc('mori', 'police', x + 2.2, z + 1.2, { scale: 1.25 }); STORY.board = [x, z]; }
  { const [x, z] = spot(streetX(-6) + 3.4, -6, 1.2); popup(...K.teaBench(), { x, z, yaw: -0.15 }); mark(x, z, 2.2); npc('okiku', 'woman', x - 1.6, z + 1.0, { scale: 1.1 }); }
  npc('genzo', 'farmer', 21, -16.5, { scale: 1.2 });
  npc('taro', 'child', streetX(-2.2) - 2.9, -2.2, { scale: 1.2 });
  npc('priest', 'priest', SHRINE.x, SHRINE.z - 2.0, { scale: 1.2, exact: true });
  for (const z of [-8, -24, -38]) { const x = streetX(z) + 2.6 * (z === -24 ? -1 : 1); if (free(x, z, 0)) { popup(...K.telegraph(), { x, z, cross: true }); mark(x, z, 1); } }
  // lanterns, barrels, a well, the villagers, a cat
  for (const z of [-1, -13, -26]) { const x = streetX(z) - 2.4; if (free(x, z, 0)) { H.glowing(popup(...K.lantern(), { x, z, cross: true }).group); H.lamp(x, 3, z, 0.8, 8); mark(x, z, 0.8); } }
  { const z = -17.5, x = streetX(z) + 3.0; if (free(x, z, 0)) { popup(...K.barrels(), { x, z, yaw: -0.2 }); mark(x, z, 1.5); } }
  { const z = -14, x = streetX(z) + 4.2; if (free(x, z, 0)) { popup(...K.well(), { x, z, yaw: -0.3, scale: 1.3, solid: 1.1 }); mark(x, z, 1.8); } }
  { const z = -30, x = streetX(z) + 0.8; LIFE.critters.push([popup(...K.woman(), { x, z, yaw: (rnd() - 0.5) * 0.4 }), 'graze']); }
  { const z = -4.5, x = streetX(-4.5) - 3.6; LIFE.critters.push([popup(...K.cat(), { x, z }), 'pet']); }
  // the paddies' racks and their farmer
  for (const [dx, dz] of [[-1, -4.5], [4, 4.2]]) { const x = PADDIES[0][0] + dx, z = PADDIES[0][1] + dz; popup(...K.rack(), { x, z, yaw: 0.1 }); mark(x, z, 3); }
  { const x = PADDIES[1][0] - 6.5, z = PADDIES[1][1] + 1; popup(...K.fence(), { x, z, yaw: -0.4 }); mark(x, z, 2.8); }
  // the hero, on the street, lower right
  { const doll = samurai(), hero = popup(null, null, { node: doll, height: 3.1, x: HERO_AT[0], z: HERO_AT[1], sway: 0.2, scale: 1.25 }); H.setHero(hero, { stride: doll.userData.stride }); mark(HERO_AT[0], HERO_AT[1], 2.4); STORY.sword = doll.userData.sword; STORY.hero = hero; }

  // the fill: woods (high), groups (middle), clearings (low), seeded per cell so every frame shape sees the same world
  const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const lush = (x, z) => 0.5 + 0.24 * Math.sin(x * 0.12 + 1.3) * Math.sin(z * 0.14 + 0.4) + 0.16 * Math.sin(x * 0.21 + z * 0.15 + 2.2) + 0.1 * Math.sin(x * 0.05 - z * 0.31);
  const corridor = (x, z) => z > HERO_AT[1] - 1 && z < HERO_AT[1] + 16 && Math.abs(x - HERO_AT[0]) < 7 + (z - HERO_AT[1]) * 0.35;
  const TREES = ['persimmon', 'persimmon', 'maple', 'pine', 'bamboo'], DRESS = ['shrub', 'shrub', 'rock', 'susuki', 'susuki', 'cosmos', 'cosmos', 'tuft'];
  const trees = [], placed = [];
  // the ring the walking camera brings into view prints each kind a few times and stamps those prints on many cards
  // (H.printed + popup's materials: "print once, stamp many"), so following the hero costs little extra build time
  const pool = {};
  const pooled = (k, cross) => { const arr = pool[k] || (pool[k] = []); if (arr.length < 3) { const [pts, paint] = K[k](); arr.push([pts, H.printed(pts, paint, { res: 0.75, cross })]); } return arr[Math.floor(rnd() * arr.length)]; };
  const piece = (k, res, cross) => { if (res >= 1) return K[k](); const [pts, materials] = pooled(k, !!cross); return [pts, null, materials]; };
  const fill = (see, res) => { for (let gz = -46; gz <= 18; gz += 3.2) for (let gx = -46; gx <= 46; gx += 3.2) {
    rnd = P2.rng(cellSeed(gx, gz, 23));
    const x = gx + (rnd() - 0.5) * 2.6, z = gz + (rnd() - 0.5) * 2.6, l = lush(x, z);
    if (!see(x, z, 0.12, 4) || l < 0.3 || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.0)) continue;
    placed.push([x, z]);
    if (l > 0.5 && free(x, z, 1.6) && !corridor(x, z) && trees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > 4.8)) {
      trees.push([x, z]); const kind = TREES[Math.floor(rnd() * TREES.length)];
      const cross = kind === 'bamboo' ? false : kind === 'pine' ? 'half' : true, [pts, paint, materials] = piece(kind, res, cross);
      popup(pts, paint, { x, z, cross, sway: kind === 'pine' ? 0.3 : 0.7, res, solid: 0.6, materials });
    } else if (free(x, z, 1.0)) {
      const kinds = [...new Set(Array.from({ length: 4 }, () => DRESS[Math.floor(rnd() * DRESS.length)]))];
      kinds.forEach((k, i) => { const px = x + (i - (kinds.length - 1) / 2) * 1.7, pz = z + (i % 2) * 0.8; if (!free(px, pz, 0.4)) return;
        const [pts, paint, materials] = piece(k, res, false);
        popup(pts, paint, { x: px, z: pz, yaw: (rnd() - 0.5) * 0.6, scale: 0.85 + rnd() * 0.3, sway: k === 'rock' ? 0 : 0.6, res, materials }); });
    }
  } };
  fill(H.inFrame, 1);
  // small fillers between the groups (tufts, cosmos, stones), never in the clearings
  for (let gz = -30; gz <= 12; gz += 2.1) for (let gx = -40; gx <= 40; gx += 2.1) {
    rnd = P2.rng(cellSeed(gx, gz, 71));
    const x = gx + (rnd() - 0.5) * 1.6, z = gz + (rnd() - 0.5) * 1.6;
    if (!H.inFrame(x, z, 0.05, 1) || lush(x, z) < 0.3 || !free(x, z, 0.4) || corridor(x, z) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.8)) continue;
    placed.push([x, z]);
    const k = ['tuft', 'cosmos', 'tuft', 'rock', 'susuki'][Math.floor(rnd() * 5)];
    popup(...K[k](), { x, z, yaw: (rnd() - 0.5) * 0.7, scale: 0.6 + rnd() * 0.25, sway: k === 'rock' ? 0 : 0.6 });
  }
  // big blurred trees across the bottom edge sell the miniature
  rnd = P2.rng(505);
  for (const [sx, dz, s, kind] of [[-1.0, 5.2, 1.9, 'maple'], [-0.35, 6.6, 1.7, 'pine'], [0.62, 7.0, 1.8, 'persimmon'], [1.08, 5.5, 2.0, 'bamboo']]) {
    const p = H.groundAt(sx, -1); if (!p) continue;
    popup(...K[kind](), { x: p.x, z: p.z + dz, cross: kind === 'bamboo' ? false : kind === 'pine' ? 'half' : true, scale: s, sway: 0.5 });
  }
  fill((x, z, m, y) => H.inReach(x, z, 0.02, y) && !H.inFrame(x, z, m, y), 0.75);
}

// ---- 7. a living world: maple leaves, red dragonflies over the paddies, crows, cloud shadows, villagers and a cat ----
if (!flags.TEST) {
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 61, wind: [0.9, 0.4] });
  life.fallers({ count: 50, cut: 'leaf', colors: [C.maple, '#e8a33a', '#a8452a', C.persimmon], size: [0.2, 0.3], land: 9 });
  life.flyers({ count: 10, cut: 'wing', colors: ['#c9402a', '#d8582e'], size: 0.16, anchors: PADDIES.map(([x, z]) => [x, z]), roam: 2.2, height: [0.8, 1.6], flap: 14 });
  life.flock({ size: 4, height: 3.6, colors: ['#3a3634', '#2c2826'] });
  life.cloudShadows({ count: 4 });
  for (const [h, behaviour] of LIFE.critters) life.critter(h.group, { behaviour, hero: H.hero.group.position, walk: H.walk, roam: 1.0, speed: 0.4 });
  life.setNight({ night: 1, dusk: 0.5 }[flags.MOOD] ?? 0);
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
}

H.start();
if (!flags.TEST) createStory(H, STORY);
