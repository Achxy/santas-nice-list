import { ink } from "./pixels.js";

const plum = "#321830", cream = "#fff4cf", peach = "#ffe3ac";
const rust = "#983b48", rose = "#ee7461", skin = "#ffb278", glow = "#ffce8e";
const hair = "#6f2c39", copper = "#ac4634", amber = "#e67537";
const night = "#19354a", spruce = "#135052", pine = "#12705a", mint = "#4dbc87";
const gold = "#ffc24a", brass = "#c46c28", light = "#fff888";
const ruby = "#9e1c3b", red = "#e33738", coral = "#ff7251";
const shade = "#996378", wool = "#efb993";

export function drawElf(ctx, {
  time = 0, lookX = 0, lookY = 0, handing = 0, blocked = false,
  reduced = false, writing = false,
} = {}) {
  const {rect, dot, line, oval, poly} = ink(ctx);
  const t = reduced ? 0 : time;
  const lift = Math.round(Math.sin(t * 2.8));
  const giving = handing > 0 && handing < .53;
  const reach = giving ? Math.min(1, handing / .08, (.53 - handing) / .18) : 0;
  const tracking = !reduced && (giving || (!writing && t % 7 > 5.5));
  const gazeX = reduced ? 0 : tracking ? -1 : lookX;
  const gazeY = reduced ? 0 : tracking ? -.4 : writing ? 1 : lookY;
  const blink = t % 4.3 > 4.13 || (t % 8.6 > 4.43 && t % 8.6 < 4.52);
  const snacking = !handing && !blocked && !writing;
  const phase = t % 5;
  const bite = snacking ? Math.max(0,Math.min(1,(phase-1.6)*2,(2.9-phase)*2)) : 0;
  const happy = (giving || bite > .85) && !blocked;
  const round = Math.round;

  // Jumper and a two-tone ribbed collar, just visible above the desk.
  oval(56,82,34,21,plum);
  oval(56,82,32,19,spruce);
  oval(55,82,29,18,pine);
  oval(56,82,24,17,mint);
  for (let x=35;x<79;x+=6) {
    line(x,71,x-2,82,pine);
    line(x+1,72,x,77,cream);
  }
  rect(17,98,76,6,plum);
  rect(19,98,72,4,hair);
  ctx.save();
  ctx.translate(0,lift);
  oval(55,67,25,8,plum);
  oval(55,67,23,7,ruby);
  oval(53,66,21,6,red);
  for (const x of [35,42,49,56,63,70]) {
    const y = 72 - round((x-53)**2 / 100);
    line(x,y-6,x+2,y,cream);
    line(x+1,y-6,x+3,y,wool);
    line(x+3,y-5,x+5,y-1,coral);
  }
  ctx.restore();

  ctx.save();
  ctx.translate(round(gazeX), lift + (writing && Math.sin(t*6) > .4 ? 1 : 0));

  // Copper curls behind the ears.
  oval(55,41,30,24,plum);
  for (const x of [31,78]) {
    oval(x,55,8,7,plum);
    oval(x,54,7,6,hair);
    oval(x,54,5,4,copper);
    rect(x-3,54,4,3,hair);
  }
  for (const side of [-1,1]) {
    ctx.save();
    ctx.translate(55,0);
    ctx.scale(side,1);
    poly([[23,41],[31,38],[39,35],[41,35],[40,44],[37,50],[32,55],[26,56],[22,52]],plum);
    poly([[25,43],[39,37],[38,44],[35,50],[30,54],[26,53]],skin);
    poly([[26,43],[39,37],[38,40],[26,47]],peach);
    poly([[27,46],[37,40],[34,48],[29,52]],rust);
    poly([[29,49],[34,46],[32,50],[29,52]],rose);
    line(36,47,37,44,glow);
    oval(31,55,3,3,plum);
    oval(31,55,2,2,brass);
    rect(30,53,3,3,gold);
    dot(30,54,cream);
    ctx.restore();
  }

  // Face, temples and the sweep of the fringe.
  oval(55,44,26,22,plum);
  oval(55,44,25,20,rust);
  oval(55,43,24,20,rose);
  oval(54,43,23,19,skin);
  oval(53,43,21,17,glow);
  oval(54,56,9,5,peach);
  poly([[27,32],[36,23],[67,21],[82,29],[83,37],[79,45],[75,39],[68,32],[61,34],[58,32],[51,35],[46,34],[41,31],[36,36],[32,45],[28,42]],plum);
  poly([[29,32],[41,24],[74,24],[81,31],[80,38],[78,41],[75,34],[65,30],[61,32],[54,30],[50,33],[45,32],[41,29],[32,38]],hair);
  poly([[29,31],[35,26],[43,27],[35,32],[31,38]],copper);
  poly([[41,27],[57,26],[52,31],[47,31]],copper);
  poly([[64,25],[78,27],[80,35],[74,31]],copper);
  line(44,28,50,30,amber);
  line(31,33,37,29,amber);
  line(73,28,78,31,amber);

  // Goggles. The lens reflections stay still as the pupils follow the pen.
  for (const side of [-1,1]) {
    const x = 55 + 12*side;
    oval(x+side,53,7,3,rose);
    rect(x+side-3,53,6,1,"#ff9676");
    dot(x+side*4,55,rust);
    dot(x+side,54,rust);
    dot(x-side*2,55,rust);
    line(x+side*8,42,x+side*14,40,plum);
    line(x+side*8,43,x+side*14,41,gold);
    oval(x,44,11,10,plum);
    oval(x,44,10,9,brass);
    oval(x,43,10,8,gold);
    oval(x,44,9,8,hair);
    oval(x,44,8,7,peach);
    oval(x,45,7,6,cream);
    const px = x + round(gazeX*3) - side;
    const py = 44 + round(gazeY*2);
    if (blink || happy) {
      const y = blink ? 46 : 43;
      line(x-4,46,x-2,y,plum);
      rect(x-2,y,5,2,plum);
      line(x+2,y,x+4,46,plum);
    } else {
      oval(px,py,4,5,plum);
      rect(px-2,py+2,5,2,copper);
      rect(px-1,py+3,3,1,amber);
      rect(px-2,py-3,3,3,"#ffffff");
      dot(px+2,py,cream);
    }
    line(x-7,38,x-4,36,light);
    line(x-7,42,x-4,39,"#ffffff");
    dot(x-6,43,"#ffffff");
    line(x+5,50,x+8,48,light);
    const tilt = blocked ? -2 : 1;
    for (let i=0;i<2;i++) line(x-side*3,32+tilt+i,x+side*3,32-tilt+i,hair);
  }
  rect(52,42,7,3,plum);
  rect(52,42,7,1,gold);
  rect(54,42,3,1,light);
  oval(55,50,3,2,rose);
  rect(53,48,4,2,skin);
  rect(54,48,2,1,cream);
  if (blocked) {
    oval(55,57,3,3,hair);
    rect(54,58,3,1,coral);
    line(72,28,69,34,"#88dddd");
    oval(69,34,2,2,"#88dddd");
    dot(68,33,cream);
  } else if (snacking && phase > 2.28 && phase < 3.1) {
    oval(61,57,4,2,skin);
    line(53,57,56,58,hair);
    line(56,58,60,56,hair);
    dot(59,59,brass);
  } else if (writing && !giving) {
    line(51,56,55,58,hair);
    line(55,58,60,55,hair);
    rect(58,57,3,3,rose);
    rect(58,60,2,1,rust);
  } else {
    poly([[49,55],[61,55],[58,60],[55,61],[52,60]],plum);
    rect(51,55,8,1,cream);
    rect(53,58,5,2,red);
    rect(54,58,3,1,coral);
  }

  // Folded stocking cap. Its bell bobs one beat behind the pommel.
  poly([[15,19],[19,10],[27,5],[39,2],[56,2],[68,5],[75,10],[81,21],[78,25],[31,29],[32,19],[35,14],[29,14],[21,20]],plum);
  poly([[17,17],[21,10],[31,5],[43,3],[56,4],[70,8],[77,16],[78,22],[33,26],[35,18],[40,12],[29,12],[21,18]],spruce);
  poly([[19,15],[23,9],[34,5],[54,4],[66,7],[74,14],[72,21],[36,24],[38,17],[46,10],[32,10],[24,13]],pine);
  poly([[22,13],[27,8],[36,5],[51,4],[58,6],[49,7],[38,7],[28,10]],mint);
  poly([[39,19],[48,10],[56,8],[48,14],[44,20]],mint);
  line(28,8,38,5,light);
  line(55,5,63,7,mint);
  line(66,9,70,12,mint);
  line(32,18,41,12,night);
  for (const [x,y] of [[36,7],[61,12],[70,15],[50,15]]) {
    rect(x-1,y,3,1,gold);
    rect(x,y-1,1,3,gold);
    dot(x,y,cream);
  }
  ctx.save();
  ctx.translate(18 + round(Math.sin(t*3.4)*2),21 + round(Math.sin(t*3.4-.7)));
  oval(0,0,6,6,plum);
  oval(0,0,5,5,brass);
  oval(-1,-1,4,4,gold);
  rect(-3,-3,3,2,cream);
  rect(-5,1,11,1,rust);
  rect(-1,1,3,3,hair);
  line(-4,3,-2,4,light);
  ctx.restore();
  poly([[26,25],[30,20],[46,17],[71,16],[81,18],[85,22],[84,28],[80,31],[71,29],[46,29],[31,34],[26,32]],plum);
  poly([[27,25],[32,21],[46,18],[71,17],[80,19],[83,22],[83,27],[80,29],[69,27],[45,28],[30,32],[27,30]],shade);
  poly([[27,25],[32,21],[46,18],[70,17],[79,19],[82,22],[81,27],[68,25],[45,26],[30,31],[27,29]],wool);
  poly([[28,25],[33,21],[47,18],[67,17],[78,19],[81,23],[79,25],[67,24],[46,25],[31,29],[28,28]],cream);
  for (const x of [31,35,39,43,67,71,75,79]) {
    const y = 24 + round((x-59)**2 / 140);
    line(x,y,x-1,y-3,wool);
    line(x-1,y-4,x-2,y-6,"#ffffff");
  }
  // The Lean monogram, embroidered on the ivory brim.
  const blue = "#305897";
  for (const [x1,y1,x2,y2] of [[48,20,48,26],[48,26,56,26],[52,20,56,20],
    [52,23,56,23],[56,20,56,26],[56,20,59,26],[58,23,60,23],[59,26,62,20],
    [62,20,62,26],[62,20,67,26],[67,20,67,26]]) {
    line(x1,y1-1,x2,y2-1,blue);
  }
  ctx.restore();

  // The left sleeve follows the mitten, keeping the sheet pickup point fixed.
  const x = round(31 - 25*reach);
  const y = round(74 - 16*reach);
  for (let i=0;i<=12;i++) {
    const f = i/12;
    const sx = round(36 + (x+4-36)*f);
    const sy = round(78 + (y+4-78)*f + reach*5*Math.sin(f*Math.PI));
    oval(sx,sy,9,8,plum);
  }
  for (let i=0;i<=12;i++) {
    const f = i/12;
    const sx = round(36 + (x+4-36)*f);
    const sy = round(78 + (y+4-78)*f + reach*5*Math.sin(f*Math.PI));
    oval(sx,sy,8,7,spruce);
    oval(sx,sy-2,7,5,pine);
    if (i%3 === 2) line(sx-2,sy-6,sx-5,sy-3,mint);
  }
  const rightX = round(81 - bite * 14);
  const dip = reduced ? 0 : Math.max(0, 1 - Math.min(phase, 5-phase) * 3);
  const rightY = snacking ? round(70 - bite * 7 + dip * 18) + lift : 74;
  if (snacking) {
    oval(80,75,11,9,plum);
    oval(80,75,10,8,pine);
    oval(rightX+4,rightY+6,9,8,plum);
    oval(rightX+4,rightY+6,8,7,pine);
    // Chipped chocolate biscuit. The scalloped bite stays missing until
    // the mitten ducks under the desk to collect a fresh one.
    ctx.save();
    ctx.translate(rightX-6,rightY-6);
    const bitten = phase > 2.28;
    const edge = bitten ? [0,1,-1,-1,-3,-5,-6,-7] : [-4,-5,-6,-7,-7,-8,-8,-8];
    for (let j=-8;j<=8;j++) {
      const w = round(Math.sqrt(70-j*j));
      const start = j < 0 ? edge[j+8] : -w;
      rect(start,j,w-start+1,1,plum);
      if (Math.abs(j) < 8) rect(start+1,j,w-start-1,1,brass);
      if (j > -7 && j < 5 && w > start+3) rect(start+2,j,w-start-3,1,gold);
      if (j > -7 && j < 2) dot(start+2,j,light);
    }
    rect(2,-5,2,3,hair);
    rect(1,-4,2,1,rust);
    rect(-5,0,2,2,hair);
    rect(-2,3,3,2,hair);
    rect(2,0,2,2,rust);
    if (!bitten) rect(-4,-4,2,2,hair);
    ctx.restore();
    const fall = (phase-2.28)*2;
    if (fall > 0 && fall < 1) {
      rect(56-round(fall*6),59+lift+round(15*fall),2,2,brass);
      dot(54-round(fall*10),58+lift+round(13*fall),light);
      dot(57,60+lift+round(10*fall),gold);
    }
  }
  for (const [mx,my,dir] of [[x,y,1],[rightX,rightY,-1]]) {
    ctx.save();
    ctx.translate(mx,my);
    ctx.scale(dir,1);
    oval(5,5,8,6,plum);
    oval(5,5,7,5,wool);
    oval(6,4,6,4,cream);
    line(10,3,8,7,wool);
    oval(0,0,6,7,plum);
    oval(5,-3,3,4,plum);
    oval(0,0,5,6,ruby);
    oval(5,-3,2,3,red);
    oval(-1,-1,4,5,red);
    line(-4,-3,-2,-5,coral);
    rect(-2,-5,3,1,gold);
    line(3,-1,5,-2,ruby);
    rect(-3,0,5,1,cream);
    rect(-1,-2,1,5,cream);
    dot(-1,0,gold);
    ctx.restore();
  }
}
