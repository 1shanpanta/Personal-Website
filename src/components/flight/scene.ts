import { clamp, ease, Ink, mix, random, TAU } from "./art";
import { makeSun } from "./sun";
import { BODY, makeTurn } from "./turn";
import { makeWings, quill } from "./wings";

function loadFigure(pose: string) {
  const image = new Image();
  image.src = `/flight/${pose}.webp`;
  return image;
}

function makeDust() {
  const rand = random(45);
  const particles = Array.from({ length: 240 }, () => ({
    x: rand(), y: rand(), depth: rand() ** 3, phase: rand() * TAU,
  }));

  return (c: Ink, width: number, height: number, p: number, time: number) => {
    c.save();
    c.fillStyle = "#fff";
    for (const { x, y, depth, phase } of particles) {
      const drift = time * (0.002 + depth * 0.02) - p * 0.7 + ease(0.51, 1, p) * 1.7;
      const offset = y - drift - Math.floor(y - drift);
      const px = x * width + Math.sin(time * 0.34 + phase) * (3 + depth * 13);
      const py = height * offset;
      const s = 0.58 + depth * 1.02;
      c.globalAlpha = (0.55 + 0.35 * Math.sin(phase + time * 1.2)) *
        Math.sin(offset * Math.PI) * (0.23 + 0.77 * ease(0.28, 0.56, x));
      c.fillRect(px, py, s, s);
      if (depth > 0.86) {
        c.fillRect(px + s * 0.31, py - 2 * s, s * 0.38, 5 * s);
        c.fillRect(px - s, py + s * 0.31, 3 * s, s * 0.38);
      }
    }
    c.restore();
  };
}

function makeFire() {
  const rand = random(123);
  const sparks = Array.from({ length: 330 }, () => {
    const x = (rand() - 0.5) * 1.92;
    return {
      x, y: rand() * 0.24 - 0.15, start: 0.465 - Math.abs(x) * 0.147 + rand() * 0.099,
      speed: rand() * 1.4, tilt: (rand() - 0.5) * 1.5, size: rand() ** 2, phase: rand() * TAU,
    };
  });
  return (c: Ink, p: number, time: number) => {
    c.save();
    c.fillStyle = "#fff";
    for (const spark of sparks) {
      const t = (p - spark.start) / (0.08 + spark.speed * 0.21);
      if (t <= 0 || t >= 1) continue;
      const flicker = Math.sin(time * 5 + spark.phase);
      const x = spark.x * (1 + t * 0.78) + spark.tilt * t + flicker * 0.018;
      const y = spark.y - spark.speed * t * 1.56 - flicker * 0.035 + t * t * 0.71;
      const radius = (0.001 + spark.size * 0.003) * (1 - t) ** 2 + 0.001;
      c.globalAlpha = Math.sin(Math.pow(t, 0.55) * Math.PI) * (0.7 + 0.22 * flicker);
      c.beginPath();
      c.ellipse(x, y, radius, 2.4 * radius, spark.tilt, 0, TAU);
      c.fill();
    }
    c.restore();
  };
}

export function makeScene() {
  const ascent = loadFigure("ascent");
  const turn = makeTurn();
  const sun = makeSun();
  const dust = makeDust();
  const fire = makeFire();
  const wing = makeWings();

  function draw(c: Ink, w: number, h: number, p: number, time: number, portrait: boolean) {
    // Time stands still under reduced motion, so the turn never loads there.
    if (time > 0) turn.load();
    const climb = ease(0, 0.43, p);
    const fallTime = clamp((p - 0.52) / 0.48);
    const retreat = ease(0.5, 0.92, p);
    const plunge = ease(0.68, 1, p);
    const unit = Math.min(w, h);
    const fold = ease(0.5, 0.78, p);
    const scale = mix(Math.min(h * (portrait ? 0.25 : 0.39), w * (portrait ? 0.387 : 0.242)),
      Math.min(h * 0.5, w * 0.405), climb) * (1 - plunge * 0.43)
      * (1 + (portrait ? 0.46 : 0.02) * fold);
    const x = mix(w * (portrait ? 0.515 : 0.686), w * 0.488, climb);
    const height = h * mix(portrait ? 0.447 : 0.602, portrait ? 0.42 : 0.53, climb);
    const y = height + h * (0.04 * fold + 0.47 * fallTime ** 2)
      + Math.sin(time * 1.64 - 0.3) * 0.018 * scale;

    // The sun starts far off and stops just past his fingertips. He never reaches it.
    const near = ease(0, 0.4, p);
    const sunX = mix(w * (portrait ? 0.72 : 0.83), x + 0.573 * scale, near);
    const sunY = mix(h * (portrait ? 0.2 : 0.25), height - 0.584 * scale, near) - retreat * h * 0.62;
    const radius = mix(Math.min(h * 0.07, w * 0.085), 0.29 * Math.min(h * 0.5, w * 0.405), near) * (1 - retreat * 0.6);

    c.clearRect(0, 0, w, h);
    // Mirror the scene: the sun sits on the left and Icarus reaches and falls that way.
    c.save();
    c.translate(w, 0);
    c.scale(-1, 1);
    dust(c, w, h, p, time);
    c.save();
    c.translate(sunX, sunY);
    // It never fades: a white disc at half strength is a grey hole. It leaves over the top.
    if (retreat < 1) sun(c, radius, time);
    c.restore();

    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    // Reach, then one filmed turn that tips him back and holds the fall.
    const turning = clamp((p - 0.43) / 0.4);
    const sway = 0.014 * Math.sin(time);
    const pose = mix(turning, ease(0, 1, turning), 0.4);
    const tilt = sway - 0.1 * (1 - climb);
    const bodyScale = portrait ? 1.14 : 1;
    wing(c, p, time, scale, pose, tilt, bodyScale, () => {
      c.save();
      c.scale(bodyScale, bodyScale);
      const turned = p >= 0.43 && turn.draw(c, pose, tilt);
      if (!turned || p < 0.445) {
        c.globalAlpha = turned ? 1 - ease(0.43, 0.445, p) : 1;
        // Same pin and scale as the first frame of the turn, so one hands over to the other.
        c.scale(-1, 1);
        c.rotate(tilt);
        c.scale(1 / BODY, 1 / BODY);
        c.drawImage(ascent, -236, -354);
      }
      c.restore();
    });
    if (p > 0.3 && p < 0.97) fire(c, p, time);
    c.restore();

    // A few loose feathers drift through the near field.
    for (let i = 1; i <= 5; i++) {
      const phase = 9.7 * i;
      const t = (time * (0.023 + i * 0.0013) + 3.39 * i + 1 - p * 0.89) % 1;
      const shown = Math.sin(t * Math.PI) * (1 - ease(0.49, 0.66, p));
      // Grow rather than fade, so no feather turns grey against the sun.
      const size = (0.028 + 0.045 * ((i * 0.28) % 1)) * unit * (0.45 + 0.55 * shown);
      c.save();
      c.translate(x + Math.sin(phase) * scale * 1.05 + 0.036 * unit * Math.sin(time * 0.61 + phase),
        y + scale * (t * 1.44 - 0.47));
      c.rotate(phase + t * 6 + Math.sin(time * 0.77 + phase));
      c.globalAlpha = ease(0, 0.25, shown);
      c.lineWidth = Math.max(0.95, unit * 0.0015);
      quill(c, size, size * 0.23, size * 0.1, 1);
      c.restore();
    }
    c.restore();
  }
  return { draw, ready: Promise.allSettled([ascent.decode()]) };
}
