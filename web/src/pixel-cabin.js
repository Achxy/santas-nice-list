import { ink } from "./pixels.js";

const plum = "#321830", dark = "#201832", gold = "#ffc24a", cream = "#fff4cf";
const timber = "#733738", oak = "#ae5940", edge = "#db8051";
const red = "#e33738", wine = "#9e1c3b", pine = "#12705a", mint = "#4dbc87";

// Reproducible knots, frost and stars, even if the backing canvas is rebuilt.
function grain() {
  let state = 791;
  return (limit) => {
    state = (state * 16807) % 2147483647;
    return state % limit;
  };
}

function night({ rect, dot, oval, line, poly }, rand) {
  for (const [y, color] of [[10, "#1b214e"], [23, "#272c67"], [32, "#374488"], [40, "#465aa2"], [47, "#697ac1"], [55, "#9798d6"]]) {
    rect(9, y, 73, 73 - y, color);
  }
  // Moonrise and a ragged little bank of clouds.
  oval(28, 26, 13, 13, "#323b7c");
  oval(28, 26, 10, 10, "#495995");
  oval(28, 26, 8, 8, "#ffe0a0");
  oval(27, 25, 7, 7, cream);
  oval(30, 29, 2, 1, "#ffe0a0");
  dot(24, 24, "#ffe0a0");
  for (let i = 0; i < 34; i++) dot(10 + rand(70), 12 + rand(33), i % 3 ? "#8aa8de" : "#fff4cf");
  for (const [x, y] of [[10, 32], [31, 36], [54, 29], [63, 40]]) {
    rect(x, y, 13, 1, "#7484c6");
    rect(x + 4, y - 1, 6, 1, "#7484c6");
    rect(x + 11, y + 2, 5, 1, "#778ad1");
  }
  poly([[9, 53], [24, 41], [33, 48], [55, 34], [76, 51], [81, 44], [81, 72], [9, 72]], "#434984");
  poly([[41, 43], [55, 34], [66, 43], [56, 39], [53, 41], [53, 38]], "#b2c9eb");
  for (let x = 10; x < 79; x += 3) {
    const top = 49 + rand(7);
    poly([[x, top], [x - 3, 59], [x + 3, 59]], "#253b69");
  }
  rect(9, 59, 73, 13, "#90b5de");
  for (const [x, y] of [[26, 53], [39, 51], [55, 56]]) {
    rect(x - 5, y, 11, 9, "#763e50");
    rect(x + 2, y - 5, 2, 5, "#623445");
    poly([[x - 7, y + 2], [x, y - 5], [x + 7, y + 2]], "#302749");
    for (const d of [-1, 1]) {
      line(x, y - 6, x + d * 7, y + 1, "#e1f1ff");
      line(x, y - 5, x + d * 7, y + 2, "#a7caef");
      rect(x + 2 * d - 1, y + 3, 2, 3, gold);
      dot(x + 2 * d - 1, y + 3, cream);
    }
  }
  oval(50, 68, 29, 4, "#c3daf3");
  oval(22, 68, 16, 3, "#a9cbeb");
  for (const [x, top, tiers] of [[21, 36, 5], [68, 32, 6], [76, 22, 8], [13, 27, 8]]) {
    for (let n = tiers; n >= 1; n--) {
      const h = top + n * 5, r = Math.min(n + 1, 7);
      poly([[x, h - 8], [x - r, h], [x, h - 2], [x + r, h]], "#132c53");
      line(x - r + 1, h - 2, x, h - 7, "#367391");
      line(x, h - 7, x + r - 1, h - 2, "#244a6a");
      line(x - r, h - 2, x - 1, h - 4, "#d2ecfa");
      line(x, h - 5, x + r - 1, h - 2, "#8db7e7");
      dot(x - r + 2, h - 1, "#a0c9da");
    }
  }
  for (const [x, y] of [[11, 14], [57, 17], [49, 51]]) {
    line(x, y + 8, x + 8, y, "#c1f5ff23");
    line(x, y + 9, x + 8, y + 1, "#c1f5ff23");
    line(x + 1, y + 12, x + 9, y + 4, "#c1f5ff23");
  }
  // Recessed sash with snowy bottom edge.
  for (const x of [4, 43, 81]) {
    rect(x, 9, 6, 64, plum);
    rect(x + 1, 9, 3, 64, timber);
    rect(x + 1, 9, 1, 64, oak);
    rect(x + 4, 9, 1, 64, "#493152");
  }
  for (const [j, c] of [plum, oak, timber, plum].entries()) rect(8, 44 + j, 75, 1, c);
  for (let i = 10; i < 81; i++) {
    if (i >= 43 && i < 49) continue;
    rect(i, 69 - rand(3), 1, 4, "#bcdaf5");
    dot(i, 70, "#80a8cf");
  }
  rect(2, 71, 88, 9, plum);
  rect(2, 71, 88, 2, edge);
  rect(4, 73, 84, 4, timber);
  rect(4, 73, 84, 1, oak);
  rect(10, 78, 70, 1, "#592841");
  for (const x of [7, 76]) {
    line(x, 71, x + 6, 71, "#793632");
    rect(x, 69, 6, 2, "#ad4b3a");
    rect(x - 1, 68, 8, 1, gold);
    for (let i = -1; i <= 1; i++) {
      line(x + 2, 67, x + 2 + 4 * i, 62 + Math.abs(i), "#0c4645");
      line(x + 3, 67, x + 3 + 4 * i, 61 + Math.abs(i), pine);
    }
    rect(x + 1, 64, 2, 2, red);
    dot(x + 4, 65, red);
  }
}

function bow({ rect, line, poly }, x, y) {
  for (const d of [-1, 1]) {
    poly([[x, y], [x + d * 6, y - 4], [x + d * 8, y - 3], [x + d * 8, y + 2], [x + d * 6, y + 3]], wine);
    poly([[x + d * 2, y], [x + d * 6, y - 3], [x + d * 7, y - 2], [x + d * 6, y]], red);
    line(x + d * 4, y - 2, x + d * 6, y - 3, "#ff9671");
    line(x + d, y + 1, x + d * 5, y + 6, wine);
    line(x, y + 1, x + d * 4, y + 6, red);
  }
  rect(x - 1, y - 1, 3, 4, red);
  rect(x - 1, y - 1, 2, 2, gold);
}

function present(p, x, y, w, h, color, ribbon) {
  const { rect, line, dot } = p;
  const mid = x + Math.floor(w / 2);
  rect(x, y - h, w, h, plum);
  rect(x + 1, y - h, w - 2, h - 1, color);
  rect(x + w - 4, y - h, 3, h - 1, "#37142b55");
  rect(x, y - h + 2, w, 2, "#42163066");
  for (let j = y - h + 5; j < y - 1; j += 3) {
    for (let i = x + 2 + j % 2; i < x + w - 2; i += 4) dot(i, j, "#fff4cf60");
  }
  rect(x - 1, y - h, w + 2, 2, color);
  rect(mid - 1, y - h, 3, h - 1, ribbon);
  for (const d of [-1, 1]) {
    line(mid, y - h, mid + 3 * d, y - h - 3, ribbon);
    rect(mid + d * 3, y - h - 2, 1, 2, ribbon);
  }
}

function toyShelf(p, rand) {
  const { rect, dot, oval, line, poly } = p;
  rect(185, 5, 103, 150, plum);
  for (let x = 189; x < 284; x += 8) rect(x, 8, 7, 140, "#492137");
  for (const x of [185, 282]) {
    rect(x, 9, 6, 128, timber);
    rect(x + 1, 9, 1, 128, oak);
  }
  function books(x, y, n) {
    const backs = ["#91314b", "#626093", "#226061", "#bc6537"];
    for (let i = 0; i < n; i++) {
      const h = 11 + rand(8), w = 4 + rand(3);
      rect(x, y - h, w, h, backs[i % backs.length]);
      line(x, y - h, x, y - 1, "#ffd08d66");
      rect(x + 1, y - h + 2, w - 2, 1, gold);
      rect(x + 1, y - 3, w - 2, 1, edge);
      dot(x + 2, y - 6, cream);
      x += w + 1;
    }
  }
  // A brass-and-cherry steam train, a wagon full of parcels, and a caboose.
  books(193, 36, 3);
  present(p, 216, 36, 12, 11, pine, gold);
  for (const x of [235, 254, 272]) {
    for (const dx of [-5, 4]) {
      oval(x + dx, 33, 3, 3, dark);
      oval(x + dx, 33, 2, 2, oak);
      dot(x + dx, 33, gold);
    }
    rect(x - 9, 30, 18, 2, "#cb7845");
  }
  rect(228, 24, 10, 6, red);
  rect(237, 20, 8, 10, wine);
  rect(238, 21, 5, 5, "#fc9945");
  rect(239, 21, 3, 4, cream);
  rect(236, 18, 10, 2, pine);
  rect(230, 21, 3, 4, "#69494b");
  rect(229, 20, 5, 2, gold);
  rect(226, 26, 3, 3, gold);
  line(229, 28, 226, 31, red);
  present(p, 248, 29, 7, 7, red, gold);
  present(p, 255, 29, 6, 5, "#4878ae", mint);
  rect(247, 26, 15, 4, pine);
  rect(246, 25, 17, 1, mint);
  rect(266, 22, 13, 8, red);
  rect(265, 20, 15, 2, wine);
  for (const x of [267, 271, 275]) rect(x, 23, 3, 4, "#fff19a");

  // Striped candy canes in a cobalt pot, an iced gingerbread house and old books.
  for (const x of [194, 199, 204]) {
    const y = 46 + rand(4);
    rect(x, y, 2, 11, cream);
    rect(x, y, 4, 2, cream);
    rect(x + 3, y + 1, 2, 3, cream);
    for (let i = y; i < 57; i += 3) line(x, i + 1, x + 1, i, red);
  }
  rect(193, 56, 15, 9, "#385589");
  rect(192, 55, 17, 2, "#6599b4");
  rect(195, 58, 2, 5, "#6da2bc");
  rect(193, 62, 15, 1, gold);
  books(211, 65, 4);
  rect(240, 53, 16, 12, oak);
  rect(252, 45, 3, 9, wine);
  poly([[237, 55], [247, 44], [258, 55]], timber);
  for (const d of [-1, 1]) {
    line(247, 44, 247 + d * 11, 55, cream);
    line(247, 45, 247 + d * 10, 55, "#f1bf95");
    rect(247 + d * 5 - 1, 56, 3, 4, gold);
  }
  oval(247, 51, 2, 2, gold);
  rect(245, 58, 5, 7, wine);
  dot(248, 61, cream);
  present(p, 262, 65, 17, 14, wine, gold);
  present(p, 194, 94, 21, 16, "#9e1c3b", "#e1a445");
  present(p, 218, 94, 24, 20, pine, red);
  books(247, 94, 5);
  for (const y of [36, 65, 94, 123]) {
    rect(183, y, 105, 7, plum);
    rect(183, y, 105, 1, edge);
    rect(184, y + 1, 104, 2, oak);
    rect(185, y + 3, 103, 2, timber);
    for (const x of [188, 284]) dot(x, y + 2, gold);
  }
}

const sway = (x) => Math.round(9 * Math.abs(Math.sin(x * Math.PI / 96)));
const lights = Array.from({ length: 24 }, (_, i) => {
  const x = 6 + i * 12;
  return { x, y: sway(x) + 7 + i % 2, color: [gold, "#ff464b", "#47e0a2", "#67c8ff", "#ff9d37"][i % 5] };
});

function garland(p, rand) {
  const { rect, dot, line, oval } = p;
  for (let x = -4; x < 293; x++) {
    const y = sway(x);
    rect(x, 0, 1, y + 3, "#0f2936");
  }
  for (let x = -4; x < 293; x += 5) {
    const y = sway(x);
    const d = x % 96 < 48 ? 1 : -1;
    for (let i = 0; i < 6; i++) {
      const v = y - rand(11);
      line(x - 4 * d, v, x + 6 * d, v + 5, "#135240");
      line(x - 2 * d, v + 2, x + d, v + 5, pine);
      line(x + d, v + 1, x + 4 * d, v + 4, i % 2 ? "#347d56" : "#318866");
    }
    if (x % 15 === 1) {
      oval(x, y, 2, 2, wine);
      rect(x - 1, y - 1, 2, 2, red);
      dot(x, y - 1, "#ffb77e");
      dot(x + 2, y + 2, red);
    }
  }
  for (let x = 0; x < 288; x++) {
    const y = sway(x);
    dot(x, y + 2, plum);
    dot(x, y + 3, "#251628");
    if (x % 4 === 0) dot(x, y + 2, "#7a6561");
  }
  for (const { x, y, color } of lights) {
    line(x, sway(x) + 3, x, y, plum);
    rect(x - 1, y - 3, 3, 2, plum);
    rect(x - 1, y - 2, 2, 1, oak);
    oval(x, y + 1, 2, 3, "#251528");
    oval(x, y + 1, 1, 2, color);
    dot(x, y, cream);
  }
  for (const x of [96, 192]) bow(p, x, 5);
}

export function drawCabin(ctx) {
  const p = ink(ctx);
  const { rect, dot, line, oval } = p, rand = grain();
  rect(0, 0, 288, 158, plum);
  for (let y = 0; y < 158; y += 12) {
    rect(0, y, 288, 11, y % 24 ? "#713539" : "#662d37");
    rect(0, y, 288, 1, "#994738");
    rect(0, y + 9, 288, 2, "#4c2133");
    for (let x = -6; x < 288; x += 26) {
      rect(x + rand(8), y + 2 + rand(6), 7 + rand(20), 1, "#522032");
      rect(x + rand(7), y + 2 + rand(6), 4 + rand(13), 1, "#883f3b");
      if (rand(4) === 0) {
        oval(x, y + 6, 4, 1, "#4c2133");
        line(x - 1, y + 6, x + 2, y + 6, timber);
      }
    }
  }
  night(p, rand);
  toyShelf(p, rand);
  for (const x of [88, 177]) {
    rect(x, 0, 8, 150, plum);
    rect(x + 1, 0, 5, 150, timber);
    rect(x + 2, 0, 1, 150, oak);
    for (let y = 11; y < 153; y += 32) rect(x + 3, y, 2, 2, plum);
  }
  // Wreath behind Santa's cap.
  for (let n = 0; n < 68; n++) {
    const a = Math.PI * n / 34;
    const x = Math.round(137 + 28 * Math.cos(a)), y = Math.round(43 + 28 * Math.sin(a));
    oval(x, y, 6, 6, "#133337");
  }
  for (let n = 0; n < 112; n++) {
    const a = Math.PI * n / 56;
    const x = Math.round(137 + 28 * Math.cos(a)), y = Math.round(42 + 28 * Math.sin(a));
    oval(x, y, 4, 4, "#1a5946");
    for (let j = 0; j < 9; j++) {
      const r = rand(14) - 7;
      line(x, y, x + r * Math.cos(a) + 3 * Math.sin(a), y + r * Math.sin(a) - 3 * Math.cos(a),
        ["#238565", "#157059", "#0f443a"][j % 3]);
    }
  }
  for (let n = 0; n < 28; n++) {
    const a = Math.PI * n / 14, r = 28 + 3 * Math.cos(a * 7);
    const x = Math.round(137 + r * Math.cos(a)), y = Math.round(42 + r * Math.sin(a));
    oval(x, y, 2, 2, n % 2 ? wine : oak);
    rect(x - 1, y - 1, 3, 2, n % 2 ? red : gold);
    dot(x - 1, y - 1, n % 2 ? "#ff9c65" : cream);
  }
  bow(p, 137, 15);
  for (const x of [92, 181]) {
    oval(x, 29, 18, 22, "#ff964812");
    oval(x, 29, 13, 16, "#ff96481a");
    line(x, 0, x, 21, dark);
    oval(x, 29, 8, 11, "#ffaa3e29");
    rect(x - 5, 22, 11, 15, dark);
    rect(x - 4, 23, 9, 11, oak);
    rect(x - 3, 24, 7, 10, "#ff8039");
    rect(x - 2, 25, 5, 8, gold);
    rect(x - 6, 21, 13, 2, plum);
    rect(x - 3, 19, 7, 2, plum);
    rect(x - 1, 18, 3, 1, gold);
    rect(x - 5, 35, 11, 1, edge);
    dot(x, 37, gold);
  }
  present(p, 1, 131, 27, 25, pine, gold);
  present(p, 7, 106, 13, 12, wine, gold);
  present(p, 29, 132, 32, 18, wine, edge);
  present(p, 197, 123, 30, 16, "#824067", "#db8051");
  present(p, 256, 123, 22, 20, "#994439", gold);
  // A little pond yacht tucked in among the parcels.
  p.poly([[230, 117], [254, 117], [249, 122], [234, 122]], "#8a3844");
  rect(230, 117, 25, 1, "#e39a50");
  rect(241, 100, 1, 17, "#bc794a");
  p.poly([[240, 104], [240, 115], [231, 115]], "#dca26b");
  p.poly([[243, 102], [243, 115], [252, 115]], "#e8c591");
  p.poly([[241, 100], [247, 101], [241, 102]], red);
  garland(p, rand);
}

export function animateCabin(ctx, { time, reduced }) {
  const { dot, oval, line } = ink(ctx);
  const t = reduced ? 0 : time;
  for (const [i, { x, y, color }] of lights.entries()) {
    const bright = Math.sin(t * 2.5 - i * 1.7) > -.2;
    oval(x, y + 1, bright ? 6 : 4, bright ? 6 : 4, color + (bright ? "25" : "17"));
    if (bright) line(x, y, x, y + 2, cream);
  }
  for (const x of [92, 181]) {
    const flicker = Math.round(Math.sin(t * 8 + x));
    oval(x, 29, 14 + flicker, 16 + flicker, "#ffaf380e");
    oval(x, 30, 2, 3, cream);
    line(x, 30, x + flicker, 25 + flicker, cream);
  }
  for (let i = 0; i < 36; i++) {
    const x = Math.round(12 + (i * 29 % 66) + 2 * Math.sin(t + i));
    const y = 19 + Math.floor((i * 37 + t * (3 + i % 4)) % 50);
    if ((x < 43 || x > 48) && (y < 44 || y > 47) && (y < 61 || (x > 13 && x < 74))) {
      dot(x, y, i % 3 ? "#d9eeff" : "#a6bce3");
    }
  }
}
