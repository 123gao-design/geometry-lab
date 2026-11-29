import { V } from '../../../lib/board.js';
import { AlgebraBoard, math, presets, tones, vertex } from '../algebra-board.js';
import { compose, cycles, permutations } from './s3.js';

export function createBoard(root) {
  const B = new AlgebraBoard(root, 230);
  let p = 4, k = 1;
  const select = presets(B, cycles.map(math), i => { p = i; });
  const perm = B.readout('所选置换', 'blue'), power = B.readout('当前幂', 'gold'), ord = B.readout('置换的阶', 'mint');
  const verdict = B.chipM('复合结果');
  B.setLegend(tones.slice(0, 3).map((tone, i) => [tone, '$' + (i + 1) + '$ 的去向']));
  B.renderFn = () => {
    let result = 0;
    for (let i = 0; i < k; i++) result = compose(p, result);
    let order = 1, iter = p;
    while (iter !== 0) { iter = compose(p, iter); order++; }
    const x = i => 92 + 163 * i, top = 42, bottom = 186;
    permutations[result].forEach((v, i) => {
      B.arrow(V(x(i), top + 18), V(x(v - 1), bottom - 18), { stroke: B.diagramColors[tones[i]], 'stroke-width': 2 });
      vertex(B, V(x(i), top), i + 1, tones[i]);
      vertex(B, V(x(v - 1), bottom), v, tones[i], true);
    });
    select(p);
    perm(math(cycles[p]));
    power(math(cycles[result]));
    ord(math(order));
    verdict(result === 0 ? '三个位置全部复原，当前幂为恒等置换' : `再复合 $${order - k % order}$ 次，三个位置将同时复原`);
  };
  B.slider('复合次数 k', 1, 6, 1, k, v => { k = v; B.render(); });
  B.hintM('两排都按原有编号排列。沿箭头从上排读取每个位置的像。');
  B.render();
  return B;
}
