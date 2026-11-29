import { NumberBoard, box, integerSlider, label } from '../number-board.js';
import { V } from '../../../lib/board.js';

export function createBoard(root) {
  const B = new NumberBoard(root, 520, 230), st = { a: 47, m: 7 };
  const division = B.sideFormula('带余除法');
  const quotient = B.readout('商 $q$', 'blue'), remainder = B.readout('余数 $r$', 'orange');
  const judge = B.chipM('判读');
  B.setLegend([['blue', '满组'], ['orange', '余数'], ['gold', '被除数 $a$', 'point']]);
  B.renderFn = () => {
    const { a, m } = st, q = Math.floor(a / m), r = a % m;
    const groups = q + Number(r > 0), gap = 5, width = m * 8 + 9;
    const cols = Math.floor((B.w - 28) / (width + gap)), rows = Math.ceil(groups / cols);
    for (let g = 0; g < groups; g++) {
      const row = Math.floor(g / cols), len = Math.min(cols, groups - row * cols);
      const x = (B.w - len * (width + gap) + gap) / 2 + (g % cols) * (width + gap);
      const y = 70 + (row - rows / 2) * 29;
      const full = g < q, color = full ? '#5cadff' : '#ff9e4a';
      box(B, x, y, width, 23, color);
      for (let j = 0; j < m; j++) {
        const filled = full || j < r;
        B.dot(V(x + 8.5 + j * 8, y + 11.5), 2.5, filled ? { fill: color } : { fill: 'none', stroke: color, 'stroke-opacity': .35 });
      }
    }
    if (!groups) label(B, B.w / 2, 70, '空组', '#93a1b5');
    const intervals = Math.max(2, q + 1), limit = intervals * m, y = 165;
    const px = v => 32 + v / limit * (B.w - 73);
    B.arrow(V(19, y), V(B.w - 17, y), { stroke: '#8fa3bd' });
    B.seg(V(px(0), y), V(px(q * m), y), { stroke: '#5cadff', 'stroke-width': 4 });
    B.seg(V(px(q * m), y), V(px(a), y), { stroke: '#ff9e4a', 'stroke-width': 4 });
    for (let k = 0; k <= intervals; k++) {
      const x = px(k * m);
      B.seg(V(x, y - 5), V(x, y + 6), { stroke: '#5cadff' });
      const sparseTick = k % Math.ceil(intervals / 8) === 0 && (intervals - k > 1 || intervals < 12);
      if (sparseTick || k === intervals) label(B, x, y + 19, `$${k * m}$`, '#93a1b5', 12, 32);
    }
    B.dot(V(px(a), y), 5, { fill: '#ffd166' });
    label(B, px(a), y - 17, `$a=${a}$`, '#ffd166', 14, 60);
    division(`$${a}=${m}\\cdot ${q}+${r}$`); quotient(`$${q}$`); remainder(`$${r}$`);
    judge(r ? `再添 $${m - r}$ 个点，就能凑满下一组` : `余数为 $0$，$${m}\\mid ${a}$`, r ? '' : 'ok');
  };
  integerSlider(B, '被除数 a', st, 'a', 0, 60, 'a');
  integerSlider(B, '除数 m', st, 'm', 2, 12, 'm');
  B.hintM('逐个增加点，观察最后一组填满时，商和余数怎样变化。');
  B.render();
  return B;
}
