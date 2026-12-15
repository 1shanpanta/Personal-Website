import { clamp, Ink } from "./art";
import BOXES from "./turn-boxes.json";

// The turn from reach to fall: frames cut from one clip and scrubbed by the scroll.
// Each frame moves the body by the same amount, with the point between his shoulder blades at
// the origin. BOXES holds where each trimmed frame sits from that pin, in pixels.
export const BODY = 925;
const UNIT = BODY * 0.8;
const LAST = BOXES.length - 1;

export function makeTurn() {
  const frames: ImageBitmap[] = [];
  let started = false;

  async function fetchFrame(k: number) {
    const response = await fetch(`/flight/turn/${String(k).padStart(3, "0")}.webp`);
    // A bitmap stays decoded, so a fast scroll never waits on the decoder.
    if (response.ok) frames[k] = await createImageBitmap(await response.blob());
  }

  // Coarse to fine, so the whole turn plays early and gains frames as they land.
  async function load() {
    if (started) return;
    started = true;
    const finest = matchMedia("(max-width: 760px)").matches ? 2 : 1;
    for (let step = 16; step >= finest; step /= 2) {
      const batch = [];
      for (let k = 0; k <= LAST; k += step) if (step === 16 || k % (2 * step)) batch.push(fetchFrame(k));
      await Promise.allSettled(batch);
    }
  }

  // Draws the frame at t (0 to 1) tilted by a small angle. False until a frame is loaded.
  function draw(c: Ink, t: number, tilt: number) {
    const wanted = clamp(t) * LAST;
    let best = -1;
    for (const key in frames) {
      if (best < 0 || Math.abs(+key - wanted) < Math.abs(best - wanted)) best = +key;
    }
    if (best < 0) return false;
    c.save();
    c.scale(-1, 1);
    c.rotate(tilt);
    c.scale(1 / UNIT, 1 / UNIT);
    c.drawImage(frames[best], BOXES[best][0], BOXES[best][1]);
    c.restore();
    return true;
  }
  return { load, draw };
}
