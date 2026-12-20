import { useEffect, useRef } from "react";
import { ink } from "./pixels.js";

const plum = "#321830", shade = "#1b2241", wine = "#9e1c3b", ruby = "#e33738", coral = "#ff7350";
const pine = "#12705a", mint = "#4dbc87", teal = "#136379", frost = "#74cbd0";
const brass = "#b25831", gold = "#ffc24a", butter = "#ffe18c", cream = "#fff4cf";
const snow = "#fffcf4", ice = "#c1e8ff", blue = "#769bce", navy = "#385394";
const { sin, cos, round, min, max } = Math;

function paint(ctx, state, t, opening) {
  const { rect, dot, oval, line, poly } = ink(ctx);
  const running = state === "running", waiting = state === "waiting";
  const ready = !running && !waiting;
  ctx.clearRect(0, 0, 128, 110);

  function sparkle(x, y, r, color = gold) {
    if (r < 1) return;
    rect(x - r, y, r * 2 + 1, 1, color);
    rect(x, y - r, 1, r * 2 + 1, color);
    dot(x, y, snow);
  }
  function heart(x, y, r, color) {
    oval(x - r, y, r, r, color);
    oval(x + r, y, r, r, color);
    poly([[x - r * 2, y], [x + r * 2, y], [x, y + 2 * r + 1]], color);
  }
  function brassBand(x, y, width) {
    rect(x, y, width, 5, plum);
    rect(x + 1, y + 1, width - 2, 3, brass);
    rect(x + 2, y + 1, width - 5, 2, gold);
    rect(x + 6, y + 1, 6, 1, cream);
  }
  function bulb(x, y, i) {
    const color = [gold, "#ff636b", "#62fae1", "#ffa3eb"][i % 4];
    const lit = sin(t * (running ? 8 : 3) + i * 2) > -.3;
    if (lit) oval(x, y, 4, 4, color + "40");
    oval(x, y, 2, 2, shade);
    rect(x - 1, y - 1, 3, 3, color);
    if (lit) rect(x - 1, y - 1, 2, 2, cream);
  }

  // Snowbank, scattered ice crystals and the long blue shadow beneath the post.
  oval(63, 98, 60, 9, navy);
  oval(63, 97, 60, 8, ice);
  oval(63, 96, 59, 7, snow);
  oval(64, 96, 48, 5, blue);
  for (let i = 0; i < 26; i++) {
    const x = 4 + (i * 53) % 120 + round(2 * sin(t + i));
    const y = round((i * 31 + t * (6 + i % 5)) % 93) + 1;
    if (i % 6 === 0) sparkle(x, y, 1, ice);
    else dot(x, y, i % 2 ? ice : blue);
  }

  // Fir tree with layered snow caps and a five-pointed topper.
  rect(22, 69, 9, 24, plum);
  rect(23, 70, 4, 21, brass);
  for (let i = 4; i >= 0; i--) {
    const y = 17 + 11 * i, r = 8 + 3 * i;
    poly([[26,y],[26-r,y+20],[22-r/2,y+18],[26-r/2,y+22],[26,y+20],[30+r/2,y+23],[29+r/2,y+19],[26+r,y+20]], shade);
    poly([[26,y+1],[29-r,y+17],[23-r/2,y+16],[26-r/2,y+19],[26,y+16],[27+r/2,y+19],[27+r/2,y+16],[24+r,y+18]], teal);
    poly([[26,y+1],[29-r,y+17],[22,y+13],[25,y+16],[28,y+11]], mint);
    poly([[26,y],[27-r,y+16],[23,y+13],[25,y+15],[30,y+12],[24+r,y+16]], ice);
    poly([[26,y],[29-r,y+14],[24,y+10],[25,y+12],[30,y+10],[22+r,y+13]], snow);
  }
  for (let i = 0; i < 10; i++) bulb(25 + round(sin(i * 2) * (5 + i)), 35 + i * 5, i);
  oval(26, 15, 10 + round(sin(t * 3)), 10, "#ffc24a24");
  oval(26, 15, 8, 8, "#ffc24a55");
  poly([[26,5],[29,12],[36,12],[30,17],[32,24],[26,20],[20,24],[22,17],[16,12],[23,12]], brass);
  poly([[26,7],[28,13],[33,13],[29,16],[30,21],[26,18],[22,21],[23,16],[19,13],[24,13]], gold);
  sparkle(26, 15, 2 + round(sin(t * 3)), cream);

  // Cast iron pillar box with a domed roof, snowy cornice and a deep mail slot.
  rect(43, 29, 61, 66, plum);
  rect(45, 31, 57, 62, wine);
  rect(48, 32, 47, 57, ruby);
  rect(48, 34, 4, 53, coral);
  rect(53, 34, 1, 53, coral);
  rect(45, 34, 57, 5, wine);
  rect(98, 40, 2, 46, "#761d3a");
  brassBand(39, 88, 69);
  rect(41, 93, 65, 3, plum);
  oval(73, 32, 30, 16, plum);
  oval(73, 32, 28, 14, wine);
  oval(69, 31, 23, 13, ruby);
  oval(63, 25, 11, 5, coral);
  rect(43, 31, 61, 13, wine);
  rect(45, 31, 52, 13, ruby);
  rect(48, 31, 4, 13, coral);
  brassBand(38, 30, 71);
  for (const [x, y, w, h] of [[49,28,10,4],[59,23,11,5],[72,20,14,5],[86,22,10,5],[97,27,10,5],[54,31,3,5],[91,31,2,3]]) {
    oval(x, y, w, h, ice);
    oval(x, y - 1, w - 1, h - 1, snow);
  }
  rect(50, 39, 45, 12, wine);
  rect(51, 39, 43, 10, brass);
  rect(52, 39, 41, 9, gold);
  rect(53, 40, 39, 7, plum);
  rect(54, 41, 37, 5, shade);
  rect(54, 39, 14, 1, cream);
  for (const x of [47, 98]) {
    oval(x, 43, 2, 2, brass);
    rect(x - 1, 42, 2, 2, butter);
  }

  // Signal arm folds away when no draw has run.
  if (waiting) {
    rect(101, 45, 14, 5, plum);
    rect(102, 46, 12, 3, gold);
    rect(111, 45, 9, 12, plum);
    rect(112, 46, 7, 10, wine);
    rect(112, 46, 6, 7, ruby);
  } else {
    rect(101, 12, 5, 37, plum);
    rect(102, 13, 3, 34, brass);
    rect(102, 13, 2, 33, gold);
    rect(103, 11, 17, 13, plum);
    rect(104, 12, 15, 11, wine);
    rect(104, 12, 14, 9, ruby);
    rect(104, 12, 14, 1, coral);
    heart(111, 16, 2, cream);
    oval(103, 11, 2, 2, gold);
  }
  oval(103, 47, 4, 4, plum);
  oval(103, 47, 3, 3, brass);
  oval(102, 46, 2, 2, gold);
  dot(102, 46, cream);

  // A scarf-wearing robin keeping watch over the chute.
  const hop = round(max(0, sin(t * 2.5) - .83) * 12);
  ctx.save();
  ctx.translate(83, 12 - hop);
  rect(-2, 4, 1, 4 + hop, plum);
  rect(2, 4, 1, 4 + hop, plum);
  poly([[4,0],[11,-3],[9,2],[4,4]], plum);
  line(6,1,9,-1,brass);
  oval(0, 0, 8, 7, plum);
  oval(-2, -4, 6, 5, plum);
  oval(-2, -4, 5, 4, brass);
  oval(0, 0, 7, 6, brass);
  oval(-2, 1, 5, 5, cream);
  oval(-3, -1, 4, 4, coral);
  oval(3, 0, 3, 3, "#83414a");
  line(2, 0, 5, -1, butter);
  poly([[-10,-2],[-7,-4],[-7,-1]], gold);
  rect(-5, -5, 2, t % 4.1 > 3.95 ? 1 : 3, plum);
  if (t % 4.1 <= 3.95) dot(-5, -5, snow);
  rect(-7, 1, 10, 2, pine);
  rect(-6, 1, 6, 1, mint);
  rect(1, 2, 2, 5, pine);
  rect(1, 5, 2, 1, gold);
  ctx.restore();

  function note(x, y, body, edge) {
    rect(x, y, 21, 13, plum);
    rect(x + 1, y + 1, 19, 11, body);
    line(x + 1, y + 1, x + 10, y + 7, edge);
    line(x + 10, y + 7, x + 19, y + 1, edge);
    rect(x + 9, y + 6, 3, 3, ruby);
  }
  if (running) {
    // Clip in screen coordinates so the folded letters disappear inside the slot.
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 128, 46);
    ctx.clip();
    for (let i = 0; i < 2; i++) {
      const p = (t * .68 + i * .5) % 1;
      const x = round(60 - (1 - p) * (i ? 25 : 14) + 2 * sin(7 * p));
      const y = round(-13 + 61 * p);
      note(x, y, i ? ice : cream, i ? navy : brass);
      sparkle(x - 3, y - 1, 2, butter);
    }
    ctx.restore();
  }
  if (!ready) {
    note(42, 53 + round(sin(t * 3)), ice, navy);
    note(66, 54 + round(cos(t * 3)), cream, brass);
  }

  // Peppermint crook tucked behind the parcels.
  for (const [color, r] of [[plum,4],[cream,3]]) {
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI * i / 16;
      oval(113 + round(7*cos(a)), 63 - round(7*sin(a)), r, r, color);
    }
    for (let j = 0; j < 26; j++) oval(106 - round(j / 5), 63 + j, r, r, color);
  }
  for (let j = 0; j < 22; j += 6) {
    const x = 106 - round(j / 5);
    for (let k = 0; k < 3; k++) line(x - 3, 65 + j + k, x + 3, 62 + j + k, ruby);
  }
  for (let i = 0; i < 3; i++) {
    line(107+i,56,111+i,59,ruby);
    line(115+i,59,117+i,55,ruby);
    line(117,62+i,123,60+i,ruby);
  }

  // A loose string of coloured lights over the letter tray.
  for (let i = 0; i <= 64; i++) {
    const x = 40 + i, y = 49 + round(7 * sin(i * Math.PI / 64));
    dot(x, y, shade);
    if (i % 8 === 0) bulb(x, y + 2, i / 8);
  }

  function parcel(x, y, w, h, body, highlight, ribbon) {
    const cx = x + Math.floor(w / 2);
    for (const d of [-1,1]) {
      oval(cx + d * 4, y - 3, 4, 3, plum);
      oval(cx + d * 4, y - 3, 3, 2, ribbon);
      line(cx + d * 4, y - 3, cx + d * 2, y - 2, brass);
    }
    rect(x, y, w, h, plum);
    rect(x+1, y+1, w-2, h-3, body);
    rect(x+2, y+6, w-7, h-9, highlight);
    rect(x-1, y, w+2, 5, plum);
    rect(x, y+1, w, 3, highlight);
    rect(cx-2, y-2, 5, h, ribbon);
    rect(cx-1, y-2, 1, h-2, cream);
    rect(x+1,y+1,4,1,cream);
  }
  parcel(23, 72, 21, 23, navy, blue, gold);
  parcel(9, 81, 23, 18, pine, mint, gold);
  parcel(91, 75, 19, 22, wine, ruby, butter);
  parcel(103, 83, 18, 16, teal, frost, coral);

  // The front envelope. Fold passes through edge-on before the insert slides up.
  const y = 59 - round(opening * 13) + (ready ? 0 : 4) + round(1.3*sin(t*2.1));
  const fold = round(20 * cos(Math.PI * min(1, opening * 1.8)));
  const insert = round(max(0, opening - .5) * 25);
  oval(61, 97, 30 - round(opening * 6), 3, navy);
  ctx.save();
  ctx.translate(30, y);
  rect(0, 0, 62, 37, plum);
  rect(1, 1, 60, 35, brass);
  if (fold < 0) {
    poly([[0,1],[31,fold],[61,1]], plum);
    poly([[2,1],[31,fold+2],[59,1]], butter);
    poly([[5,2],[31,fold+5],[56,2]], "#e7985d");
    rect(5, -insert, 52, 27, brass);
    rect(6, 1-insert, 50, 25, snow);
    rect(9, 3-insert, 44, 1, gold);
    heart(31, 9-insert, 3, ruby);
    for (const x of [12, 39]) {
      rect(x, 8-insert, 11, 1, blue);
      rect(x, 11-insert, 7, 1, blue);
    }
  }
  for (const [a,b] of [[1,32],[60,29]]) {
    poly([[a,1],[b,21],[a,35]], brass);
    poly([[a,3],[b,23],[a,35]], cream);
  }
  poly([[1,34],[31,15],[60,34]], brass);
  poly([[2,35],[31,17],[59,35]], butter);
  poly([[4,34],[31,18],[57,34]], cream);
  if (fold >= 0) {
    poly([[1,1],[31,fold+3],[60,1]], brass);
    poly([[1,1],[31,fold+1],[60,1]], butter);
    poly([[3,1],[31,fold-1],[58,1]], snow);
  }
  for (let x = 4; x < 56; x += 7) {
    const color = x % 2 ? navy : ruby;
    for (const row of fold < 0 ? [32] : [2,32]) {
      line(x, row+1, x+3, row+1, color);
      line(x+1, row, x+4, row, color);
    }
  }
  if (fold > 5 && ready) {
    oval(31, fold+1, 9, 8, brass);
    oval(31, fold, 9, 8, wine);
    oval(31, fold-1, 8, 7, coral);
    oval(31, fold, 7, 7, ruby);
    oval(31, fold, 6, 6, wine);
    oval(31, fold+1, 6, 5, ruby);
    heart(31, fold-1, 2, cream);
    rect(26,fold-6,3,1,butter);
  } else if (!ready) {
    rect(23, 24, 16, 1, brass);
    rect(26, 27, 10, 1, brass);
  }
  ctx.restore();

  for (const [x, ry, w] of [[10,98,6],[26,99,8],[93,98,8],[112,99,10],[119,96,5]]) {
    oval(x, ry, w, 2, ice);
    oval(x, ry-1, w-1, 1, snow);
  }
  for (const [x, ry, phase] of [[9,43,0],[42,12,2],[116,35,4],[35,101,1],[88,99,3],[96,63,5]]) {
    sparkle(x, ry, 2 + round(1.5 * sin(t * 3 + phase)), phase % 2 ? gold : frost);
  }
  if (opening > .6) {
    for (let i = 0; i < 3; i++) {
      const p = (i / 3 + t * .47) % 1;
      const x = 55 + round(sin(p * 6.28) * 11), hy = 29 - round(p * 23);
      heart(x, hy, p > .8 ? 1 : 2, wine);
      heart(x, hy-1, p > .8 ? 1 : 2, i === 1 ? coral : ruby);
      dot(x-1, hy-2, cream);
    }
  }
}

export default function GiftMailbox({ state = "waiting" }) {
  const canvas = useRef(null);
  const opening = useRef(state === "open" ? 1 : 0);
  useEffect(() => {
    const target = state === "open" ? 1 : 0;
    const el = canvas.current;
    const ctx = el.getContext("2d");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame, previous = 0, visible = true;
    function draw(now) {
      const dt = min(100, now - previous);
      if (!previous || dt >= 60) {
        previous = now;
        const step = motion.matches ? 1 : dt / 650;
        opening.current += max(-step, min(step, target - opening.current));
        paint(ctx, state, motion.matches ? 0 : now / 1000, opening.current);
      }
      if (visible && !motion.matches) frame = requestAnimationFrame(draw);
    }
    function resume() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (visible) draw(performance.now());
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    });
    observer.observe(el);
    motion.addEventListener("change", resume);
    resume();
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", resume);
      cancelAnimationFrame(frame);
    };
  }, [state]);
  return <canvas ref={canvas} width={128} height={110} aria-hidden="true"
    style={{ width: "100%", height: "auto", display: "block", imageRendering: "pixelated" }} />;
}
