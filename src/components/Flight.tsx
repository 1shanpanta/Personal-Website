"use client";

import { useEffect, useRef } from "react";
import { clamp, ease } from "./flight/art";
import { makeScene } from "./flight/scene";

export default function Flight() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const surface = canvas.current!;
    const stage = surface.parentElement!;
    const track = stage.parentElement!;
    const context = surface.getContext("2d");
    if (!context) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const scene = makeScene();
    let width = 0;
    let height = 0;
    let range = 0;
    let progress = 0;
    let clock = 0;
    let frame = 0;
    let previous = 0;
    let alive = true;
    let inView = true;

    function render(now: number) {
      frame = 0;
      const still = motion.matches;
      const dt = Math.min(0.05, (now - previous) / 1000);
      previous = now;
      const target = still ? 0 : clamp(window.scrollY / range);
      progress += (target - progress) * (1 - Math.exp(-dt * 15));
      if (Math.abs(target - progress) < 0.0002) progress = target;
      clock = still ? 0 : clock + dt;
      const title = 1 - ease(0.005, 0.176, progress);
      stage.style.setProperty("--intro", String(title));
      stage.style.setProperty("--drift", `${(title - 1) * 9}vh`);
      stage.style.setProperty("--shade", String(ease(0.74, 0.928, progress)));
      stage.style.setProperty("--cue", String(1 - ease(0.725, 0.82, progress)));
      stage.style.setProperty("--zoom", String(1 + 0.32 * ease(0, 0.48, progress)));
      scene.draw(context!, width, height, progress, clock);
      if (!still && progress < 1) request();
    }

    function request() {
      if (alive && !frame && inView && !document.hidden) frame = requestAnimationFrame(render);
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
      request();
    });
    const size = new ResizeObserver(resize);
    visibility.observe(stage);
    size.observe(stage);
    motion.addEventListener("change", resize);
    document.addEventListener("visibilitychange", request);
    window.addEventListener("scroll", request, { passive: true });
    resize();
    scene.ready.then(request);
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      visibility.disconnect();
      size.disconnect();
      motion.removeEventListener("change", resize);
      document.removeEventListener("visibilitychange", request);
      window.removeEventListener("scroll", request);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden="true" className="flight" />;
}
