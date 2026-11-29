import { AlgebraBoard, edge, label, math, ring, vertex } from '../algebra-board.js';

const edges = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 3], [1, 4]];
export function createBoard(root) {
  const B = new AlgebraBoard(root);
  let m = 6;
  const count = B.readout('顶点数', 'blue'), size = B.readout('边数', 'gold'), sum = B.readout('度数和', 'mint');
  const verdict = B.chipM('握手定理');
  B.setLegend([['blue', '偶数度顶点'], ['orange', '奇数度顶点'], ['gold', '最后加入的边']]);
  B.renderFn = () => {
    const pts = ring(6, 118), outer = ring(6, 145), deg = Array(6).fill(0);
    const last = edges[m - 1] || [];
    edges.slice(0, m).forEach(([a, b], i) => {
      deg[a]++;
      deg[b]++;
      edge(B, pts[a], pts[b], i === m - 1 ? 'gold' : 'blue', i === m - 1 ? 3 : 1.5);
    });
    pts.forEach((p, i) => {
      vertex(B, p, deg[i], deg[i] % 2 ? 'orange' : 'blue', last.includes(i));
      label(B, outer[i], 'v_' + (i + 1), 'guide', 13);
    });
    const total = deg.reduce((a, b) => a + b, 0);
    count('$6$');
    size(math(m));
    sum(math(total));
    verdict(`$\\sum_v\\deg(v)=${total}=2\\times ${m}$，奇数度顶点共有 $${deg.filter(d => d % 2).length}$ 个`);
  };
  B.slider('边数 m', 0, edges.length, 1, m, v => { m = v; B.render(); });
  B.hintM('圆盘里的数字是度数。逐条加边，跟踪两个端点的度数。');
  B.render();
  return B;
}
