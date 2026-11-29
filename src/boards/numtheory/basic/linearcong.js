import { NumberBoard, dial, gcd, integerSlider } from '../number-board.js';
import { V } from '../../../lib/board.js';

export function createBoard(root) {
  const B = new NumberBoard(root), st = { a: 4, b: 8, m: 12 };
  const equation = B.sideFormula('一次同余式'), solution = B.sideFormula('模内解集');
  const divisor = B.readout('$d=\\gcd(a,m)$', 'blue'), count = B.readout('解个数', 'gold');
  const judge = B.chipM('判读');
  B.setLegend([['gold', '满足方程的刻度', 'point'], ['guide', '其余刻度', 'dashed']]);
  B.renderFn = () => {
    const { a, b, m } = st, d = gcd(a, m), at = dial(B, m), sols = [];
    for (let x = 0; x < m; x++) {
      if ((a * x - b) % m) continue;
      sols.push(x);
      B.seg(V(B.w / 2, B.h / 2), at(x), { stroke: '#ffd166', 'stroke-opacity': .45 });
      B.dot(at(x), 5, { fill: '#ffd166' });
    }
    equation(`$${a}x\\equiv ${b}\\pmod{${m}}$`);
    solution(sols.length ? sols.map(x => `$${x}$`).join('，') : '$\\varnothing$');
    divisor(`$${d}$`); count(`$${sols.length}$`);
    judge(sols.length ? `$d\\mid b$，相邻解相隔 $m/d=${m / d}$` : '$d\\nmid b$，同余式无解', sols.length ? 'ok' : 'warn');
  };
  integerSlider(B, '系数 a', st, 'a', 1, 12, 'a');
  integerSlider(B, '右端 b', st, 'b', 0, 11, 'b');
  integerSlider(B, '模 m', st, 'm', 2, 12, 'm');
  B.hintM('每个刻度代表一个候选余数。改变右端，观察满足同余式的刻度如何移动。');
  B.render();
  return B;
}
