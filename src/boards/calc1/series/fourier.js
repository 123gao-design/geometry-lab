/* 图 级5 · 傅里叶级数机：方波由一串奇次正弦叠出来
   S_K(x)=(4/π)·Σ_{k 奇} sin(kx)/k。蓝虚线是方波本身，金色实线是截到第 K 次谐波的部分和。
   拖动项数看波峰处的超调：它并不随项数缩小，始终停在高出方波约 9% 的位置。
 */
import { SidebarChapterBoard } from '../../grouped-chapter-board.js';
import { V, fmt } from '../../../lib/board.js';

export function createBoard(root) {
  const W = 645, H = 383;
  const B = new SidebarChapterBoard(root, W, H);
  B.proof.classList.add('compact-calculus-notes');
  const oddHarmonics = B.sideFormula('奇次谐波');
  const overshoot = B.sideFormula('跳跃处的超调');
  const st = { K: 5 };
  const cK = B.readout('最高谐波'), cP = B.readout('峰值'), cJ = B.chipM('判读');

  const S = (x, K) => {
    let s = 0;
    for (let k = 1; k <= K; k += 2) s += Math.sin(k * x) / k;
    return 4 * s / Math.PI;
  };

  B.setLegend([['blue', '方波', 'dashed'], ['gold', '傅里叶部分和'], ['orange', '峰值', 'point']]);

  B.renderFn = () => {
    const m = B.mapFit(-3.7, 3.7, -1.75, 1.75, [40, 28, 572, 326], 12);
    B.grid({ ...m, sx: Math.PI / 2, sy: 0.5, lx: Math.PI / 2, ly: 0.5, xt: [-3, -1.57, 0, 1.57, 3], yt: [-1, -0.5, 0.5, 1] });
    const jumps = [m.X0, -Math.PI, 0, Math.PI, m.X1];
    for (let i = 1; i < jumps.length; i++) {
      const y = i % 2 ? 1 : -1;
      B.seg(V(m.px(jumps[i - 1]), m.py(y)), V(m.px(jumps[i]), m.py(y)),
        { stroke: '#5cadff', 'stroke-width': 2, 'stroke-dasharray': '6 5' });
    }
    B.plot(x => S(x, st.K), m, { stroke: '#ffd166', 'stroke-width': 2 });
    // 峰值与超调
    const peakX = Math.PI / (st.K + 1), peak = S(peakX, st.K);
    B.dot(V(m.px(peakX), m.py(peak)), 5, { fill: '#ff9e4a' });
    B.seg(V(m.px(peakX), m.py(1)), V(m.px(peakX), m.py(peak)), { stroke: '#ff9e4a', 'stroke-width': 1.1, 'stroke-dasharray': '3 4' });
    B.tex(V(m.px(peakX) + 8, m.py(peak) - 12), `$${fmt(peak, 3)}$`, { size: 11.5, anchor: 'start', color: '#ff9e4a' });

    oddHarmonics(`$S_K(x)=\\dfrac4\\pi\\sum_{k=1,3,\\ldots,K}\\dfrac{\\sin(kx)}{k}$`);
    overshoot('项数增加时，峰值向跳跃点靠近，极限超调约为跳跃量的 $9\\%$。');

    cK(`$=${st.K}$`);
    cP(`$=${fmt(peak, 3)}$`);
    if (st.K === 1) cJ('只取基波：一条光滑正弦，与方波只在大方向上相像');
    else if (st.K <= 9) cJ('谐波逐次补上，矩形轮廓慢慢成形，跳变处始终有一道斜边');
    else cJ('项数越多越贴近方波，但跳变附近的超调不随项数缩小');
  };

  B.slider('最高谐波 K =', 1, 31, 2, st.K, v => { st.K = v; B.render(); }, 'K');
  B.hintM('拖 $K$：奇次谐波越加越多，方波越描越像，跳变处始终留一道斜边');
  B.render();
  return B;
}
