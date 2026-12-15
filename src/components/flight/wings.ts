import { ease, Ink, mix, random, TAU } from "./art";
import { BODY } from "./turn";
import boxes from "./turn-boxes.json";

// Frame, midpoint of the blades, angle across the back, and half span in turn pixels.
// The pin drifts toward the neck as the torso rolls, especially in the last twelve frames.
const BLADES = [
  [0, -7, 29, 10, 24], [12, -8, 28, 14, 24], [24, -10, 26, 18, 24],
  [38, -13, 20, 24, 25], [52, -14, 15, 30, 26], [66, -14, 11, 35, 27],
  [80, -13, 8, 43, 29], [92, -10, 5, 49, 30], [104, -13, 7, 55, 30],
  [112, -18, 11, 58, 30], [119, -26, 17, 55, 30], [124, -39, 26, 49, 30],
  [127, -44, 29, 46, 30],
];

function shoulders(pose: number, tilt: number, bodyScale: number) {
  const frame = pose * (boxes.length - 1);
  let i = 1;
  while (i < BLADES.length - 1 && frame > BLADES[i][0]) i++;
  const a = BLADES[i - 1], b = BLADES[i];
  const prev = BLADES[Math.max(0, i - 2)], next = BLADES[Math.min(BLADES.length - 1, i + 1)];
  const width = b[0] - a[0];
  const t = (frame - a[0]) / width;
  const sample = (k: number) => {
    const m = (b[k] - prev[k]) / (b[0] - prev[0]);
    const n = (next[k] - a[k]) / (next[0] - a[0]);
    return mix(a[k], b[k], t * t * (3 - 2 * t)) + width * t * (1 - t) * ((1 - t) * m - t * n);
  };
  const unit = bodyScale / (BODY * 0.8);
  const axis = sample(3) * Math.PI / 180 + tilt;
  return {
    x: -(sample(1) * Math.cos(tilt) - sample(2) * Math.sin(tilt)) * unit,
    y: (sample(1) * Math.sin(tilt) + sample(2) * Math.cos(tilt)) * unit,
    dx: sample(4) * Math.cos(axis) * unit,
    dy: sample(4) * Math.sin(axis) * unit,
  };
}

export function quill(c: Ink, length: number, breadth: number, bend: number, loose: number, heat = 0, fray = 0) {
  const reach = length * (0.81 - loose * 0.1);
  const base = length * 0.33;
  c.fillStyle = "#000";
  c.strokeStyle = "#fff";
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(base, bend - breadth * 0.85, reach, bend - breadth * 0.6, length, 0);
  c.bezierCurveTo(reach, bend + breadth * 0.56, base, bend + breadth, 0, 0);
  c.fill();
  c.stroke();

  c.save();
  c.lineWidth *= 0.5 + 0.24 * loose;
  c.globalAlpha *= 0.62 + 0.38 * Math.max(heat, loose);
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(base, bend, reach, bend, length, 0);
  c.stroke();

  const point = (t: number, side: number) => {
    const a = 3 * (1 - t) ** 2 * t, b = 3 * (1 - t) * t ** 2;
    return {
      x: base * a + reach * b + length * t ** 3,
      y: (a + b) * bend + side * breadth * (a * 0.81 + b * 0.52),
    };
  };
  c.globalAlpha *= 0.5 + heat * 0.5;
  c.lineWidth *= 0.75 + 0.6 * heat;
  c.beginPath();
  const cuts = loose === 1 && !fray ? 4 : 11;
  for (let i = 0; i < cuts; i++) {
    const t = 0.12 + i / cuts * 0.69;
    const stem = point(t, 0);
    for (const side of [-1, 1]) {
      const end = point(t + (1 - t) * (0.17 + side * 0.024), side);
      c.moveTo(stem.x, stem.y);
      c.quadraticCurveTo(mix(stem.x, end.x, 0.7), mix(stem.y, end.y, 0.38), end.x, end.y);
    }
  }
  c.stroke();
  c.restore();

  // Torn vanes leave a few barbs clinging to the shaft.
  if (fray > 0) {
    c.save();
    c.lineWidth *= 0.55;
    c.globalAlpha *= Math.min(1, 3 * fray);
    c.beginPath();
    c.moveTo(-length * loose * 0.145, -bend * loose * 0.58);
    c.quadraticCurveTo(0, 0, length * 0.05, bend * 0.15);
    c.stroke();
    for (const t of [0.26, 0.48, 0.56, 0.79]) {
      const side = t < 0.4 || t > 0.6 ? -1 : 1;
      const a = point(t, side * 1.3);
      const b = point(t - 0.19 * fray, side * (1.1 - fray));
      const d = point(t + 0.085 * fray, side * 1.3);
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(b.x, b.y);
      c.lineTo(d.x, d.y);
      c.fill();
      c.stroke();
    }
    c.restore();
  }
}

function plumage(left: boolean) {
  // Thousandths of story time, from shoulder to tip in each row.
  const releaseAt = left ? [
    [681, 612, 711, 643, 747, 592, 677, 550, 726, 634, 828, 562, 488, 605, 451, 514, 414],
    [701, 657, 622, 868, 570, 716, 666, 529, 646, 476, 578, 437],
    [740, 692, 771, 629, 689, 844, 601, 660, 508, 557],
  ] : [
    [691, 663, 724, 611, 654, 747, 576, 686, 635, 534, 674, 615, 556, 853, 597, 513, 469],
    [715, 645, 704, 672, 733, 583, 815, 699, 563, 628, 722, 548],
    [763, 682, 881, 638, 759, 709, 601, 696, 836, 590],
  ];
  const rand = random(left ? 1000 : 998);
  const wind = random(left ? 151 : 246);
  return releaseAt.flatMap((times, row) => {
    return times.map((at, i) => {
      const t = i / (times.length - 1);
      const spread = [1, 0.54, 0.28][row] * (0.96 + rand() * 0.08);
      const u = 0.155 + 0.845 * t;
      const breadth = (0.093 - row * 0.017) * (0.94 + rand() * 0.12);
      const release = at / 1000;
      const depth = rand();
      const spin = (rand() - 0.5) * TAU * 1.2;
      return {
        u, spread, release, spin, depth, row,
        releaseFold: ease(0.465, 0.77, release),
        foldedSpan: [1, 0.65, 0.35][row] * (1 + spin * 0.016),
        foldedX: left ? 0.102 + 0.4 * t : 0.162 + 0.261 * t - 0.033 * t ** 2,
        foldedY: left ? -0.237 - 0.53 * t ** 0.94 : -0.119 - 0.32 * Math.sin(t * 1.94),
        endX: 0.17 + Math.sin(1.34 * t),
        endY: 0.14 + 0.124 * Math.sin(t * 3.6) - 0.61 * t ** 4,
        breadth: breadth * (0.55 + 0.45 * ease(0, 0.25, t)),
        bend: (t - 0.35) * 0.14 * spread,
        drift: (rand() - 0.49) * 0.65,
        lift: 0.85 + rand() * 0.83,
        lifespan: 0.126 + rand() * 0.068 - row * 0.03,
        curl: wind() * TAU,
        broken: wind() ** 2 * 0.069,
      };
    });
  });
}

type Edge = (u: number) => { x: number; y: number };

// Wax draws into a thread before the bead breaks away.
function meltWax(c: Ink, edge: Edge, extent: number, line: number, age: number) {
  if (age <= 0 || age >= 0.146) return;
  c.fillStyle = "#fff";
  c.strokeStyle = "#fff";
  c.lineWidth = line * 0.65;
  for (let i = 0; i < 4; i++) {
    const t = (age - 0.019 * i) / 0.089;
    if (t <= 0 || t >= 1) continue;
    const a = edge(extent * (0.93 - i * 0.139));
    const r = (i % 2 ? 0.0043 : 0.006) * Math.sin(Math.PI * t);
    const drop = 0.13 * t * t;
    const thread = drop * (1 - ease(0.52, 0.7, t));
    if (thread > 0) {
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(a.x, a.y + thread);
      c.stroke();
    }
    c.beginPath();
    c.ellipse(a.x, a.y + drop, r, r * 1.74, 0, 0, TAU);
    c.fill();
  }
}

// These coverts lie in front of the shoulder and upper arm.
function drawCoverts(
  c: Ink, edge: Edge, line: number, left: boolean, progress: number,
  extent: number, remain: number, mantle: number, lift: number, fold: number,
) {
  const tuck = left ? ease(0.48, 0.525, progress) * (1 - ease(0.545, 0.575, progress)) : 0;
  const root = extent * (0.93 - 0.19 * tuck + 0.07 * lift);
  if (mantle > 0) {
    for (let i = 4; i >= 0; i--) {
      const a = edge((0.1 + 0.047 * i) * root);
      const b = edge((0.21 + 0.047 * i) * root);
      const pitch = Math.atan2(b.y - a.y, b.x - a.x);
      const angle = mix(pitch, mix(1.08, 0.08, i / 4), mantle ** 2);
      c.save();
      c.globalAlpha *= ease(0, 0.49, mantle);
      c.translate(a.x, a.y);
      c.rotate(angle);
      c.lineWidth = line * 0.81;
      quill(c, (0.071 + i * 0.018) * (0.37 + 0.63 * mantle - 0.44 * tuck), 0.032 * mantle, 0.017 * mantle, 0);
      c.restore();
    }
  }
  for (let i = 0; i < 9; i++) {
    const u = (0.243 - i * 0.029) * root;
    const a = edge(u);
    const b = edge(u + (0.19 - 0.014 * i) * extent * (1 - 0.27 * tuck));
    const molt = ease(0.57 + 0.014 * i, 0.694 + 0.014 * i, progress);
    const cover = 1 - molt * (i < 5 && i !== 2 ? 1 : 0.38);
    if (!cover) continue;
    const depth = (0.05 - 0.005 * i + 0.011 * mantle) * remain * cover;
    const dx = b.x - a.x + (left ? 0.54 : 0.28) * depth * fold + 0.016 * mantle;
    const spread = i % 2 === 0 ? 1.16 : -0.1;
    const dy = b.y - a.y + depth * spread * mix(1, left ? -0.53 : -0.59, fold)
      + mantle * (i % 2 === 0 ? 0.009 : 0);
    c.save();
    c.globalAlpha *= (1 - i * 0.038) * Math.min(1, cover * 1.8) * remain;
    c.translate(a.x, a.y + mantle * (i % 2 ? -0.003 : 0.004));
    c.rotate(Math.atan2(dy, dx));
    c.lineWidth = line * (0.88 - 0.065 * i);
    quill(c, Math.hypot(dx, dy) * (0.3 + 0.7 * cover), depth * 0.75, depth * 0.16, 0);
    c.restore();
  }

  // Down at the joint follows the engraving of the back.
  c.save();
  const width = (0.013 + 0.014 * mantle) * remain;
  const joint = edge(0.19 * extent);
  c.rotate(Math.atan2(joint.y, joint.x));
  c.globalAlpha *= remain;
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    const side = i % 2 ? 1 : -1;
    c.save();
    c.translate(width * (0.95 - t), width * side * (0.4 - 0.32 * t));
    c.rotate(side * (0.19 + 0.17 * Math.sin(i * 4)) + 0.05);
    c.globalAlpha *= 0.76 - 0.36 * t;
    c.lineWidth = line * (0.59 - t * 0.21);
    quill(c, width * (2.22 - t * 1.25), width * (0.76 - t * 0.49), width * side * 0.21, 0);
    c.restore();
  }
  c.restore();
}

export function makeWings() {
  const wings = [plumage(false), plumage(true)];

  return (
    c: Ink, progress: number, time: number, scale: number,
    pose: number, tilt: number, bodyScale: number, drawBody: () => void,
  ) => {
    const pin = shoulders(pose, tilt, bodyScale);
    const rise = ease(0, 0.4, progress);
    const fold = ease(0.465, 0.77, progress);
    const beat = time * 1.64 + 10 * rise;
    const amplitude = 0.065 + 0.215 * Math.sin(Math.PI * rise);
    const stroke = amplitude * Math.sin(beat);
    const flex = amplitude * Math.sin(beat - 1.18);
    const line = Math.max(0.00295, 0.74 / scale);
    const lift = Math.sin(fold * Math.PI) ** 2;
    const mantle = 1 - ease(0.515, 0.72, progress);
    // The near fan passes above the arm here, clear of the figure.
    const crossing = progress >= 0.625;

    for (const foreground of [false, true]) {
      if (foreground) drawBody();
      wings.forEach((feathers, index) => {
        const left = index === 1;
        const side = left ? 1 : -1;
        c.save();
        c.translate(pin.x + side * pin.dx, pin.y - side * pin.dy);
        c.scale(side, 1);
        c.lineJoin = "round";
        c.lineCap = "round";

        const sweep = (left ? 0.34 : -0.18) + stroke;
        const angle = (left ? 0.22 : -0.08) - 0.085 * rise;
        const project = (x: number, y: number, foldedX: number, foldedY: number, turn = fold) => {
          const a = Math.min(x, 0.44);
          const b = x - a;
          const z = a * Math.sin(sweep) + b * Math.sin(sweep + flex);
          const perspective = 3.5 / (3.5 + z);
          const u = (a * Math.cos(sweep) + b * Math.cos(sweep + flex)) * perspective;
          const v = (y + a * stroke + b * flex * 1.26 + z * 0.16) * perspective;
          return {
            x: mix(u * Math.cos(angle) - v * Math.sin(angle), foldedX - foldedY * flex * 0.55, turn),
            y: mix(v * Math.cos(angle) + u * Math.sin(angle), foldedY + foldedX * stroke * 0.55, turn)
              - (left ? 0.112 * lift * ease(0, 0.24, x) : 0),
          };
        };

        const edge = (u: number) => project(0.49 * u,
          -0.19 * u - 0.077 * Math.sin(u * Math.PI) + 0.046 * mantle * Math.sin(Math.PI * Math.min(1, u / 0.7)),
          left ? 0.397 * u : 0.48 * u - 0.137 * u * u,
          left ? -0.205 * u - 0.128 * u * u : 0.083 * u - 0.188 * u ** 3);

        const stripped = ease(0.55, 0.78, progress);
        const drawFan = foreground === (left && crossing);
        for (const f of drawFan ? feathers : []) {
          const dt = progress - f.release;
          if (dt >= f.lifespan) continue;
          const heat = ease(0.4, 0.43, progress) * ease(-0.037, 0, dt) * (1 - ease(0, 0.029, dt)) * (1 - 0.68 * fold);
          const start = edge(f.u + (left ? 0.085 * lift * (1 - f.u) : 0));
          const turn = Math.min(fold, f.releaseFold);
          const end = project(f.endX, f.endY, f.foldedX, f.foldedY, turn);
          const span = mix(f.spread, f.foldedSpan, turn);
          const dx = (end.x - start.x) * span;
          const dy = (end.y - start.y) * span;
          const length = Math.hypot(dx, dy);
          const t = Math.max(0, dt / f.lifespan);
          const loose = ease(0, 0.34, t);
          const flutter = Math.sin(f.curl + t * TAU * 1.27 + 0.35 * Math.sin(time * 1.3 + f.spin));
          const fray = stripped * (0.56 + f.depth * 0.44);
          const detached = (0.085 + 0.134 * f.depth) * (1 - f.row * 0.25);
          const size = mix(length * (1 - fray * (0.12 + 0.22 * f.depth)), detached, loose);
          const wide = Math.min(length * 0.31, f.breadth * (1 - fold * 0.57));
          const breadth = mix(wide, size * (0.045 + 0.14 * Math.abs(flutter)), loose);
          const curve = mix(f.bend, (left ? 0.017 : -0.024) * span, fold);
          // Carry the centre of mass out of the fan, then roll in the updraft.
          const wind = t * (0.52 + 0.85 * t);
          const outward = 0.14 + 0.105 * flutter + 0.19 * fold * (1 - f.u);
          const x = start.x + dx * loose * 0.58 + f.drift * wind + outward * ease(0, 0.28, t);
          const y = start.y + dy * loose * 0.58 - f.lift * wind;
          const pitch = mix(Math.atan2(dy, dx) + fray * (0.13 * Math.sin(f.curl) + (left ? 0.16 : 0)),
            -1.35 + flutter * 0.88, loose) + f.spin * wind * (0.12 + 0.83 * f.depth ** 3);
          c.save();
          c.translate(x, y);
          c.rotate(pitch);
          c.translate(-size * loose * 0.5, 0);
          const distance = 0.08 + 0.14 * f.row + 0.32 * (1 - f.depth);
          c.globalAlpha *= (1 - ease(0.52, 1, t)) * (1 - loose * distance);
          c.lineWidth = line * (1 + heat * 0.5);
          quill(c, size, breadth, mix(curve, size * (0.1 + 0.09 * flutter), loose), loose, heat, mix(fray, 0.66, loose));
          c.restore();
        }

        // Keep the leading edge long enough to support the last quill.
        const remain = 1 - ease(0.856, 0.932, progress);
        const extent = (left ? 1 - 0.22 * ease(0.43, 0.69, progress) : 1) *
          (1 - 0.47 * ease(left ? 0.832 : 0.856, 0.914, progress)) * remain;
        const radius = (t: number) => {
          const scars = 0.34 + 0.056 * Math.sin(23 * t + side) + 0.052 * Math.sin(41 * t);
          return Math.sin(Math.PI * t) ** 0.55 * remain * mix(1, scars, stripped);
        };
        if (remain > 0 && foreground === (!left || crossing)) {
          const from = left ? 0.24 * ease(0.51, 0.61, progress) : 0;
          const tip = edge(extent * 0.103);
          const rootInk = (color: string) => {
            const ink = c.createLinearGradient(0, 0, tip.x, tip.y);
            ink.addColorStop(0, "transparent");
            ink.addColorStop(1, color);
            return ink;
          };
          c.save();
          c.globalAlpha *= remain;
          // Fractured shafts along the exposed ridge.
          if (stripped > 0) {
            c.save();
            c.strokeStyle = "#fff";
            c.globalAlpha *= stripped * 0.88;
            c.lineWidth = line * 0.7;
            c.beginPath();
            for (const f of feathers) {
              if (f.row !== 0 || f.u > (left ? 0.78 : 1)) continue;
              const base = edge(f.u * extent / (left ? 0.78 : 1));
              const stub = (0.014 + f.broken) * ease(0, 0.04, progress - f.release) * remain;
              if (!stub) continue;
              const dx = stub * (0.39 + 0.57 * Math.cos(f.curl));
              c.moveTo(base.x, base.y);
              c.quadraticCurveTo(base.x + dx, base.y - stub * 0.37, base.x + dx * 0.72, base.y - stub);
            }
            c.stroke();
            c.restore();
          }
          c.fillStyle = rootInk("#000");
          c.strokeStyle = rootInk("#fff");
          c.lineWidth = line;
          c.beginPath();
          for (const sign of [-1, 1]) {
            for (let i = 0; i <= 32; i++) {
              const t = sign === -1 ? i / 32 : 1 - i / 32;
              const v = edge(mix(from, 1, t) * extent);
              const r = radius(t) * sign;
              const dx = left ? 0.019 * fold : fold * t ** 3 * 0.038;
              const dy = mix(0.021 + 0.012 * mantle, left ? 0.025 : 0.033, fold);
              c.lineTo(v.x + r * dx, v.y + r * dy);
            }
          }
          c.fill();
          c.stroke();
          c.save();
          c.lineWidth = line * 0.45;
          c.globalAlpha *= 0.65;
          c.beginPath();
          // Engraved down, so the smooth edge never reads as an empty strip.
          for (let i = 0; i < 46; i++) {
            const t = mix(0.26, 0.97, i / 45);
            const near = edge(mix(from, 1, t) * extent);
            const far = edge(mix(from, 1, Math.min(1, t + 0.03)) * extent);
            const r = radius(t);
            const dx = left ? 0.019 * fold : fold * t ** 3 * 0.038;
            const dy = mix(0.021 + 0.012 * mantle, left ? 0.025 : 0.033, fold);
            const reach = i % 2 ? 0.1 : 0.5;
            c.moveTo(near.x + r * dx * 0.94, near.y + r * dy * 0.94);
            c.quadraticCurveTo(near.x + r * dx * 0.1, near.y + r * dy * 0.1, far.x - r * dx * reach, far.y - r * dy * reach);
          }
          for (let i = 0; i < 4; i++) {
            const a = edge(extent * (from + 0.046 + 0.024 * i));
            const b = edge(extent * (0.3 + 0.033 * i));
            const d = edge(extent * (0.48 + 0.046 * i));
            const offset = (0.012 - i * 0.005) * remain * (1 - 0.58 * stripped);
            c.moveTo(a.x, a.y);
            c.quadraticCurveTo(b.x, b.y - offset, d.x, d.y);
          }
          c.stroke();
          c.restore();

          meltWax(c, edge, extent, line, progress - (left ? 0.4 : 0.463));
          c.restore();
        }

        if (foreground && remain > 0) {
          drawCoverts(c, edge, line, left, progress, extent, remain, mantle, lift, fold);
        }
        c.restore();
      });
    }
  };
}
