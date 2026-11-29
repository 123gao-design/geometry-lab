import { AlgebraBoard, indices, math, presets, table } from '../algebra-board.js';
import { compose, cycles } from './s3.js';

const groups = [
  { name: '\\mathbb Z_4', names: indices(4), op: (a, b) => (a + b) % 4, symbol: '+' },
  { name: 'V_4', names: ['e', 'a', 'b', 'c'], op: (a, b) => a ^ b, symbol: '\\cdot' },
  { name: 'S_3', names: cycles, op: compose, symbol: '\\circ' },
];
export function createBoard(root) {
  const B = new AlgebraBoard(root);
  let group = 0;
  const select = presets(B, groups.map(g => math(g.name)), i => { group = i; });
  const order = B.readout('群阶', 'blue'), identity = B.readout('幺元', 'gold');
  const rule = B.sideFormula('运算'), verdict = B.chipM('交换性');
  B.renderFn = () => {
    const g = groups[group];
    select(group);
    const diff = (a, b) => g.op(a, b) !== g.op(b, a);
    table(B, g.names, g.op, (a, b, v) => v === 0 ? 'gold' : diff(a, b) ? 'violet' : 'blue', g.symbol);
    B.setLegend([['gold', '乘积或和为幺元'], ...(group === 2 ? [['violet', '换序后结果不同']] : [['blue', '其余格']])]);
    order(math(g.names.length));
    identity(math(g.names[0]));
    rule(['模 $4$ 加法', '$a^2=b^2=c^2=e$', '先作列置换，再作行置换'][group]);
    verdict(group === 2 ? '$(12)(13)=(132)$，$(13)(12)=(123)$，两项不同' : '沿主对角线交换行列，结果相同，是交换群');
  };
  B.hintM('读一格，再读它关于主对角线的对称格。金色格给出每个元素的逆元。');
  B.render();
  return B;
}
