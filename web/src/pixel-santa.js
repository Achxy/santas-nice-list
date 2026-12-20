import { ink } from "./pixels.js";

const plum = "#321830",
  wine = "#771c37",
  red = "#e33738",
  berry = "#ac2038",
  fire = "#ff7552",
  snow = "#fff4cf",
  white = "#fffdec",
  shadow = "#af7790",
  lilac = "#deafab",
  peach = "#ffad79",
  blush = "#f87962",
  gold = "#ffc24a",
  brass = "#ae502c",
  pine = "#12705a",
  mint = "#4dbc87",
  fir = "#0b3e43";

// Head coordinates are local to the centre of the desk. Move the head, pupils,
// cap tassel, arms and mittens independently so the gaze leads each catch.
export function drawSanta(ctx, state) {
  const {
    time: t,
    lookX,
    lookY,
    handing: p,
    blocked,
    writing,
    reduced,
  } = state;
  const { oval, poly, line, rect, dot } = ink(ctx);
  const catching = p > 0 && p < 0.78;
  const happy = p > 0.72 && !blocked;
  const nod = reduced
    ? 0
    : Math.round(
        Math.sin(t * 2.8) * 0.75 + (happy ? 3 * Math.sin((p - 0.72) * 22) : 0),
      );
  const dx = catching ? 2 : Math.round(lookX * 2);
  const dy = p > 0.49 || writing ? 2 : Math.round(lookY * 2);
  const blink = !reduced && (t % 4.8 > 4.65 || (t + 0.26) % 8.1 > 8.02);

  ctx.save();
  ctx.translate(78, 15);
  // Coat with cable-knit bands and a fur collar.
  oval(52, 105, 49, 31, plum);
  oval(52, 105, 47, 29, wine);
  oval(51, 101, 45, 25, red);
  oval(51, 106, 39, 25, berry);
  for (const x of [10, 83]) {
    for (let i = 0; i < 4; i++) {
      line(x + i * 3, 98, x + 2 + i * 3, 100, fire);
      line(x + i * 3, 102, x + 2 + i * 3, 100, fire);
    }
  }
  ctx.translate(catching ? 2 : 0, nod);

  // Striped, folded stocking cap.
  poly(
    [
      [6, 38],
      [7, 28],
      [12, 17],
      [22, 9],
      [36, 3],
      [53, 1],
      [66, 3],
      [78, 10],
      [86, 23],
      [88, 36],
      [20, 40],
    ],
    plum,
  );
  poly(
    [
      [8, 35],
      [9, 27],
      [14, 18],
      [23, 11],
      [36, 5],
      [52, 3],
      [65, 5],
      [76, 11],
      [84, 24],
      [86, 33],
      [20, 38],
    ],
    wine,
  );
  poly(
    [
      [9, 31],
      [12, 22],
      [23, 12],
      [38, 5],
      [56, 4],
      [69, 7],
      [78, 15],
      [84, 29],
      [64, 25],
      [32, 29],
      [23, 20],
      [17, 29],
    ],
    red,
  );
  poly(
    [
      [10, 27],
      [14, 18],
      [26, 10],
      [39, 5],
      [57, 4],
      [68, 7],
      [48, 7],
      [33, 10],
      [23, 15],
    ],
    fire,
  );
  poly(
    [
      [21, 30],
      [28, 19],
      [39, 13],
      [41, 14],
      [35, 18],
      [31, 25],
    ],
    berry,
  );
  poly(
    [
      [37, 24],
      [49, 21],
      [68, 21],
      [77, 24],
      [71, 17],
      [80, 21],
      [84, 29],
    ],
    berry,
  );
  for (const [x, y] of [
    [47, 11],
    [59, 13],
    [36, 9],
    [71, 15],
  ]) {
    rect(x - 1, y, 3, 1, fire);
    rect(x, y - 1, 1, 3, fire);
    dot(x, y, snow);
  }
  // Beard silhouette, sideburns, ear and face.
  const locks = [
    [22, 51, 9],
    [18, 61, 8],
    [22, 71, 10],
    [28, 77, 9],
    [35, 83, 10],
    [44, 85, 10],
    [54, 88, 11],
    [64, 85, 10],
    [73, 81, 10],
    [81, 73, 10],
    [85, 63, 9],
    [82, 52, 9],
  ];
  for (const [x, y, r] of locks) oval(x, y, r + 2, r + 2, plum);
  oval(52, 62, 37, 32, shadow);
  for (const [x, y, r] of locks) oval(x, y, r, r, shadow);
  for (const [x, y, r] of locks) {
    oval(x - 1, y - 2, r, r - 1, lilac);
    oval(x - 1, y - 4, r - 1, r - 2, snow);
  }
  oval(52, 62, 34, 26, snow);
  for (const x of [19, 86]) {
    oval(x, 56, 6, 8, wine);
    oval(x, 55, 5, 7, peach);
    oval(x, 56, 3, 5, blush);
  }
  oval(52, 50, 32, 25, brass);
  oval(52, 51, 31, 23, blush);
  oval(52, 49, 29, 20, peach);
  oval(52, 46, 26, 15, "#ffcb90");
  for (const x of [26, 78]) {
    oval(x, 61, 7, 5, blush);
    for (let i = -3; i <= 3; i += 3) line(x + i, 60, x + i - 1, 62, "#ffc397");
  }

  // Wide fur brim, scalloped with a warm reflected edge.
  const tufts = [
    [20, 36],
    [27, 33],
    [35, 31],
    [44, 30],
    [53, 29],
    [62, 29],
    [71, 30],
    [79, 32],
    [85, 35],
  ];
  for (const [x, y] of tufts) oval(x, y, 8, 8, plum);
  for (const [x, y] of tufts) oval(x, y, 7, 7, shadow);
  for (const [x, y] of tufts) oval(x, y - 1, 7, 6, lilac);
  for (const [x, y] of tufts) {
    oval(x, y - 2, 7, 5, snow);
    oval(x - 1, y - 5, 4, 2, white);
    rect(x + 2, y + 2, 2, 1, lilac);
  }
  const pom = 9 + (reduced ? 0 : Math.round(Math.sin(t * 3) * 1.5));
  oval(pom, 38, 9, 9, plum);
  oval(pom, 38, 8, 8, shadow);
  oval(pom, 37, 8, 7, snow);
  oval(pom - 2, 35, 5, 4, white);
  rect(pom + 3, 40, 3, 2, lilac);
  // Holly sprig.
  poly(
    [
      [70, 29],
      [64, 26],
      [64, 20],
      [68, 21],
      [69, 18],
      [75, 25],
      [76, 30],
    ],
    fir,
  );
  poly(
    [
      [74, 29],
      [80, 22],
      [86, 22],
      [84, 26],
      [87, 28],
      [82, 31],
      [75, 31],
    ],
    fir,
  );
  line(66, 22, 73, 28, mint);
  line(77, 28, 83, 25, mint);
  for (const [x, y] of [
    [71, 30],
    [77, 29],
    [75, 33],
  ]) {
    oval(x, y, 3, 3, wine);
    oval(x, y - 1, 2, 2, red);
    dot(x - 1, y - 2, snow);
  }

  // Round brass spectacles and flyaway eyebrows.
  line(19, 53, 25, 55, brass);
  line(79, 55, 85, 53, brass);
  line(22, 54, 82, 54, gold);
  for (const side of [-1, 1]) {
    const cx = 52 + side * 15;
    oval(cx, 54, 12, 11, brass);
    oval(cx, 53, 12, 11, gold);
    oval(cx, 53, 10, 10, "#ffcf98");
    oval(cx, 53, 8, 9, white);
    if (blink || happy) {
      for (let k = 0; k < 2; k++) {
        line(cx - 5, 54 + k, cx - 2, 51 + k, plum);
        rect(cx - 2, 51 + k, 5, 1, plum);
        line(cx + 2, 51 + k, cx + 5, 54 + k, plum);
      }
    } else {
      const x = cx + dx,
        y = 53 + dy;
      oval(x, y, 5, 7, plum);
      oval(x, y + 3, 4, 3, "#833940");
      oval(x, y - 1, 4, 5, plum);
      rect(x - 3, y - 4, 3, 3, white);
      rect(x + 2, y + 2, 2, 2, snow);
    }
    line(cx - 10, 49, cx - 7, 46, white);
    dot(cx - 10, 50, white);
    const y = 41 + (blocked ? 1 : catching ? -2 : 0);
    for (let i = -6; i < 7; i++) {
      const h = y + Math.round((i * i) / 16 + (blocked ? i * 0.45 : 0));
      rect(cx + i * side, h - 2, 1, 5, brass);
      rect(cx + i * side, h - 3, 1, 4, snow);
    }
  }

  // Smile, curled moustache, candy-red nose.
  if (!blocked) {
    oval(52, 72, 10, happy ? 9 : 7, wine);
    oval(52, 75, 6, happy ? 5 : 3, blush);
    rect(47, 71, 11, 2, white);
  } else {
    oval(52, 75, 4, 4, wine);
    rect(50, 77, 5, 1, blush);
  }
  for (const s of [-1, 1]) {
    const x = 52 + s * 12;
    oval(x, 68, 13, 6, shadow);
    oval(x + s * 9, 66, 7, 5, shadow);
    oval(x, 67, 13, 6, lilac);
    oval(x + s * 10, 65, 6, 5, lilac);
    oval(x, 66, 12, 5, white);
    oval(x + s * 9, 66, 6, 3, white);
    line(x + s * 12, 66, x + s * 15, 63, white);
    line(x + s * 9, 69, x + s * 12, 68, snow);
  }
  oval(52, 61, 9, 6, wine);
  oval(52, 60, 9, 6, "#d74d44");
  oval(52, 59, 8, 5, blush);
  oval(49, 57, 3, 1, "#ffe1ab");
  rect(53, 57, 2, 1, snow);
  for (const [x, y] of [
    [31, 77],
    [44, 84],
    [56, 89],
    [66, 83],
    [73, 77],
  ]) {
    line(x - 3, y, x - 1, y + 2, white);
    line(x, y + 2, x + 3, y, white);
    rect(x + 3, y + 3, 2, 1, lilac);
  }
  ctx.restore();
}

function mitten(ctx, x, y, side) {
  const { oval, rect, line } = ink(ctx);
  oval(x + side * 3, y + 5, 10, 7, plum);
  oval(x + side * 3, y + 5, 9, 6, lilac);
  oval(x + side * 3, y + 4, 9, 5, snow);
  oval(x, y - 1, 9, 9, plum);
  oval(x, y - 2, 8, 8, fir);
  oval(x - 1, y - 3, 7, 7, pine);
  oval(x - 3, y - 7, 4, 2, mint);
  for (let i = -3; i <= 3; i += 3) {
    line(x + i - 1, y - 3, x + i, y - 2, mint);
    line(x + i + 1, y - 3, x + i, y - 2, mint);
  }
  oval(x - side * 7, y, 4, 4, plum);
  oval(x - side * 7, y, 3, 3, pine);
  rect(x - side * 7 - 1, y - 2, 3, 1, mint);
}

// Hand-off phases: the elf lifts the slip, Santa takes it by the edge,
// he lowers it onto the form, then a fresh green tick lands in the box.
export function deliver(ctx, state, target) {
  const { handing: p, time: t, writing } = state;
  const { oval, rect, line, poly } = ink(ctx);
  const ease = (x) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, x)))) / 2;
  const take = ease((p - 0.07) / 0.31),
    file = ease((p - 0.4) / 0.35),
    away = ease((p - 0.73) / 0.22);
  const x = Math.round(203 - 25 * take + (target.x - 178) * file);
  const y = Math.round(100 - 19 * take + (target.y - 81) * file);
  const restX = 173,
    restY = 118 + (writing ? Math.round(2 * Math.sin(19 * t)) : 0);
  const hx = Math.round(restX + (x + 8 - restX) * take * (1 - away));
  const hy = Math.round(restY + (y + 6 - restY) * take * (1 - away));
  if (p > 0 && p < 0.94) {
    const arm = [
      [159, 115],
      [hx - 6, hy],
      [hx + 6, hy],
      [182, 119],
      [175, 126],
    ];
    poly(arm, plum);
    poly(
      [
        [162, 115],
        [hx - 4, hy + 1],
        [hx + 4, hy + 1],
        [180, 118],
        [175, 124],
      ],
      berry,
    );
    line(hx + 2, hy + 3, 177, 117, red);
  }
  if (p > 0 && p < 0.75) {
    ctx.save();
    ctx.translate(x, y);
    const w = 10 - Math.round(file * 5);
    const h = 13 - Math.round(file * 7);
    rect(-w - 1, -h - 1, 2 * w + 3, 2 * h + 3, plum);
    rect(-w, -h, 2 * w + 1, 2 * h + 1, "#ebad67");
    rect(-w, -h, 2 * w, 2 * h - 1, snow);
    for (let i = -h + 4; i < h - 3; i += 3)
      rect(-w + 2, i, 2 * w - 5, 1, shadow);
    rect(-w + 4, -h + 1, 1, 2 * h - 3, "#fa9d77");
    oval(w - 3, h - 3, 3, 3, wine);
    oval(w - 3, h - 4, 3, 2, red);
    rect(w - 4, h - 5, 2, 1, gold);
    ctx.restore();
  }
  mitten(ctx, 92, 119, -1);
  mitten(ctx, hx, hy, 1);
  if (p > 0.7) {
    const distance = 7 + Math.round(45 * (p - 0.7));
    for (let i = 0; i < 7; i++) {
      const a = (i * 2 * Math.PI) / 7;
      const sx = target.x + Math.round(distance * Math.cos(a));
      const sy = target.y + Math.round(distance * Math.sin(a));
      rect(sx - 2, sy, 5, 1, gold);
      rect(sx, sy - 2, 1, 5, white);
    }
  }
}
