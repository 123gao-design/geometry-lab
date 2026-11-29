/* 图 极3 · 无穷小阶的比较机
   x→0 时三条曲线都落到原点：y=x（金）、y=sin x（蓝）、y=1−cos x（绿），外加 y=x²/2 细虚线。
   拖动 x 读三个比值：sin x/x→1（同阶、等价），(1−cos x)/x²→1/2（同阶于 x²），(1−cos x)/x→0（比 x 高一阶）。
   图上把竖线放在 x 处，三条曲线各落一点，右栏列当前数值与目标极限，靠近原点时比值稳定下来。
 */
import { GroupedChapterBoard } from '../../grouped-chapter-board.js';
import { V, fmt } from '../../../lib/board.js';

export function createBoard(root) {
  const W = 680, H = 385;
  const B = new GroupedChapterBoard(root, W, H, { proof: true });
  B.proof.classList.add('compact-calculus-notes');
  const probeValues = B.sideFormula('同时读数');
  const firstOrder = B.sideFormula('一阶比较');
  const secondOrder = B.sideFormula('二阶比较');
  const st = { x: 0.8 };
  const c1 = B.readout('$\\sin x/x$'), c2 = B.readout('$(1-\\cos x)/x^2$'), c3 = B.readout('$(1-\\cos x)/x$'), cJ = B.chipM('判读');
  const m = B.mapFit(0, 1.5, -0.06, 1.42, [42, 28, 606, 326], 18);

  B.setLegend([['gold', '$y=x$'], ['blue', '$y=\\sin x$'], ['green', '$y=1-\\cos x$'], ['green', '$y=x^2/2$', 'dashed']]);

  B.renderFn = () => {
    const x = st.x;
    B.grid({ ...m, sx: 0.5, sy: 0.5, lx: 0.5, ly: 0.5, xt: [0.5, 1, 1.5], yt: [0.5, 1] });

    B.plot(x => x, m, { stroke: '#ffd166', 'stroke-width': 2 });
    B.plot(x => Math.sin(x), m, { stroke: '#5cadff', 'stroke-width': 2.2 });
    B.plot(x => 1 - Math.cos(x), m, { stroke: '#4ade80', 'stroke-width': 2 });
    B.plot(x => x * x / 2, m, { stroke: '#4ade80', 'stroke-width': 1.2, 'stroke-dasharray': '5 4', 'stroke-opacity': .8 });

    // 三条曲线在 x 处的落点
    const ys = { x, s: Math.sin(x), c: 1 - Math.cos(x) };
    B.seg(V(m.px(x), m.py(0)), V(m.px(x), m.py(1.04)), { stroke: '#93a1b5', 'stroke-width': 1.1, 'stroke-dasharray': '4 4' });
    B.dot(V(m.px(x), m.py(ys.x)), 5, { fill: '#ffd166' });
    B.dot(V(m.px(x), m.py(ys.s)), 5, { fill: '#5cadff' });
    B.dot(V(m.px(x), m.py(ys.c)), 5, { fill: '#4ade80' });
    B.tex(V(m.px(x) + 8, m.py(0) + 22), `$x=${fmt(x, 2)}$`, { size: 12, anchor: 'start', color: '#93a1b5' });

    probeValues(`$x=${fmt(x,3)}$，$\\sin x=${fmt(ys.s,3)}$，$1-\\cos x=${fmt(ys.c,3)}$`);
    firstOrder('$\\dfrac{\\sin x}{x}\\to 1$');
    secondOrder('$\\dfrac{1-\\cos x}{x^2}\\to\\dfrac12$');

    c1(`$=${fmt(Math.sin(x) / x, 4)}$`);
    c2(`$=${fmt((1 - Math.cos(x)) / (x * x), 4)}$`);
    c3(`$=${fmt((1 - Math.cos(x)) / x, 4)}$`);
    if (x <= 0.3) cJ('x 已很近：$\\sin x$ 与 $x$ 几乎重合，$1-\\cos x$ 贴着 $x^2/2$ —— 两条等价关系都成立', 'ok');
    else cJ('把 x 拖向 0：三个比值一起稳定到 $1$、$\\dfrac12$、$0$');
  };

  B.slider('x =', 0.05, 1.2, 0.01, st.x, v => { st.x = v; B.render(); }, 'x');
  B.hintM('三者都是无穷小；$\\sin x$ 与 $x$ 同阶，$1-\\cos x$ 与 $x^2$ 同阶 —— 接近原点的快慢不同，阶就不同');
  B.render();
  return B;
}
