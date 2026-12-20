import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LeanPreview } from "./GiftRules.jsx";
import Handwriting from "./Handwriting.jsx";
import { newDesk, updateDesk, readDesk } from "./checklist.js";
import { drawCabin, animateCabin } from "./pixel-cabin.js";
import { drawDeer } from "./pixel-deer.js";
import { drawSanta, deliver } from "./pixel-santa.js";
import { drawElf } from "./pixel-elf.js";
import { drawDesk, drawList, drawProp } from "./pixel-desk.js";

function layer(ctx, draw, x, y, state) {
  ctx.save();
  ctx.translate(x, y);
  draw(ctx, state);
  ctx.restore();
}

function paint(ctx, cabin, state) {
  ctx.drawImage(cabin, 0, 0);
  animateCabin(ctx, state);
  layer(ctx, drawDeer, 3, 46, state);
  drawSanta(ctx, state);
  layer(ctx, drawElf, 190, 38, state);
  drawDesk(ctx);
  const target = drawList(ctx, state);
  deliver(ctx, state, target);
  drawProp(ctx, state);
}

function followGaze(canvas, gaze) {
  const measure = document.createElement("canvas").getContext("2d");
  function look(x, y) {
    const rect = canvas.getBoundingClientRect();
    const dx = x - rect.left - rect.width * 0.15,
      dy = y - rect.top - rect.height * 0.61;
    const distance = Math.max(45, Math.hypot(dx, dy));
    gaze.x = dx / distance;
    gaze.y = dy / distance;
  }
  const pointer = (e) => look(e.clientX, e.clientY);
  function caret() {
    const el = document.activeElement;
    if (!el?.matches(".setup input,.setup select")) return;
    const box = el.getBoundingClientRect();
    let offset = box.width / 2;
    if (el.selectionStart != null && el.type !== "password") {
      const style = getComputedStyle(el);
      measure.font = style.font;
      offset = Math.min(
        box.width,
        Math.max(
          0,
          parseFloat(style.paddingLeft) +
            measure.measureText(el.value.slice(0, el.selectionStart)).width -
            el.scrollLeft,
        ),
      );
    }
    look(box.left + offset, box.top + box.height / 2);
  }
  const events = {
    pointermove: pointer,
    input: caret,
    selectionchange: caret,
    focusin: caret,
  };
  for (const [name, fn] of Object.entries(events))
    document.addEventListener(name, fn, true);
  return () => {
    for (const [name, fn] of Object.entries(events))
      document.removeEventListener(name, fn, true);
  };
}

export default function PixelWorkshop({
  step,
  note,
  slots,
  blocked,
  reduced,
  board,
  preview,
}) {
  const stage = useRef(null);
  const small = useRef(null);
  const desk = useRef(null);
  const refresh = useRef(null);
  const [compact, setCompact] = useState(false);
  useLayoutEffect(() => {
    desk.current ??= newDesk();
    updateDesk(desk.current, step, slots, performance.now(), reduced);
    desk.current.blocked = blocked;
    if (reduced) refresh.current?.(performance.now());
  }, [slots, step, blocked, reduced]);

  useEffect(() => {
    const canvas = stage.current;
    const ctx = canvas.getContext("2d", { alpha: false });
    const cabin = document.createElement("canvas");
    cabin.width = canvas.width;
    cabin.height = canvas.height;
    drawCabin(cabin.getContext("2d"));
    const gaze = { x: 0, y: 0 };
    const cleanup = !reduced && followGaze(canvas, gaze);
    let frame,
      last = -Infinity,
      lookX = 0,
      lookY = 0;
    function render(now) {
      const deskState = desk.current;
      lookX += (gaze.x - lookX) * 0.48;
      lookY += (gaze.y - lookY) * 0.48;
      paint(ctx, cabin, {
        ...readDesk(deskState, now),
        step: deskState.step,
        blocked: deskState.blocked,
        time: reduced ? 0 : now / 1000,
        lookX,
        lookY,
        reduced,
      });
      if (small.current) small.current.getContext("2d").drawImage(canvas, 0, 0);
    }
    function tick(now) {
      if (now - last >= 1000 / 25) {
        last = now;
        render(now);
      }
      frame = requestAnimationFrame(tick);
    }
    refresh.current = render;
    if (reduced) render(performance.now());
    else tick(performance.now());
    const observer = new IntersectionObserver(
      ([entry]) => {
        setCompact(entry.intersectionRatio < 0.42);
      },
      { threshold: 0.42, rootMargin: "-65px 0px 0px" },
    );
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      refresh.current = null;
      if (cleanup) cleanup();
    };
  }, [reduced]);

  return (
    <aside className="workshop" aria-label="Santa’s notes">
      <div className="workshop-inner">
        <div className="pole-stage">
          <div className="pixel-scene" aria-hidden="true">
            <canvas ref={stage} width="288" height="158" />
            {(step === 2 || step === 3) && (
              <img className="pixel-laptop" src="/assets/aws/aws.svg" alt="" />
            )}
            <svg viewBox="22 64 220 68" className="pixel-board">
              <Handwriting note={board} />
            </svg>
          </div>
          <div className="workshop-note">{note}</div>
        </div>
        <div className="pole-lean">
          <LeanPreview
            {...preview}
            scene={
              !reduced &&
              compact && (
                <canvas
                  className="pocket-scene"
                  ref={small}
                  width="288"
                  height="158"
                  aria-hidden="true"
                />
              )
            }
          />
        </div>
      </div>
    </aside>
  );
}
