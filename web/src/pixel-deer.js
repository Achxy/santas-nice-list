// Each strip is [left edge, number of scanlines]. Paint up to the centre seam.
// Both halves share the silhouette, with separate lighting and ear poses.
const ink = '#321830', dark = '#713340', brown = '#a64c36', fur = '#d87736',
  light = '#fda949', gold = '#ffc24a', butter = '#ffe39b', cream = '#fff4cf',
  tan = '#f6b568', peach = '#e98e56', pink = '#ff856b', red = '#bd394b',
  pine = '#12705a', green = '#4dbc87', deep = '#143846', sky = '#9df4b0'

export function drawDeer(ctx, { time, lookX, lookY, handing, blocked, reduced }) {
  const t = reduced ? 0 : time
  const dx = reduced ? 0 : Math.round(lookX * 2)
  const dy = reduced ? 0 : Math.round(lookY * 2)
  const blink = (t + .63) % 4.3
  const dip = reduced ? 0 : Math.round(Math.sin(handing * Math.PI) * 2)
  const bob = (Math.sin(3 * t) > .18 ? -1 : 0) + dip
  let flip = false, y0 = 0
  function box(x, y, w, h, color) {
    ctx.fillStyle = color
    ctx.fillRect(flip ? 78 - x - w : x, y + y0, w, h)
  }
  function strip(y, color, runs, end = 39) {
    for (let i = 0; i < runs.length; i += 2) {
      box(runs[i], y, end - runs[i], runs[i + 1], color)
      y += runs[i + 1]
    }
  }
  function stamp(x, y, colors, rows) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j]
      for (let i = 0; i < row.length;) {
        let end = i + 1
        while (row[end] === row[i]) end++
        if (row[i] !== '.') box(x + i, y + j, end - i, 1, colors[row[i]])
        i = end
      }
    }
  }

  for (flip of [false, true]) {
    y0 = 0
    const rim = flip ? peach : butter
    // Coat, sleeves and two rows of ribbing on the scarf.
    strip(72, ink, [18,3,13,4,9,13])
    strip(77, brown, [17,4,12,10])
    strip(82, fur, [21,4,20,5])
    strip(85, tan, [32,2,29,4])
    strip(64, ink, [18,2,15,2,13,6,15,2,14,5,16,2,20,2,28,1])
    strip(65, deep, [19,2,16,2,15,4,17,4,16,3,18,2,22,1,27,1])
    strip(68, pine, [17,2,16,3,19,2,22,1])
    strip(76, pine, [17,3,19,2,22,1])
    box(16,69,3,4,green)
    box(19,72,4,2,green)
    box(18,76,3,3,green)
    box(21,79,4,2,green)
    box(17,70,1,2,sky)
    for (let x = 21; x <= 25; x += 4) {
      box(x,74,2,1,deep)
      box(x,77,1,2,butter)
      box(x+1,78,1,2,gold)
    }

    y0 = bob
    // Branched antlers in three bands of honey-coloured wood.
    stamp(6,1,[ink,dark,brown,fur,rim],[
      '..........0000',
      '.........044330',
      '.........043210',
      '.........043210',
      '.........043210',
      '.0000....043210.....000',
      '044330...043210....04430',
      '043210...043210....04310',
      '043210...043210....04310',
      '.043210..043210....04310',
      '.04332100433210...043210',
      '..0443322333210..043210',
      '...04443333322100433210',
      '....001122233321233210',
      '......000001233333210',
      '...........012333110',
      '............0123320',
      '.............0123310',
      '..............0123310',
      '...............0123320',
      '................0123310',
      '.................0123210',
      '..................012210',
      '...................01110',
      '....................000',
    ])
    const earPhase = (t + (flip ? 1.5 : .23)) % 4.9
    const droop = blocked ? 7 : earPhase < .12 ? -4 : earPhase < .22 ? 2 : 0
    // Shear from the ear root, so only the tips flick.
    const ear = [
      '.000000', '0444444000', '0433333444000', '043222333344400',
      '04321122233334400', '0432155112223333400',
      '.0432166551122333340', '.04321666655112233340',
      '..04321566665511233340', '..04321556666651123330',
      '...0432155666665112330', '...0433215556666511230',
      '....043321555566651120','.....04332115555551120',
      '......0433321111111220','.......04233322222220',
      '........011222222110','..........001111100','............00000'
    ]
    const palette = [ink, dark, brown, fur, rim, red, pink]
    for (let j = 0; j < ear.length; j++) {
      for (let x = 0; x < ear[j].length; x++) {
        if (ear[j][x] !== '.') box(x, 25+j+Math.round((22-x)*droop/22), 1, 1, palette[ear[j][x]])
      }
    }

    strip(20,ink,[33,1,29,1,26,2,23,2,20,2,18,2,16,3,14,4,13,7,12,6,10,4,11,3,13,3,15,2,18,2,21,2,25,2,31,2])
    strip(22,dark,[30,1,27,2,24,2,21,2,19,2,17,3,15,5,14,8,13,4,12,3,13,3,15,2,17,2,20,2,24,2,28,2,33,1])
    strip(22,flip ? brown : light,[31,1,27,2,24,2,21,2,19,2,17,3,16,4,15,8,14,5,12,3,14,2,16,2,18,2,20,2,24,2,28,2])
    strip(24,fur,[30,2,26,2,23,2,21,2,19,3,18,4,17,9,16,6,17,4,20,3,24,2,28,2])
    strip(25,flip ? fur : light,[31,2,28,2,25,2,23,2,26,2,31,2,34,3])
    if (!flip) box(21,29,2,2,rim)
    if (!flip) box(19,31,2,3,rim)
    // Pale mask and cheek tufts.
    strip(38,peach,[23,2,20,3,18,5,16,3,14,3,15,3,18,3,21,2,25,2,29,2],31)
    strip(40,tan,[23,2,20,3,18,5,16,3,15,2,17,3,20,3,24,2,27,2],31)
    box(30,38,4,5,fur)
    box(32,43,2,4,fur)
    box(30,31,3,3,cream)
    box(35,35,2,2,butter)
    const brow = blocked ? -2 : 0
    box(20,38+brow,3,2,dark)
    box(23,37+brow,6,2,dark)
    box(29,blocked ? 34 : 38,3,2,dark)
    box(31,blocked ? 33 : 39,2,1,dark)
    if (blocked) box(29,35,1,2,dark)
    if (blink < .11) {
      box(20,49,3,2,ink)
      box(23,50,8,2,ink)
      box(31,49,3,2,ink)
    } else {
      strip(41,ink,[23,1,21,2,19,9,21,2,23,1],27)
      strip(41,ink,[27,15],31)
      strip(42,ink,[31,12],33)
      box(33,44,2,10,ink)
      box(21,52,12,2,ink)
      box(21,44,12,9,cream)
      box(23,43,8,11,cream)
      box(22,44,10,1,butter)
      const px = 23 + (flip ? -dx : dx)
      const py = 44 + dy
      stamp(px,py,[ink,dark,light,cream],[
        '..0000..','.000000.','03330000','03330000','03000000',
        '00000000','00000110','01001110','.111220.','..0000..'
      ])
    }
    box(16,55,9,3,red)
    box(18,54,6,5,pink)
    box(19,55,1,2,cream)
    box(22,55,1,2,cream)
    strip(54,peach,[33,2,29,2,26,5,28,2,31,2,34,1])
    strip(55,cream,[32,2,29,2,27,3,29,2,32,2])
    box(31,61,2,1,peach)
    box(34,62,1,1,peach)
    // Dark velvet nose.
    strip(53,ink,[34,1,32,6,34,2,36,1])
    strip(54,dark,[35,1,33,4,35,1])
    if (blocked) {
      box(36,63,3,2,ink)
      box(35,64,2,2,ink)
    } else {
      box(34,63,2,2,dark)
      box(36,65,3,1,dark)
    }
    y0 = 0
    box(18,73,2,1,cream)
    box(20,74,2,1,gold)
    stamp(6,74,[ink,dark,brown,fur,rim,'#553048','#97535a'],[
      '.......0000000','.....00444433300','....0443333333220',
      '...043333333332210','..0433333333322210',
      '..0433322222222110','.04332000000000110',
      '.04320566666555010','043205665555555500',
      '043205655550055550','043205555550055550',
      '042105555550055550','021105555550055550',
      '011105555500005550','011100000000000000',
      '.0000000000000000'
    ])
  }
  flip = false
  y0 = bob
  box(35,55,4,2,cream)
  box(34,56,1,2,peach)
  box(37,27,4,4,cream)
  box(39,24,5,2,fur)
  box(44,22,2,2,fur)
  // Windswept forelock.
  stamp(30,15,[ink,brown,fur,light,butter],[
    '........0000','00....004430','040..044330...00',
    '0430044333000040','0433433333444330',
    '.03333333333330','..033333333330','...3333333332',
    '....33333332','.....333332','......3332'
  ])
  y0 = 0
  // Gold piping around a navy woven patch. Lowercase 5-pixel lettering.
  strip(69, ink, [27,1,25,15,27,1], 51)
  box(51,70,2,15,ink)
  box(27,70,24,15,gold)
  box(26,71,26,13,gold)
  box(28,71,22,13,deep)
  box(27,72,24,11,deep)
  stamp(29,73,[cream],[
    '.000...0..0..0..0000',
    '....0..0..0..0.0....',
    '.0000..0..0..0..000.',
    '0...0...0.0.0......0',
    '.00000..00.00..0000.',
  ])
  box(30,79,2,1,gold)
  box(32,80,3,1,gold)
  box(35,81,8,1,gold)
  box(43,80,3,1,gold)
  box(46,79,3,1,gold)
  box(45,79,1,1,gold)
  box(48,80,1,1,gold)
}
