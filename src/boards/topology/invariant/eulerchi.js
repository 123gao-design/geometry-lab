/* 图 不1 · 欧拉示性数：顶点减棱加面
   同一张曲面切成有限块，V−E+F 永远是同一个数。
   四面体、长方体都是球面，算出 2；环面用一张四边形剖分，
   四个角粘成一点、两条边各是一整条圈，V−E+F=0；
   双环面 −2。规律只有一条：χ=2−2g，g 是洞的个数。 */
import { TopologyBoard, modelButtons } from '../topology-board.js';
import { V, mk } from '../../../lib/board.js';

const TETRA = {
  vs: [[190, 86], [86, 334], [302, 334], [196, 238]],
  es: [[0, 1], [1, 2], [2, 0], [0, 3], [1, 3], [2, 3]],
  fs: [[0, 1, 3], [1, 2, 3], [2, 0, 3]],
};
const CUBE = {
  vs: [[150, 104], [372, 104], [372, 326], [150, 326], [214, 158], [308, 158], [308, 272], [214, 272]],
  es: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]],
  fs: [[4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]],
};

export function createBoard(root) {
  const W = 420, H = 290;
  const B = new TopologyBoard(root, W, H);
  const st = { mode: 'tetra' };

  const cV = B.readout('顶点 $V$', 'gold'), cE = B.readout('棱 $E$', 'blue');
  const cF = B.readout('面 $F$', 'mint'), cX = B.readout('$\\chi$', 'violet');
  const rule = B.sideFormula('欧拉示性数'), judge = B.chipM('判读');

  function drawGraph(g) {
    const xs = g.vs.map(p => p[0]), ys = g.vs.map(p => p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const pts = g.vs.map(([x, y]) => V(W / 2 + x - cx, H / 2 + y - cy));
    // 面：交替两色，先铺色再画棱
    g.fs.forEach((f, i) => {
      mk('polygon', {
        points: f.map(k => [pts[k].x, pts[k].y].join(',')).join(' '),
        fill: i % 2 ? '#5cadff' : '#ff9e4a', 'fill-opacity': .09,
      }, B.dyn);
    });
    for (const [a, b] of g.es) B.seg(pts[a], pts[b], { stroke: '#8fa3bd', 'stroke-width': 1.6 });
    for (const p of pts) B.dot(p, 5, { fill: '#ffd166' });
  }

  function polygon(g) {
    const count = 4 * g, r = g === 1 ? 142 : 112;
    const pts = Array.from({ length: count }, (_, i) => {
      const a = -Math.PI / 2 - Math.PI / count + i * 2 * Math.PI / count;
      return V(W / 2 + r * Math.cos(a), H / 2 + r * Math.sin(a));
    });
    mk('polygon', { points: pts.map(p => `${p.x},${p.y}`).join(' '), fill: '#67e8f9', 'fill-opacity': .10 }, B.dyn);
    const colors = ['#5cadff', '#ff9e4a', '#c084fc', '#67e8f9'];
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % count], pair = 2 * Math.floor(i / 4) + i % 2;
      const reverse = i % 4 > 1, col = colors[pair];
      B.arrow(reverse ? q : p, reverse ? p : q, { stroke: col, head: 11, wide: 5, 'stroke-width': 2 });
      const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
      B.tex(V(W / 2 + 1.14 * (mx - W / 2), H / 2 + 1.14 * (my - H / 2)), `$${'abcd'[pair]}$`, { size: 13, color: col, w: 26, anchor: 'mid' });
    });
    pts.forEach(p => B.dot(p, 5, { fill: '#ffd166' }));
  }

  B.renderFn = () => {
    const data = { tetra: [4, 6, 4, 0], cube: [8, 12, 6, 0], torus: [1, 2, 1, 1], double: [1, 4, 1, 2] };
    const [v, e, f, g] = data[st.mode];
    if (g) polygon(g);
    else drawGraph(st.mode === 'tetra' ? TETRA : CUBE);
    B.setLegend(g ? [['gold', '粘合为同一顶点', 'point'], ['blue', '同字母边配对']] :
      [['gold', '顶点', 'point'], ['guide', '棱'], ['blue', '面']]);
    cV(`$${v}$`); cE(`$${e}$`); cF(`$${f}$`); cX(`$${v - e + f}$`);
    rule(`$\\chi=V-E+F=${v}-${e}+${f}=${2 - 2*g}$`);
    judge(g ? `粘合后只有一个顶点和一个面，亏格 $g=${g}$` : '计入外部的面，所得剖分与球面同胚');
  };
  modelButtons(B, [['tetra', '① 四面体'], ['cube', '② 长方体'], ['torus', '③ 环面'], ['double', '④ 双环面']], key => { st.mode = key; });
  B.hintM('四面体和长方体切法完全不同，$V-E+F$ 却都是 2；换成环面，这个数掉到 0');
  B.render();
  return B;
}
