import { AlgebraBoard, edge, indices, math, ring, vertex } from '../algebra-board.js';

export function createBoard(root) {
  const B = new AlgebraBoard(root);
  let n = 6, m = 5;
  const size = B.readout('边数', 'blue'), comps = B.readout('连通分量数', 'mint'), cyclic = B.readout('圈数', 'orange');
  const verdict = B.chipM('树的判定');
  B.renderFn = () => {
    const pts = ring(n, 124), hasCycle = m === n;
    for (let i = 0; i < Math.min(m, n - 1); i++) {
      edge(B, pts[i], pts[i + 1], hasCycle && i < 2 ? 'orange' : 'blue', hasCycle && i < 2 ? 2.8 : 1.8);
    }
    if (hasCycle) edge(B, pts[0], pts[2], 'orange', 2.8);
    for (const i of indices(n)) vertex(B, pts[i], i + 1, hasCycle && i < 3 ? 'orange' : i > m ? 'guide' : 'blue', i > m);
    const count = Math.max(1, n - m);
    B.setLegend([['blue', '链上的边'], ...(hasCycle ? [['orange', '唯一的圈']] : count > 1 ? [['guide', '孤立顶点', 'point']] : [])]);
    size(math(m));
    comps(math(count));
    cyclic(math(Number(hasCycle)));
    verdict(hasCycle ? '新弦闭合了一个三角形，图中有圈' : count > 1 ? '图分成多个连通分量，尚未构成树' : '图连通且无圈，边数恰为 $n-1$，构成树');
  };
  B.slider('顶点数 n', 3, 8, 1, n, v => { n = v; m = n - 1; edges.max = n; edges.sync(m); B.render(); });
  const edges = B.slider('边数 m', 1, 8, 1, m, v => { m = Math.min(n, v); edges.sync(m); B.render(); });
  edges.max = n;
  B.hintM('保持顶点数不变，依次观察链尚未接通、刚好接通和加弦成圈。');
  B.render();
  return B;
}
