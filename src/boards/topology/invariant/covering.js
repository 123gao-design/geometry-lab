import { PairedPlotBoard } from '../../grouped-chapter-board.js';
import { V, fmt, mk, TAU } from '../../../lib/board.js';

export function createBoard(root) {
  const B = new PairedPlotBoard(root), st = { t: .18, double: false };
  const degree = B.readout('覆叠度', 'blue'), angle = B.readout('基圆辐角', 'gold');
  const fiber = B.sideFormula('点的原像'), judge = B.chipM('判读');
  const r = 112, cy = 161, left = 188, right = 552, halfArc = .72;
  const at = (cx, a) => V(cx + r * Math.cos(a), cy - r * Math.sin(a));
  const circle = cx => mk('circle', { cx, cy, r, fill: 'none', stroke: '#5cadff', 'stroke-width': 1.8 }, B.dyn);
  function arc(cx, a, h) {
    const p = at(cx, a - h), q = at(cx, a + h);
    mk('path', { d: `M ${p.x} ${p.y} A ${r} ${r} 0 0 0 ${q.x} ${q.y}`,
      fill: 'none', stroke: '#4ade80', 'stroke-width': 5 }, B.dyn);
  }
  B.setLegend([['gold', '基圆上的点', 'point'], ['orange', '原像', 'point'], ['green', '邻域及其提升']]);
  B.renderFn = () => {
    const a = st.t * TAU, base = at(right, a);
    circle(right); arc(right, a, halfArc);
    if (st.double) {
      circle(left);
      for (const u of [a / 2, a / 2 + Math.PI]) {
        arc(left, u, halfArc / 2);
        B.dot(at(left, u), 5, { fill: '#ff9e4a' });
      }
      fiber('$e^{\\pi i t}$ 与 $-e^{\\pi i t}$');
    } else {
      const px = x => left + (x - .5) * 68, min = -1.6, max = 2.6, h = halfArc / TAU;
      B.arrow(V(px(min)-5, cy), V(px(max)+5, cy), { stroke: '#93a1b5', head: 7 });
      for (let k = -1; k <= 2; k++) {
        B.seg(V(px(k), cy - 5), V(px(k), cy + 6), { stroke: '#93a1b5' });
        B.tex(V(px(k), cy + 19), `$${k}$`, { size: 13, w: 32, anchor: 'mid' });
      }
      for (let k = -3; k <= 3; k++) {
        const x = st.t + k;
        if (x + h < min || x - h > max) continue;
        B.seg(V(px(Math.max(min, x-h)), cy), V(px(Math.min(max, x+h)), cy), { stroke: '#4ade80', 'stroke-width': 5 });
        if (x >= min && x <= max) B.dot(V(px(x), cy), 5, { fill: '#ff9e4a' });
      }
      fiber(`$${fmt(st.t, 2)}+k$，$k\\in\\mathbb Z$`);
    }
    B.arrow(V(347, cy), V(387, cy), { stroke: '#93a1b5', head: 7 });
    B.tex(V(367, cy - 16), '$p$', { size: 14, color: '#93a1b5', w: 25, anchor: 'mid' });
    B.dot(base, 5, { fill: '#ffd166' });
    B.plotTitles(st.double ? '定义域圆周' : '实数覆叠空间', '基空间圆周');
    degree(st.double ? '$2$' : '$\\infty$'); angle(`$2\\pi\\cdot ${fmt(st.t, 2)}$`);
    judge(st.double ? '基圆转一周，两条提升各走半圈，交换起点' : '基圆转一周，直线上的每个提升向右移动一个单位');
  };
  B.slider('基圆上的位置', 0, 1, .01, st.t, v => { st.t = v; B.render(); });
  B.toggleBtn('二次覆叠', false, v => { st.double = v; B.render(); });
  B.hintM('沿基圆移动金点，观察每一段绿色邻域如何在覆叠空间中分别展开。');
  B.render();
  return B;
}
