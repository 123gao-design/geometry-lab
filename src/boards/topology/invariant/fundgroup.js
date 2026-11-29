import { PairedPlotBoard } from '../../grouped-chapter-board.js';
import { V, mk, fmt, TAU } from '../../../lib/board.js';

export function createBoard(root) {
  const B = new PairedPlotBoard(root);
  const st = { n: 1, t: 1 };
  const winding = B.readout('绕数 $n$', 'orange'), progress = B.readout('参数 $t$', 'blue');
  const height = B.readout('提升值 $nt$', 'mint'), rule = B.sideFormula('环路与提升'), judge = B.chipM('同伦类');
  const center = V(188, 157), r = 117;
  const at = angle => V(center.x + r * Math.cos(angle), center.y - r * Math.sin(angle));
  const m = B.mapFit(-.08, 1.12, -3.35, 3.35, B.rightPlot, 14);
  B.setLegend([['gold', '基点', 'point'], ['mint', '当前位置', 'point'], ['orange', '环路与提升']]);
  B.renderFn = () => {
    const { n, t } = st;
    mk('circle', { cx: center.x, cy: center.y, r, fill: 'none', stroke: '#5cadff', 'stroke-width': 1.7 }, B.dyn);
    const turn = Math.min(1, Math.abs(n * t)) * Math.sign(n);
    if (turn) {
      const points = Array.from({ length: 91 }, (_, i) => at(TAU * turn * i / 90));
      mk('polyline', { points: points.map(p => `${p.x},${p.y}`).join(' '), fill: 'none', stroke: '#ff9e4a', 'stroke-width': 2.8 }, B.dyn);
      B.arrow(points[43], points[45], { stroke: '#ff9e4a', head: 9, wide: 4, line: false });
    }
    B.dot(at(0), 5, { fill: '#ffd166' });
    B.dot(at(n * t * TAU), 5, { fill: '#67e8f9' });
    B.grid({ ...m, sx: .25, sy: 1, xt: [.5, 1], axLab: 't', ayLab: 'u' });
    const start = V(m.px(0), m.py(0)), end = V(m.px(1), m.py(n)), pos = V(m.px(t), m.py(n*t));
    B.seg(start, end, { stroke: '#ff9e4a', 'stroke-dasharray': '4 5', 'stroke-opacity': .52 });
    B.seg(start, pos, { stroke: '#ff9e4a', 'stroke-width': 2.4 });
    B.dot(start, 5, { fill: '#ffd166' }); B.dot(pos, 5, { fill: '#67e8f9' });
    B.plotTitles('圆周上的环路', '提升到实数轴后的坐标');
    winding(`$${n}$`); progress(`$${fmt(t, 2)}$`); height(`$${fmt(n*t, 2)}$`);
    rule('$\\gamma(t)=e^{2\\pi i nt}$，$u(t)=nt$');
    judge(n === 0 ? '常值环路停在基点，代表单位元' :
      `完整走一遍时${n > 0 ? '逆' : '顺'}时针绕 $${Math.abs(n)}$ 圈，提升的终点为 $${n}$`);
  };
  B.slider('绕数 n', -3, 3, 1, st.n, v => { st.n = v; B.render(); });
  B.slider('行走进度', 0, 1, .01, st.t, v => { st.t = v; B.render(); }, 't');
  B.hintM('从零推进到一：左图每回到一次基点，右图的提升值就经过一个整数。');
  B.render();
  return B;
}
