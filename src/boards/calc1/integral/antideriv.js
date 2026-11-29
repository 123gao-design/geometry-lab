/* 图 积1 · 原函数族机：同一族曲线只差一个常数
   蓝线是 f，橙色一族是各个原函数 F+C（C 由滑块给，其余几条淡着作陪衬）。
   在 x₀ 处画一族里每条曲线的切线：斜率全都等于 f(x₀)，所以曲线形状相同、上下平移。
 */
import { GroupedChapterBoard } from '../../grouped-chapter-board.js';
import { V, fmt } from '../../../lib/board.js';
import { probeView } from '../probe-view.js';

const F = [
  { t: '① $f=2x$', f: x => 2 * x, F: x => x * x, fname: '2x', name: 'x^2+C', xr: [-2.4, 2.4], yr: [-3.4, 5.6] },
  { t: '② $f=\\cos x$', f: Math.cos, F: Math.sin, fname: '\\cos x', name: '\\sin x+C', xr: [-0.6, 6.4], yr: [-2.6, 2.6] },
  { t: '③ $f=1/x$', f: x => 1 / x, F: x => Math.log(x), fname: '1/x', name: '\\ln x+C', xr: [0.12, 3.4], yr: [-1.8, 2.4] },
  { t: '④ $f=\\mathrm{e}^x$', f: Math.exp, F: Math.exp, fname: '\\mathrm{e}^x', name: '\\mathrm{e}^x+C', xr: [-1.4, 2.1], yr: [-1.4, 5.4] },
];

export function createBoard(root) {
  const W = 645, H = 383;
  const B = new GroupedChapterBoard(root, W, H, { proof: true });
  B.proof.classList.add('compact-calculus-notes');
  const primitive = B.sideFormula('一个原函数');
  const primitiveFamily = B.sideFormula('全部原函数');
  const derivativeCheck = B.sideFormula('导数核验');
  const st = { k: 0, C: 0, x0: 1.0 };
  const cF = B.readout('原函数'), cD = B.readout('导数'), cJ = B.chipM('判读');

  B.setLegend([['blue', '被积函数'], ['orange', '原函数族'], ['gold', '当前点', 'point']]);

  B.renderFn = () => {
    const S = F[st.k], C = st.C, x0 = st.x0;
    const y0 = S.F(x0) + C, k = S.f(x0);
    const m = probeView(B, S.xr, S.yr, x0, [y0, k, S.F(x0)], { xt: S.xt, yt: S.yt });
    B.plot(S.f, m, { stroke: '#5cadff', 'stroke-width': 2.2, anchors: [x0] });

    // 陪衬的几条原函数，让「一族」看得出来
    [-2, -1, 1, 2].forEach(dc => B.plot(x => S.F(x) + C + dc, m,
      { stroke: '#ff9e4a', 'stroke-width': 1.2, 'stroke-opacity': .22 }));
    B.plot(x => S.F(x) + C, m, { stroke: '#ff9e4a', 'stroke-width': 2.4, anchors: [x0] });

    const px0 = m.px(x0), py0 = m.py(y0);
    B.dot(V(px0, py0), 5.4, { fill: '#ffd166' });
    // 切线：斜率正是 f(x₀)
    const half = 0.55;
    B.seg(V(m.px(x0 - half), m.py(y0 - k * half)), V(m.px(x0 + half), m.py(y0 + k * half)),
      { stroke: '#ffd166', 'stroke-width': 1.8, 'stroke-dasharray': '7 4' });
    B.tex(V(px0 - 12, py0 + 20), `$F_0(x_0)+C$`, { size: 12, anchor: 'end', color: '#ffd166' });
    B.tex(V(m.px(x0) + 10, m.py(S.f(x0)) - 10), `$f(x_0)$`, { size: 12, anchor: 'start', color: '#5cadff' });
    B.dot(V(m.px(x0), m.py(S.f(x0))), 4.4, { fill: '#5cadff' });
    // 同一竖线上的间隔就是常数差：只在看得见的时候标
    if (Math.abs(C) > 0.05) {
      B.seg(V(px0, m.py(S.F(x0))), V(px0, py0), { stroke: '#93a1b5', 'stroke-dasharray': '3 4' });
      B.tex(V(px0 - 10, m.py(y0 - C / 2)), '$C$', { size: 11.5, anchor: 'end', color: '#93a1b5' });
    }

    primitive(`$F_0(x)=${S.name.replace('+C', '')}$`);
    primitiveFamily(`$\\int f(x)\\,\\mathrm{d}x=F_0(x)+C$`);
    derivativeCheck(`$F_0'(x)=f(x)$`);

    cF(`$=${fmt(y0, 3)}$`);
    cD(`$=${fmt(k, 3)}$`);
    cJ('蓝色的高度就是橙线的斜率：原函数族形状一致，只差一个常数 $C$');
  };

  const bts = F.map((S, i) => B.btnM(S.t, () => {
    st.k = i; bts.forEach((b, j) => b.classList.toggle('on', j === i)); B.render();
  }, { on: i === 0 }));
  B.slider('C =', -3, 3, 0.05, st.C, v => { st.C = v; B.render(); }, 'C');
  B.slider('x₀ =', 0.3, 2.8, 0.01, st.x0, v => { st.x0 = v; B.render(); }, 'x0');
  B.hintM('拖动 $C$：整族曲线一起上下平移，切线斜率不变 —— 原函数有无数个，就差这个常数');
  B.render();
  return B;
}
