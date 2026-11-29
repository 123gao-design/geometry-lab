import { cross3, dot3, infinityLine } from '../../../lib/projective/homogeneous.js';
import { PairedPlotBoard } from '../../grouped-chapter-board.js';
import { screen, finite, line, mark } from '../geometry-board.js';

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const cycle = pts => pts.map((p, i) => cross3(p, pts[(i + 1) % pts.length]));

// 顶点可被拖至图边，透视像有时在图外。只显示每条边落在本图内的部分。
function segment(B, m, p, q, color, width = 1.5, dashed = false) {
  let lo = 0, hi = 1;
  const dx = q[0] - p[0], dy = q[1] - p[1];
  for (const [a, d, min, max] of [[p[0], dx, m.X0, m.X1], [p[1], dy, m.Y0, m.Y1]]) {
    if (Math.abs(d) < 1e-10) {
      if (a < min || a > max) return;
    } else {
      const u = (min - a) / d, v = (max - a) / d;
      lo = Math.max(lo, Math.min(u, v));
      hi = Math.min(hi, Math.max(u, v));
    }
  }
  if (lo > hi) return;
  B.seg(screen(m, [p[0] + lo * dx, p[1] + lo * dy]), screen(m, [p[0] + hi * dx, p[1] + hi * dy]), {
    stroke: B.diagramColors[color], 'stroke-width': width, ...(dashed && { 'stroke-dasharray': '4 4' }),
  });
}

export function createBoard(root) {
  const B = new PairedPlotBoard(root);
  const m = B.isoFit(-2.65, 2.65, -2.15, 2.15, B.leftPlot, 8);
  const r = B.isoFit(-3.25, 3.25, -2.3, 2.3, B.rightPlot, 12);
  const pts = [[-1.6, 1.05, 1], [1.75, -1.02, 1], [-1.7, -1.83, 1]], o = [-.4, -.25, 1];
  const top = [[-3, 1.65, 1], [-.4, 1.65, 1], [2.2, 1.65, 1]];
  const bottom = [[-2.2, -1.65, 1], [.45, -1.65, 1], [2.9, -1.65, 1]];
  let t = 1.7, uniform = false;
  const ratio = B.readout("有向比 $OA'/OA$", 'blue'), det = B.readout('帕普斯共线行列式', 'gold');
  const verdict = B.chipM('德萨格轴');
  B.setLegend([['blue', '原三角形'], ['violet', '透视三角形'], ['orange', '中心 $O$', 'point'],
    ['gold', '对应边或交叉线的交点', 'point'], ['green', '共线轴']]);
  B.renderFn = () => {
    const factors = uniform ? [t, t, t] : [t, .4, -.9];
    const img = pts.map(([x, y], i) => [o[0] + factors[i] * (x - o[0]), o[1] + factors[i] * (y - o[1]), 1]);
    const edges = cycle(pts), edges2 = cycle(img), intersections = edges.map((l, i) => cross3(l, edges2[i]));
    const axis = cross3(intersections[0], intersections[1]) || cross3(intersections[1], intersections[2]);
    for (const [i, p] of pts.entries()) {
      const j = (i + 1) % 3;
      line(B, m, cross3(o, p), 'orange', 1, true);
      line(B, m, edges[i], 'blue', 1, true);
      line(B, m, edges2[i], 'violet', 1, true);
      segment(B, m, p, pts[j], 'blue', 2.1);
      segment(B, m, img[i], img[j], 'violet', 2.1);
    }
    line(B, m, axis, 'green', 2.1);
    pts.forEach((p, i) => {
      mark(B, m, p, 'ABC'[i], 'blue', -12, -8);
      mark(B, m, img[i], 'ABC'[i] + "'", 'violet', 10, 11, 3);
      mark(B, m, finite(intersections[i]), '', 'gold');
    });
    mark(B, m, o, 'O', 'orange', -11, 12);
    const triangle = edges[0] && Math.abs(dot3(edges[0], pts[2])) > 1e-8;
    verdict(!triangle || !axis || intersections.some(p => !p) ? '构形退化，移开重合的点或边' :
      infinityLine(axis) ? '三组对应边平行，轴是无穷远线' : '三个交点在同一条轴上');
    for (const [i, row] of [top, bottom].entries()) {
      line(B, r, [0, 1, -row[0][1]], 'guide');
      row.forEach((p, j) => mark(B, r, p, (i ? 'B_' : 'A_') + (j + 1), i ? 'violet' : 'blue', 0, i ? 13 : -13, 3));
    }
    const q = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => {
      segment(B, r, top[i], bottom[j], 'guide', 1, true);
      segment(B, r, top[j], bottom[i], 'guide', 1, true);
      return cross3(cross3(top[i], bottom[j]), cross3(top[j], bottom[i]));
    });
    const axisR = cross3(q[0], q[1]);
    line(B, r, axisR, 'green', 2.1);
    q.forEach((p, i) => mark(B, r, finite(p), 'XYZ'[i], 'gold', 0, i === 1 ? 16 : -13));
    const [x, y, z] = q.map(finite);
    const residual = (y[0] - x[0]) * (z[1] - x[1]) - (y[1] - x[1]) * (z[0] - x[0]);
    det('$' + Number(residual.toFixed(6)) + '$');
    ratio('$' + t.toFixed(2) + '$');
    B.plotTitles('德萨格 · 对应边交点', '帕普斯 · 交叉线交点');
  };
  for (const p of [o, ...pts]) B.handle({ get: () => screen(m, p), set: v => {
    p[0] = clamp((v.x - m.px(0)) / m.s, m.X0 + .1, m.X1 - .1);
    p[1] = clamp((m.py(0) - v.y) / m.s, m.Y0 + .1, m.Y1 - .1);
  }, color: p === o ? '#ff9e4a' : '#5cadff' });
  B.handle({ get: () => screen(r, bottom[1]), set: v => { bottom[1][0] = clamp((v.x - r.px(0)) / r.s, -1.95, 2.5); }, color: '#c084fc' });
  B.slider('比例 t', 1.25, 2.2, .01, t, v => { t = v; B.render(); }, 't');
  B.toggleBtn('等比位似', false, on => { uniform = on; B.render(); });
  B.hintM('左图可拖动中心或三个原顶点。打开等比位似观察无穷远轴；右图可沿直线拖动 $B_2$。');
  B.render();
  return B;
}
