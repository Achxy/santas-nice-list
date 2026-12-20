import { useId, useLayoutEffect, useRef, useState } from "react";
import { strokes } from "./marker-glyphs.js";

const segmenter =
  typeof Intl.Segmenter === "function" &&
  new Intl.Segmenter(undefined, { granularity: "grapheme" });
const split = (text) =>
  segmenter
    ? Array.from(segmenter.segment(text), (part) => part.segment)
    : Array.from(text);
const width = (c) => ("il!.,' ".includes(c) ? 7 : "wm".includes(c) ? 14 : 12);
const rest = { x: 265, y: 165 };

export default function Handwriting({ note }) {
  const clip = useId();
  const ink = useRef(null);
  const tip = useRef(null);

  const current = useRef({ letters: [], progress: 1, size: 0 });
  const [frame, setFrame] = useState(current.current);
  const { letters, progress, size, erase } = frame;
  const scale = Math.min(2, 193 / (size || 1));
  const left = 132 - (size * scale) / 2;
  const baseline = 114 - 14 * scale;
  let advance = 0;

  useLayoutEffect(() => {
    const target = split(note);
    const goal = target.reduce((n, c) => n + width(c), 0);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf, last;
    function tick(time) {
      const dt = Math.min(45, time - (last ?? time));
      last = time;
      let { letters, progress, size, erase } = current.current;
      let prefix = 0;
      while (prefix < letters.length && letters[prefix] === target[prefix])
        prefix++;
      if (media.matches) {
        letters = target;
        size = goal;
        progress = 1;
        erase = false;
      } else if (prefix < letters.length) {
        // Wipe only the suffix, right to left, resuming from the current frame.
        erase = true;
        progress -= dt / Math.max(34, 100 - (letters.length - prefix) * 9);
        if (progress <= 0) {
          letters = letters.slice(0, -1);
          progress = 1;
          erase = letters.length > prefix;
        }
      } else {
        erase = false;
        size = size ? size + (goal - size) * (1 - Math.exp(-dt / 48)) : goal;
        if (Math.abs(size - goal) < 0.1) size = goal;
        if (progress === 1 && letters.length < target.length) {
          letters = [...letters, target[letters.length]];
          progress = 0;
        }
        progress = Math.min(
          1,
          progress +
            dt / Math.max(58, 148 - (target.length - letters.length) * 12),
        );
      }
      current.current = { letters, size, progress, erase };
      setFrame(current.current);
      if (
        erase ||
        size !== goal ||
        progress < 1 ||
        letters.length !== target.length
      )
        raf = requestAnimationFrame(tick);
    }
    function restart() {
      cancelAnimationFrame(raf);
      last = undefined;
      tick(performance.now());
    }
    restart();
    media.addEventListener("change", restart);
    return () => {
      cancelAnimationFrame(raf);
      media.removeEventListener("change", restart);
    };
  }, [note]);

  // Use the same path distance to reveal the ink and position the nib.
  useLayoutEffect(() => {
    let { x, y } = rest;
    if (letters.length && (progress < 1 || erase)) {
      const char = letters.at(-1);
      const w = width(char);
      let point = { x: progress * w, y: 8 + 4 * Math.sin(progress * 7) };
      if (!erase && strokes[char]) {
        const paths = Array.from(ink.current.lastElementChild.children);
        const lengths = paths.map((path) => path.getTotalLength());
        let remaining = lengths.reduce((sum, n) => sum + n, 0) * progress;
        paths.forEach((path, i) => {
          const n = lengths[i];
          path.style.strokeDasharray = Math.max(0, remaining) + " " + (n + 1);
          if (remaining >= 0 && remaining <= n)
            point = path.getPointAtLength(remaining);
          remaining -= n;
        });
      }
      x = left + (advance - w + point.x) * scale;
      y = baseline + point.y * scale;
    }
    tip.current.setAttribute("transform", `translate(${x} ${y})`);
  });

  return (
    <>
      <g ref={ink} transform={`translate(${left} ${baseline}) scale(${scale})`}>
        {letters.map((char, i) => {
          const start = advance;
          advance += width(char);
          const active = i === letters.length - 1;
          const clipped = active && progress < 1 && (erase || !strokes[char]);
          return (
            <g
              key={i + char}
              transform={`translate(${start} 0)`}
              clipPath={clipped ? `url(#${clip})` : undefined}
            >
              {strokes[char] ? (
                strokes[char].split(/(?=M)/).map((d, j) => (
                  <path
                    key={j}
                    d={d}
                    fill="none"
                    stroke="#163c41"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{
                      strokeDasharray:
                        active && progress < 1 && !erase ? "0 1000" : "none",
                    }}
                  />
                ))
              ) : (
                <text
                  y="14"
                  fontSize="15"
                  fill="#163c41"
                  textLength={width(char)}
                  lengthAdjust="spacingAndGlyphs"
                >
                  {char}
                </text>
              )}
            </g>
          );
        })}
      </g>
      <clipPath id={clip}>
        <rect
          x="-2"
          y="-4"
          width={2 + width(letters.at(-1) || " ") * progress}
          height="28"
        />
      </clipPath>
      <g ref={tip} shapeRendering="crispEdges">
        {erase ? (
          <g>
            <rect x="-8" y="-12" width="18" height="29" fill="#321830" />
            <rect x="-5" y="-9" width="13" height="23" fill="#94b7c1" />
          </g>
        ) : (
          <g>
            <path
              d="M0 0 L6 0 V3 H14 V6 H21 V12 H12 V9 H6 V6 H0Z"
              fill="#321830"
            />
            <path d="M8 4 H13 V7 H21 V10 H12 V8 H8Z" fill="#ffc24a" />
          </g>
        )}
        <path
          d="M12 8 H24 V12 H29 V17 H34 V27 H24 V23 H15 V19 H10 V12 H12Z"
          fill="#321830"
        />
        <path d="M14 10 H22 V14 H27 V20 H16 V17 H12 V13 H14Z" fill="#e33738" />
        <path d="M16 11 H21 V13 H16Z" fill="#ffb259" />
        <path d="M28 19 H32 V25 H25 V22 H28Z" fill="#fff4cf" />
      </g>
    </>
  );
}
