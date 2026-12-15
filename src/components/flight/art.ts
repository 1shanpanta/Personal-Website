export type Ink = CanvasRenderingContext2D;

export function layer(width: number, height = width) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext("2d")!;
}

export const TAU = 2 * Math.PI;
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (t: number) => Math.max(0, Math.min(1, t));

export function ease(a: number, b: number, value: number) {
  const t = clamp((value - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function glow(c: Ink, x: number, y: number, r: number, colors: string[]) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

// Etch the rays and the solar limb just once.
export function makeSun() {
  const c = layer(1600);
  const rand = random(157);
  const r = 320;
  c.translate(800, 800);
  glow(c, 0, 0, 800, ["#ffcb52", "#ffac36f2", "#fb921548", "#ff700000"]);
  glow(c, 0, 0, 445, ["#fffcde", "#fffed0", "#fff29e", "#ffbd4610"]);

  for (let i = 0; i < 3600; i++) {
    c.rotate(rand() * TAU);
    c.beginPath();
    c.moveTo(0, r - 8);
    c.lineTo(0, r + 8 + 395 * rand() ** 4);
    c.strokeStyle = i % 3 ? "#ffeaab30" : "#ffb74e60";
    c.lineWidth = 0.25 + rand() * 1.15;
    c.stroke();
  }

  for (let i = 0; i < 1400; i++) {
    c.rotate(rand() * TAU);
    c.beginPath();
    c.moveTo(0, r - 9);
    const h = rand() ** 3 * 52;
    c.bezierCurveTo(rand() * 18, r + h, rand() * 22, r + h, 12 + rand() * 40, r - 8);
    c.strokeStyle = "#fff2a947";
    c.lineWidth = rand() * 2;
    c.stroke();
  }

  c.beginPath();
  c.arc(0, 0, r, 0, TAU);
  const g = c.createRadialGradient(-54, -75, 0, 0, 0, r);
  g.addColorStop(0, "#ffffed");
  g.addColorStop(0.76, "#fff8ce");
  g.addColorStop(0.97, "#ffeaa2");
  g.addColorStop(1, "#fffde5");
  c.fillStyle = g;
  c.fill();
  c.clip();
  for (let i = 0; i < 28000; i++) {
    const x = rand() * 2 * r - r;
    const y = rand() * 2 * r - r;
    const edge = (x * x + y * y) / (r * r);
    c.fillStyle = i % 3 ? "#fffde450" : "#f799252b";
    c.fillRect(x, y, rand() * 4 * edge + 1, rand() * 3 * edge + 1);
  }
  return c.canvas;
}

export function orbit(c: Ink, r: number, angle: number) {
  c.save();
  c.rotate(angle);
  for (const [radius, alpha] of [[1.14, 0.65], [1.18, 0.3], [1.57, 0.4], [2.16, 0.22]]) {
    c.strokeStyle = `rgba(255,214,144,${alpha})`;
    c.lineWidth = 0.75;
    c.beginPath();
    c.arc(0, 0, radius * r, 0, TAU);
    c.stroke();
  }
  c.strokeStyle = "#ffe0a580";
  c.beginPath();
  for (let i = 0; i < 120; i++) {
    c.moveTo(0, r * 1.57);
    c.lineTo(0, r * (i % 10 ? 1.595 : 1.67));
    c.rotate(TAU / 120);
  }
  c.stroke();
  c.fillStyle = "#ffdfa7";
  for (let i = 0; i < 8; i++) {
    c.rotate(TAU / 8);
    c.beginPath();
    c.moveTo(-2, r * 1.57);
    c.lineTo(0, r * 1.57 - 5);
    c.lineTo(2, r * 1.57);
    c.lineTo(0, r * 1.57 + 5);
    c.fill();
  }
  c.restore();
}
