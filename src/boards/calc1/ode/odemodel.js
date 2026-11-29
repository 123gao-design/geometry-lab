/* 图 方6 · 微分方程建模机：三档各配一条曲线与一组参数
   ① 指数增长与衰减 N'=kN；② 简谐振动 x''+ω²x=0；③ RL 电路 I'+(R/L)I=E/L。
   滑块给每档自己的参数，右栏列出解与两个读数。
 */
import { SidebarChapterBoard } from '../../grouped-chapter-board.js';
import { V, fmt } from '../../../lib/board.js';
import { probeView, probeLabel } from '../probe-view.js';

export function createBoard(root) {
  const W = 645, H = 383;
  const B = new SidebarChapterBoard(root, W, H);
  B.proof.classList.add('compact-calculus-notes');
  const modelSolution = B.sideFormula('模型的解');
  const modelBehavior = B.sideFormula('变化规律');
  const st = { k: 0, a: 0.6, t: 2.0 };
  const cV = B.readout('参数'), cF = B.readout('当前函数值'), cJ = B.chipM('判读');

  B.setLegend([['blue', '模型曲线'], ['gold', '时间探针', 'point']]);

  B.renderFn = () => {
    let fn, solTxt, paramTxt, note, val;
    if (st.k === 0) {
      const k = st.a;
      fn = t => Math.exp(k * t);
      val = Math.exp(k * st.t);
      solTxt = '$N=N_0\\mathrm{e}^{kt}$，$N_0=1$';
      paramTxt = `$k=${fmt(k, 2)}$`;
      note = k > 0 ? '$k>0$，数量按指数增长。' : k < 0 ? '$k<0$，数量按指数衰减。' : '$k=0$，数量保持初值。';
    } else if (st.k === 1) {
      const w = st.a;
      fn = t => Math.cos(w * t);
      val = Math.cos(w * st.t);
      solTxt = '$x=\\cos\\omega t$';
      paramTxt = `$\\omega=${fmt(w, 2)}$`;
      note = '振幅不衰减：方程里没有阻尼项，能量守恒';
    } else {
      const a = st.a;
      fn = t => 3 * (1 - Math.exp(-a * t));
      val = 3 * (1 - Math.exp(-a * st.t));
      solTxt = '$I=\\dfrac{E}{R}\\left(1-\\mathrm{e}^{-Rt/L}\\right)$，$E/R=3$';
      paramTxt = `$R/L=${fmt(a, 2)}$`;
      note = '开关闭合后，电流从零逐渐趋近稳态值 $E/R$。';
    }
    const m = probeView(B, [-0.2, 10], [-2.2, 4.6], st.t, [val], { xt: [2, 4, 6, 8] });
    B.plot(fn, m, { stroke: '#5cadff', 'stroke-width': 2.4, anchors: [st.t] });
    B.dot(V(m.px(st.t), m.py(val)), 5.3, { fill: '#ffd166' });
    B.seg(V(m.px(st.t), m.py(0)), V(m.px(st.t), m.py(val)), { stroke: '#ffd166', 'stroke-width': 1.1, 'stroke-dasharray': '3 4' });
    probeLabel(B, V(m.px(st.t), m.py(val) - 12), `$${fmt(val, 3)}$`, { size: 11.5, color: '#ffd166' });

    modelSolution(solTxt);
    modelBehavior(note);

    cV(paramTxt);
    cF(`$=${fmt(val, 3)}$`);
    cJ(st.k === 0 ? '拖 $t$ 与 $k$：曲线的高低与陡缓各管一件事，增长率是相对量' :
      st.k === 1 ? '拖 $\\omega$：曲线只是挤密或拉疏，振幅始终是一' :
      '拖 $R/L$：比值越大，电流越快接近稳态，但最终都停在 $E/R$');
  };

  const bts = ['① 增长与衰减', '② 简谐振动', '③ RL 电路'].map((t, i) => B.btnM(t, () => {
    st.k = i; st.a = i === 0 ? 0.6 : i === 1 ? 1.2 : 0.8;
    parameter.min = i === 0 ? '-1.2' : '0.05';
    parameter.sync(st.a);
    bts.forEach((b, j) => b.classList.toggle('on', j === i)); B.render();
  }, { on: i === 0 }));
  const parameter = B.slider('k / ω / R/L =', -1.2, 2.4, 0.01, st.a, v => { st.a = v; B.render(); }, 'a', value => `$${['k', '\\omega', 'R/L'][st.k]}=${value}$`);
  B.slider('t =', 0.2, 9, 0.01, st.t, v => { st.t = v; B.render(); }, 't');
  B.hintM('三档方程各管一类现象，解的形状由方程的系数定，参数只是把它们拧紧或拧松');
  B.render();
  return B;
}
