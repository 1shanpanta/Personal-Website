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

// Cache the fine cuts so only the orbit markings need to turn.
export function makeSun() {
  const r = 384;
  const c = layer(5 * r);
  const rand = random(157);
  c.translate(2.5 * r, 2.5 * r);
  c.strokeStyle = "#fff";
  c.fillStyle = "#fff";

  for (let i = 0; i < 720; i++) {
    c.rotate(TAU / 720);
    const spoke = i % 30 === 0;
    const lobe = (1 + Math.cos(i * TAU / 30)) / 2;
    const start = r + 14 + 6 * rand();
    const end = spoke ? r * 2.18 : r + 36 + (80 + 192 * lobe) * rand() ** 1.6;
    c.globalAlpha = spoke ? 0.9 : 0.27 + 0.66 * rand();
    c.lineWidth = spoke ? 2.2 : 0.9 + rand() * 1.3;
    c.beginPath();
    c.moveTo(0, start);
    c.lineTo(0, end);
    c.stroke();
    if (i % 5 === 0) {
      c.beginPath();
      c.arc(0, end + 10, spoke ? 3.5 : 1.8, 0, TAU);
      c.fill();
    }
  }

  c.globalAlpha = 1;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(0, 0, r + 9, 0, TAU);
  c.stroke();
  c.beginPath();
  c.arc(0, 0, r, 0, TAU);
  c.fill();
  c.clip();

  // The hatching curves around the limb.
  c.strokeStyle = "#000";
  c.fillStyle = "#000";
  for (let i = 0; i < 1080; i++) {
    c.rotate(TAU / 1080);
    const depth = 8 + (0.5 + 0.5 * Math.sin(i * TAU / 1080)) * 34 + 41 * rand() ** 3;
    c.globalAlpha = 0.35 + rand() * 0.5;
    c.lineWidth = 0.6 + rand() * 0.85;
    c.beginPath();
    c.moveTo(0, r - 3);
    c.quadraticCurveTo(5, r - depth * 0.55, 0.42 * depth, r - depth);
    c.stroke();
    for (let j = 0; j < 5; j++) {
      const size = rand() * 2;
      c.fillRect(0, r - rand() ** 3 * r, size, size);
    }
  }
  return c.canvas;
}

export function orbit(c: Ink, r: number, angle: number) {
  c.save();
  c.rotate(angle);
  c.strokeStyle = "#fff";
  c.lineWidth = 0.8;
  for (const [radius, alpha] of [[1.14, 0.7], [1.18, 0.32], [1.57, 0.46], [2.16, 0.23]]) {
    c.globalAlpha = alpha;
    c.beginPath();
    c.arc(0, 0, radius * r, 0, TAU);
    c.stroke();
  }
  c.globalAlpha = 0.6;
  c.beginPath();
  for (let i = 0; i < 120; i++) {
    c.moveTo(0, r * 1.57);
    c.lineTo(0, r * (i % 10 ? 1.595 : 1.67));
    c.rotate(TAU / 120);
  }
  c.stroke();
  c.globalAlpha = 1;
  c.fillStyle = "#fff";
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
