import { V } from '../../../lib/board.js';
import { NumberBoard, gcd, integerSlider } from '../number-board.js';

export function createBoard(root) {
  const B = new NumberBoard(root), st = { a: 4, b: 6, c: 14 };
  const line = B.sideFormula('直线方程'), solution = B.sideFormula('整数通解');
  const divisor = B.readout('$\\gcd(a,b)$', 'blue'), particular = B.readout('特解', 'mint');
  const judge = B.chipM('判读');
  B.setLegend([['blue', '实数解'], ['gold', '整数解', 'point'], ['mint', '选取的特解', 'point']]);
  B.renderFn = () => {
    const { a, b, c } = st, d = gcd(a, b), stepX = b / d, stepY = -a / d;
    let base;
    for (let x = 0; x < stepX; x++) {
      const y = (c - a * x) / b;
      if (Number.isInteger(y)) { base = [x, y]; break; }
    }
    const x0 = base?.[0] ?? c / (2 * a), y0 = base?.[1] ?? c / (2 * b);
    const extent = Math.max(4, Math.abs(stepY) + 1, stepX * .75);
    const m = B.isoFit(x0 - extent, x0 + extent, y0 - extent, y0 + extent, [22, 18, B.w - 44, B.h - 36], 8);
    B.grid({ ...m, sx: 1, sy: 1, lx: 2, ly: 2 });
    B.plot(x => (c - a * x) / b, m, { stroke: '#5cadff', 'stroke-width': 2.1 });
    for (let x = Math.ceil(m.X0); x <= m.X1; x++) {
      const y = (c - a * x) / b;
      if (!Number.isInteger(y) || y < m.Y0 || y > m.Y1) continue;
      B.dot(V(m.px(x), m.py(y)), 5, { fill: x === x0 ? '#67e8f9' : '#ffd166' });
    }
    line(`$${a}x+${b}y=${c}$`);
    solution(base ? `$(x,y)=(${x0},${y0})+t(${stepX},${stepY})$，$t\\in\\mathbb Z$` : '$\\varnothing$');
    divisor(`$${d}$`); particular(base ? `$(${x0},${y0})$` : '无');
    judge(base ? `沿直线向右移动 $${stepX}$ 格、向下移动 $${-stepY}$ 格，就到达相邻整数解` : `$${d}\\nmid ${c}$，直线没有经过整数格点`, base ? 'ok' : 'warn');
  };
  integerSlider(B, '系数 a', st, 'a', 1, 6, 'a');
  integerSlider(B, '系数 b', st, 'b', 1, 6, 'b');
  integerSlider(B, '右端 c', st, 'c', 1, 30, 'c');
  B.hintM('固定两个系数，逐步改变右端，观察整点在哪些平行直线上出现。');
  B.render();
  return B;
}
