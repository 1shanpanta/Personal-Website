import { clamp, ease, glow, Ink, layer, makeSun, mix, orbit, random, TAU } from "./art";
import { makeWings } from "./wings";

function loadFigure(pose: string) {
  const image = new Image();
  image.src = `/flight/${pose}.webp`;
  return image;
}

function makeDust() {
  const rand = random(45);
  const particles = Array.from({ length: 490 }, () => ({
    x: rand(), y: rand(), depth: rand() ** 3, phase: rand() * TAU,
  }));
  const light = layer(32);
  glow(light, 16, 16, 16, ["#fffbd3", "#ffbe4f99", "#ff7e2022", "#ff6a0000"]);

  return (c: Ink, width: number, height: number, p: number, time: number) => {
    c.save();
    c.globalCompositeOperation = "lighter";
    for (const { x, y, depth, phase } of particles) {
      const drift = time * (0.002 + depth * 0.02) - p * 0.7 + ease(0.51, 1, p) * 1.7;
      const offset = (y - drift + 100) % 1;
      const px = x * width + Math.sin(time * 0.34 + phase) * (3 + depth * 13);
      const py = height * offset;
      const s = 0.54 + depth * 1.47;
      c.globalAlpha = (0.55 + 0.35 * Math.sin(phase + time * 1.2)) *
        Math.sin(offset * Math.PI) * (0.23 + 0.77 * ease(0.28, 0.56, x));
      c.fillStyle = "#ffc675";
      c.fillRect(px, py, s, s * (1 + 0.9 * depth));
      if (depth > 0.47) c.drawImage(light.canvas, px - s * 3, py - s * 3, s * 7, s * 7);
    }
    c.restore();
  };
}

function makeFire() {
  const rand = random(123);
  const sparks = Array.from({ length: 950 }, () => {
    const x = (rand() - 0.5) * 1.92;
    return {
      x, y: rand() * 0.24 - 0.15, start: 0.465 - Math.abs(x) * 0.147 + rand() * 0.099,
      speed: rand() * 1.4, tilt: (rand() - 0.5) * 1.5, size: rand() ** 2, phase: rand() * TAU,
    };
  });
  const fire = layer(80);
  glow(fire, 40, 40, 40, ["#fffdd3", "#ffaf0c", "#ff4d0085", "#f3230021", "#b00b0000"]);
  return (c: Ink, p: number, time: number) => {
    c.save();
    c.globalCompositeOperation = "lighter";
    for (const spark of sparks) {
      const t = (p - spark.start) / (0.08 + spark.speed * 0.21);
      if (t <= 0 || t >= 1) continue;
      const flicker = Math.sin(time * 5 + spark.phase);
      const x = spark.x * (1 + t * 0.78) + spark.tilt * t + flicker * 0.018;
      const y = spark.y - spark.speed * t * 1.56 - flicker * 0.035 + t * t * 0.71;
      const radius = (0.007 + spark.size * 0.059) * (1 - t) ** 2 + 0.003;
      c.globalAlpha = Math.sin(Math.pow(t, 0.55) * Math.PI) * (0.7 + 0.22 * flicker);
      c.drawImage(fire.canvas, x - radius, y - radius, 2 * radius, 2 * radius);
    }
    c.restore();
  };
}

export function makeScene() {
  const ascent = loadFigure("ascent");
  const fall = loadFigure("fall");
  const sun = makeSun();
  const dust = makeDust();
  const fire = makeFire();
  const { wing, feather } = makeWings();

  function draw(c: Ink, w: number, h: number, p: number, time: number) {
    const portrait = w / h <= 0.95;
    const climb = ease(0, 0.43, p);
    const fallTime = clamp((p - 0.52) / 0.48);
    const retreat = ease(0.53, 1, p);
    const firelight = ease(0.29, 0.49, p) * (1 - ease(0.5, 0.71, p));
    const sunX = w * mix(portrait ? 0.56 : 0.725, 0.5, climb);
    const sunY = h * (mix(portrait ? 0.298 : 0.341, portrait ? 0.37 : 0.394, climb) - retreat * 0.97);
    const radius = mix(Math.min(h * 0.19, w * (portrait ? 0.23 : 0.127)),
      Math.min(h * 0.37, w * 0.43), climb) * (1 - retreat * 0.54);
    const s = radius * (1 + Math.sin(time * 1.3) * 0.004);
    const unit = Math.min(w, h);
    const scale = mix(Math.min(h * (portrait ? 0.25 : 0.39), w * (portrait ? 0.387 : 0.242)),
      Math.min(h * 0.53, w * 0.405), climb) * (1 - retreat * 0.43);
    const x = mix(w * (portrait ? 0.515 : 0.686), w * 0.488, climb);
    const y = h * (mix(portrait ? 0.447 : 0.602, portrait ? 0.374 : 0.394, climb) + 0.793 * fallTime ** 2)
      + Math.sin(time * 1.64 - 0.3) * 0.018 * scale;

    c.clearRect(0, 0, w, h);
    c.save();
    c.translate(sunX, sunY);
    glow(c, 0, 0, s * 3.1, ["#ffdd8f", "#fdaf3f8a", "#f2832929", "#ff761100"]);
    c.drawImage(sun, -s * 2.5, -s * 2.5, s * 5, s * 5);
    orbit(c, radius, time * 0.012 + p * 0.41);
    c.restore();

    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    if (p < 0.91) wing(c, 1, p, time);
    if (p < 0.91) wing(c, -1, p, time);
    const change = ease(0.518, 0.54, p);
    c.save();
    if (change < 1 && ascent.naturalWidth) {
      c.globalAlpha = 1 - change;
      c.rotate(-climb * 0.23 - ease(0.442, 0.576, p) * 2.16 + 0.014 * Math.sin(time));
      c.drawImage(ascent, -0.372, -0.314, 2 / 3, 1);
    }
    c.restore();
    if (change > 0 && fall.naturalWidth) {
      c.save();
      c.globalAlpha = change;
      c.translate(0, 0.055);
      c.rotate(0.61 - 2.21 * fallTime ** 0.82 + 0.035 * Math.sin(time));
      c.drawImage(fall, -0.388, -0.305, 1.134, 0.756);
      c.restore();
    }
    if (p > 0.3 && p < 0.97) fire(c, p, time);
    c.restore();

    if (firelight > 0) {
      c.save();
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = firelight;
      glow(c, x, y, scale * 1.9, ["#ff863230", "#ff5d004d", "#ec410000"]);
      c.globalAlpha = ease(0.487, 0.529, p) * (1 - ease(0.529, 0.568, p));
      glow(c, x, y, scale * 0.92, ["#fffddd", "#ffe8ab", "#ffbd5655", "#ff914b00"]);
      c.restore();
    }

    dust(c, w, h, p, time);
    // A few loose feathers drift through the near field.
    for (let i = 0; i < 10; i++) {
      const phase = 9.7 * i;
      const t = (time * (0.023 + i * 0.0013) + 3.39 * i + 1 - p * 0.89) % 1;
      const size = (0.019 + 0.046 * ((i * 0.28) % 1)) * unit;
      c.save();
      c.translate(x + Math.sin(phase) * scale * 1.05 + 0.036 * unit * Math.sin(time * 0.61 + phase),
        y + scale * (t * 1.44 - 0.47));
      c.rotate(phase + t * 6 + Math.sin(time * 0.77 + phase));
      c.globalAlpha = Math.sin(t * Math.PI) * 0.91;
      c.drawImage(feather, -size * 0.5, -size * 0.15, size, size * 0.29);
      c.restore();
    }
  }
  return { draw, ready: Promise.allSettled([ascent.decode(), fall.decode()]) };
}
