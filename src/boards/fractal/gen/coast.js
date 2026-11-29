import { V } from '../../../lib/board.js';
import { PairedPlotBoard } from '../../grouped-chapter-board.js';
import { buildKoch, polyline } from '../fractal-board.js';

// 从上一个落脚点出发，沿折线寻找首次走出半径 ε 的圆的位置。
function measure(pts, eps) {
  let foot = pts[0];
  const path = [foot];
  for (let i = 1; i < pts.length; i++) {
    let a = pts[i - 1];
    const b = pts[i];
    while (Math.hypot(b.x - foot.x, b.y - foot.y) >= eps - 1e-12) {
      const dx = b.x - a.x, dy = b.y - a.y, squared = dx * dx + dy * dy;
      if (!squared) break;
      const u = a.x - foot.x, v = a.y - foot.y, dot = u * dx + v * dy;
      const t = Math.min(1, (-dot + Math.sqrt(Math.max(0, dot * dot + squared * (eps * eps - u * u - v * v)))) / squared);
      foot = V(a.x + t * dx, a.y + t * dy);
      path.push(foot);
      a = foot;
    }
  }
  const steps = path.length - 1, end = pts.at(-1), rest = Math.hypot(end.x - foot.x, end.y - foot.y);
  if (rest > 1e-10) path.push(end);
  return { path, steps, rest, length: steps * eps + rest };
}

export function createBoard(root) {
  const B = new PairedPlotBoard(root);
  let k = 3;
  const pts = buildKoch([V(0, 0), V(1, 0)], 6);
  const data = Array.from({ length: 7 }, (_, j) => measure(pts, 2 ** (-j)));
  const logs = data.map((m, j) => V(j * Math.log(2), Math.log(m.length)));
  const meanX = logs.reduce((s, p) => s + p.x, 0) / logs.length, meanY = logs.reduce((s, p) => s + p.y, 0) / logs.length;
  const slope = logs.reduce((s, p) => s + (p.x - meanX) * (p.y - meanY), 0) / logs.reduce((s, p) => s + (p.x - meanX) ** 2, 0);
  const coastMap = B.isoFit(0, 1, -.08, .38, B.leftPlot, 10);
  const axes = B.mapFit(-.05, 4.4, -.09, Math.max(...logs.map(p => p.y)) + .15, B.rightPlot, 24);
  const scale = B.readout('尺长', 'gold'), length = B.readout('测得长度', 'mint'), fit = B.readout('拟合维数', 'violet');
  const rule = B.sideFormula('分规测量'), judge = B.chipM('判读');
  B.setLegend([['blue', '科赫海岸'], ['gold', '分规落脚点', 'point'], ['violet', '最小二乘拟合', 'dashed']]);
  B.renderFn = () => {
    const m = data[k], eps = 2 ** (-k);
    polyline(B, pts, coastMap, { stroke: '#5cadff', 'stroke-width': 1.6 });
    polyline(B, m.path, coastMap, { stroke: '#ff9e4a', 'stroke-width': 1.3, 'stroke-opacity': .86 });
    for (const p of m.path) B.dot(V(coastMap.px(p.x), coastMap.py(p.y)), 2, { fill: '#ffd166' });
    const x = coastMap.px(0), y = coastMap.py(-.14), x2 = coastMap.px(eps);
    B.seg(V(x, y), V(x2, y), { stroke: '#ffd166', 'stroke-width': 2 });
    for (const xk of [x, x2]) B.seg(V(xk, y - 4), V(xk, y + 4), { stroke: '#ffd166' });
    B.tex(V(x, y + 18), `$\\varepsilon=1/${2 ** k}$`, { w: 90, size: 13 });
    B.grid({ ...axes, sx: 1, sy: .25, lx: 1, ly: .5, axLab: '', ayLab: '' });
    B.plot(x => meanY + slope * (x - meanX), axes, { x0: 0, x1: 6 * Math.log(2), stroke: '#c084fc', 'stroke-dasharray': '5 4' });
    logs.forEach((p, j) => B.dot(V(axes.px(p.x), axes.py(p.y)), j === k ? 5 : 3, { fill: j === k ? '#ffd166' : '#67e8f9' }));
    B.plotTitles('沿同一条海岸量取弦长', '$\\ln L$ 对 $\\ln(1/\\varepsilon)$');
    scale(`$1/${2 ** k}$`);
    length(`$${m.length.toFixed(3)}$`);
    fit(`$${(1 + slope).toFixed(3)}$`);
    rule(`$L\\approx ${m.steps}\\,\\varepsilon+${m.rest.toFixed(4)}$（末段取实际弦长）`);
    judge(`七个尺度的拟合斜率为 $${slope.toFixed(3)}$，加一得到维数估计`);
  };
  B.slider('尺长指数 k', 0, 6, 1, k, v => { k = v; B.render(); }, 'k');
  B.hintM('每次从上一个落脚点量出相同的直线距离，观察较短的尺子能跟进哪些弯折。');
  B.render();
  return B;
}
