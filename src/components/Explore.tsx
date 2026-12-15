"use client";

import { useEffect, useState, type MouseEvent } from "react";

export default function Explore() {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const about = document.getElementById("about")!;
    let previous = performance.now();
    let elapsed = 0;
    const from = window.scrollY;
    const distance = about.getBoundingClientRect().top;
    const duration = 13000 * distance / (from + distance);
    let frame: number;

    const stop = () => {
      cancelAnimationFrame(frame);
      setPlaying(false);
    };
    const play = (now: number) => {
      elapsed += Math.min(80, Math.max(0, now - previous));
      previous = now;
      const t = Math.min(1, elapsed / duration);
      const travel = t - 0.07 * Math.sin(2 * Math.PI * t);
      window.scrollTo({ top: from + distance * travel, behavior: "instant" });
      if (t < 1) frame = requestAnimationFrame(play);
      else {
        about.focus({ preventScroll: true });
        stop();
      }
    };

    const cancel = new AbortController();
    const options = { signal: cancel.signal, passive: true };
    const onPointer = (event: Event) => {
      if (!(event.target as Element).closest(".controls")) stop();
    };
    window.addEventListener("pointerdown", onPointer, options);
    window.addEventListener("wheel", stop, options);
    window.addEventListener("orientationchange", stop, options);
    window.addEventListener("touchmove", stop, options);
    window.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") stop();
    }, options);
    document.addEventListener("visibilitychange", stop, options);
    matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", stop, options);
    frame = requestAnimationFrame(play);
    return () => {
      cancelAnimationFrame(frame);
      cancel.abort();
    };
  }, [playing]);

  function toggle(event: MouseEvent<HTMLAnchorElement>) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();
    setPlaying(!playing);
  }

  return (
    <a className="explore" href="#about" onClick={toggle} data-playing={playing}>
      <svg aria-hidden="true" viewBox="0 0 16 38" width="16" height="38" fill="none">
        <path d={playing ? "M5 12v14m6-14v14" : "M8 0v36m-7-8 7 8 7-8"} stroke="currentColor" />
      </svg>
      {playing ? "Pause flight" : "Scroll to explore"}
    </a>
  );
}
