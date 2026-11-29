/* 图 定1 · 用有向矩形展示黎曼和及其与定积分的误差。 */
import { SidebarChapterBoard } from '../../grouped-chapter-board.js';
import { V, fmt, mk } from '../../../lib/board.js';

const F = [
  { t: '$y=x^2$', exact: '\\int_0^1 x^2\\,\\mathrm{d}x=\\tfrac13',
    f: x => x * x, a: 0, b: 1, I: 1 / 3, yr: [-0.16, 1.12], xt: [0.25, 0.5, 0.75, 1], yt: [0.5, 1] },
  { t: '$y=\\sin x$', exact: '\\int_0^\\pi \\sin x\\,\\mathrm{d}x=2',
    f: Math.sin, a: 0, b: Math.PI, I: 2, yr: [-0.16, 1.12], xt: [1, 2, 3], yt: [0.5, 1] },
  { t: '$y=\\mathrm{e}^x$', exact: '\\int_0^1 \\mathrm{e}^x\\,\\mathrm{d}x=\\mathrm{e}-1',
    f: Math.exp, a: 0, b: 1, I: Math.E - 1, yr: [-0.38, 2.9], xt: [0.25, 0.5, 0.75, 1], yt: [1, 2] },
  { t: '有向面积 $y=x$', exact: '\\int_{-1}^1 x\\,\\mathrm{d}x=0',
    f: x => x, a: -1, b: 1, I: 0, yr: [-1.2, 1.2], xt: [-1, -0.5, 0.5, 1], yt: [-1, -0.5, 0.5, 1] },
];
const RULE = ['左端点', '右端点', '中点'];

export function createBoard(root) {
  const W = 645, H = 383;
  const B = new SidebarChapterBoard(root, W, H);
  B.proof.classList.add('compact-calculus-notes');
  const sumRule = B.sideFormula('黎曼和');
  const exactIntegral = B.sideFormula('定积分');
  sumRule('$S_n=\\sum_{k=1}^{n}f(\\xi_k)\\,\\Delta x$');
  const st = { k: 0, n: 6, r: 0 };
  const cS = B.readout('近似值 $S_n$'), cI = B.readout('精确值 $I$'), cE = B.readout('误差 $S_n-I$');
  const cAreas = B.chipM('有向面积');

  B.setLegend([['blue', '被积函数'], ['green', '轴上面积'], ['orange', '轴下面积'], ['gold', '取样点', 'point']]);

  B.renderFn = () => {
    const S = F[st.k], n = Math.round(st.n), rule = st.r;
    const m = B.mapFit(S.a - 0.08, S.b + 0.08, S.yr[0], S.yr[1], [38, 20, 572, 295], 16);
    B.grid({ ...m, sx: 1, sy: 1, lx: 1, ly: 1, xt: S.xt, yt: S.yt });
    const dx = (S.b - S.a) / n;
    let positive = 0, negative = 0, sample;
    for (let i = 0; i < n; i++) {
      const l = S.a + i * dx, r = l + dx;
      const t = rule === 0 ? l : rule === 1 ? r : (l + r) / 2;
      const h = S.f(t);
      if (h < 0) negative += h * dx;
      else positive += h * dx;
      const color = h < 0 ? '#ff9e4a' : '#4ade80';
      const x0 = m.px(l), x1 = m.px(r), y0 = m.py(0), y1 = m.py(h);
      mk('path', { d: `M${x0} ${y0} L${x0} ${y1} L${x1} ${y1} L${x1} ${y0} Z`,
        fill: color, 'fill-opacity': .16, stroke: color, 'stroke-width': .95, 'stroke-opacity': .65,
        'stroke-dasharray': h < 0 ? '4 3' : 'none' }, B.dyn);
      if (i === Math.floor((n - 1) / 2)) sample = { x0, x1, xt: m.px(t), y1 };
    }
    B.plot(S.f, m, { stroke: '#5cadff', 'stroke-width': 3.2, x0: S.a, x1: S.b, anchors: [0, S.a, S.b] });
    B.dot(V(sample.xt, sample.y1), 5, { fill: '#ffd166' });
    B.text(V(sample.xt + (sample.xt > W - 130 ? -16 : 16), sample.y1 - 12), '$\\xi_k$', { fill: '#ffd166' });
    const ruler = { stroke: '#93a1b5', 'stroke-width': 1.4 };
    B.seg(V(sample.x0, 336), V(sample.x1, 336), ruler);
    B.seg(V(sample.x0, 332), V(sample.x0, 340), ruler);
    B.seg(V(sample.x1, 332), V(sample.x1, 340), ruler);
    B.text(V((sample.x0 + sample.x1) / 2, 358), `$\\Delta x=${fmt(dx, 4)}$`, { fill: '#93a1b5' });
    exactIntegral(`$${S.exact}$`);

    const sum = positive + negative;
    const error = sum - S.I;
    const near = Math.abs(error) < 5e-6;
    cS(`$${fmt(sum, 5)}$`);
    cI(`$${fmt(S.I, 5)}$`);
    cE(`$${fmt(near ? 0 : error, 5)}$ · ${near ? '精度内相等' : error < 0 ? '偏小' : '偏大'}`, near ? 'ok' : '');
    cAreas(`$+${fmt(positive, 5)}$ 与 $${negative < 0 ? '−' : ''}${fmt(Math.abs(negative), 5)}$`);
  };

  const bts = F.map((S, i) => B.btnM('①②③④'[i] + ' ' + S.t, () => {
    st.k = i; bts.forEach((b, j) => b.classList.toggle('on', j === i)); B.render();
  }, { on: i === 0 }));
  const rb = RULE.map((t, i) => B.btnM('取' + t, () => {
    st.r = i; rb.forEach((b, j) => b.classList.toggle('on', j === i)); B.render();
  }, { on: i === 0 }));
  B.slider('n =', 1, 60, 1, st.n, v => { st.n = v; B.render(); }, 'n');
  B.render();
  return B;
}
