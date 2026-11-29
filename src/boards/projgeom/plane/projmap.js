import { mk } from '../../../lib/board.js';
import { PairedPlotBoard } from '../../grouped-chapter-board.js';
import { mark, line, screen } from '../geometry-board.js';

export function createBoard(root) {
  const B = new PairedPlotBoard(root);
  let k = .55;
  const maps = [B.leftPlot, B.rightPlot].map(frame => B.isoFit(-.12, 2.05, -.25, 1.25, frame, 12));
  const strength = B.readout('透视强度', 'blue'), vanish = B.readout('水平灭点', 'gold');
  const rule = B.sideFormula('点的像'), judge = B.chipM('水平平行线的像');
  B.setLegend([['blue', '原网格'], ['mint', '像网格'], ['violet', '水平边的延长线', 'dashed'], ['gold', '灭点 $V$', 'point']]);
  B.renderFn = () => {
    for (const [i, m] of maps.entries()) {
      const t = i ? k : 0, color = B.diagramColors[i ? 'mint' : 'blue'];
      const T = (x, y) => [x / (1 + t * x), y / (1 + t * x)];
      for (const y of [0, .5, 1]) line(B, m, [t * y, 1, -y], 'violet', 1.2, true);
      mk('polygon', { points: [[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => {
        const p = screen(m, T(x, y));
        return p.x + ',' + p.y;
      }).join(' '), fill: color, 'fill-opacity': .08, stroke: color, 'stroke-width': 2 }, B.dyn);
      for (let j = 1; j < 6; j++) {
        const u = j / 6, at = { stroke: color, 'stroke-width': 1.2 };
        B.seg(screen(m, T(u, 0)), screen(m, T(u, 1)), at);
        B.seg(screen(m, T(0, u)), screen(m, T(1, u)), at);
      }
      if (i && k) mark(B, m, [1 / k, 0], 'V', 'gold');
    }
    B.plotTitles('单位正方形与原网格', '射影变换后的网格');
    strength(`$${k.toFixed(2)}$`);
    vanish(k ? `$(${(1 / k).toFixed(2)},0)$` : '$[1:0:0]$');
    rule("$(x',y')=(x,y)/(1+kx)$");
    judge(!k ? '仍然平行，交于无穷远点' : 1 / k > maps[1].X1 ? '交点在右侧视窗外' : '三条延长线通过同一灭点');
  };
  B.slider('透视强度 k', 0, .8, .05, k, v => { k = v; B.render(); });
  B.hintM('逐渐减小 $k$，比较两幅图中的网格与水平灭点。');
  B.render();
  return B;
}
