import { V, mk } from '../../../lib/board.js';
import { AlgebraBoard, edge, indices, label, math, mod, ring } from '../algebra-board.js';

export function createBoard(root) {
  const B = new AlgebraBoard(root);
  let n = 5, k = 1, reflection = false;
  const group = B.readout('群阶', 'blue'), fixed = B.readout('不动顶点数', 'mint');
  const rule = B.sideFormula('顶点编号映射'), verdict = B.chipM('本次变换');
  B.renderFn = () => {
    const pts = ring(n, 116), outside = ring(n, 137);
    const images = indices(n).map(i => mod(reflection ? 1 - k - i : i + k, n));
    mk('polygon', { points: pts.map(p => p.x + ',' + p.y).join(' '), fill: B.wash('blue', .08), stroke: B.diagramColors.blue, 'stroke-width': 2 }, B.dyn);
    if (reflection) {
      const a = Math.PI * (1 - k) / n;
      const dx = 142 * Math.sin(a), dy = -142 * Math.cos(a);
      edge(B, V(255 - dx, 162 - dy), V(255 + dx, 162 + dy), 'violet', 1.5, true);
    }
    if (images[0] !== 0) B.arrow(pts[0], pts[images[0]], { stroke: B.diagramColors.gold, 'stroke-width': 2 });
    pts.forEach((p, i) => {
      const tone = i === images[0] ? 'gold' : images[i] === i ? 'mint' : 'blue';
      B.dot(p, tone === 'blue' ? 3.4 : 5, { fill: B.diagramColors[tone] });
      label(B, outside[i], i, tone);
    });
    B.setLegend([['blue', '原顶点'], ['gold', '顶点 $0$ 的像', 'point'], ['mint', '其余不动顶点', 'point'],
      ...(reflection ? [['violet', '反射轴', 'dashed']] : [])]);
    group(math(2 * n));
    fixed(math(images.filter((v, i) => v === i).length));
    rule(reflection ? `$i\\mapsto ${mod(1 - k, n)}-i\\pmod{${n}}$` : `$i\\mapsto i+${k}\\pmod{${n}}$`);
    verdict(reflection ? '轴上的顶点固定，轴外的顶点两两交换' : k === 0 ? '恒等变换固定所有顶点' : `绕中心顺时针旋转 $${Number((360 * k / n).toFixed(1))}^\\circ$，所有顶点都移到新位置`);
  };
  B.slider('边数 n', 3, 8, 1, n, v => {
    n = v;
    k = 0;
    steps.max = n - 1;
    steps.sync(k);
    B.render();
  });
  const steps = B.slider('旋转格数 k', 0, 7, 1, k, v => { k = mod(v, n); steps.sync(k); B.render(); });
  steps.max = n - 1;
  B.toggleBtn('反射', false, on => { reflection = on; B.render(); });
  B.hintM('编号从零开始。先旋转指定格数，再按开关决定是否反射，观察顶点零的去向。');
  B.render();
  return B;
}
