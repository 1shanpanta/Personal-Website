"use client";

import { useEffect, useRef } from "react";
import { clamp, ease } from "./flight/art";
import { makeScene } from "./flight/scene";

export default function Flight() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const surface = canvas.current!;
    const stage = surface.parentElement!;
    const controls = stage.querySelector<HTMLElement>(".controls")!;
    const audio = controls.querySelector("audio")!;
    const portrait = matchMedia("(max-aspect-ratio: 19/20)");
    const track = stage.parentElement!;
    const context = surface.getContext("2d");
    if (!context) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const scene = makeScene();
    let width = 0;
    let height = 0;
    let range = 0;
    let progress = 0;
    let lastProgress = -1;
    let clock = 0;
    let frame = 0;
    let previous = 0;
    let alive = true;
    let inView = true;

    function render(now: number) {
      frame = 0;
      const still = motion.matches;
      const dt = (now - previous) / 1000;
      previous = now;
      const target = still ? 0 : clamp(window.scrollY / range);
      progress += (target - progress) * (1 - Math.exp(-dt * 15));
      // Keep the overlap with the next section in sync on fast scrolls.
      if (target >= 0.89 || target === 0 || Math.abs(target - progress) < 0.0002) progress = target;
      clock = still ? 0 : clock + Math.min(0.05, dt);
      if (lastProgress !== progress) {
        const title = 1 - ease(0.005, 0.176, progress);
        const cue = 1 - ease(0.73, 0.84, progress);
        stage.style.setProperty("--intro", String(title));
        stage.style.setProperty("--drift", `${(title - 1) * 9}vh`);
        stage.style.setProperty("--shade", String(ease(0.74, 0.928, progress)));
        stage.style.setProperty("--cue", String(cue));
        stage.style.setProperty("--zoom", String(1 + 0.32 * ease(0, 0.48, progress)));
        controls.inert = cue === 0;
        audio.volume = 0.54 * cue;
        if (!cue) audio.pause();
        lastProgress = progress;
      }
      scene.draw(context!, width, height, progress, clock, portrait.matches);
      if (!still && progress < 1) request();
    }

    function request() {
      if (alive && !frame && inView && !document.hidden) frame = requestAnimationFrame(render);
    }

    function scroll() {
      if (!motion.matches) request();
    }

    function resize() {
      width = stage.clientWidth;
      height = stage.clientHeight;
      range = Math.max(1, track.offsetHeight - height);
      progress = motion.matches ? 0 : clamp(window.scrollY / range);
      const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(3000000 / (width * height)));
      surface.width = Math.round(width * ratio);
      surface.height = Math.round(height * ratio);
      context!.setTransform(ratio, 0, 0, ratio, 0, 0);
      request();
    }

    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (!inView) audio.pause();
      request();
    });
    const size = new ResizeObserver(resize);
    visibility.observe(stage);
    size.observe(stage);
    motion.addEventListener("change", resize);
    document.addEventListener("visibilitychange", request);
    window.addEventListener("scroll", scroll, { passive: true });
    resize();
    scene.ready.then(request);
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      visibility.disconnect();
      size.disconnect();
      motion.removeEventListener("change", resize);
      document.removeEventListener("visibilitychange", request);
      window.removeEventListener("scroll", scroll);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden="true" className="flight" />;
}
