import { V, fmt } from '../../../lib/board.js';
import { PairedPlotBoard } from '../../grouped-chapter-board.js';
import { cantorIntervals } from '../fractal-board.js';

const D = Math.log(2) / Math.log(3);
export function createBoard(root) {
  const B = new PairedPlotBoard(root), st = { k: 4, s: .63, critical: false };
  const count = B.readout('覆盖数', 'mint'), delta = B.readout('区间直径', 'blue');
  const sum = B.readout('覆盖和 $F_k$', 'gold'), dim = B.readout('临界指数', 'violet');
  const rule = B.sideFormula('自然覆盖'), judge = B.chipM('判读');
  const axes = B.mapFit(.10, 1.25, -2.1, 1.65, B.rightPlot, 24);
  B.setLegend([['mint', '较早层'], ['gold', '当前层'], ['violet', '临界指数', 'dashed']]);
  B.renderFn = () => {
    const { k, critical } = st, s = critical ? D : st.s;
    for (let j = 0; j <= k; j++) {
      const y = 165 + (j - k / 2) * Math.min(55, 252 / k);
      B.tex(V(29, y), `$${j}$`, { w: 23, size: 13 });
      for (const [a, b] of cantorIntervals(j)) B.seg(V(54 + a * 280, y), V(54 + b * 280, y), { stroke: j === k ? '#ffd166' : '#67e8f9', 'stroke-width': j === k ? 6 : 3, 'stroke-linecap': 'butt' });
    }
    B.grid({ ...axes, sx: .2, sy: .5, lx: .4, ly: 1, axLab: 's', ayLab: '' });
    for (let j = 1; j <= k; j++) B.plot(x => j * (Math.log10(2) - x * Math.log10(3)), axes, { x0: .2, x1: 1.2, stroke: j === k ? '#ffd166' : '#67e8f9', 'stroke-width': j === k ? 2 : .9, 'stroke-opacity': j === k ? 1 : .55 });
    B.seg(V(axes.px(D), axes.py(axes.Y0)), V(axes.px(D), axes.py(axes.Y1)), { stroke: '#c084fc', 'stroke-dasharray': '4 5' });
    const f = (2 * 3 ** (-s)) ** k;
    B.dot(V(axes.px(s), axes.py(Math.log10(f))), 5, { fill: '#ffd166' });
    B.plotTitles('逐层覆盖康托集', '覆盖和的对数 $\\log_{10} F_k(s)$');
    count(`$${2 ** k}$`);
    delta(`$1/${3 ** k}$`);
    sum(`$${fmt(f, 3)}$`);
    dim(`$${D.toFixed(4)}$`);
    rule(`$F_k(s)=2^k3^{-ks}$，$k=${k}$`);
    judge(critical ? '$s=D$，每一层的覆盖和都等于 $1$' : s < D ? '$s<D$，这组覆盖的和随层数增加而增大' : '$s>D$，这组覆盖的和随层数增加而趋于零');
    exponent.disabled = critical;
  };
  B.slider('层数 k', 1, 7, 1, st.k, v => { st.k = v; B.render(); }, 'k');
  const exponent = B.slider('指数 s', .2, 1.2, .01, st.s, v => { st.s = v; B.render(); }, 's',
    (value) => st.critical ? '$s=D$' : `$s=${value}$`);
  B.toggleBtnM('取临界值 $s=D$', false, v => { st.critical = v; exponent.sync(v ? D : st.s); B.render(); });
  B.hintM('将指数调到临界值两侧，再增加层数；所有直线都经过 $(D,0)$。');
  B.render();
  return B;
}
