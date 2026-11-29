/* 图 定5 · 定积分的应用机：面积与旋转体
   ① 面积：两条曲线之间的那一块，蓝橙两条各自围出的面积相减即得；
   ② 旋转体：y=√x 绕 x 轴转，每个 x 处切出一片圆盘，半径就是 f(x)，体积元 πf²Δx。
 */
import { SidebarChapterBoard } from '../../grouped-chapter-board.js';
import { V, fmt, mk } from '../../../lib/board.js';

export function createBoard(root) {
  const W = 645, H = 383;
  const B = new SidebarChapterBoard(root, W, H);
  B.proof.classList.add('compact-calculus-notes');
  const integrand = B.sideFormula('被积式');
  const crossSection = B.sideFormula('截面含义');
  const st = { k: 0, b: 0.8 };
  const cS = B.readout('上限处截面'), cP = B.readout('积分结果'), cJ = B.chipM('判读');

  B.renderFn = () => {
    B.setLegend(st.k === 0
      ? [['blue', '下界曲线'], ['orange', '上界曲线'], ['green', '面积']]
      : [['blue', '旋转轮廓'], ['orange', '圆盘'], ['gold', '半径']]);
    if (st.k === 0) {
      const b = st.b;
      const f = x => x * x, g = x => 2 - x;
      const m = B.mapFit(-0.1, 1.15, -0.1, 2.2, [40, 28, 572, 326], 14);
      B.grid({ ...m, sx: 1, sy: 1, lx: 1, ly: 1, xt: [0.5, 1], yt: [1, 2] });
      // 两块之间的区域
      let d = '';
      const N = 60;
      for (let i = 0; i <= N; i++) {
        const x = b * i / N;
        d += (i ? 'L' : 'M') + m.px(x).toFixed(1) + ' ' + m.py(g(x)).toFixed(1) + ' ';
      }
      for (let i = N; i >= 0; i--) {
        const x = b * i / N;
        d += `L${m.px(x).toFixed(1)} ${m.py(f(x)).toFixed(1)} `;
      }
      mk('path', { d: d + 'Z', fill: '#4ade80', 'fill-opacity': .2, stroke: 'none' }, B.dyn);
      B.plot(f, m, { stroke: '#5cadff', 'stroke-width': 2.2, x0: -0.1, x1: 1.1 });
      B.plot(g, m, { stroke: '#ff9e4a', 'stroke-width': 2.2, x0: -0.1, x1: 1.1 });
      B.tex(V(m.px(0.16), m.py(1.35)), '$y=2-x$', { size: 11.5, anchor: 'start', color: '#ff9e4a' });
      B.tex(V(m.px(0.82), m.py(0.94)), '$y=x^2$', { size: 11.5, anchor: 'start', color: '#5cadff' });
      B.seg(V(m.px(b), m.py(0)), V(m.px(b), m.py(2 - b)), { stroke: '#ffd166', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' });
      B.tex(V(m.px(b) + 6, m.py(0) - 8), `$b=${fmt(b, 2)}$`, { size: 11.5, anchor: 'start', color: '#ffd166' });
      const S = 2 * b - b * b / 2 - Math.pow(b, 3) / 3;
      integrand(`$S=\\int_0^b(2-x-x^2)\\,\\mathrm{d}x$`);
      crossSection('上减下，从左界积到右界');
      cS(`$h=${fmt(g(b) - f(b), 4)}$`); cP(`$S=${fmt(S, 4)}$`);
      cJ('绿色区域在各处的高度是「上面的曲线减下面的曲线」，积分把它们累成面积');
      B.hintM('拖 $b$：绿色区域随右界伸缩，读数就是两线之间那块面积');
    } else {
      const b = st.b;
      const f = x => Math.sqrt(x);
      const m = B.mapFit(-0.2, 4.3, -2.2, 2.2, [40, 28, 572, 326], 14);
      B.grid({ ...m, sx: 1, sy: 1, lx: 1, ly: 1, xt: [1, 2, 3, 4], yt: [-1, 1, 2] });
      // 若干圆盘：横截面是椭圆
      const nD = 9;
      for (let i = 1; i <= nD; i++) {
        const x = b * i / nD, r = f(x);
        if (r < 0.02) continue;
        const ry = m.py(0) - m.py(r), rx = ry * 0.16;
        mk('ellipse', { cx: m.px(x), cy: m.py(0), rx, ry, fill: '#ff9e4a', 'fill-opacity': .16, stroke: '#ff9e4a', 'stroke-width': 1, 'stroke-opacity': .55 }, B.dyn);
      }
      B.plot(f, m, { stroke: '#5cadff', 'stroke-width': 2.2, x0: 0, x1: 4 });
      B.plot(x => -f(x), m, { stroke: '#5cadff', 'stroke-width': 1.4, 'stroke-dasharray': '6 5', x0: 0, x1: 4 });
      B.seg(V(m.px(0), m.py(0)), V(m.px(4.2), m.py(0)), { stroke: '#93a1b5', 'stroke-width': 1.4 });
      const xr = b * 6 / nD, r = f(xr);
      B.seg(V(m.px(xr), m.py(0)), V(m.px(xr), m.py(r)), { stroke: '#ffd166', 'stroke-width': 1.6 });
      B.tex(V(m.px(xr) + 8, m.py(r * 0.55)), `$r=\\sqrt{x}$`, { size: 11.5, anchor: 'start', color: '#ffd166' });
      const Vol = Math.PI * b * b / 2;
      integrand(`$V=\\pi\\int_0^b x\\,\\mathrm{d}x$`);
      crossSection('半径为 $\\sqrt{x}$，截面积为 $\\pi x$。');
      cS(`$A=\\pi b=${fmt(Math.PI * b, 4)}$`); cP(`$V=${fmt(Vol, 4)}$`);
      cJ('把 $b$ 拖大：圆盘一层层叠出去，厚度 $\\mathrm{d}x$ 一乘就是体积微元');
      B.hintM('拖 $b$：橙色圆盘逐片叠高，读数 $\\pi\\int_0^b x\\,\\mathrm{d}x$ 随右界增长');
    }
  };

  const bts = ['① 面积', '② 旋转体'].map((t, i) => B.btnM(t, () => {
    st.k = i; sB.max = i === 0 ? '1' : '4'; st.b = i === 0 ? 0.8 : 2.4; sB.sync(st.b);
    bts.forEach((b, j) => b.classList.toggle('on', j === i)); B.render();
  }, { on: i === 0 }));
  const sB = B.slider('b =', 0.2, 1, 0.02, st.b, v => {
    st.b = st.k === 0 ? Math.min(v, 1) : v; B.render();
  }, 'b');
  B.hintM('拖 $b$：绿色区域与橙色圆盘都跟着右界伸缩，读数即时跟上');
  B.render();
  return B;
}
