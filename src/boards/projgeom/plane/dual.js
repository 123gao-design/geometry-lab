import { PairedPlotBoard } from '../../grouped-chapter-board.js';
import { cross3 } from '../../../lib/projective/homogeneous.js';
import { screen, finite, line, mark } from '../geometry-board.js';

const points = [[-1.55, -.8, 1], [1.5, -.55, 1], [1.08, 1.1, 1], [-1.15, 1.32, 1]];
// 两组四元构形分别给原平面和对偶平面选取射影标架。
const lines = [[0, 1, 1], [1, 0, 1.15], [.8, -1, .3], [-.7, -1, .22]];
const pairs = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];

export function createBoard(root) {
  const B = new PairedPlotBoard(root);
  const mL = B.isoFit(-1.9, 1.9, -1.7, 1.7, B.leftPlot, 10);
  const mR = B.isoFit(-2.1, 2.1, -1.9, 1.9, B.rightPlot, 12);
  let k = 0;
  const join = B.readout('两点的连线', 'blue'), meet = B.readout('两线的交点', 'gold');
  B.setLegend([['blue', '原平面'], ['violet', '对偶平面'], ['gold', '所选连线与对应交点']]);
  B.renderFn = () => {
    const [a, b] = pairs[k], col = B.diagramColors;
    pairs.forEach(([i, j], t) => {
      if (t !== k) B.seg(screen(mL, points[i]), screen(mL, points[j]), { stroke: col.blue, opacity: .5 });
      if (t !== k) mark(B, mR, finite(cross3(lines[i], lines[j])), '', 'violet', 0, 0, 3);
    });
    lines.forEach((l, i) => {
      line(B, mR, l, i === a || i === b ? 'gold' : 'violet', i === a || i === b ? 1.8 : 1);
    });
    B.seg(screen(mL, points[a]), screen(mL, points[b]), { stroke: col.gold, 'stroke-width': 2.5 });
    points.forEach((p, i) => mark(B, mL, p, 'ABCD'[i], i === a || i === b ? 'gold' : 'blue', i === 0 || i === 3 ? -12 : 12, -10));
    mark(B, mR, finite(cross3(lines[a], lines[b])), 'Q', 'gold', 10, -12);
    B.plotTitles('四点与六条连线', '四条对偶线与六个交点');
    join('$' + 'ABCD'[a] + 'ABCD'[b] + '$');
    meet(`$Q=\\ell_{${a + 1}}\\cap\\ell_{${b + 1}}$`);
  };
  B.slider('对应元素', 0, 5, 1, k, n => { k = n; B.render(); }, 'k', n => '第 $' + (n + 1) + '$ 组');
  B.hintM('依次选取六条连线，观察右图同时高亮的两条对偶线及其交点。');
  B.render();
  return B;
}
