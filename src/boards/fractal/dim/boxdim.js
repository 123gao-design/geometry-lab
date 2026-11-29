import { V, mk } from '../../../lib/board.js';
import { PairedPlotBoard } from '../../grouped-chapter-board.js';
import { cantorIntervals, buildKoch, polyline, presets } from '../fractal-board.js';

function sierTriangles(n) {
  let t = [[V(0, 0), V(1, 0), V(.5, Math.sqrt(3) / 2)]];
  for (let l = 0; l < n; l++) {
    const o = [];
    for (const [a, b, c] of t) {
      const ab = V((a.x + b.x) / 2, (a.y + b.y) / 2);
      const bc = V((b.x + c.x) / 2, (b.y + c.y) / 2);
      const ca = V((c.x + a.x) / 2, (c.y + a.y) / 2);
      o.push([a, ab, ca], [ab, b, bc], [ca, bc, c]);
    }
    t = o;
  }
  return t;
}


const names = ['三分康托集', '科赫曲线', '谢尔宾斯基三角'];
function sample(shape) {
  if (shape === 0) return cantorIntervals(6).map(([a, b]) => V((a + b) / 2, .5));
  if (shape === 1) {
    const pts = buildKoch([V(0, 0), V(1, 0)], 5), cloud = [];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      for (let j = 0; j < 8; j++) cloud.push(V(a.x + (b.x - a.x) * j / 8, a.y + (b.y - a.y) * j / 8));
    }
    return [...cloud, pts.at(-1)];
  }
  return sierTriangles(6).map(([a, b, c]) => V((a.x + b.x + c.x) / 3, (a.y + b.y + c.y) / 3));
}
function boxes(pts, n) {
  const cells = new Set();
  const index = x => Math.max(0, Math.min(n - 1, Math.floor(x * n)));
  for (const p of pts) cells.add(index(p.y) * n + index(p.x));
  return cells;
}
export function createBoard(root) {
  const B = new PairedPlotBoard(root), st = { shape: 0, k: 2 };
  const count = B.readout('占用格数', 'blue'), scale = B.readout('格边长', 'mint'), estimate = B.readout('单尺度估计', 'gold');
  const rule = B.sideFormula('计数公式'), judge = B.chipM('判读');
  const cache = new Map();
  const slider = B.slider('细分层数 k', 1, 4, 1, st.k, v => { st.k = v; B.render(); });
  const mark = presets(B, names, i => { st.shape = i; st.k = 2; slider.sync(2); });
  B.setLegend([['blue', '含样本的格子'], ['orange', '构造样本'], ['gold', '当前尺度', 'point']]);
  B.renderFn = () => {
    const { shape, k } = st, base = shape === 2 ? 2 : 3;
    if (!cache.has(shape)) {
      const pts = sample(shape);
      cache.set(shape, { pts, levels: [1, 2, 3, 4].map(j => boxes(pts, base ** j)) });
    }
    const { pts, levels } = cache.get(shape), hit = levels[k - 1], n = base ** k, side = 278, cell = side / n;
    const rows = Array.from(hit, key => Math.floor(key / n)), lo = Math.min(...rows), hi = Math.max(...rows);
    const x0 = 188 - side / 2, bottom = 165 + (lo + hi + 1) * cell / 2;
    const map = { px: x => x0 + side * x, py: y => bottom - side * y };
    for (const key of hit) {
      const i = key % n, j = Math.floor(key / n);
      mk('rect', { x: x0 + i * cell, y: bottom - (j + 1) * cell, width: cell, height: cell, fill: '#5cadff', 'fill-opacity': .30 }, B.dyn);
    }
    for (let j = lo; j <= hi + 1; j++) B.seg(V(x0, bottom - j * cell), V(x0 + side, bottom - j * cell), { stroke: '#93a1b5', 'stroke-opacity': .45, 'stroke-width': .65 });
    for (let i = 0; i <= n; i++) B.seg(V(x0 + i * cell, bottom - lo * cell), V(x0 + i * cell, bottom - (hi + 1) * cell), { stroke: '#93a1b5', 'stroke-opacity': .45, 'stroke-width': .65 });
    if (shape === 1) polyline(B, pts, map, { stroke: '#ff9e4a', 'stroke-width': 1.4 });
    else {
      const d = pts.map(p => `M${map.px(p.x).toFixed(2)},${map.py(p.y).toFixed(2)}h.25`).join('');
      mk('path', { d, fill: 'none', stroke: '#ff9e4a', 'stroke-width': shape === 0 ? 2.4 : 1.2 }, B.dyn);
    }
    const data = levels.map((h, i) => V((i + 1) * Math.log(base), Math.log(h.size)));
    const axes = B.mapFit(0, data.at(-1).x + .25, 0, data.at(-1).y + .5, B.rightPlot, 25);
    B.grid({ ...axes, sx: 1, sy: 1, axLab: '', ayLab: '' });
    polyline(B, data, axes, { stroke: '#5cadff', 'stroke-width': 1.6 });
    data.forEach((p, i) => B.dot(V(axes.px(p.x), axes.py(p.y)), i + 1 === k ? 5 : 3, { fill: i + 1 === k ? '#ffd166' : '#5cadff' }));
    B.plotTitles(names[shape] + '的占用格', '$\\ln N$ 对 $\\ln(1/\\varepsilon)$');
    mark(shape);
    count(`$${hit.size}$`);
    scale(`$1/${n}$`);
    estimate(`$${(Math.log(hit.size) / Math.log(n)).toFixed(3)}$`);
    rule('$D_\\varepsilon=\\ln N(\\varepsilon)/\\ln(1/\\varepsilon)$');
    judge('左图按样本所在的方格计数。盒维数描述尺度不断变细时的增长率');
  };
  B.hintM('固定图形并细分网格，沿右图四个数据点比较计数的变化。');
  B.render();
  return B;
}
