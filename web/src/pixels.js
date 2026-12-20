// Integer raster primitives for the workshop's 288 × 158 sprite grid.
// Canvas path antialiasing would turn single-pixel features into blurry edges.
export function ink(ctx) {
  const round = Math.round;
  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(round(x), round(y), round(w), round(h));
  }
  const dot = (x, y, color) => rect(x, y, 1, 1, color);
  function line(x1, y1, x2, y2, color) {
    const steps = Math.max(
      1,
      Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))),
    );
    ctx.fillStyle = color;
    for (let i = 0; i <= steps; i++) {
      ctx.fillRect(
        round(x1 + ((x2 - x1) * i) / steps),
        round(y1 + ((y2 - y1) * i) / steps),
        1,
        1,
      );
    }
  }
  function oval(x, y, rx, ry, color) {
    const h = round(ry);
    ctx.fillStyle = color;
    for (let dy = -h; dy <= h; dy++) {
      const w = round(rx * Math.sqrt(1 - (dy / (h + 0.25)) ** 2));
      ctx.fillRect(round(x) - w, round(y) + dy, 2 * w + 1, 1);
    }
  }
  function poly(points, color) {
    const ys = points.map((p) => p[1]);
    const bottom = Math.ceil(Math.max(...ys));
    ctx.fillStyle = color;
    for (let y = Math.floor(Math.min(...ys)); y <= bottom; y++) {
      const hits = [];
      let [x1, y1] = points.at(-1);
      for (const [x2, y2] of points) {
        if (y1 > y !== y2 > y)
          hits.push(round(x1 + ((x2 - x1) * (y - y1)) / (y2 - y1)));
        x1 = x2;
        y1 = y2;
      }
      hits.sort((a, b) => a - b);
      for (let i = 1; i < hits.length; i += 2) {
        ctx.fillRect(hits[i - 1], y, hits[i] - hits[i - 1] + 1, 1);
      }
    }
    let last = points.at(-1);
    for (const next of points) {
      line(...last, ...next, color);
      last = next;
    }
  }
  return { rect, dot, line, oval, poly };
}
