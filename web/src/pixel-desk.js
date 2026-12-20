import { ink } from "./pixels.js";
const plum = "#321830",
  orange = "#e38a44",
  gold = "#ffcb64",
  red = "#bb2335",
  cream = "#fff4cf",
  pine = "#12705a";

export function drawDesk(ctx) {
  const { rect, line, dot, oval } = ink(ctx);
  rect(0, 132, 288, 26, plum);
  rect(0, 133, 288, 22, "#a85035");
  rect(0, 133, 288, 2, "#e08b48");
  for (let i = 0; i < 59; i++) {
    const x = (i * 113) % 288,
      y = 136 + ((i * 31) % 14);
    rect(x, y, 3 + ((i * 13) % 24), 1, i % 2 ? "#80323a" : "#cc6b37");
  }
  rect(0, 150, 288, 2, orange);
  rect(0, 153, 288, 5, "#683035");
  for (let x = 6; x < 288; x += 23) {
    rect(x, 154, 2, 2, plum);
    dot(x, 154, gold);
  }
  // Oak easel and the snow-white writing surface under the real ink layer.
  rect(196, 112, 89, 32, plum);
  rect(198, 113, 85, 29, orange);
  rect(199, 114, 83, 27, gold);
  rect(200, 115, 81, 25, "#793b39");
  rect(201, 116, 79, 23, "#f0dac2");
  rect(202, 117, 78, 22, "#fff9de");
  for (const x of [203, 277]) {
    oval(x, 118, 2, 2, plum);
    oval(x, 118, 2, 1, x === 203 ? red : pine);
    dot(x - 1, 117, cream);
  }
  rect(220, 140, 32, 2, plum);
  rect(221, 140, 28, 1, red);
  // A little saucer and shortbread chips.
  oval(20, 144, 18, 4, plum);
  oval(20, 143, 17, 3, "#b6acbe");
  oval(20, 142, 16, 3, cream);
  for (const [x, y] of [
    [13, 141],
    [23, 141],
    [19, 137],
  ]) {
    oval(x, y, 7, 3, "#762e29");
    oval(x, y - 1, 7, 3, orange);
    oval(x, y - 2, 6, 2, gold);
    for (const i of [-4, 0, 3]) rect(x + i, y - 3 + (i % 2), 2, 2, "#6f3131");
  }
}

export function drawProp(ctx, { step, time }) {
  const { rect, oval, line, dot } = ink(ctx);
  if (step === 2 || step === 3) {
    rect(52, 112, 42, 31, plum);
    rect(53, 113, 40, 29, "#9ba6b7");
    rect(54, 114, 38, 27, "#3d455f");
    rect(54, 115, 38, 1, "#66728a");
    rect(49, 141, 49, 4, plum);
    rect(50, 141, 47, 2, "#b7cacf");
    rect(67, 141, 12, 1, "#63718a");
    dot(91, 142, "#78ff98");
  } else if (step === 4) {
    rect(55, 118, 34, 27, plum);
    rect(57, 120, 30, 23, red);
    rect(57, 121, 4, 21, "#ff6752");
    rect(53, 115, 38, 8, plum);
    rect(54, 116, 36, 5, "#ff533d");
    for (const x of [64, 79]) {
      oval(x, 111, 7, 5, plum);
      oval(x, 111, 6, 4, gold);
      oval(x, 111, 3, 2, red);
    }
    rect(68, 111, 8, 32, orange);
    rect(70, 111, 4, 32, gold);
    rect(70, 116, 4, 1, cream);
  } else {
    // Hot chocolate with a candy cane and a couple of wisps of steam.
    oval(77, 135, 9, 7, plum);
    oval(77, 135, 7, 5, red);
    oval(77, 135, 5, 3, "#ac5137");
    rect(52, 125, 24, 19, plum);
    rect(53, 126, 22, 17, red);
    rect(54, 128, 3, 14, "#ff6648");
    oval(64, 125, 12, 4, plum);
    oval(64, 125, 11, 3, cream);
    oval(64, 125, 9, 2, "#66302e");
    rect(61, 123, 4, 2, cream);
    rect(65, 125, 3, 2, cream);
    for (let i = 0; i < 15; i++)
      rect(69 + Math.floor(i / 3), 124 - i, 3, 1, i % 4 < 2 ? red : cream);
    rect(74, 109, 6, 3, cream);
    rect(77, 109, 2, 3, red);
    rect(79, 111, 2, 3, red);
    line(60, 132, 68, 138, cream);
    line(68, 132, 60, 138, cream);
    line(64, 130, 64, 140, cream);
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 12; i++) {
        const dy = (i + Math.floor(time * 7)) % 14;
        if (dy < 11)
          dot(
            59 + 6 * j + Math.round(1.5 * Math.sin(i * 0.55 + j)),
            119 - dy,
            "#ffefccbc",
          );
      }
  }
}

export function drawList(ctx, { ticks, target, blocked }) {
  const { rect, line, dot } = ink(ctx);
  rect(94, 107, 77, 38, plum);
  rect(95, 108, 75, 36, "#813939");
  rect(96, 108, 73, 35, orange);
  rect(97, 109, 71, 32, gold);
  rect(98, 110, 69, 31, cream);
  rect(99, 111, 67, 1, "#fffef5");
  rect(123, 106, 19, 6, plum);
  rect(124, 107, 17, 4, orange);
  rect(126, 107, 13, 2, gold);
  rect(130, 106, 5, 1, cream);
  for (const x of [101, 163]) {
    rect(x - 1, 112, 3, 1, red);
    rect(x, 111, 1, 3, red);
  }
  const columns = Math.min(5, ticks.length);
  const rows = ticks.length > 5 ? 2 : 1;
  let position = { x: 132, y: 126 };
  ticks.forEach((done, i) => {
    const x = 132 + (2 * (i % columns) - (columns - 1)) * (columns > 3 ? 6 : 9);
    const y = rows === 1 ? 126 : 120 + 13 * Math.floor(i / columns);
    if (i === target) position = { x, y };
    const w = columns > 3 ? 5 : 7;
    rect(x - w, y - w, 2 * w + 1, 2 * w + 1, done ? "#144538" : "#b58567");
    rect(
      x - w + 1,
      y - w + 1,
      2 * w - 1,
      2 * w - 1,
      done ? "#dbf0b0" : "#fff9dc",
    );
    if (done) {
      for (let n = 0; n < 3; n++) {
        line(x - w + 2, y - 1 + n, x - 1, y + w - 4 + n, pine);
        line(x - 1, y + w - 4 + n, x + w, y - w + n, pine);
      }
    } else if (blocked) {
      for (let n = 0; n < 2; n++) {
        line(x - 3, y - 3 + n, x + 3, y + 3 + n, red);
        line(x - 3, y + 3 + n, x + 3, y - 3 + n, red);
      }
    }
    if (rows === 1) rect(x - w, y + 10, 2 * w + 1, 1, "#e6ba80");
  });
  return position;
}
