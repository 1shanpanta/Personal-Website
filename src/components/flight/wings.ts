import { ease, Ink, layer, mix, random, TAU } from "./art";

// Long, curved primaries and short coverts share an engraved vane.
function plume(index: number, hot: boolean) {
  const c = layer(512, 144);
  const rand = random(index * 451 + 95);
  const curve = index % 2 ? 47 : 27;
  c.translate(0, 84);
  const mid = (t: number) => -curve * t * t;
  const width = (t: number) => 44 * Math.sin(t * Math.PI) ** (index % 2 ? 0.71 : 0.44);
  const g = c.createLinearGradient(0, -54, 24, 24);
  g.addColorStop(0, hot ? "#fff6b1" : "#53331f");
  g.addColorStop(0.4, hot ? "#ff9620" : "#18100c");
  g.addColorStop(1, hot ? "#b92000" : "#090809");
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(0, 0);
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 150; i++) {
      const t = side < 0 ? i / 150 : 1 - i / 150;
      const split = rand() > 0.935 ? 0.27 + rand() * 0.4 : rand() * 0.048;
      c.lineTo(510 * t - 45 * split, mid(t) + side * width(t) * (1 - split));
    }
  }
  c.fill();
  c.lineWidth = hot ? 5 : 1.8;
  c.strokeStyle = hot ? "#ffe279" : "#eea85e70";
  c.stroke();
  c.clip();
  for (let i = 0; i < 410; i++) {
    const t = rand();
    const side = rand() > 0.5 ? -1 : 1;
    const x = t * 510;
    c.beginPath();
    c.moveTo(x, mid(t));
    c.quadraticCurveTo(x + 34, mid(t) + side * 8, x + 67, mid(t) + side * 49);
    c.strokeStyle = i % 3 ? "#06010080" : "#f9c5762c";
    c.lineWidth = rand() * 1.9;
    c.stroke();
  }
  c.strokeStyle = hot ? "#fff9bc" : "#ffce8438";
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(255, 0, 510, -curve);
  c.stroke();
  const sprite = layer(128, 36);
  sprite.imageSmoothingQuality = "high";
  sprite.drawImage(c.canvas, 0, 0, 128, 36);
  return sprite.canvas;
}

function plumage(side: number) {
  const rand = random(999 + side);
  return [1, 0.67, 0.39, 0.2].flatMap((row, j) => {
    const count = 21 + 3 * j;
    return Array.from({ length: count }, (_, i) => {
      const t = i / (count - 1);
      const outer = Math.max(0, t * 2 - 1);
      const x = 0.63 * t + (j ? 0.002 : 0.012);
      const y = -0.189 * Math.sin(t * 3.41) - t * 0.195 + rand() * 0.026;
      const tx = 0.15 + t * 1.02 + 0.095 * Math.sin(outer * Math.PI);
      const ty = 0.104 + 0.077 * Math.sin(5.1 * t) - 0.45 * outer ** 1.54;
      const length = row * (0.938 + rand() * 0.115);
      const endX = mix(x, tx, length);
      const endY = mix(y, ty, length) + (rand() - 0.5) * 0.025;
      const scatter = rand();
      return {
        x, y, endX, endY,
        breadth: (0.146 - j * 0.02 - 0.044 * outer) * (0.83 + rand() * 0.22),
        texture: (i + j) % 4,
        release: 0.372 + (1 - t) * 0.114 + rand() * 0.052,
        spin: (rand() - 0.5) * TAU * 1.85,
        drift: 0.2 + scatter * 1.4,
        lift: rand() * 1.4,
        lifespan: (j ? 0.085 : 0.22) + scatter * 0.175,
      };
    });
  });
}

export function makeWings() {
  const feathers = Array.from({ length: 4 }, (_, i) => plume(i, false));
  const burning = Array.from({ length: 4 }, (_, i) => plume(i, true));
  const wings = [plumage(-1), plumage(1)];

  function wing(c: Ink, side: number, progress: number, time: number) {
    c.save();
    c.scale(side, 1);
    const near = side < 0;
    const rise = ease(0, 0.4, progress);
    const beat = time * 1.64 + 10 * rise;
    const amplitude = 0.079 + 0.227 * Math.sin(Math.PI * rise);
    const stroke = amplitude * Math.sin(beat);
    const flex = amplitude * Math.sin(beat - 1.18);
    const sweep = (near ? -0.18 : 0.34) + stroke;
    const angle = (near ? -0.07 : 0.27) - 0.11 * rise;
    c.translate(-0.014, 0.034);
    c.rotate(angle);
    // Project two hinged bones with the wrist lagging the shoulder.
    const project = (x: number, y: number) => {
      const a = Math.min(x, 0.44);
      const b = x - a;
      const z = a * Math.sin(sweep) + b * Math.sin(sweep + flex);
      const perspective = 3.5 / (3.5 + z);
      return {
        x: (a * Math.cos(sweep) + b * Math.cos(sweep + flex)) * perspective,
        y: (y + a * stroke + b * flex * 1.26 + z * 0.16) * perspective,
      };
    };
    for (const f of wings[near ? 0 : 1]) {
      const dt = progress - f.release;
      if (dt > f.lifespan) continue;
      const heat = ease(-0.063, 0, dt) * (1 - ease(0, 0.11, dt));
      const start = project(f.x, f.y);
      const end = project(f.endX, f.endY);
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const length = Math.hypot(dx, dy);
      let width = f.breadth;
      c.save();
      c.translate(start.x, start.y);
      if (dt > 0) {
        const t = dt / f.lifespan;
        c.globalAlpha *= 1 - ease(0.36, 1, t);
        c.translate(f.drift * t, (t * 1.9 - f.lift - 1.5) * t);
        c.rotate(f.spin * t);
        const scale = 1 - ease(0, 0.86, t) * 0.91;
        c.scale(scale, scale);
        width *= 0.3 + 0.7 * Math.abs(Math.cos(t * f.spin + 0.14 * time));
      }
      c.rotate(Math.atan2(dy, dx));
      c.drawImage(feathers[f.texture], 0, -width * 0.584, length, width);
      if (heat > 0) {
        c.globalAlpha *= heat;
        c.drawImage(burning[f.texture], 0, -width * 0.584, length, width);
      }
      c.restore();
    }
    c.restore();
  }
  return { wing, feather: feathers[1] };
}
