import { Ink, layer, mix, random, TAU } from "./art";

const R = 240;
const HALF = R * 2.7;
const STEPS = 18;

// A smooth closed wave, so the corona has no seam where the circle meets itself.
function swell(rand: () => number, waves: number[]) {
  const parts = waves.map((n) => ({ n, phase: rand() * TAU, size: 0.6 + rand() * 0.4 }));
  const total = parts.reduce((sum, part) => sum + part.size, 0);
  return (angle: number) =>
    parts.reduce((sum, { n, phase, size }) => sum + size * Math.sin(n * angle + phase), 0) / total;
}

// Thousands of engraved strands that leave the limb, bend together and taper out.
function makeCorona(seed: number, count: number, reach: number) {
  const c = layer(2 * HALF);
  const rand = random(seed);
  const lobes = swell(rand, [2, 3, 5, 9]);
  const bend = swell(rand, [3, 4, 7, 11]);
  const curl = swell(rand, [13, 19, 29]);
  c.translate(HALF, HALF);
  c.strokeStyle = "#fff";
  c.lineCap = "round";

  const strands = Array.from({ length: count }, () => {
    const angle = rand() * TAU;
    const lobe = 0.5 + 0.5 * lobes(angle);
    return {
      angle,
      length: reach * (0.1 + 0.9 * lobe ** 1.7) * (0.25 + 0.75 * rand() ** 1.6),
      lean: bend(angle) * 0.42 + curl(angle) * 0.1,
      wave: curl(angle + 1) * 0.035,
    };
  });
  const point = ({ angle, length, lean, wave }: (typeof strands)[number], t: number) => {
    const a = angle + lean * length * t * t + wave * Math.sin(t * 5);
    const d = R * (0.985 + length * t);
    return [Math.cos(a) * d, Math.sin(a) * d] as const;
  };

  for (let step = 0; step < STEPS; step++) {
    const t = step / STEPS;
    c.globalAlpha = 0.9 * (1 - t) ** 1.5 + 0.03;
    c.lineWidth = mix(1.5, 0.5, t);
    c.beginPath();
    for (const strand of strands) {
      c.moveTo(...point(strand, t));
      c.lineTo(...point(strand, (step + 1) / STEPS));
    }
    c.stroke();
  }
  return c.canvas;
}

function makeDisc() {
  const c = layer(2 * HALF);
  const rand = random(88);
  c.translate(HALF, HALF);
  const glow = c.createRadialGradient(0, 0, R * 0.9, 0, 0, R * 1.9);
  glow.addColorStop(0, "rgba(255,255,255,.34)");
  glow.addColorStop(0.25, "rgba(255,255,255,.12)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = glow;
  c.fillRect(-HALF, -HALF, 2 * HALF, 2 * HALF);
  c.fillStyle = "#fff";
  c.beginPath();
  c.arc(0, 0, R, 0, TAU);
  c.fill();
  // Stipple shades the disc into a sphere: dense low at the limb, bare at the heart.
  c.fillStyle = "#000";
  for (let i = 0; i < 42000; i++) {
    const a = rand() * TAU;
    const d = Math.sqrt(rand());
    const shade = d ** 8 * (0.5 + 0.5 * Math.sin(a - 0.5)) ** 1.5;
    if (shade < 0.04 || rand() > shade * 0.62 || d > 0.985) continue;
    c.beginPath();
    c.arc(Math.cos(a) * d * R, Math.sin(a) * d * R, 0.5 + 0.45 * shade, 0, TAU);
    c.fill();
  }
  return c.canvas;
}

// A half-size copy for the distant sun: hairlines break up when a canvas shrinks by more than two.
function withHalf(full: HTMLCanvasElement) {
  const c = layer(HALF);
  c.imageSmoothingQuality = "high";
  c.drawImage(full, 0, 0, HALF, HALF);
  return [full, c.canvas];
}

export function makeSun() {
  const disc = withHalf(makeDisc());
  const near = withHalf(makeCorona(157, 3000, 0.62));
  const far = withHalf(makeCorona(911, 1500, 1.5));

  return (c: Ink, radius: number, time: number) => {
    const half = (HALF / R) * radius;
    const opacity = c.globalAlpha;
    const shrunk = half * Math.abs(c.getTransform().d) < HALF / 2;
    const sheet = ([full, small]: HTMLCanvasElement[], angle: number, size: number, alpha: number) => {
      c.save();
      c.globalAlpha = opacity * alpha;
      c.rotate(angle);
      c.drawImage(shrunk ? small : full, -half * size, -half * size, 2 * half * size, 2 * half * size);
      c.restore();
    };
    // Two sheets turn against each other, which makes the flames seem to lick.
    sheet(far, time * 0.006, 1 + 0.012 * Math.sin(time * 0.5), 0.75);
    sheet(near, -time * 0.011, 1 + 0.008 * Math.sin(time * 0.9), 1);
    sheet(disc, 0, 1, 1);
  };
}
