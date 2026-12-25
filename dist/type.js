// Five-bit rows, seven rows to the baseline. Two extra rows for descenders.
(() => {
  'use strict';
  const glyphs = {
    '&': [12,18,18,12,21,18,13],
    A: [4,10,17,17,31,17,17],  B: [30,17,17,30,17,17,30],
    C: [14,17,16,16,16,17,14], D: [30,17,17,17,17,17,30],
    E: [31,16,16,30,16,16,31], F: [31,16,16,30,16,16,16],
    G: [14,17,16,23,17,17,14], H: [17,17,17,31,17,17,17],
    I: [31,4,4,4,4,4,31],      J: [31,2,2,2,2,18,12],
    K: [17,18,20,24,20,18,17], L: [16,16,16,16,16,16,31],
    M: [17,27,31,21,17,17,17], N: [17,25,25,21,19,19,17],
    O: [14,17,17,17,17,17,14], P: [30,17,17,30,16,16,16],
    Q: [14,17,17,17,21,18,13], R: [30,17,17,30,20,18,17],
    S: [14,17,16,14,1,17,14],  T: [31,4,4,4,4,4,4],
    U: [17,17,17,17,17,17,14], V: [17,17,17,17,17,10,4],
    W: [17,17,17,21,21,21,10], X: [17,17,10,4,10,17,17],
    Y: [17,17,10,4,4,4,4],     Z: [31,1,2,4,8,16,31],

    a: [0,0,14,1,15,17,15],    b: [16,16,30,17,17,17,30],
    c: [0,0,14,17,16,17,14],   d: [1,1,15,17,17,17,15],
    e: [0,0,14,17,31,16,14],   f: [3,4,4,31,4,4,4],
    g: [0,0,15,17,17,17,15,1,14], h: [16,16,30,17,17,17,17],
    i: [4,0,28,4,4,4,31],      j: [2,0,14,2,2,2,2,18,12],
    k: [16,16,17,18,28,18,17], l: [28,4,4,4,4,4,31],
    m: [0,0,26,21,21,21,21],   n: [0,0,22,25,17,17,17],
    o: [0,0,14,17,17,17,14],   p: [0,0,30,17,17,17,30,16,16],
    q: [0,0,15,17,17,17,15,1,1], r: [0,0,22,25,16,16,16],
    s: [0,0,15,16,14,1,30],    t: [8,8,30,8,8,9,6],
    u: [0,0,17,17,17,19,13],   v: [0,0,17,17,17,10,4],
    w: [0,0,17,17,21,21,10],   x: [0,0,17,10,4,10,17],
    y: [0,0,17,17,17,11,5,2,12], z: [0,0,31,2,4,8,31],

    0: [14,17,17,17,17,17,14], 1: [4,12,4,4,4,4,14],
    2: [14,17,1,2,4,8,31],     3: [14,17,1,6,1,17,14],
    4: [2,6,10,18,31,2,2],     5: [31,16,16,30,1,17,14],
    6: [14,16,16,30,17,17,14], 7: [31,1,2,4,8,8,8],
    8: [14,17,17,14,17,17,14], 9: [14,17,17,15,1,17,14],

    ' ': [],                      '*': [4,4,31,14,17],
    '-': [0,0,0,31],              '>': [16,8,4,2,4,8,16],
    '<': [1,2,4,8,4,2,1],         '+': [0,4,4,31,4,4],
    '.': [0,0,0,0,0,0,4],         ':': [0,0,4,0,0,4],
    '/': [0,1,2,4,8,16],          '!': [4,4,4,4,4,0,4],
    '?': [14,17,1,2,4,0,4],       '%': [25,25,2,4,8,19,19],
    '(': [2,4,8,8,8,4,2],         ')': [8,4,2,2,2,4,8],
    ',': [0,0,0,0,0,4,4,8],       '#': [10,10,31,10,31,10,10],
    '@': [14,17,23,21,23,16,14],  '=': [0,0,31,0,31],
    '[': [14,8,8,8,8,8,14],       ']': [14,2,2,2,2,2,14],
    "'": [4,4],                   '_': [0,0,0,0,0,0,31],
    '•': [0,0,4,14,4],            '|': [4,4,4,4,4,4,4],
    '×': [0,17,10,4,10,17]
  };
  // The larger speed readout is slightly narrower, with an extra horizontal row.
  const dial = {
    0: [14,17,17,19,25,17,17,14], 1: [4,12,4,4,4,4,4,14],
    2: [14,17,1,2,4,8,16,31],    3: [14,17,1,6,1,1,17,14],
    4: [2,6,10,18,18,31,2,2],    5: [31,16,16,30,1,1,17,14],
    6: [14,17,16,30,17,17,17,14],7: [31,1,2,2,4,8,8,8],
    8: [14,17,17,14,17,17,17,14],9: [14,17,17,17,15,1,17,14]
  };

  // Keep the text as a single sprite so canvas shadows follow the full word.
  const cache = new Map();
  const width = (text, advance) => String(text).length * advance;
  function typeset(text, advance, height, color) {
    const speed = height >= 32 && /^\d+$/.test(text);
    const rows = speed ? 8 : 7;
    const step = height / rows;
    const ink = Math.min(advance * .834, height * (speed ? .7 : .716));
    const scale = height < 25 ? 3 : 2;
    const sprite = document.createElement('canvas');
    sprite.width = Math.ceil(width(text, advance) * scale);
    sprite.height = Math.ceil(step * (rows + (/[gjpqy,]/.test(text) ? 2 : 0)) * scale);
    const g = sprite.getContext('2d');
    g.fillStyle = color;
    for (let i = 0; i < text.length; i++) {
      const bits = (speed ? dial : glyphs)[text[i]] || glyphs['?'];
      const edge = n => Math.round((i * advance + ink * n / 5) * scale);
      for (let r = 0; r < bits.length; r++) {
        const top = Math.round(r * step * scale);
        const bottom = Math.round((r + 1) * step * scale);
        for (let c = 0; c < 5; c++) {
          if (bits[r] & (16 >> c)) {
            const left = edge(c);
            g.fillRect(left, top, edge(c + 1) - left, bottom - top);
          }
        }
      }
    }
    return { sprite, w: sprite.width / scale, h: sprite.height / scale };
  }
  function draw(ctx, text, x, y, advance, height, color) {
    text = String(text);
    if (!text) return;
    const key = [color, advance, height, text].join(':');
    let line = cache.get(key);
    if (!line) {
      line = typeset(text, advance, height, color);
      if (cache.size >= 128) cache.delete(cache.keys().next().value);
      cache.set(key, line);
    }
    const smoothing = ctx.imageSmoothingEnabled;
    if (!smoothing) ctx.imageSmoothingEnabled = true;
    ctx.drawImage(line.sprite, x, y, line.w, line.h);
    if (!smoothing) ctx.imageSmoothingEnabled = false;
  }
  window.Pixel = { draw, width };
})();
