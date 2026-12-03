// Builds src/widgets/previews/<widget>.json: the Lottie animations that Manage Widgets plays instead of the live
// widgets. They are the same for every user: no one's position, hours, files or people, only the shape of what each
// widget shows (bars instead of text). 560 x 320 (the preview card), 30 fps, Syn colours.
// Markers: "intro" plays once; "loop", where a scene has one, then repeats. With reduced motion the player shows a
// still frame (the end of the intro, or just inside the loop).
// Run: npm run lotties -w @sam/equipment-profile
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';

const W = 560; const H = 320; const FR = 30;
const RAD = 4; // every corner in the previews (owner: 4 px)
// Syn's own images (Figma exports in vendor/syn-design-system/assets): default images and file-format icons.
/** A Syn SVG as a Lottie image asset; a default image drawn at `drawn` px gets 4 px corners at that size. */
const synAsset = (path, w, h, drawn = 0) => {
  let svg = readFileSync(new URL(`../../../vendor/syn-design-system/assets/${path}.svg`, import.meta.url), 'utf8');
  const rx = drawn ? +(RAD * 56 / drawn).toFixed(2) : 0;
  if (drawn) svg = svg.replace(/<rect width="56" height="56"( rx="[\d.]+")?/, `<rect width="56" height="56" rx="${rx}"`);
  return { id: drawn ? `${path}@${drawn}` : path, w, h, u: '', p: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`, e: 1 };
};
const PAD = 28; const R = W - PAD; // content edges
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).concat(1);
const C = {
  brand: hex('#FF1900'), amber: hex('#FE7D00'), honey: hex('#FFB30F'), mantis: hex('#71C562'), silver: hex('#A7B0B3'),
  ink: hex('#151515'), white: hex('#FFFFFF'), smoke: hex('#FBFBFB'), ground: hex('#F1F1F1'), line: hex('#F1F1F1'),
  text: hex('#B4BCBF'), soft: hex('#E1E4E5'), block: hex('#E5E8E9'), water: hex('#DCE3E6'), bar: hex('#E1E4E5'),
};

// ---- Lottie helpers -------------------------------------------------------------------------------------------
const v = (k) => ({ a: 0, k });
const ease = { i: { x: [0.2], y: [1] }, o: { x: [0.4], y: [0] } };
/** Keyframes [[frame, value], ...]; a value of a number becomes [number]. */
const anim = (frames) => ({
  a: 1,
  k: frames.map(([t, s], n) => {
    const val = Array.isArray(s) ? s : [s];
    return n < frames.length - 1 ? { t, s: val, ...ease } : { t, s: val };
  }),
});
const tr = (o = {}) => ({ ty: 'tr', p: v([0, 0]), a: v([0, 0]), s: v([100, 100]), r: v(0), o: v(100), sk: v(0), sa: v(0), ...o });
const fill = (c, o = 100) => ({ ty: 'fl', c: v(c), o: v(o), r: 1 });
const stroke = (c, w, o = 100, dash) => ({
  ty: 'st', c: v(c), o: v(o), w: v(w), lc: 2, lj: 2,
  ...(dash ? { d: [{ n: 'd', nm: 'dash', v: v(dash[0]) }, { n: 'g', nm: 'gap', v: v(dash[1]) }, { n: 'o', nm: 'offset', v: v(0) }] } : {}),
});
const trim = (e, s = v(0)) => ({ ty: 'tm', s, e, o: v(0), m: 1 });
const rect = (x, y, w, h, r = 0) => ({ ty: 'rc', d: 1, p: v([x, y]), s: v([w, h]), r: v(Math.min(r, RAD)) });
const ellipse = (x, y, w, h) => ({ ty: 'el', d: 1, p: v([x, y]), s: v([w, h]) });
const circle = (x, y, r) => ellipse(x, y, r * 2, r * 2);
const curve = (pts) => {
  const iT = []; const oT = [];
  pts.forEach((p, n) => {
    const a = pts[Math.max(0, n - 1)]; const b = pts[Math.min(pts.length - 1, n + 1)];
    const d = [(b[0] - a[0]) / 6, (b[1] - a[1]) / 6];
    iT.push([-d[0], -d[1]]); oT.push([d[0], d[1]]);
  });
  return { ty: 'sh', d: 1, ks: v({ i: iT, o: oT, v: pts, c: false }) };
};
const poly = (pts, closed = true) => ({ ty: 'sh', d: 1, ks: v({ i: pts.map(() => [0, 0]), o: pts.map(() => [0, 0]), v: pts, c: closed }) });
/** The upper half of a circle, left to right (for the gauge). */
const halfArc = (cx, cy, r) => {
  const k = 0.5523 * r;
  return { ty: 'sh', d: 1, ks: v({ v: [[cx - r, cy], [cx, cy - r], [cx + r, cy]], i: [[0, 0], [-k, 0], [0, -k]], o: [[0, -k], [k, 0], [0, 0]], c: false }) };
};
const group = (nm, ...it) => ({ ty: 'gr', nm, it: [...it, tr()] });
const groupT = (nm, t, ...it) => ({ ty: 'gr', nm, it: [...it, t] });
const layer = (nm, shapes, ks = {}) => ({ nm, shapes, ks });
/** An image layer showing a Syn asset, its top-left corner at (x, y), scaled by s. */
const image = (nm, asset, x, y, s = 1, ks = {}) => ({ nm, image: asset, ks: { p: v([x, y, 0]), s: v([s * 100, s * 100, 100]), ...ks } });
/** A scene: layers listed top first; a white card under them. */
const scene = (nm, layers, { op, loop } = {}) => {
  const all = [...layers, layer('Card', [group('Card', rect(W / 2, H / 2, W, H), fill(C.white))])];
  const end = loop ? loop[0] : op - 1;
  const assets = [...new Map(all.filter((l) => l.image).map((l) => [l.image.id, l.image])).values()];
  return {
    v: '5.7.4', fr: FR, ip: 0, op, w: W, h: H, nm, ddd: 0, assets,
    markers: [{ tm: 0, cm: 'intro', dr: end }, ...(loop ? [{ tm: loop[0], cm: 'loop', dr: loop[1] - loop[0] }] : [])],
    layers: all.map((l, n) => ({
      ddd: 0, ind: n + 1, ty: l.image ? 2 : 4, nm: l.nm, sr: 1, ao: 0, ip: 0, op, st: 0, bm: 0,
      ks: { o: v(100), r: v(0), p: v([0, 0, 0]), a: v([0, 0, 0]), s: v([100, 100, 100]), ...l.ks },
      ...(l.image ? { refId: l.image.id } : { shapes: l.shapes }),
    })),
  };
};

// ---- Motion presets ---------------------------------------------------------------------------------------------
/** Fades in at frame t while sliding (dx, dy) into place. */
const enter = (t, dx = 0, dy = 10, d = 10) => ({
  o: anim([[t, 0], [t + Math.round(d * 0.7), 100]]),
  p: anim([[t, [dx, dy, 0]], [t + d, [0, 0, 0]]]),
});
/** Pops in at frame t around (x, y), with a small overshoot. */
const popAt = (x, y, t) => tr({
  a: v([x, y]), p: v([x, y]),
  s: anim([[t, [0, 0]], [t + 7, [115, 115]], [t + 11, [100, 100]]]),
  o: anim([[t, 0], [t + 3, 100]]),
});
/** Grows from its bottom edge (bars). */
const growUp = (x, base, t, d = 14) => tr({ a: v([x, base]), p: v([x, base]), s: anim([[t, [100, 0]], [t + d, [100, 100]]]) });
/** Grows from its left edge (runs, progress). */
const growRight = (x, y, t, d = 14) => tr({ a: v([x, y]), p: v([x, y]), s: anim([[t, [0, 100]], [t + d, [100, 100]]]) });
/** A ring that spreads from (x, y) and fades, from frame t. */
const pulse = (x, y, r, t, c = C.brand, d = 44, grow = 4) => layer('Pulse', [groupT('Ring', tr({
  p: v([x, y]),
  s: anim([[t, [100, 100]], [t + d, [grow * 100, grow * 100]]]),
  o: anim([[t - 1, 0], [t, 70], [t + d, 0]]),
}), circle(0, 0, r), stroke(c, 2))]);
const fadeIn = (t, d = 8) => ({ o: anim([[t, 0], [t + d, 100]]) });

// ---- Shared pieces ----------------------------------------------------------------------------------------------
const bar = (x, y, w, c = C.text, h = 10) => [rect(x + w / 2, y, w, h, h / 2), fill(c)];
const barR = (rightX, y, w, c = C.text, h = 10) => [rect(rightX - w / 2, y, w, h, h / 2), fill(c)];
const title = (w = 150) => layer('Title', [group('Title', ...bar(PAD, 34, w, C.ink, 12))], fadeIn(0, 6));
const divider = (y, x0 = PAD, x1 = R) => group('Divider', rect((x0 + x1) / 2, y, x1 - x0, 1), fill(C.line));
const labelW = [96, 124, 82, 110, 132, 90, 118, 104];
const valueW = [64, 88, 52, 104, 72, 96, 60, 80];

/** Label / value rows of an info card. */
const infoRows = (n, { x0 = PAD, x1 = R, y0 = 80, gap = 36, start = 6, step = 4, value } = {}) =>
  Array.from({ length: n }, (_, i) => {
    const y = y0 + i * gap;
    const shapes = [
      group('Label', ...bar(x0, y, labelW[i % labelW.length] * ((x1 - x0) / (R - PAD)) ** 0.5, C.soft)),
      value ? value(i, x1, y) : group('Value', ...barR(x1, y, valueW[i % valueW.length], C.text)),
      ...(i < n - 1 ? [divider(y + gap / 2, x0, x1)] : []),
    ];
    return layer(`Row ${i + 1}`, shapes, enter(start + i * step));
  });

/** A Syn file-format icon (24 x 28), centred on (x, y). */
const fileIcon = (x, y, format, t, dx = 0) => image(`File icon ${format}`, synAsset(`file-formats/${format}`, 24, 28), x - 12, y - 14, 1, {
  o: anim([[t, 0], [t + 7, 100]]), p: anim([[t, [x - 12 + dx, y - 14, 0]], [t + 12, [x - 12, y - 14, 0]]]),
});

const scenes = {};

// ---- Current location: a neutral town map, a pin drops and pulses -------------------------------------------------
{
  const blocks = [];
  for (let gx = 0; gx < 8; gx += 1) {
    for (let gy = 0; gy < 5; gy += 1) {
      const x = -10 + gx * 80 + (gy % 2) * 18; const y = 10 + gy * 72;
      if ((gx + gy) % 3 === 0) continue;
      blocks.push(rect(x + 30, y + 24, 52 + ((gx * 7) % 14), 38 + ((gy * 11) % 12), 4));
    }
  }
  // Lottie draws the first item of a list on top: main roads over minor roads over the river, blocks and ground.
  const map = layer('Map', [
    group('Main roads', curve([[-20, 118], [180, 128], [380, 118], [600, 132]]), curve([[300, -20], [290, 140], [318, 360]]), curve([[380, -20], [430, 180], [470, 360]]), stroke(C.white, 10)),
    group('Minor roads', curve([[-20, 60], [200, 70], [600, 52]]), curve([[-20, 300], [260, 286], [600, 300]]), curve([[120, -20], [110, 160], [140, 360]]), curve([[520, -20], [500, 170], [530, 360]]), stroke(C.white, 4)),
    group('River', curve([[-30, 238], [140, 214], [300, 236], [460, 206], [600, 222]]), stroke(C.water, 30)),
    group('Blocks', ...blocks, fill(C.block)),
    group('Ground', rect(W / 2, H / 2, W + 80, H + 80), fill(C.ground)),
  ], {
    a: v([W / 2, H / 2, 0]), p: v([W / 2, H / 2, 0]),
    s: anim([[0, [108, 108, 100]], [24, [100, 100, 100]]]),
    o: anim([[0, 0], [10, 100]]),
  });
  const PX = 296; const PY = 150;
  const pin = layer('Pin', [
    group('Dot', circle(0, -24, 5), fill(C.white)),
    // Head and tail in their own groups: in one group their opposite windings would cut a hole.
    group('Head', circle(0, -24, 15), fill(C.brand)),
    group('Tail', poly([[-11, -17], [0, 0], [11, -17]]), fill(C.brand)),
  ], {
    p: anim([[16, [PX, 40, 0]], [28, [PX, PY, 0]], [32, [PX, PY - 10, 0]], [36, [PX, PY, 0]]]),
    o: anim([[16, 0], [19, 100]]),
  });
  const shadow = layer('Shadow', [group('Shadow', ellipse(0, 0, 24, 8), fill(C.ink, 18))], {
    p: v([PX, PY + 1, 0]), s: anim([[16, [0, 0, 100]], [28, [100, 100, 100]]]),
  });
  const card = layer('Address card', [
    group('Lines', rect(60, -6, 96, 8, 4), rect(48, 10, 72, 6, 3), fill(C.bar)),
    group('Marker', circle(-2, 2, 5), fill(C.brand)),
    group('Card', rect(46, 2, 132, 50, 10), fill(C.white)),
    group('Card shadow', rect(47, 5, 134, 52, 11), fill(C.ink, 8)),
  ], { p: anim([[30, [36, H - 26, 0]], [42, [36, H - 46, 0]]]), o: anim([[30, 0], [38, 100]]) });
  scenes['current-location'] = scene('Current location preview', [card, pin, pulse(PX, PY, 9, 36, C.brand, 44, 5.2), shadow, map], { op: 96, loop: [36, 96] });
}

// ---- Info cards ---------------------------------------------------------------------------------------------------
scenes['technical-specifications'] = scene('Technical specifications preview', [
  layer('More', [group('More', ...bar(PAD, 296, 92, C.brand))], enter(32)),
  ...infoRows(6, { y0: 78, gap: 38 }),
  title(176),
], { op: 46 });

scenes['specific-machine-information'] = scene('Specific machine information preview', [
  ...infoRows(5, {
    y0: 82, gap: 46,
    // Identifiers: a code on a light chip.
    value: (i, x1, y) => {
      const w = valueW[(i + 3) % valueW.length] + 12;
      return group('Code', group('Text', ...barR(x1 - 12, y, w, C.text, 8)), group('Chip', rect(x1 - (w + 24) / 2, y, w + 24, 26, 8), fill(C.ground)));
    },
  }),
  title(200),
], { op: 44 });

{
  // Equipment details: Syn's default equipment image beside its type, make, model and year.
  const machine = image('Equipment image', synAsset('default-images/equipment', 56, 56, 160), 28, 80, 160 / 56, {
    o: anim([[2, 0], [12, 100]]),
  });
  scenes['equipment-details'] = scene('Equipment details preview', [
    machine, ...infoRows(4, { x0: 212, y0: 104, gap: 50, start: 10 }), title(140),
  ], { op: 44 });
}

scenes['calculation-type'] = scene('Calculation type preview', [
  ...infoRows(3, {
    y0: 80, gap: 40,
    // The chosen type: a pill in brand colour.
    value: (i, x1, y) => (i === 0
      ? groupT('Type', popAt(x1 - 46, y, 20), ...barR(x1 - 16, y, 60, C.white, 8), rect(x1 - 46, y, 92, 24, 12), fill(C.brand))
      : group('Value', ...barR(x1, y, valueW[i + 1], C.text))),
  }),
  layer('Optional', [group('Optional', ...bar(PAD, 200, 64, C.silver, 8)), divider(184)], enter(18)),
  ...infoRows(2, { y0: 236, gap: 40, start: 22 }),
  title(124),
], { op: 50 });

{
  const list = Array.from({ length: 4 }, (_, i) => layer(`Item ${i + 1}`, [
    group('Bullet', circle(PAD + 4, 206 + i * 26, 3), fill(C.silver)),
    group('Line', ...bar(PAD + 16, 206 + i * 26, [220, 180, 250, 150][i], C.soft, 8)),
  ], enter(22 + i * 4, 0, 6)));
  scenes['bgl-information'] = scene('BGL information preview', [
    ...list,
    layer('Specs', [group('Specs', ...bar(PAD, 178, 96, C.text)), divider(160)], enter(18)),
    ...infoRows(2, { y0: 88, gap: 40 }),
    title(132),
  ], { op: 42 });
}

// ---- Checkins and charging: a tab switch, then check-ins and charging sessions ------------------------------------
{
  const rows = Array.from({ length: 4 }, (_, i) => {
    const y = 96 + i * 56; const c = i % 2 ? C.amber : C.brand;
    return layer(`Row ${i + 1}`, [
      group('Dot', circle(PAD + 18, y, 5), fill(c)),
      group('Icon', circle(PAD + 18, y, 16), fill(c, 14)),
      group('Name', ...bar(PAD + 48, y - 8, [168, 132, 150, 120][i], C.text)),
      group('Place', ...bar(PAD + 48, y + 9, [104, 88, 120, 96][i], C.soft, 8)),
      group('Date', ...barR(R, y - 8, 64, C.text)),
      group('Time', ...barR(R, y + 9, 40, C.soft, 8)),
      ...(i < 3 ? [divider(y + 28)] : []),
    ], enter(10 + i * 5, 0, 12));
  });
  const tabs = layer('Tabs', [
    group('Active label', ...bar(R - 150, 34, 44, C.white, 8)),
    group('Active', rect(R - 128, 34, 76, 24, 12), fill(C.ink)),
    group('Other label', ...bar(R - 62, 34, 40, C.text, 8)),
    group('Tabs', rect(R - 84, 34, 168, 32, 16), fill(C.ground)),
  ], fadeIn(2));
  scenes['checkins-charging'] = scene('Checkins and charging preview', [
    ...rows, pulse(PAD + 18, 96, 6, 34, C.brand, 40, 3.4), tabs, title(140),
  ], { op: 94, loop: [34, 94] });
}

// ---- Recent actions: a timeline draws, its newest entry pulses ---------------------------------------------------
{
  const X = PAD + 16; const ys = [84, 134, 184, 234, 284];
  const nodes = ys.map((y, i) => layer(`Entry ${i + 1}`, [
    groupT('Node', popAt(X, y, 4 + i * 8), circle(X, y, 7), ...(i === 0 ? [fill(C.brand)] : [fill(C.white), stroke(C.silver, 2)])),
    group('What', ...bar(X + 24, y - 7, [196, 160, 220, 140, 180][i], C.text)),
    group('Who', ...bar(X + 24, y + 9, [112, 96, 128, 84, 104][i], C.soft, 8)),
    group('When', ...barR(R, y - 7, 52, C.soft, 8)),
  ], fadeIn(6 + i * 8)));
  const line = layer('Line', [group('Line', poly([[X, ys[0]], [X, ys[4]]], false), stroke(C.ground, 2), trim(anim([[2, 0], [40, 100]])))]);
  scenes['recent-actions'] = scene('Recent actions preview', [
    ...nodes, pulse(X, ys[0], 7, 44, C.brand, 40, 3), line, title(196),
  ], { op: 104, loop: [44, 104] });
}

// ---- Charts ---------------------------------------------------------------------------------------------------------
const chartFrame = (top, base, lines = 3) => layer('Grid', [
  group('Base', rect(W / 2, base, R - PAD, 1), fill(C.soft)),
  group('Lines', ...Array.from({ length: lines }, (_, i) => rect(W / 2, top + (i * (base - top)) / lines, R - PAD, 1)), fill(C.line)),
], fadeIn(0));

{
  // Operating hours: two weeks of working (brand) and idle (silver) hours, weekends shaded.
  const top = 76; const base = 276; const x0 = 62; const step = 34;
  const work = [120, 150, 96, 170, 140, 28, 0, 132, 160, 110, 176, 150, 36, 0];
  const idle = [30, 24, 40, 20, 36, 12, 0, 26, 34, 22, 30, 28, 14, 0];
  const bars = []; const shade = []; const ticks = [];
  work.forEach((h, i) => {
    const x = x0 + i * step; const t = 6 + i * 2;
    if (i % 7 >= 5) shade.push(rect(x, (top + base) / 2, 32, base - top));
    if (h) bars.push(groupT(`Work ${i + 1}`, growUp(x - 7, base, t), rect(x - 7, base - h / 2, 12, h, 3), fill(C.brand)));
    if (idle[i]) bars.push(groupT(`Idle ${i + 1}`, growUp(x + 7, base, t + 2), rect(x + 7, base - idle[i] / 2, 12, idle[i], 3), fill(C.silver)));
    ticks.push(rect(x, base + 18, 16, 6, 3));
  });
  scenes['operating-hours'] = scene('Operating hours preview', [
    layer('Bars', bars),
    layer('Legend', [
      group('Work', circle(R - 150, 34, 5), fill(C.brand)), group('Work label', ...bar(R - 138, 34, 52, C.soft, 8)),
      group('Idle', circle(R - 66, 34, 5), fill(C.silver)), group('Idle label', ...bar(R - 54, 34, 54, C.soft, 8)),
    ], fadeIn(4)),
    layer('Days', [group('Days', ...ticks, fill(C.soft))], fadeIn(2)),
    chartFrame(top, base),
    layer('Weekends', [group('Weekends', ...shade, fill(hex('#F6F7F7')))], fadeIn(0)),
    title(128),
  ], { op: 50 });
}

{
  // Operation hours by hour: a week of 24 hours; worked hours fill row by row, the last days are still to come.
  const x0 = 82; const cw = (R - x0) / 24; const cell = cw - 3.5; const y0 = 76; const rg = 30;
  const runs = [[[6, 4], [12, 5]], [[7, 9]], [[5, 3], [10, 6]], [[8, 8]], [[6, 2], [11, 5]]];
  const past = []; const coming = []; const runShapes = []; const labels = [];
  for (let r = 0; r < 7; r += 1) {
    const y = y0 + r * rg;
    for (let c = 0; c < 24; c += 1) (r < 5 ? past : coming).push(rect(x0 + c * cw + cw / 2, y, cell, 20, 4));
    labels.push(rect(PAD + 16, y, 32, 8, 4));
    (runs[r] || []).forEach(([s, n], k) => {
      const left = x0 + s * cw + 1.75; const w = n * cw - 3.5;
      runShapes.push(groupT(`Run ${r + 1}.${k + 1}`, growRight(left, y, 8 + r * 6 + k * 3, 12), rect(left + w / 2, y, w, 20, 4), fill(C.brand)));
    });
  }
  const hours = Array.from({ length: 5 }, (_, i) => rect(x0 + i * 6 * cw + cw / 2, y0 + 7 * rg, 16, 6, 3));
  scenes['operation-hours-by-hour'] = scene('Operation hours by hour preview', [
    layer('Worked', runShapes),
    layer('Days', [group('Days', ...labels, fill(C.text)), group('Hours', ...hours, fill(C.soft))], fadeIn(2)),
    layer('Past', [group('Past', ...past, fill(C.ground))], fadeIn(0)),
    layer('Coming', [group('Coming', ...coming, stroke(C.ground, 1.5), fill(C.smoke))], fadeIn(4)),
    layer('Week', [group('Week', ...barR(R - 24, 34, 86, C.text)), group('Arrows', circle(R - 124, 34, 6), circle(R - 6, 34, 6), fill(C.soft))], fadeIn(4)),
    title(178),
  ], { op: 58 });
}

{
  // Distance travelled: daily distances; one long trip (amber) stands out and gets its label.
  const top = 76; const base = 276; const x0 = 62; const step = 34;
  const km = [70, 96, 54, 82, 110, 30, 18, 88, 66, 190, 78, 104, 40, 22];
  const bars = km.map((h, i) => groupT(`Day ${i + 1}`, growUp(x0 + i * step, base, 6 + i * 2), rect(x0 + i * step, base - h / 2, 20, h, 4), fill(i === 9 ? C.amber : C.silver)));
  const lx = x0 + 9 * step; const ly = base - 190 - 22;
  scenes['distance-travelled'] = scene('Distance travelled preview', [
    layer('Long trip', [groupT('Label', popAt(lx, ly, 34), ...bar(lx - 18, ly, 36, C.white, 8), rect(lx, ly, 56, 22, 11), fill(C.amber))]),
    layer('Bars', bars),
    layer('Days', [group('Days', ...km.map((_, i) => rect(x0 + i * step, base + 18, 16, 6, 3)), fill(C.soft))], fadeIn(2)),
    chartFrame(top, base),
    title(150),
  ], { op: 48 });
}

// ---- Documents ------------------------------------------------------------------------------------------------------
const fileRow = (y, i, format, t, dx, line = false) => [fileIcon(PAD + 14, y, format, t, dx), layer(`File ${i + 1}`, [
  ...(line ? [divider(y + 29)] : []),
  group('Name', ...bar(PAD + 42, y - 7, [176, 140, 196, 152][i % 4], C.text)),
  group('Meta', ...bar(PAD + 42, y + 9, [92, 76, 104, 84][i % 4], C.soft, 8)),
  group('Date', ...barR(R, y - 7, 60, C.soft, 8)),
], enter(t, dx, 0, 12))];

{
  const arrow = layer('Arrow', [group('Arrow', poly([[0, 12], [0, -10]], false), poly([[-8, -2], [0, -10], [8, -2]], false), stroke(C.silver, 3))], {
    p: anim([[8, [W / 2, 116, 0]], [30, [W / 2, 110, 0]], [45, [W / 2, 116, 0]], [60, [W / 2, 110, 0]], [75, [W / 2, 116, 0]]]),
    o: anim([[8, 0], [14, 100]]),
  });
  scenes['technical-documents'] = scene('Technical documents preview', [
    ...fileRow(226, 0, 'pdf', 18, -16), ...fileRow(278, 1, 'doc', 24, -16),
    arrow,
    layer('Drop', [group('Hint', ...bar(W / 2 - 60, 146, 120, C.soft, 8)), group('Drop', rect(W / 2, 124, R - PAD, 108, 12), stroke(C.silver, 1.5, 100, [6, 5]), fill(C.smoke))], fadeIn(0)),
    title(170),
  ], { op: 75, loop: [45, 75] });
}

scenes['other-documents'] = scene('Other documents preview', [
  ...['pdf', 'doc', 'exl', 'jpg'].flatMap((f, i) => fileRow(88 + i * 58, i, f, 6 + i * 5, 20, i < 3)),
  title(140),
], { op: 40 });

scenes['technical-checks'] = scene('Technical checks preview', Array.from({ length: 4 }, (_, i) => {
  const y = 90 + i * 58; const due = i === 2; const c = due ? C.honey : C.mantis; const t = 8 + i * 6;
  return layer(`Check ${i + 1}`, [
    groupT('Badge', popAt(PAD + 16, y, t),
      group('Mark', ...(due ? [poly([[PAD + 16, y - 6], [PAD + 16, y + 1]], false), stroke(C.white, 3)] : [poly([[PAD + 10, y], [PAD + 14, y + 5], [PAD + 22, y - 5]], false), stroke(C.white, 3), trim(anim([[t + 6, 0], [t + 16, 100]]))])),
      ...(due ? [group('Dot', circle(PAD + 16, y + 7, 1.8), fill(C.white))] : []),
      group('Circle', circle(PAD + 16, y, 15), fill(c))),
    group('What', ...bar(PAD + 46, y - 7, [150, 124, 168, 110][i], C.text)),
    group('When', ...bar(PAD + 46, y + 9, [84, 96, 72, 90][i], C.soft, 8)),
    groupT('Status', popAt(R - 36, y, t + 4), ...barR(R - 14, y, 44, c, 8), rect(R - 36, y, 72, 24, 12), fill(c, 16)),
    ...(i < 3 ? [divider(y + 29)] : []),
  ], fadeIn(t - 2, 6));
}).concat([title(150)]), { op: 44 });

{
  // Workshop: order columns; one order moves along them.
  const cols = [PAD + 78, W / 2, R - 78]; const cw = 156; const cardW = 136;
  const card = (x, y, c, i) => [
    group('Stripe', rect(x - cardW / 2 + 6, y, 4, 34, 2), fill(c)),
    group('Title', ...bar(x - cardW / 2 + 18, y - 8, [88, 70, 96, 80][i], C.text, 8)),
    group('Sub', ...bar(x - cardW / 2 + 18, y + 8, [56, 64, 48, 60][i], C.soft, 8)),
    group('Card', rect(x, y, cardW, 54, 10), fill(C.white)),
  ];
  const still = [[0, 134, C.brand], [1, 134, C.amber], [2, 134, C.mantis]].map(([c, y, col], i) => layer(`Order ${i + 1}`, card(cols[c], y, col, i), enter(10 + c * 5, 0, 10)));
  const at = (c) => [cols[c] - cols[0], 0, 0];
  const mover = layer('Moving order', [
    ...card(cols[0], 196, C.silver, 3),
    group('Shadow', rect(cols[0], 200, cardW, 54, 10), fill(C.ink, 6)),
  ], {
    o: { a: 1, k: [{ t: 14, s: [0], ...ease }, { t: 22, s: [100], ...ease }, { t: 104, s: [100], ...ease }, { t: 110, s: [0], h: 1 }, { t: 112, s: [0], ...ease }, { t: 120, s: [100] }] },
    p: { a: 1, k: [{ t: 44, s: at(0), ...ease }, { t: 58, s: at(1), ...ease }, { t: 74, s: at(1), ...ease }, { t: 88, s: at(2), ...ease }, { t: 110, s: at(2), h: 1 }, { t: 111, s: at(0) }] },
  });
  const columns = layer('Columns', cols.map((x, i) => group(`Column ${i + 1}`,
    rect(x - cw / 2 + 12 + 30, 84, 60, 8, 4), rect(x + cw / 2 - 22, 84, 20, 14, 7), fill(C.text))).concat(
    [group('Columns', ...cols.map((x) => rect(x, 186, cw, 248, 12)), fill(C.ground))]), fadeIn(0));
  scenes.workshop = scene('Workshop preview', [mover, ...still, columns, title(110)], { op: 120, loop: [30, 120] });
}

scenes.maintenance = scene('Maintenance preview', Array.from({ length: 4 }, (_, i) => {
  const y = 92 + i * 58; const due = i === 2; const c = due ? C.honey : C.mantis; const t = 8 + i * 5;
  const done = [0.82, 0.46, 1, 0.3][i]; const x0 = PAD + 46; const x1 = R - 86; const w = (x1 - x0) * done;
  return layer(`Plan ${i + 1}`, [
    group('Icon', circle(PAD + 16, y, 6), fill(C.silver)), group('Icon bg', circle(PAD + 16, y, 16), fill(C.ground)),
    group('What', ...bar(x0, y - 10, [140, 116, 160, 104][i], C.text)),
    groupT('Done', growRight(x0, y + 10, t + 6, 20), rect(x0 + w / 2, y + 10, w, 8, 4), fill(c)),
    group('Track', rect((x0 + x1) / 2, y + 10, x1 - x0, 8, 4), fill(C.ground)),
    due
      ? groupT('Due', popAt(R - 32, y, t + 24), ...barR(R - 12, y, 40, C.white, 8), rect(R - 32, y, 64, 24, 12), fill(C.honey))
      : group('Next', ...barR(R, y, 56, C.soft, 8)),
  ], fadeIn(t - 2, 6));
}).concat([title(128)]), { op: 52 });

// ---- Telemetry ------------------------------------------------------------------------------------------------------
{
  const cx = 150; const cy = 222; const r = 98;
  const gauge = layer('Gauge', [
    group('Value', halfArc(cx, cy, r), stroke(C.brand, 18), trim(anim([[6, 0], [36, 64], [60, 72], [84, 64]]))),
    group('Track', halfArc(cx, cy, r), stroke(C.ground, 18)),
    group('Reading', ...bar(cx - 44, cy - 26, 88, C.ink, 18)),
    group('Unit', ...bar(cx - 22, cy + 2, 44, C.soft, 8)),
  ], fadeIn(0));
  const tiles = [[C.mantis, 98], [C.amber, 166], [C.silver, 234]].map(([c, y], i) => layer(`Tile ${i + 1}`, [
    group('Dot', circle(320, y, 7), fill(c)),
    group('Label', ...bar(338, y - 9, [70, 84, 64][i], C.text, 8)),
    group('Value', ...bar(338, y + 9, [96, 76, 110][i], C.ink, 12)),
    group('Tile', rect(416, y, 232, 56, 12), fill(C.smoke)), group('Tile line', rect(416, y, 233, 57, 12.5), fill(C.ground)),
  ], enter(10 + i * 5, 14, 0)));
  scenes['telemetry-dashboard'] = scene('Telemetry dashboard preview', [...tiles, gauge, title(170)], { op: 84, loop: [36, 84] });
}

{
  // Telemetry: the tracker sends a signal; its data on the right.
  const dx = 104; const dy = 184;
  const signal = [0, 1, 2, 3].map((i) => layer(`Signal ${i + 1}`, [group('Bar', rect(dx + 70 + i * 12, 128 - (10 + i * 8) / 2, 8, 10 + i * 8, 3), fill(C.brand))], {
    o: anim([[30 + i * 6, 15], [36 + i * 6, 100], [70, 100], [78, 15], [90, 15]]),
  }));
  const signalBg = layer('Signal bg', [group('Bars', ...[0, 1, 2, 3].map((i) => rect(dx + 70 + i * 12, 128 - (10 + i * 8) / 2, 8, 10 + i * 8, 3)), fill(C.ground))], fadeIn(4));
  const device = layer('Device', [
    groupT('Led', tr({ o: anim([[30, 100], [40, 30], [50, 100], [60, 30], [70, 100], [80, 30], [90, 100]]) }), circle(dx, dy - 46, 5), fill(C.mantis)),
    // Outline only (owner): the tracker and its screen drawn as lines.
    group('Screen', rect(dx, dy + 12, 70, 56, 8), stroke(C.silver, 2)),
    group('Device', rect(dx, dy, 104, 148, 18), stroke(C.silver, 2)),
  ], enter(2, 0, 12));
  scenes.telemetry = scene('Telemetry preview', [
    ...signal, signalBg, device, ...infoRows(5, { x0: 236, y0: 84, gap: 44, start: 10 }), title(110),
  ], { op: 90, loop: [30, 90] });
}

// ---- Connected entities: the Dependance card with Syn's default images, the entity's row highlighted --------------
{
  const pics = ['equipment', 'truck', 'person', 'inventory', 'category'];
  const AV = 32;
  const rows = Array.from({ length: 5 }, (_, i) => {
    const y = 82 + i * 48; const t = 6 + i * 4;
    return [
      image(`Image ${i + 1}`, synAsset(`default-images/${pics[i]}`, 56, 56, AV), PAD + 6, y - AV / 2, AV / 56, {
        o: anim([[t, 0], [t + 7, 100]]), p: anim([[t, [PAD + 6, y - AV / 2 + 10, 0]], [t + 10, [PAD + 6, y - AV / 2, 0]]]),
      }),
      layer(`Row ${i + 1}`, [
        group('Name', ...bar(PAD + 50, y - 7, [150, 120, 170, 110, 136][i], C.text)),
        group('Role', ...bar(PAD + 50, y + 9, [90, 104, 80, 96, 72][i], C.soft, 8)),
        group('Value', ...barR(R - 12, y, [60, 76, 64, 52, 70][i], C.text, 8)),
      ], enter(t, 0, 10)),
    ];
  }).flat();
  const y2 = 178;
  const highlight = layer('Highlight', [
    group('Frame', rect(PAD + 22, y2, AV + 4, AV + 4, RAD), stroke(C.brand, 2)),
    group('Highlight', rect(W / 2, y2, R - PAD + 8, 44, RAD), fill(C.ground)),
  ], { o: anim([[28, 0], [36, 100]]) });
  // The ring sits on top of the images; the row background under them.
  const frame = layer('Selected', [group('Frame', rect(PAD + 22, y2, AV + 4, AV + 4, RAD), stroke(C.brand, 2))], { o: anim([[28, 0], [36, 100]]) });
  const pulseSq = layer('Pulse', [groupT('Ring', tr({
    p: v([PAD + 22, y2]), s: anim([[36, [100, 100]], [76, [180, 180]]]), o: anim([[35, 0], [36, 70], [76, 0]]),
  }), rect(0, 0, AV + 4, AV + 4, RAD), stroke(C.brand, 2))]);
  highlight.shapes.shift();
  scenes.connected = scene('Connected entity preview', [frame, pulseSq, ...rows, highlight, title(130)], { op: 76, loop: [36, 76] });
}

const OUT = new URL('../src/widgets/previews/', import.meta.url);
mkdirSync(OUT, { recursive: true });
let total = 0;
for (const [id, data] of Object.entries(scenes)) {
  const json = JSON.stringify(data);
  total += json.length;
  writeFileSync(new URL(`${id}.json`, OUT), json);
  console.log(`${id}.json`.padEnd(42), json.length, 'bytes');
}
console.log('total', total, 'bytes,', Object.keys(scenes).length, 'files');
