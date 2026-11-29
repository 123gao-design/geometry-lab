/* 图 方3 · 一阶线性方程机：齐次解 + 一个特解
   y'+P(x)y=Q(x) 的通解 = 齐次通解 Ce^(−∫P) + 一个特解。
   三条曲线并排：紫线是齐次解，橙线是特解，蓝线是两者相加的通解。
 */
import { SidebarChapterBoard } from '../../grouped-chapter-board.js';
import { V, fmt } from '../../../lib/board.js';
import { probeView } from '../probe-view.js';

const F = [
  {
    t: "① $y'+y=1$", P: '1', Q: '1', xr: [-0.6, 4.2], yr: [-1.6, 3.4], xt: [1, 2, 3, 4], yt: [1, 2, 3],
    par: x => 1, hom: (x, C) => C * Math.exp(-x), y: (x, C) => 1 + C * Math.exp(-x),
    sol: '$y=1+C\\mathrm{e}^{-x}$', mu: '$\\mu=\\mathrm{e}^{x}$',
  },
  {
    t: "② $y'-y=\\mathrm{e}^{2x}$", P: '-1', Q: '$\\mathrm{e}^{2x}$', xr: [-1.2, 1.4], yr: [-1.4, 4.6], xt: [-1, 1], yt: [1, 2, 3, 4],
    par: x => Math.exp(2 * x), hom: (x, C) => C * Math.exp(x), y: (x, C) => Math.exp(2 * x) + C * Math.exp(x),
    sol: '$y=\\mathrm{e}^{2x}+C\\mathrm{e}^{x}$', mu: '$\\mu=\\mathrm{e}^{-x}$',
  },
  {
    t: "③ $y'+\\frac{y}{x}=1$", P: '$1/x$', Q: '1', xr: [0.2, 4.4], yr: [-1.6, 3.6], xt: [1, 2, 3, 4], yt: [1, 2, 3],
    par: x => x / 2, hom: (x, C) => C / x, y: (x, C) => x / 2 + C / x,
    sol: '$y=\\dfrac{x}{2}+\\dfrac{C}{x}$', mu: '$\\mu=x$',
  },
];

export function createBoard(root) {
  const W = 645, H = 383;
  const B = new SidebarChapterBoard(root, W, H);
  B.proof.classList.add('compact-calculus-notes');
  const integratingFactor = B.sideFormula('积分因子');
  const solutionParts = B.sideFormula('齐次解与特解');
  const st = { k: 0, C: 1.2, x0: 1.2 };
  const cY = B.readout('通解在 $x_0$'), cH = B.readout('齐次解'), cP = B.readout('特解'), cJ = B.chipM('判读');

  B.setLegend([['blue', '通解'], ['violet', '齐次解', 'dashed'], ['orange', '特解', 'dashed']]);

  B.renderFn = () => {
    const S = F[st.k], C = st.C, x0 = st.x0;
    const yv = S.y(x0, C), yh = S.hom(x0, C), yp = S.par(x0);
    const m = probeView(B, S.xr, S.yr, x0, [yv, yh, yp], { xt: S.xt, yt: S.yt });
    B.plot(x => S.hom(x, C), m, { stroke: '#c084fc', 'stroke-width': 1.8, 'stroke-dasharray': '6 4' });
    B.plot(S.par, m, { stroke: '#ff9e4a', 'stroke-width': 1.8, 'stroke-dasharray': '6 4' });
    B.plot(x => S.y(x, C), m, { stroke: '#5cadff', 'stroke-width': 2.4, anchors: [x0] });
    B.dot(V(m.px(x0), m.py(yv)), 5.3, { fill: '#ffd166' });
    B.seg(V(m.px(x0), m.py(0)), V(m.px(x0), m.py(yv)), { stroke: '#ffd166', 'stroke-width': 1.1, 'stroke-dasharray': '3 4' });

    integratingFactor(S.mu);
    solutionParts(S.sol);

    cY(Number.isFinite(yv) ? `$=${fmt(yv, 3)}$` : '无定义');
    cH(Number.isFinite(yh) ? `$=${fmt(yh, 3)}$` : '无定义');
    cP(Number.isFinite(yp) ? `$=${fmt(yp, 3)}$` : '无定义');
    cJ('固定 $x_0$ 后改变 $C$，蓝线与紫线的高度差始终等于该处的特解值。');
  };

  const bts = F.map((S, i) => B.btnM(S.t, () => {
    st.k = i; bts.forEach((b, j) => b.classList.toggle('on', j === i)); B.render();
  }, { on: i === 0 }));
  B.slider('C =', -2, 3, 0.01, st.C, v => { st.C = v; B.render(); }, 'C');
  B.slider('x₀ =', 0.4, 3, 0.01, st.x0, v => { st.x0 = v; B.render(); }, 'x0');
  B.hintM('先解齐次方程得紫线，再猜一个特解得橙线，两者相加就是通解');
  B.render();
  return B;
}
