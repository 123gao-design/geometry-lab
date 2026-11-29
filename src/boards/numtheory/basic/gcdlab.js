import { NumberBoard, box, integerSlider, label } from '../number-board.js';

const COL = ['#ffd166', '#5cadff', '#c084fc', '#67e8f9', '#4ade80', '#ff9e4a'];

function euclid(a, b) {
  const steps = [];
  let x = a, y = b;
  while (y > 0) {
    const q = Math.floor(x / y), r = x - q * y;
    steps.push({ x, y, q, r });
    x = y; y = r;
  }
  return { g: x, steps };
}
function bezout(a, b) {
  if (b === 0) return { g: a, x: 1, y: 0 };
  const t = bezout(b, a % b);
  return { g: t.g, x: t.y, y: t.x - Math.floor(a / b) * t.y };
}
// 矩形被正方形铺满时的摆法：每次沿当前较长的一边排满正方形
function tilt(a, b) {
  const out = [];
  let x = 0, y = 0, w = a, h = b, k = 0;
  for (let guard = 0; guard < 200 && w > 1e-9 && h > 1e-9; guard++) {
    if (w >= h) {
      const n = Math.floor(w / h + 1e-9);
      for (let i = 0; i < n; i++) out.push({ x: x + i * h, y, s: h, k });
      x += n * h; w -= n * h;
    } else {
      const n = Math.floor(h / w + 1e-9);
      for (let i = 0; i < n; i++) out.push({ x, y: y + i * w, s: w, k });
      y += n * w; h -= n * w;
    }
    k++;
  }
  return out;
}

export function createBoard(root) {
  const B = new NumberBoard(root), st = { a: 30, b: 18 };
  const divisions = B.sideFormula('辗转相除'), identity = B.sideFormula('裴蜀等式');
  const result = B.readout('最大公约数', 'mint'), length = B.readout('除法步数', 'blue');
  const judge = B.chipM('判读');
  B.setLegend([['gold', '第一轮铺方'], ['blue', '第二轮铺方']]);
  B.renderFn = () => {
    const { a, b } = st, { g, steps } = euclid(a, b), bz = bezout(a, b);
    const scale = Math.min((B.w - 86) / a, (B.h - 55) / b);
    const left = (B.w - a * scale) / 2 + 12, top = (B.h - b * scale) / 2 + 5;
    for (const q of tilt(a, b)) {
      const size = q.s * scale, color = COL[q.k % COL.length];
      const tile = box(B, left + q.x * scale, top + q.y * scale, size, size, color);
      tile.setAttribute('rx', 0);
      if (size > 25) label(B, left + (q.x + q.s / 2) * scale, top + (q.y + q.s / 2) * scale, `$${q.s}$`, color, 14, size);
    }
    label(B, left + a * scale / 2, top - 14, `$a=${a}$`, '#aebdd2');
    label(B, left - 25, top + b * scale / 2, `$b=${b}$`, '#aebdd2', 13, 46);
    divisions(steps.map(s => `$${s.x}=${s.q}\\cdot ${s.y}+${s.r}$`).join('　'));
    identity(`$${a}\\cdot (${bz.x})+${b}\\cdot (${bz.y})=${g}$`);
    result(`$${g}$`); length(`$${steps.length}$`);
    judge(`最后一轮用边长为 $${g}$ 的正方形恰好铺满余下的矩形`, 'ok');
  };
  integerSlider(B, '长边 a', st, 'a', 8, 40, 'a');
  integerSlider(B, '宽边 b', st, 'b', 4, 26, 'b');
  B.hintM('每一轮沿较长的一边铺正方形，未铺满的长度就是这一步除法的余数。');
  B.render();
  return B;
}
