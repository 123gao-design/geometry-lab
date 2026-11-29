import { NumberBoard, dial, integerSlider } from '../number-board.js';
import { V } from '../../../lib/board.js';

export function createBoard(root) {
  const B = new NumberBoard(root), st = { m: 7, a: 47, b: 26 };
  B.values.classList.add('vertical-readings');
  const first = B.sideFormula('第一根指针'), second = B.sideFormula('第二根指针');
  const ra = B.readout('$a\\bmod m$', 'gold'), rb = B.readout('$b\\bmod m$', 'violet');
  const diff = B.readout('$a-b$', 'mint'), judge = B.chipM('判读');
  B.setLegend([['gold', '$a$ 的指针'], ['violet', '$b$ 的指针']]);
  B.renderFn = () => {
    const { a, b, m } = st, at = dial(B, m), center = V(B.w / 2, B.h / 2);
    const same = a % m === b % m;
    for (const [v, color, offset] of [[a, '#ffd166', 0], [b, '#c084fc', same ? -22 : 0]]) {
      const p = at(v % m, offset);
      B.seg(center, p, { stroke: color, 'stroke-width': 2.3 });
      B.dot(p, 5, { fill: color });
    }
    B.dot(center, 3, { fill: '#93a1b5' });
    const division = v => `$${v}=${m}\\cdot ${Math.floor(v / m)}+${v % m}$`;
    first(division(a)); second(division(b));
    ra(`$${a % m}$`); rb(`$${b % m}$`); diff(`$${a - b}$`);
    judge(same ? `两针同刻度，$${a}\\equiv ${b}\\pmod{${m}}$` : `两针异刻度，$${m}\\nmid (${a}-${b})$`, same ? 'ok' : '');
  };
  integerSlider(B, '模 m', st, 'm', 3, 12, 'm');
  integerSlider(B, '数 a', st, 'a', 0, 60, 'a');
  integerSlider(B, '数 b', st, 'b', 0, 60, 'b');
  B.hintM('将一个数增加模数的整数倍，观察它的指针落在哪里。');
  B.render();
  return B;
}
