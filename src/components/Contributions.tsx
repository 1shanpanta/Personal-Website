"use client";

import { useMemo, useState, type PointerEvent } from "react";
import type { Contributions as Data } from "@/lib/contributions";

const WIDTH = 640;
const HEIGHT = 172;
const QUILL = 62;
const TIP = 596;

const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(date).toLocaleDateString("en", { ...options, timeZone: "UTC" });
const round = (n: number) => Math.round(n * 10) / 10;

// The shaft bows gently, as a resting feather does.
const shaft = (x: number) => 106 - 30 * Math.sin((x / WIDTH) * Math.PI * 0.82);

// One barb on each side of the shaft. A busy day reaches further out.
function barb(t: number, level: number) {
  const x = QUILL + (TIP - QUILL) * t;
  const y = shaft(x);
  const vane = Math.min(1, 0.3 + t * 5) * Math.min(1, 0.34 + (1 - t) * 5.5);
  const reach = level ? (0.32 + 0.68 * level) * vane : 0;
  const dx = level ? 12 + 50 * reach : 0;
  return { x, y, dx, up: -70 * reach, down: 86 * reach };
}
type Barb = ReturnType<typeof barb>;

const draw = ({ x, y, dx, up, down }: Barb) =>
  [up, down].map((dy) =>
    `M${round(x)} ${round(y)}Q${round(x + dx * 0.36)} ${round(y + dy * 0.62)} ${round(x + dx)} ${round(y + dy)}`,
  ).join("");

function distance({ x, y, dx, up, down }: Barb, px: number, py: number) {
  const dy = py < y ? up : down;
  let best = Infinity;
  for (let s = 0; s <= 1; s += 0.125) {
    const bend = 2 * (1 - s) * s;
    best = Math.min(best, Math.hypot(x + dx * (bend * 0.36 + s * s) - px, y + dy * (bend * 0.62 + s * s) - py));
  }
  return best;
}

// The year drawn as a feather: each day is one barb, from the quill to today at the tip.
export default function Contributions({ total, days }: Data) {
  const [active, setActive] = useState<number | null>(null);

  const { year, barbs, feather, months } = useMemo(() => {
    const year = [...days].sort((a, b) => a.date.localeCompare(b.date));
    const peak = Math.max(1, ...year.map(({ count }) => count));
    // The square root keeps quiet days visible beside a day of several hundred.
    const levels = year.map(({ count }) => Math.sqrt(count / peak));
    const barbs = levels.map((level, i) => barb(i / (year.length - 1), level));
    const spine = Array.from({ length: 33 }, (_, i) => {
      const x = 4 + (TIP + 4) * (i / 32);
      return `${round(x)} ${round(shaft(x))}`;
    });
    return {
      year,
      barbs,
      feather: (
        <>
          {barbs.map((b, i) => levels[i] > 0 && (
            <path key={year[i].date} d={draw(b)} opacity={round(0.5 + 0.5 * levels[i])} />
          ))}
          <path className="shaft" d={`M${spine.join("L")}`} />
        </>
      ),
      months: year.map(({ date }, i) => date.endsWith("-01") && (
        <span key={date} style={{ left: `${(barbs[i].x / WIDTH) * 100}%` }}>{format(date, { month: "short" })}</span>
      )),
    };
  }, [days]);

  const point = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * WIDTH;
    const y = ((e.clientY - box.top) / box.height) * HEIGHT;
    const gaps = barbs.map((b) => distance(b, x, y));
    setActive(gaps.indexOf(Math.min(...gaps)));
  };

  const day = active === null ? null : year[active];
  const mark = active === null ? null : barbs[active];
  const tip = mark && { x: (mark.x + mark.dx) / WIDTH * 100, y: (mark.y + mark.up) / HEIGHT * 100 };
  return (
    <div className="contributions" role="img" aria-label={`GitHub activity over the last year: ${total} contributions`}>
      <div className="feather">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          onPointerDown={point}
          onPointerMove={point}
          onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
        >
          <g opacity={mark ? 0.45 : 1}>{feather}</g>
          {mark && <path className="mark" d={draw(mark)} />}
          {mark && <circle cx={mark.x} cy={mark.y} r="2.6" fill="currentColor" stroke="none" />}
        </svg>
        {day && tip && (
          // The shift follows the position, so the tooltip never leaves the feather.
          <div className="tooltip" style={{ left: `${tip.x}%`, top: `${tip.y}%`, transform: `translate(-${tip.x}%, calc(-100% - 10px))` }}>
            <b>{day.count || "No"} contribution{day.count === 1 ? "" : "s"}</b> {format(day.date, { weekday: "short", month: "short", day: "numeric" })}
          </div>
        )}
      </div>
      <div className="months">{months}</div>
    </div>
  );
}
