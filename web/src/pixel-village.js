import { ink } from "./pixels.js";

const navy = "#160f2a",
  plum = "#321830",
  wine = "#9e1c3b",
  cherry = "#e33738";
const cream = "#fff4cf",
  gold = "#ffc24a",
  amber = "#f58836",
  wood = "#84403d";
const frost = "#e3f6ff",
  snow = "#9fc6ee",
  blue = "#5171ac",
  ice = "#779dd6";
const pine = "#103550",
  deep = "#0d243f",
  fir = "#125051",
  mint = "#4dbc87";
const jewels = [cherry, gold, "#61e0c4", "#ff844d", "#b086ff"];
const chimneys = [
  [363, 56],
  [407, 44],
  [578, 47],
  [621, 60],
];
const treeX = 487;

function random() {
  let state = 124;
  return (n) => {
    state = (state * 48271) % 2147483647;
    return state % n;
  };
}

function glint(p, x, y, size, color) {
  p.line(x - size, y, x + size, y, color);
  p.line(x, y - size - 1, x, y + size + 1, color);
  p.dot(x, y, cream);
}

function halo(p, x, y, r, color) {
  p.oval(x, y, r, r, color + "12");
  p.oval(x, y, r * 0.68, r * 0.68, color + "1c");
  p.oval(x, y, r * 0.38, r * 0.38, color + "32");
}

function sky(p, rand) {
  const { rect, line, oval, dot, poly } = p;
  // The first band stays dark behind the exchange title.
  rect(0, 0, 660, 116, "#101630");
  for (const [y, c] of [
    [13, "#161e41"],
    [25, "#222e59"],
    [34, "#2d4676"],
    [45, "#3b608d"],
    [54, "#666fa8"],
    [60, "#a084b5"],
    [67, "#f2ab99"],
  ]) {
    rect(0, y, 660, 106 - y, c);
    for (let x = 1; x < 660; x += 2) dot(x, y - 1, c);
  }
  // Folded curtains of northern lights.
  for (let x = 180; x < 660; x++) {
    const bottom = Math.round(
      18 + 8 * Math.sin(x * 0.042) + 7 * Math.cos(x * 0.019),
    );
    const length = Math.round(10 + 6 * Math.sin(x * 0.08)) + rand(4);
    const glow = x < 490 ? "#3de6c5" : "#6dacf5";
    for (let k = 0; k < 4; k++)
      rect(
        x,
        bottom - length + (k * length) / 4,
        1,
        Math.max(1, length / 4),
        glow + ["0a", "13", "1b", "24"][k],
      );
    if (rand(4)) dot(x, bottom, glow + "30");
  }
  for (let i = 0; i < 214; i++)
    dot(rand(660), rand(67), ["#5673a3", "#93c0df", snow, cream][rand(4)]);
  const mx = 441,
    my = 20;
  halo(p, mx, my, 35, "#ffda86");
  oval(mx, my, 14, 14, "#f3ab69");
  oval(mx, my, 13, 13, "#ffdb8c");
  oval(mx - 1, my - 1, 12, 12, cream);
  for (const [x, y, r] of [
    [432, 15, 1],
    [442, 10, 2],
    [446, 26, 3],
    [434, 25, 1],
    [440, 28, 1],
    [448, 19, 1],
  ]) {
    oval(x, y, r, r * 0.66, "#ffe3ab");
  }
  for (const [x, y] of [
    [502, 31],
    [586, 20],
    [326, 36],
    [349, 26],
    [408, 31],
    [453, 8],
    [612, 34],
  ]) {
    const c = y < 25 ? "#7485bb80" : "#a1a6cd88";
    line(x - 10, y, x + 17, y, c);
    rect(x - 3, y - 1, 12, 1, c);
    line(x + 6, y + 2, x + 20, y + 2, c);
  }
  // Snowfields catch the last light on alternating faces of each peak.
  for (let x = -20; x < 689;) {
    const y = 35 + rand(20),
      w = 32 + rand(43),
      l = x - w,
      r = x + w;
    poly(
      [
        [l, 81],
        [x, y],
        [r, 81],
      ],
      "#31477a",
    );
    poly(
      [
        [l, 81],
        [x, y],
        [x + 5, y + 12],
        [x - 12, y + 27],
        [x - 8, y + 29],
        [x - 10, 81],
      ],
      "#537ab6",
    );
    poly(
      [
        [x - w * 0.42, y + (81 - y) * 0.42],
        [x, y],
        [x + w * 0.34, y + (81 - y) * 0.34],
        [x + 7, y + 8],
        [x + 8, y + 12],
        [x + 3, y + 7],
        [x - 2, y + 9],
        [x + 1, y + 4],
        [x - 8, y + 11],
        [x - 6, y + 7],
      ],
      "#99b5db",
    );
    line(x, y, x - 8, y + 5, "#d3def3");
    x += 42 + rand(28);
  }
  for (let j = 0; j < 2; j++) {
    const color = j ? "#1c395e" : "#2f5385";
    for (let x = 0; x < 660; x += 2) {
      const y = Math.round(
        59 + j * 11 + Math.cos(x * 0.056) * 5 + Math.sin(x * 0.104) * 3,
      );
      rect(x, y, 2, 35, color);
      const h = rand(10);
      line(x, y - h, x, y, color);
      if (h > 6) rect(x - 1, y - 4, 3, 4, color);
    }
  }
}

function firTree(p, x, y, h, near = false) {
  const { rect, line, poly } = p;
  const shade = near ? deep : "#1a3860",
    mid = near ? fir : "#245782",
    light = near ? "#317886" : "#4273a1";
  rect(x - 1, y - h, 3, h, shade);
  for (let i = 6; i >= 1; i--) {
    const v = Math.round(y - h + h * 0.144 * i),
      r = Math.round(h * (0.025 + 0.033 * i));
    const top = Math.round(v - h * 0.25);
    poly(
      [
        [x, top],
        [x - r, v],
        [x, v - 2],
        [x + r, v],
      ],
      shade,
    );
    poly(
      [
        [x, top],
        [x - r + 1, v - 2],
        [x - 2, v - 4],
        [x, v - 2],
      ],
      mid,
    );
    for (const d of [-1, 1]) {
      line(x, v - 7, x + d * r, v - 2, d < 0 ? light : mid);
      line(x + d * 2, v - 5, x + d * (r - 1), v - 3, d < 0 ? snow : ice);
      if (r > 4) {
        line(x, v - 8, x + d * (r - 2), v - 5, near ? frost : snow);
        line(x + d * r, v - 2, x + d * (r - 3), v - 4, d < 0 ? frost : snow);
        line(x + d * (r - 3), v - 3, x + d * (r - 3), v - 1, blue);
      }
    }
  }
  line(x, y - h - 2, x - 2, y - h + 3, snow);
}

function farTown(p, rand) {
  const { rect, line, poly, dot, oval } = p;
  for (let x = 8; x < 670; x += 13 + rand(9)) {
    const y = 65 + rand(15),
      w = 6 + rand(6);
    rect(x - w, y, 2 * w + 1, 23, "#32416b");
    poly(
      [
        [x - w - 2, y],
        [x, y - w + 2],
        [x + w + 2, y],
      ],
      "#573551",
    );
    line(x - w - 2, y - 1, x, y - w + 1, snow);
    line(x, y - w + 1, x + w + 2, y - 1, ice);
    for (let i = x - w + 2; i < x + w - 1; i += 4) {
      rect(i, y + 3, 2, 3, rand(4) ? gold : "#5a6083");
      dot(i, y + 4, cream);
    }
  }
  // Distant clock tower and weather vane.
  rect(516, 47, 16, 37, "#5d3651");
  rect(516, 49, 11, 35, "#914649");
  for (let x = 517; x < 531; x += 4) rect(x, 61, 2, 6, amber);
  poly(
    [
      [512, 48],
      [520, 36],
      [524, 23],
      [528, 36],
      [536, 48],
    ],
    "#193457",
  );
  line(523, 27, 520, 36, snow);
  line(520, 36, 512, 47, frost);
  line(524, 22, 524, 28, amber);
  line(524, 22, 529, 23, gold);
  oval(523, 54, 5, 5, plum);
  oval(523, 54, 4, 4, gold);
  oval(523, 54, 3, 3, cream);
  line(523, 54, 523, 51, plum);
  line(523, 54, 525, 55, plum);
  for (let x = 0; x < 660; x += 13 + rand(12)) firTree(p, x, 96, 21 + rand(23));
  rect(0, 86, 660, 30, blue);
  for (let x = 0; x < 660; x += 43) oval(x, 91 + rand(7), 51, 7, ice);
}

function windowPane(p, x, y, w, h) {
  const { rect, line, oval, dot } = p;
  rect(x - 2, y - 1, w + 4, h + 3, plum);
  rect(x - 1, y, w + 2, h, "#d97d4a");
  rect(x, y, w, h, amber);
  rect(x + 1, y + 1, w - 2, h - 2, gold);
  rect(x + 1, y + 1, w - 2, 3, cream);
  rect(x + Math.floor(w / 2), y, 1, h, wood);
  line(x, y + 4, x + w - 1, y + 4, wood);
  dot(x + 1, y + h - 2, cream);
  rect(x - 2, y + h, w + 4, 1, "#d19dc3");
  oval(x + w * 0.5, y + h, w * 0.5 + 1, 1, frost);
}

function chalet(p, x, y, w, h, wall, roof, rand) {
  const { rect, line, poly, dot, oval } = p;
  const eave = y - h,
    apex = eave - w + 2,
    side = Math.round(w * 0.95);
  rect(x - w - 1, eave, w * 2 + side + 2, h + 1, navy);
  rect(x - w, eave, w * 2, h, wall);
  rect(x + w, eave, side, h, "#582a43");
  poly(
    [
      [x - w, eave],
      [x, apex],
      [x + w, eave],
    ],
    wall,
  );
  for (let i = 1; i < h; i += 4) {
    line(x - w, eave + i, x + w + side - 1, eave + i, "#31193388");
    dot(x - w + 1, eave + i, amber);
    dot(x + w - 1, eave + i, amber);
  }
  rect(x - 5, y - 16, 11, 16, plum);
  oval(x, y - 16, 5, 5, plum);
  oval(x, y - 16, 3, 3, gold);
  rect(x - 3, y - 16, 7, 16, "#50313d");
  rect(x - 2, y - 15, 5, 6, amber);
  line(x, y - 16, x, y - 9, plum);
  line(x - 3, y - 13, x + 3, y - 13, plum);
  dot(x + 2, y - 6, gold);
  rect(x - 6, y - 2, 13, 2, ice);
  rect(x - 5, y - 3, 11, 1, frost);
  for (const d of [-1, 1]) {
    const l = x + d * (w - 6) - 3;
    windowPane(p, l, y - 16, 7, 10);
    halo(p, l + 3, y - 12, 9, gold);
    line(x + d * (w - 1), eave, x + d * (w - 1), y, plum);
  }
  if (side > 12) windowPane(p, x + w + 4, y - 15, 6, 8);
  oval(x, eave - 5, 5, 5, plum);
  oval(x, eave - 5, 4, 4, gold);
  line(x - 4, eave - 5, x + 4, eave - 5, wood);
  line(x, eave - 9, x, eave - 1, wood);
  dot(x - 2, eave - 7, cream);
  // Snow-capped slate roof, eaves and icicles.
  const right = x + w + 3;
  poly(
    [
      [x, apex - 2],
      [x + side, apex - 2],
      [right + side, eave + 2],
      [right, eave + 2],
    ],
    navy,
  );
  poly(
    [
      [x, apex - 2],
      [x + side, apex - 2],
      [right + side, eave],
      [right, eave],
    ],
    roof,
  );
  poly(
    [
      [x, apex - 2],
      [x + side, apex - 2],
      [right + side - 6, eave - 7],
      [right + 7, eave - 4],
      [right - 9, eave - 4],
    ],
    ice,
  );
  line(x, apex - 2, x + side, apex - 2, frost);
  line(x, apex - 1, x + side, apex - 1, snow);
  for (let i = 0; i < 7; i++) {
    const sx = x + rand(side),
      sy = apex + rand(7);
    line(sx + sy - apex, sy, sx + sy - apex + 3, sy + 3, snow);
  }
  for (const d of [-1, 1]) {
    for (let n = 3; n >= -3; n--) {
      const c = [frost, frost, snow, ice, navy, roof, plum][n + 3];
      line(x, apex + n, x + d * (w + 3), eave + n + 2, c);
    }
    for (let i = 3; i < w + 2; i += 4) {
      const a = x + d * i,
        b = apex + i + 3;
      dot(a, b, gold);
      if (i % 3 === 0) line(a, b + 1, a, b + rand(4) + 1, snow);
    }
  }
  // Bunting and tiny ornaments.
  for (let i = -w + 2; i < w; i++) {
    const j = eave + 2 + Math.round(2 * Math.cos(i * 0.38));
    rect(x + i, j, 1, 2, fir);
    if (i % 3 === 0) dot(x + i, j + 1, i % 2 ? gold : "#ff7161");
  }
  oval(x, eave + 5, 4, 4, pine);
  oval(x, eave + 5, 3, 3, "#198361");
  oval(x, eave + 5, 1, 1, wall);
  rect(x - 2, eave + 7, 5, 2, cherry);
  dot(x, eave + 7, gold);
}

function lamppost(p, x, y) {
  const { rect, oval, line, dot } = p;
  rect(x - 1, y - 21, 3, 21, navy);
  line(x, y - 16, x, y - 5, "#80504c");
  rect(x - 3, y - 3, 7, 3, navy);
  oval(x, y, 5, 1, ice);
  rect(x - 4, y - 26, 9, 10, navy);
  rect(x - 3, y - 25, 7, 7, amber);
  rect(x - 2, y - 25, 5, 7, gold);
  rect(x - 1, y - 24, 3, 5, cream);
  rect(x - 5, y - 27, 11, 2, navy);
  oval(x, y - 27, 4, 2, frost);
  dot(x, y - 30, gold);
  rect(x - 4, y - 15, 9, 2, fir);
  rect(x - 2, y - 15, 5, 2, cherry);
  halo(p, x, y - 22, 13, gold);
  oval(x, y, 10, 2, "#ffe5ab47");
}

function firLights() {
  const points = [];
  for (let row = 0; row < 6; row++) {
    const radius = 4 + 4 * row;
    for (let i = -radius; i <= radius; i += 5) {
      const x = treeX + i;
      const y = 33 + row * 10 + Math.round(Math.cos(i * 0.18 + row) * 2);
      points.push([x, y, jewels[points.length % jewels.length]]);
    }
  }
  return points;
}
const bulbs = firLights();

function decoratedTree(p, rand) {
  const { rect, line, oval, dot, poly } = p;
  const x = treeX;
  rect(x - 4, 78, 9, 21, plum);
  poly(
    [
      [x, 16],
      [x - 6, 29],
      [x + 6, 29],
    ],
    fir,
  );
  line(x, 18, x - 4, 27, mint);
  line(x - 3, 27, x, 25, snow);
  for (let n = 6; n > 0; n--) {
    const y = 33 + 10 * n,
      w = 5 + n * 4;
    poly(
      [
        [x, y - 24],
        [x - w, y],
        [x - w + 7, y - 1],
        [x, y + 2],
        [x + w - 5, y - 1],
        [x + w, y],
      ],
      deep,
    );
    poly(
      [
        [x, y - 27],
        [x - w, y - 3],
        [x, y - 1],
        [x + w, y - 3],
      ],
      fir,
    );
    for (let j = -w + 2; j < w; j += 2) {
      const y0 = y - 9 - Math.round(11 * (1 - Math.abs(j / w))) + rand(5);
      const d = Math.sign(j);
      for (let k = 0; k < 4; k++) {
        const yy = y0 + k * 3;
        if (yy > y - 5) break;
        line(x + j - d * 3, yy, x + j, yy + 5, rand(2) ? "#137259" : "#143f45");
        line(
          x + j - d * 4,
          yy + 1,
          x + j - 1,
          yy + 4,
          rand(3) ? "#228568" : "#316477",
        );
      }
    }
    for (let j = -w; j < w; j += 6) {
      const h = y - 5 + rand(4);
      line(x + j, h, x + j + 3, h - 2, ice);
      line(x + j + 2, h - 2, x + j + 5, h - 1, snow);
      if (rand(3) === 1) line(x + j + 1, h - 2, x + j + 4, h - 3, frost);
    }
    for (let j = 1 - w; j < w; j++) {
      const b = y - 10 + Math.round(2 * Math.cos(j * 0.18 + n - 1));
      if (Math.abs(j) < w - 4) dot(x + j, b, "#cf8e40");
    }
    for (let j = 5 - w; j < w; j += 11) {
      const h = y - 5 + rand(4);
      oval(x + j, h, 2, 2, plum);
      oval(x + j, h - 1, 2, 2, n % 2 === 0 ? wine : "#ad4b29");
      rect(x + j - 1, h - 2, 3, 2, n % 2 === 0 ? cherry : gold);
      dot(x + j - 1, h - 2, cream);
    }
  }
  for (const [x, y, c] of bulbs) {
    oval(x, y, 2, 2, c + "68");
    oval(x, y, 1, 1, c);
    dot(x, y, cream);
  }
  halo(p, x, 14, 16, gold);
  poly(
    [
      [x, 6],
      [x + 2, 12],
      [x + 8, 12],
      [x + 3, 16],
      [x + 5, 22],
      [x, 18],
      [x - 5, 22],
      [x - 3, 16],
      [x - 8, 12],
      [x - 2, 12],
    ],
    amber,
  );
  poly(
    [
      [x, 7],
      [x + 1, 13],
      [x + 7, 13],
      [x + 2, 15],
      [x + 4, 20],
      [x, 17],
      [x - 4, 20],
      [x - 2, 15],
      [x - 7, 13],
      [x - 1, 13],
    ],
    gold,
  );
  glint(p, x, 14, 2, cream);
}

function gift(p, x, y, w, h, c, ribbon) {
  const mid = x + Math.floor(w / 2);
  p.rect(x, y - h, w, h, plum);
  p.rect(x + 1, y - h, w - 2, h - 1, c);
  p.rect(x, y - h + 2, w, 1, "#42143780");
  p.rect(mid - 1, y - h, 2, h - 1, ribbon);
  p.rect(mid - 3, y - h - 2, 2, 2, ribbon);
  p.rect(mid, y - h - 2, 2, 2, ribbon);
}

function fence(p, x, y, count) {
  p.rect(x, y - 7, count * 11, 3, wood);
  p.rect(x, y - 8, count * 11, 1, snow);
  p.rect(x, y - 3, count * 11, 2, plum);
  for (let i = 0; i <= count; i++) {
    const px = x + i * 11;
    p.rect(px - 1, y - 10, 4, 12, plum);
    p.rect(px - 1, y - 10, 2, 10, wood);
    p.oval(px, y - 10, 3, 1, frost);
    p.oval(px, y, 5, 1, snow);
  }
}

export function drawSky(ctx) {
  sky(ink(ctx), random());
}

export function drawVillage(ctx) {
  const p = ink(ctx);
  const { rect, oval, line, dot } = p;
  const rand = random();
  farTown(p, rand);
  for (let i = 0; i < 18; i++) firTree(p, rand(331), 102, 26 + rand(26));
  firTree(p, 643, 94, 64, true);
  firTree(p, 332, 96, 47, true);
  firTree(p, 379, 88, 62, true);
  firTree(p, 602, 92, 69, true);
  chalet(p, 354, 88, 15, 20, "#99523e", "#823448", rand);
  chalet(p, 617, 91, 13, 19, "#855052", "#286170", rand);
  chalet(p, 535, 89, 13, 19, "#ab613c", "#823448", rand);
  chalet(p, 424, 93, 21, 26, "#a75239", "#b3363c", rand);
  chalet(p, 567, 96, 20, 23, "#93384c", "#493151", rand);
  for (const [x, y] of chimneys) {
    rect(x, y, 6, 12, "#5d3043");
    rect(x, y, 4, 11, wood);
    for (let j = 1; j < 10; j += 3) line(x, y + j, x + 4, y + j, plum);
    rect(x - 1, y, 8, 2, plum);
    oval(x + 2, y, 4, 1, frost);
  }
  firTree(p, 394, 95, 35, true);
  firTree(p, 454, 96, 41, true);
  firTree(p, 595, 100, 49, true);
  // Purple shadows cross snowbanks under the golden window light.
  rect(0, 96, 660, 20, ice);
  for (let x = 275; x < 660; x += 17) {
    oval(x, 95 + rand(6), rand(18) + 12, 5, snow);
    oval(x, 99 + rand(5), rand(18) + 12, 3, ice);
  }
  for (const x of [354, 424, 535, 567, 617]) oval(x, 96, 15, 3, "#ffe1a860");
  for (let y = 96; y < 116; y++) {
    const x = 422 + Math.round(11 * Math.sin((y - 95) * 0.21));
    const w = 5 + Math.floor((y - 96) * 1.55);
    rect(x - w, y, 2 * w, 1, blue);
    rect(x - w + 2, y, w * 2 - 5, 1, "#57629a");
    rect(x - w + rand(w), y, rand(w) + 1, 1, "#cf8b9555");
  }
  decoratedTree(p, rand);
  for (const [x, y, w, h, c, r] of [
    [466, 100, 10, 9, cherry, gold],
    [478, 100, 12, 10, "#783a8d", mint],
    [487, 101, 10, 8, gold, wine],
    [495, 101, 14, 10, wine, gold],
    [472, 103, 11, 6, fir, cherry],
  ])
    gift(p, x, y, w, h, c, r);
  fence(p, 347, 104, 6);
  fence(p, 523, 105, 8);
  for (const x of [380, 457, 541, 618]) lamppost(p, x, 102);
  // A little carrot-nosed sentinel beside the village green.
  line(516, 101, 506, 95, wood);
  line(521, 101, 530, 94, wood);
  line(527, 96, 527, 93, wood);
  oval(518, 104, 7, 7, blue);
  oval(518, 103, 6, 7, snow);
  oval(516, 102, 4, 6, frost);
  oval(518, 93, 5, 5, snow);
  oval(517, 92, 4, 4, frost);
  rect(514, 84, 8, 6, navy);
  rect(514, 87, 8, 1, wine);
  rect(512, 89, 12, 1, plum);
  dot(515, 92, navy);
  dot(519, 92, navy);
  line(512, 94, 516, 93, amber);
  rect(513, 96, 10, 2, cherry);
  rect(520, 97, 2, 5, wine);
  dot(517, 100, navy);
  dot(517, 104, navy);

  // Frosted trees frame both ends of the panorama.
  for (const [x, h] of [
    [326, 47],
    [342, 35],
    [650, 95],
    [630, 50],
    [603, 33],
    [46, 30],
    [22, 80],
    [5, 97],
  ])
    firTree(p, x, 114, h, true);
  for (let x = 0; x < 660; x += 17) {
    if (x > 379 && x < 455) continue;
    const y = 108 + rand(9);
    oval(x, y, 15 + rand(12), 4, snow);
    oval(x - 2, y - 1, 9 + rand(11), 2, frost);
    for (let j = 0; j < 5; j++) dot(x + rand(23), y + rand(5), blue);
  }
  // A blue-hour vignette leaves the group name readable against the mountain silhouettes.
  for (let y = 0; y < 116; y += 2) {
    const fadeY = Math.min(1, (116 - y) / 33);
    for (let x = 0; x < 355; x += 3) {
      const strength = Math.min(1, x / 51, (355 - x) / 52) * fadeY;
      const a = Math.max(0, Math.round(225 * strength))
        .toString(16)
        .padStart(2, "0");
      rect(x, y, 3, 2, "#0d1735" + a);
    }
  }
  for (let i = 0; i < 80; i++)
    dot(12 + rand(303), rand(82), rand(3) ? "#263960" : "#536995");
}

function sleigh(p, x, y, t) {
  const { dot, line, rect, oval, poly } = p;
  for (let i = 1; i <= 18; i++) {
    const k = (i * 2 + Math.floor(t * 9)) % 29;
    const ty = y + Math.round(1.8 * Math.sin(i * 31 + t * 3));
    dot(x - k, ty, i % 2 ? gold : "#f7d990a0");
    if (k % 11 === 0) glint(p, x - k, ty, 1, gold);
  }
  // Sack, curled runner, Santa's velvet hat and the two brass rails.
  oval(x + 6, y - 3, 6, 5, "#73313c");
  oval(x + 5, y - 4, 4, 4, wood);
  rect(x + 4, y - 9, 4, 2, amber);
  rect(x + 8, y - 6, 6, 5, wine);
  rect(x + 9, y - 7, 5, 4, cherry);
  rect(x + 11, y - 9, 4, 4, "#ffb674");
  dot(x + 13, y - 8, navy);
  rect(x + 11, y - 6, 5, 2, cream);
  dot(x + 14, y - 4, cream);
  poly(
    [
      [x + 8, y - 11],
      [x + 12, y - 13],
      [x + 14, y - 10],
      [x + 9, y - 10],
    ],
    cherry,
  );
  line(x + 10, y - 10, x + 15, y - 10, cream);
  oval(x + 7, y - 10, 1, 1, cream);
  line(x + 13, y - 3, x + 17, y - 5, cherry);
  dot(x + 18, y - 5, cream);
  poly(
    [
      [x, y - 4],
      [x + 4, y - 4],
      [x + 6, y - 2],
      [x + 20, y - 2],
      [x + 20, y - 4],
      [x + 22, y - 4],
      [x + 19, y + 2],
      [x + 3, y + 2],
    ],
    wine,
  );
  line(x, y - 4, x + 6, y - 2, gold);
  line(x + 6, y - 2, x + 19, y - 2, amber);
  line(x + 7, y, x + 18, y, cherry);
  rect(x + 6, y + 2, 2, 2, amber);
  rect(x + 17, y + 2, 2, 2, amber);
  line(x + 2, y + 4, x + 20, y + 4, gold);
  line(x + 20, y + 4, x + 23, y + 1, gold);
  line(x + 23, y + 1, x + 22, y, gold);

  let leadX = x + 19,
    leadY = y - 5;
  for (let i = 0; i < 3; i++) {
    const phase = t * 5 + i * 1.9;
    const ax = x + 31 + 18 * i,
      ay = y - 3 - i + Math.round(1.4 * Math.cos(phase));
    const step = Math.round(Math.sin(phase) * 2);
    line(leadX, leadY, ax, ay, "#ef9e4f");
    leadX = ax;
    leadY = ay;
    // The legs alternate between stretched and gathered poses.
    for (const d of [-1, 1]) {
      line(ax - 3, ay, ax - 5 + step * d, ay + 3, plum);
      line(ax + 2, ay, ax + 4 - step * d, ay + 3, plum);
    }
    oval(ax, ay, 5, 2, navy);
    rect(ax - 3, ay - 1, 6, 2, "#b75830");
    line(ax - 3, ay - 2, ax + 2, ay - 2, "#ffb359");
    line(ax - 4, ay, ax - 6, ay - 2, cream);
    line(ax + 2, ay, ax + 4, ay - 4, wood);
    rect(ax + 3, ay - 5, 4, 5, "#bc5c33");
    rect(ax + 5, ay - 4, 4, 2, "#e28b48");
    dot(ax + 5, ay - 4, navy);
    dot(ax + 8, ay - 4, i === 2 ? cherry : plum);
    line(ax + 3, ay - 5, ax, ay - 8, "#e9ac63");
    line(ax + 4, ay - 5, ax + 5, ay - 8, gold);
    dot(ax + 3, ay - 7, gold);
    dot(ax + 1, ay - 8, amber);
    rect(ax + 2, ay - 2, 4, 1, cherry);
    dot(ax + 3, ay - 1, gold);
    if (i === 2) halo(p, ax + 8, ay - 4, 3, cherry);
  }
}

export function animateSky(ctx, time) {
  const p = ink(ctx);
  for (let i = 0; i < 19; i++) {
    const x = 335 + i * 17,
      y = 4 + ((i * 23) % 35);
    glint(
      p,
      x,
      y,
      Math.cos(1.6 * time + i * 4) > 0.65 ? 1 : 0,
      i % 3 ? ice : gold,
    );
  }
  const x = 257 + Math.floor((time * 16 + 121) % 433);
  const y = 23 + Math.round(4 * Math.sin(x * 0.036));
  ctx.save();
  ctx.globalAlpha = Math.min(1, Math.max(0, (x - 264) / 65));
  sleigh(p, x, y, time);
  ctx.restore();
}

export function animateVillage(ctx, { time, drawn, busy }) {
  const p = ink(ctx);
  // Smoke breaks into soft drifting curls downwind of each chimney.
  for (const [x, y] of chimneys) {
    for (let i = 0; i < 5; i++) {
      const h = (time * 5 + 5 * i + x) % 25;
      const a = x + 2 + Math.round(0.35 * h + 1.5 * Math.sin(h * 0.39 - time));
      const opacity = ["90", "76", "58", "39", "17"][Math.floor(h / 5)];
      p.oval(a, y - 3 - h, 2 + h * 0.14, 1 + h * 0.1, "#dbddff" + opacity);
    }
  }
  for (const [i, [x, y, c]] of bulbs.entries()) {
    const bright = Math.sin(time * (busy ? 6 : 2.8) - i * 1.7);
    if (bright > 0.2) {
      p.oval(x, y, drawn ? 4 : 3, drawn ? 4 : 3, c + "45");
      if (bright > 0.84) glint(p, x, y, 1, cream);
      else p.dot(x, y, cream);
    }
  }
  const glow = 9 + Math.round(2 * Math.sin(time * 2));
  p.oval(treeX, 14, glow, glow, "#fff38d23");
  if (drawn || busy) glint(p, treeX, 14, busy ? 4 : 3, cream);
  for (let i = 0; i < 179; i++) {
    const near = i % 7 === 0;
    const x = Math.round(
      (660 + ((i * 113) % 660) + 4 * Math.sin(i * 23 + time * 0.85)) % 660,
    );
    const y = Math.floor((i * 73 + time * ((near ? 12 : 4) + (i % 7))) % 116);
    const muted = x > 45 && x < 335;
    p.dot(x, y, muted ? "#557197" : "#c2deffc9");
    if (near && !muted) {
      p.dot(x, y + 1, snow + "a0");
      p.dot(x + 1, y, frost + "84");
    }
  }
}
