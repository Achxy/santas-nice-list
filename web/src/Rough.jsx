import { useEffect, useRef } from "react";
import rough from "roughjs";

/** Hand-drawn "who gives to whom" ring, drawn with rough.js (the library behind Excalidraw's look). */
export function CycleRing({ names, f, gone = [], highlight = [], onPick, size = 420 }) {
  const ref = useRef(null);
  const n = names.length, cx = size / 2, cy = size / 2, R = size / 2 - 58;
  const pos = (i) => [cx + R * Math.cos((2 * Math.PI * i) / n - Math.PI / 2), cy + R * Math.sin((2 * Math.PI * i) / n - Math.PI / 2)];
  useEffect(() => {
    const svg = ref.current;
    svg.querySelectorAll(".rg").forEach((e) => e.remove());
    const rc = rough.svg(svg);
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "rg");
    f.forEach((to, i) => {
      if (to == null || gone.includes(i)) return;
      const [x1, y1] = pos(i), [x2, y2] = pos(to);
      const ang = Math.atan2(y2 - y1, x2 - x1), pad = 34;
      const sx = x1 + pad * Math.cos(ang), sy = y1 + pad * Math.sin(ang), ex = x2 - pad * Math.cos(ang), ey = y2 - pad * Math.sin(ang);
      const hot = highlight.includes(i);
      const opt = { stroke: hot ? "#b3261e" : "#1c1a16", strokeWidth: hot ? 2.6 : 1.5, roughness: 1.4, seed: i + 7 };
      const mx = (sx + ex) / 2 + 18 * Math.cos(ang + Math.PI / 2), my = (sy + ey) / 2 + 18 * Math.sin(ang + Math.PI / 2);
      g.appendChild(rc.curve([[sx, sy], [mx, my], [ex, ey]], opt));
      const a2 = Math.atan2(ey - my, ex - mx);
      g.appendChild(rc.line(ex, ey, ex - 12 * Math.cos(a2 - .45), ey - 12 * Math.sin(a2 - .45), opt));
      g.appendChild(rc.line(ex, ey, ex - 12 * Math.cos(a2 + .45), ey - 12 * Math.sin(a2 + .45), opt));
    });
    names.forEach((_, i) => {
      const [x, y] = pos(i);
      const out = gone.includes(i);
      g.appendChild(rc.circle(x, y, 56, { fill: out ? "#ece3d2" : highlight.includes(i) ? "#fbe9e7" : "#fffdf8", fillStyle: "solid",
        stroke: out ? "#b9ae98" : "#1c1a16", strokeWidth: 1.4, roughness: 1.2, seed: 40 + i }));
    });
    svg.insertBefore(g, svg.firstChild);
  }, [names, f, gone, highlight]);
  return (
    <svg ref={ref} viewBox={`0 0 ${size} ${size}`} style={{ width: "100%", maxWidth: size, display: "block", margin: "0 auto" }}>
      {names.map((nm, i) => {
        const [x, y] = pos(i);
        return (
          <text key={i} x={x} y={y + 7} textAnchor="middle" onClick={() => onPick?.(i)}
            style={{ font: "500 21px Caveat, cursive", fill: gone.includes(i) ? "#b9ae98" : "#1c1a16", cursor: onPick ? "pointer" : "default",
              textDecoration: gone.includes(i) ? "line-through" : "none" }}>{nm}</text>
        );
      })}
    </svg>
  );
}

/** Rough rectangle frame behind arbitrary content. */
export function RoughBox({ w, h, seed = 1, stroke = "#1c1a16", fill }) {
  const ref = useRef(null);
  useEffect(() => {
    const svg = ref.current; svg.innerHTML = "";
    svg.appendChild(rough.svg(svg).rectangle(4, 4, w - 8, h - 8, { stroke, roughness: 1.6, seed, fill, fillStyle: "hachure", hachureGap: 7, fillWeight: .6 }));
  }, [w, h, seed, stroke, fill]);
  return <svg ref={ref} width={w} height={h} style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />;
}
