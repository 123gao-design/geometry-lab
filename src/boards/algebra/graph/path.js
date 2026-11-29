import { V } from '../../../lib/board.js';
import { AlgebraBoard, edge, label, math, vertex } from '../algebra-board.js';

const pts = [[38, 135], [133, 62], [133, 208], [231, 124], [257, 227], [347, 127], [444, 66], [367, 251], [464, 233]].map(([x, y]) => V(x, y));
const edges = [[0, 1], [0, 2], [1, 3], [2, 3], [1, 2], [3, 4], [3, 5], [4, 5], [5, 6], [7, 8]];
export function createBoard(root) {
  const B = new AlgebraBoard(root);
  let target = 7;
  const dist = Array(pts.length).fill(-1), parent = Array(pts.length).fill(-1), queue = [0];
  dist[0] = 0;
  for (const current of queue) {
    for (const [a, b] of edges) {
      const next = a === current ? b : b === current ? a : -1;
      if (next >= 0 && dist[next] < 0) {
        dist[next] = dist[current] + 1;
        parent[next] = current;
        queue.push(next);
      }
    }
  }
  const distance = B.readout('最短距离', 'gold'), components = B.readout('连通分量数', 'blue'), path = B.chipM('最短路');
  B.setLegend([['blue', '同色圆盘为同一距离层'], ['guide', '不可达顶点'], ['gold', '选中的最短路']]);
  B.renderFn = () => {
    const route = [];
    if (dist[target] >= 0) for (let x = target; x !== -1; x = parent[x]) route.unshift(x);
    for (const [a, b] of edges) edge(B, pts[a], pts[b], dist[a] < 0 ? 'guide' : 'blue', 1.4);
    route.slice(1).forEach((x, i) => edge(B, pts[route[i]], pts[x], 'gold', 3));
    pts.forEach((p, i) => {
      const tone = dist[i] < 0 ? 'guide' : ['gold', 'blue', 'violet', 'mint', 'orange'][dist[i]];
      vertex(B, p, 'v_' + (i + 1), tone, i === target || i === 0);
      label(B, V(p.x, p.y - 28), dist[i] < 0 ? '\\infty' : dist[i], tone, 13);
    });
    distance(math(dist[target] < 0 ? '\\infty' : dist[target]));
    components('$2$');
    path(route.length ? math(route.map(i => 'v_' + (i + 1)).join('\\to ')) : '目标与起点分属不同连通分量');
  };
  B.slider('目标顶点', 0, pts.length - 1, 1, target, v => { target = v; B.render(); }, undefined, (_, v) => '目标 $v_' + (v + 1) + '$');
  B.hintM('圆盘上方是从 $v_1$ 出发的距离。选中起点、同分量顶点或另一分量中的顶点作比较。');
  B.render();
  return B;
}
