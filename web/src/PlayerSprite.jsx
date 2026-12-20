import { memo, useLayoutEffect, useRef } from "react";
import { ink } from "./pixels.js";
import "./player-sprite.css";

const outline = "#321830",
  snow = "#fff4cf",
  white = "#fffcf2",
  fur = "#e4a584",
  gold = "#ffc24a",
  light = "#fff68d";
const red = ["#981a3c", "#e33738", "#ff7854"];
const jade = ["#144352", "#12705a", "#4dbc87"];
const berry = ["#912256", "#da397a", "#ff93a9"];
const violet = ["#482863", "#8651c7", "#cb92fa"];
const blue = ["#1d427b", "#397bd6", "#6bdbff"];
const ice = ["#17516f", "#28a7b7", "#94f7e2"];
const honey = ["#99402f", "#e78723", "#ffda60"];
const cream = ["#b57272", "#ffcf99", "#fff7db"];

const skin = [
  ["#c36559", "#ffa781", "#ffd1a2", "#ff776c"],
  ["#983947", "#e58051", "#ffb676", "#f56851"],
  ["#7d303d", "#b7553d", "#e98758", "#e3554c"],
  ["#512337", "#8b3c39", "#ba6450", "#cd4c52"],
  ["#b95d60", "#ffb5a3", "#ffe1bf", "#ff8e89"],
];
const dark = ["#281734", "#522d49", "#965469"];
const oak = ["#481d37", "#803637", "#b95635"];
const ginger = ["#762239", "#bf462c", "#ff8b38"];
const frost = ["#91658d", "#e3bfe3", "#fff7ef"];
const blond = ["#aa4c37", "#f59632", "#ffdd75"];

// Headpiece, fringe, complexion, hair, hat yarn, scarf yarn, spectacles.
const cast = [
  ["santa", "sweep", 1, dark, red, jade],
  ["muffs", "curls", 3, oak, ice, berry],
  ["antlers", "bob", 0, ginger, jade, red],
  ["crown", "waves", 2, oak, violet, blue],
  ["pom", "crop", 1, dark, jade, honey, true],
  ["beret", "bob", 4, frost, berry, violet],
  ["trapper", "sweep", 2, oak, blue, red],
  ["star", "waves", 3, frost, violet, ice, true],
  ["bear", "crop", 0, oak, cream, red],
  ["bow", "curls", 2, dark, red, ice],
  ["bunny", "bob", 1, blond, berry, jade],
  ["wrap", "sweep", 3, dark, honey, blue, true],
];

function portrait(ctx, index, active, blink) {
  const { rect, dot, line, oval, poly } = ink(ctx);
  const [style, cut, tone, hair, hat, scarf, glasses] =
    cast[index % cast.length];
  const cycle = Math.floor(index / cast.length);
  const [shadow, base, face, blush] = skin[(tone + cycle) % skin.length];
  const [deep, mid, bright] = cycle
    ? cast[(index + cycle) % cast.length][4]
    : hat;
  const [hem, yarn, rib] = cycle
    ? cast[(index + 2 * cycle) % cast.length][5]
    : scarf;
  const [roots, locks, shine] = hair;
  const both = (fn) => {
    for (const side of [-1, 1]) fn(side);
  };
  const star = (x, y, color) => {
    rect(x - 2, y, 5, 1, color);
    rect(x, y - 2, 1, 5, color);
    dot(x, y, white);
  };
  function puff(x, y, r, c1, c2, c3) {
    oval(x, y, r, r, outline);
    oval(x, y, r - 1, r - 1, c1);
    oval(x, y - 1, r - 1, r - 2, c2);
    rect(x - 2, y - 2, 2, 2, c3);
    dot(x, y - 3, c3);
  }
  function holly(x, y) {
    poly(
      [
        [x, y],
        [x - 4, y - 1],
        [x - 5, y - 4],
        [x - 2, y - 3],
      ],
      jade[0],
    );
    poly(
      [
        [x, y],
        [x + 1, y - 5],
        [x + 3, y - 6],
        [x + 3, y - 2],
      ],
      jade[0],
    );
    line(x - 4, y - 3, x - 2, y - 2, jade[2]);
    line(x + 2, y - 4, x + 1, y - 2, jade[2]);
    oval(x - 1, y, 2, 2, red[0]);
    rect(x - 2, y - 1, 3, 2, red[1]);
    dot(x - 2, y - 1, snow);
  }

  // Silhouette behind the scarf.
  oval(19, 20, 13, 13, outline);
  oval(19, 20, 12, 12, roots);
  if (cut === "bob" || cut === "waves" || cut === "curls")
    both((s) => {
      const x = 19 + 11 * s;
      for (const y of cut === "bob" ? [24, 28] : [17, 22, 27, 31]) {
        const cx = x + (y % 2) * s;
        puff(cx, y, 5, roots, locks, shine);
      }
      if (cut === "bob") {
        rect(x - 3, 20, 7, 9, locks);
        line(x + 2 * s, 21, x + 2 * s, 28, shine);
      }
    });
  oval(19, 39, 15, 8, outline);
  oval(19, 39, 14, 7, deep);
  oval(19, 38, 12, 6, mid);
  for (let x = 9; x <= 29; x += 5) {
    line(x - 1, 37, x, 38, bright);
    line(x, 38, x + 1, 37, bright);
  }
  rect(14, 35, 11, 5, hem);
  rect(15, 35, 9, 5, yarn);
  rect(15, 37, 9, 1, rib);
  rect(15, 38, 9, 1, hem);
  oval(19, 32, 11, 4, outline);
  oval(19, 32, 10, 3, hem);
  oval(19, 31, 9, 3, yarn);
  for (let x = 11; x <= 27; x += 4) {
    const y = 34 - Math.round((x - 19) ** 2 / 32);
    line(x - 1, y - 2, x, y, rib);
    dot(x - 1, y - 2, snow);
  }

  // Cheek highlights, little ears and fringe.
  both((s) => {
    const x = 19 + 12 * s;
    oval(x, 23, 3, 4, outline);
    oval(x, 23, 2, 3, base);
    line(x, 22, x + s, 23, shadow);
    dot(x, 25, gold);
  });
  oval(19, 21, 12, 11, outline);
  oval(19, 21, 11, 10, shadow);
  oval(19, 21, 11, 9, base);
  oval(19, 21, 10, 8, face);
  oval(19, 16, 11, 6, roots);
  if (cut === "curls") {
    for (const [x, y] of [
      [9, 16],
      [13, 14],
      [17, 15],
      [20, 13],
      [25, 14],
      [29, 16],
    ])
      puff(x, y, 4, roots, locks, shine);
  } else {
    poly(
      [
        [9, 17],
        [19, 14],
        [29, 17],
        [30, 21],
        [25, 18],
        [19, 20],
        [14, 19],
        [9, 22],
      ],
      face,
    );
    if (cut === "sweep" || cut === "waves") {
      poly(
        [
          [8, 21],
          [9, 14],
          [26, 12],
          [23, 17],
          [17, 19],
          [19, 16],
          [13, 20],
          [11, 20],
          [9, 23],
        ],
        roots,
      );
      poly(
        [
          [9, 19],
          [10, 13],
          [24, 13],
          [19, 17],
          [20, 15],
          [13, 18],
        ],
        locks,
      );
      line(12, 17, 17, 15, shine);
      line(22, 15, 20, 16, shine);
    } else {
      for (let x = 10; x < 29; x += 4) {
        const y = x === 18 ? 18 : 17;
        poly(
          [
            [x - 1, 14],
            [x + 3, 14],
            [x + 2, y],
            [x, y + 1],
          ],
          roots,
        );
        line(x, 14, x + 1, y - 1, locks);
        dot(x + 1, 15, shine);
      }
    }
  }
  both((s) => {
    const x = 19 + s * 5;
    rect(x + s * 2 - 2, 25, 5, 2, blush);
    dot(x + s * 3, 25, base);
    dot(x + s, 26, shadow);
    if (glasses) {
      oval(x, 23, 5, 5, outline);
      oval(x, 23, 4, 4, gold);
      oval(x, 23, 3, 3, face);
      line(x - 3, 22, x - 2, 21, white);
    } else line(x - 1, 19, x + 1, 19, locks);
    if (!glasses && !blink) rect(x - 2, 21, 5, 4, snow);
    if (blink) {
      rect(x - 2, 23, 5, 1, outline);
      dot(x + s * 2, 22, outline);
    } else {
      rect(x - 1, 21, 3, 5, outline);
      rect(x - 2, 22, 5, 3, outline);
      rect(x - 1, 24, 3, 1, locks);
      dot(x + 1, 24, shine);
      dot(x - 1, 22, white);
      if (active) dot(x + 1, 23, light);
    }
  });
  rect(18, 25, 2, 1, base);
  rect(18, 28, 3, 1, outline);
  dot(17, 27, outline);
  dot(21, 27, outline);
  if (active) {
    rect(17, 27, 5, 2, outline);
    rect(18, 29, 3, 1, red[0]);
    rect(18, 28, 3, 1, red[2]);
  }

  // Knit cap patterns and headpieces share a common brim height.
  const brim = (a, b, c) => {
    rect(6, 10, 27, 5, outline);
    rect(8, 9, 23, 7, outline);
    rect(7, 11, 25, 3, a);
    rect(9, 10, 21, 5, a);
    rect(8, 11, 23, 2, b);
    rect(10, 10, 19, 4, b);
    for (let x = 9; x <= 29; x += 4) line(x, 11, x + 1, 13, c);
  };
  const dome = () => {
    oval(19, 10, 12, 6, outline);
    oval(19, 10, 11, 5, deep);
    oval(18, 10, 9, 5, mid);
    line(12, 8, 16, 6, bright);
  };
  switch (style) {
    case "santa":
    case "star": {
      poly(
        [
          [7, 12],
          [10, 6],
          [17, 2],
          [23, 2],
          [31, 5],
          [36, 11],
          [34, 14],
          [27, 10],
          [30, 14],
        ],
        outline,
      );
      poly(
        [
          [9, 11],
          [11, 7],
          [17, 3],
          [23, 3],
          [31, 6],
          [35, 11],
          [34, 12],
          [26, 8],
          [28, 13],
        ],
        deep,
      );
      poly(
        [
          [10, 10],
          [13, 6],
          [19, 3],
          [24, 4],
          [30, 6],
          [25, 7],
          [26, 10],
        ],
        mid,
      );
      line(12, 8, 17, 5, bright);
      line(17, 5, 20, 4, bright);
      dot(23, 5, bright);
      brim(...cream);
      if (style === "santa") puff(34, 14, 4, fur, snow, white);
      else {
        line(34, 11, 34, 16, gold);
        star(34, 16, gold);
        star(20, 7, light);
        dot(24, 8, gold);
      }
      break;
    }
    case "muffs":
    case "bow": {
      oval(19, 11, 12, 7, outline);
      oval(19, 11, 11, 6, deep);
      oval(19, 11, 10, 5, mid);
      oval(19, 14, 10, 4, roots);
      for (const [x, y] of [
        [10, 14],
        [14, 12],
        [20, 12],
        [26, 12],
        [29, 15],
      ])
        puff(x, y, 4, roots, locks, shine);
      if (style === "muffs")
        both((s) => {
          const x = 19 + 14 * s;
          line(x, 19, x - 3 * s, 11, outline);
          line(x - s, 19, x - 4 * s, 10, bright);
          puff(x, 21, 5, deep, mid, bright);
          star(x, 21, snow);
        });
      else {
        both((s) => {
          const x = 19 + 6 * s;
          oval(x, 7, 6, 5, outline);
          oval(x, 7, 5, 4, deep);
          rect(x - 3, 4, 7, 4, mid);
          line(x - 2, 5, x + 1, 5, bright);
          line(x, 8, 19, 7, deep);
        });
        puff(19, 8, 4, honey[0], gold, light);
      }
      break;
    }
    case "antlers": {
      dome();
      both((s) => {
        const x = 19 + s * 9;
        for (const [w, color] of [
          [2, outline],
          [1, honey[1]],
        ]) {
          const twig = (u, v, a, b) => {
            for (let j = -w; j <= w; j++)
              line(x + u * s + j, v, x + a * s + j, b, color);
          };
          twig(0, 10, 5, 2);
          twig(3, 7, 8, 5);
          twig(1, 7, 0, 3);
        }
        dot(x + 5 * s, 2, gold);
        dot(x + 8 * s, 5, gold);
      });
      brim(deep, mid, bright);
      holly(14, 12);
      break;
    }
    case "crown": {
      dome();
      poly(
        [
          [7, 4],
          [14, 9],
          [19, 1],
          [24, 9],
          [31, 4],
          [29, 15],
          [9, 15],
        ],
        outline,
      );
      poly(
        [
          [8, 6],
          [14, 11],
          [19, 3],
          [24, 11],
          [30, 6],
          [28, 14],
          [10, 14],
        ],
        honey[0],
      );
      poly(
        [
          [9, 7],
          [14, 11],
          [19, 4],
          [24, 11],
          [29, 7],
          [28, 12],
          [10, 12],
        ],
        gold,
      );
      rect(11, 13, 17, 1, light);
      for (const x of [12, 19, 26]) {
        const y = x === 19 ? 9 : 11;
        oval(x, y, x === 19 ? 2 : 1, x === 19 ? 3 : 1, deep);
        rect(x - 1, y - 1, 2, 2, mid);
        dot(x - 1, y - 1, white);
      }
      star(19, 3, light);
      break;
    }
    case "pom": {
      dome();
      puff(19, 4, 4, fur, snow, white);
      brim(deep, mid, bright);
      holly(27, 13);
      break;
    }
    case "beret": {
      oval(17, 10, 14, 7, outline);
      oval(17, 10, 13, 6, deep);
      oval(16, 9, 12, 5, mid);
      line(7, 8, 13, 5, bright);
      line(10, 8, 13, 7, bright);
      rect(13, 2, 3, 3, outline);
      rect(14, 2, 2, 2, bright);
      line(11, 15, 29, 12, deep);
      star(24, 8, gold);
      break;
    }
    case "trapper": {
      dome();
      both((s) => {
        const x = 19 + s * 12;
        rect(x - 3, 11, 7, 15, outline);
        rect(x - 2, 12, 5, 13, deep);
        rect(x - 1, 13, 3, 10, mid);
        rect(x, 15, 2, 5, bright);
        rect(x - 1, 22, 2, 2, gold);
      });
      brim(...cream);
      star(19, 12, mid);
      break;
    }
    case "bear":
    case "bunny": {
      both((s) => {
        const x = 19 + s * 10;
        if (style === "bear") puff(x, 8, 6, deep, mid, bright);
        else {
          oval(x, 8, 4, 8, outline);
          oval(x, 8, 3, 7, snow);
          oval(x, 8, 1, 5, bright);
        }
      });
      dome();
      brim(deep, mid, bright);
      oval(19, 11, 4, 3, bright);
      rect(18, 10, 3, 2, outline);
      dot(19, 12, outline);
      for (const x of [13, 24]) rect(x, 9, 2, 2, outline);
      break;
    }
    case "wrap": {
      dome();
      oval(16, 9, 10, 6, outline);
      oval(16, 9, 9, 5, deep);
      oval(16, 8, 8, 4, mid);
      line(10, 7, 15, 5, bright);
      poly(
        [
          [8, 10],
          [22, 13],
          [30, 7],
          [32, 11],
          [30, 15],
          [9, 16],
        ],
        outline,
      );
      poly(
        [
          [9, 11],
          [22, 14],
          [29, 9],
          [31, 11],
          [29, 14],
          [10, 15],
        ],
        mid,
      );
      line(10, 12, 19, 14, bright);
      line(22, 14, 29, 10, bright);
      holly(23, 13);
      break;
    }
  }
  if (active) {
    star(3, 9, light);
    star(35, 30, gold);
    dot(5, 6, snow);
    dot(37, 26, snow);
  }
}

// One raster pass per character change. CSS flips between the two poses
// without a timer, animation frame loop or React update for each player.
export default memo(function PlayerSprite({
  index = 0,
  size = 56,
  active = false,
}) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const ctx = ref.current.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 80, 40);
    for (const blink of [false, true]) {
      ctx.save();
      ctx.translate(blink ? 40 : 0, 0);
      portrait(ctx, Math.max(0, Math.trunc(index) || 0), active, blink);
      ctx.restore();
    }
  }, [index, active]);
  return (
    <span
      className={"player-sprite" + (active ? " player-sprite-active" : "")}
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        "--player-offset": -((index * 1.271) % 5) + "s",
      }}
    >
      <canvas ref={ref} width={80} height={40} />
    </span>
  );
});
