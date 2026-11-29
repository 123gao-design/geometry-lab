import { V, mk } from '../../../lib/board.js';
import { AlgebraBoard, edge, label, math, presets, ring, vertex } from '../algebra-board.js';

const bridges = [[0, 1], [0, 1], [0, 2], [0, 2], [0, 3], [1, 3], [2, 3]];
const cycle = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]];
export function createBoard(root) {
  const B = new AlgebraBoard(root);
  let mode = 0;
  const select = presets(B, ['柯尼斯堡七桥', '五边形回路'], i => { mode = i; });
  const count = B.readout('奇数度顶点数', 'orange'), trail = B.readout('欧拉通路', 'blue'), circuit = B.readout('欧拉回路', 'mint');
  const hamilton = B.chipM('哈密顿回路');
  B.setLegend([['blue', '边'], ['orange', '奇数度顶点'], ['mint', '偶数度顶点']]);
  B.renderFn = () => {
    const pts = mode ? ring(5, 113) : [V(103, 163), V(254, 51), V(254, 272), V(414, 163)];
    const edges = mode ? cycle : bridges, degree = Array(pts.length).fill(0);
    edges.forEach(([a, b], i) => {
      degree[a]++;
      degree[b]++;
      if (!mode && i < 4) {
        const p = pts[a], q = pts[b], side = i % 2 ? 1 : -1;
        const mx = (p.x + q.x) / 2 - side * .22 * (q.y - p.y), my = (p.y + q.y) / 2 + side * .22 * (q.x - p.x);
        mk('path', { d: `M${p.x} ${p.y} Q${mx} ${my} ${q.x} ${q.y}`, stroke: B.diagramColors.blue, 'stroke-width': 2, fill: 'none' }, B.dyn);
      } else edge(B, pts[a], pts[b]);
    });
    pts.forEach((p, i) => {
      const odd = degree[i] % 2;
      vertex(B, p, degree[i], odd ? 'orange' : 'mint', !!odd);
      label(B, V(p.x + 22, p.y + 17), 'ABCDE'[i], 'guide', 13);
    });
    const odd = degree.filter(d => d % 2).length;
    select(mode);
    count(math(odd));
    trail(odd <= 2 ? '有' : '无');
    circuit(odd === 0 ? '有' : '无');
    hamilton(mode ? '$A\\to B\\to C\\to D\\to E\\to A$ 经过每个顶点一次并回到起点' : '$A\\to B\\to D\\to C\\to A$ 是哈密顿回路，七座桥却无法一笔走完');
  };
  B.hintM('一座桥对应一条边，圆中是度数。分别检查遍历所有边和遍历所有顶点的条件。');
  B.render();
  return B;
}
