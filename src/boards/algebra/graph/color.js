import { V } from '../../../lib/board.js';
import { AlgebraBoard, edge, indices, math, presets, ring, tones, vertex } from '../algebra-board.js';

const bipartite = indices(3).flatMap(a => indices(3).map(b => [a, 3 + b]));
const samples = [
  { name: '三角形 $K_3$', pts: ring(3, 120), edges: [[0, 1], [1, 2], [2, 0]], clique: 3 },
  { name: '五边形 $C_5$', pts: ring(5, 120), edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]], clique: 2 },
  { name: '二分图 $K_{3,3}$', pts: indices(6).map(i => V(i < 3 ? 118 : 392, 60 + i % 3 * 102)), edges: bipartite, clique: 2 },
];

// 同时保留达到最大边数的边集，保证图上的匹配和读数对应。
function maximumMatching(n, edges) {
  let best = [];
  const used = Array(n).fill(false), chosen = [];
  function search(i) {
    if (i === edges.length) {
      if (chosen.length > best.length) best = [...chosen];
      return;
    }
    const [a, b] = edges[i];
    if (!used[a] && !used[b]) {
      used[a] = used[b] = true;
      chosen.push(edges[i]);
      search(i + 1);
      chosen.pop();
      used[a] = used[b] = false;
    }
    search(i + 1);
  }
  search(0);
  return best;
}

export function createBoard(root) {
  const B = new AlgebraBoard(root);
  let mode = 2;
  const select = presets(B, samples.map(g => g.name), i => { mode = i; });
  const chi = B.readout('色数', 'blue'), omega = B.readout('团数', 'violet'), size = B.readout('最大匹配边数', 'mint');
  const verdict = B.chipM('判读');
  B.renderFn = () => {
    const { pts, edges, clique } = samples[mode];
    const colors = [];
    for (const i of indices(pts.length)) {
      const forbidden = new Set(edges.filter(([a, b]) => a === i || b === i).map(([a, b]) => colors[i === a ? b : a]));
      let color = 0;
      while (forbidden.has(color)) color++;
      colors.push(color);
    }
    const matching = maximumMatching(pts.length, edges);
    edges.forEach(([a, b]) => edge(B, pts[a], pts[b], 'guide', 1.3, true));
    matching.forEach(([a, b]) => edge(B, pts[a], pts[b], 'mint', 3.5));
    const palette = [tones[0], tones[1], 'violet'];
    pts.forEach((p, i) => vertex(B, p, i + 1, palette[colors[i]]));
    const count = Math.max(...colors) + 1;
    B.setLegend([...indices(count).map(i => [palette[i], '颜色 $' + (i + 1) + '$']), ['mint', '最大匹配']]);
    select(mode);
    chi(math(count));
    omega(math(clique));
    size(math(matching.length));
    verdict(['三个顶点两两相邻，至少需要三色', '奇圈无法交替用两色，图中的第三色已经足够', '二部划分给出两色，三条匹配边覆盖全部六个顶点'][mode]);
  };
  B.hintM('相邻顶点异色。沿高亮边检查，每个顶点最多属于一条匹配边。');
  B.render();
  return B;
}
