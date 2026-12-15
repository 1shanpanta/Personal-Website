"use client";

import { useEffect, useRef, useState } from "react";

export default function Sound() {
  const score = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = score.current!;
    let resume = false;
    const visibility = () => {
      if (document.hidden) {
        resume = !audio.paused;
        audio.pause();
      } else if (resume) {
        void audio.play().catch(() => setPlaying(false));
      }
    };
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, []);

  function toggle() {
    const audio = score.current!;
    audio.volume = 0.54;
    if (audio.paused) void audio.play().catch(() => setPlaying(false));
    else audio.pause();
  }

  return (
    <>
      <audio
        ref={score}
        loop
        preload="none"
        src="/audio/score.m4a"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        className="sound"
        aria-label="Sound"
        aria-pressed={playing}
        onClick={toggle}
      >
        <span aria-hidden="true" className="waveform">
          <i /><i /><i /><i /><i /><i /><i />
        </span>
        Sound {playing ? "on" : "off"}
      </button>
    </>
  );
}
