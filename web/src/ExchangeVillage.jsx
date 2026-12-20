import { useEffect, useRef } from "react";
import {
  drawSky,
  drawVillage,
  animateSky,
  animateVillage,
} from "./pixel-village.js";

function layer(canvas, paint) {
  const buffer = document.createElement("canvas");
  buffer.width = canvas.width;
  buffer.height = canvas.height;
  paint(buffer.getContext("2d"));
  return buffer;
}

export default function ExchangeVillage({ drawn, busy, reduced }) {
  const stage = useRef(null);
  const state = useRef({ drawn, busy });
  const repaint = useRef(null);

  useEffect(() => {
    state.current = { drawn, busy };
    if (reduced) repaint.current?.();
  }, [drawn, busy, reduced]);

  useEffect(() => {
    const canvas = stage.current;
    const ctx = canvas.getContext("2d", { alpha: false });
    const sky = layer(canvas, drawSky);
    const town = layer(canvas, drawVillage);
    let frame,
      visible = true,
      time = 0,
      last = 0;

    function paint() {
      ctx.drawImage(sky, 0, 0);
      animateSky(ctx, time);
      ctx.drawImage(town, 0, 0);
      animateVillage(ctx, { time, ...state.current });
    }

    function tick(now) {
      if (now - last >= 40) {
        time += Math.min(100, now - last) / 1000;
        paint();
        last = now;
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    paint();
    repaint.current = paint;
    if (reduced)
      return () => {
        repaint.current = null;
      };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      cancelAnimationFrame(frame);
      repaint.current = null;
    };
  }, [reduced]);

  return (
    <canvas
      className="exchange-village"
      ref={stage}
      width="660"
      height="116"
      aria-hidden="true"
    />
  );
}
