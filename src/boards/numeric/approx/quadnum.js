/* 图 逼3 · 数值积分：梯形与辛普森
   把 [0,1] 切成 n 段，用容易算面积的图形盖在曲线上：矩形、梯形，或每两段配一条抛物线。
   ∫₀¹ dx/(1+x²)=π/4 是已知真值，所以每一步的误差都能直接读出来。
   右栏直接比较 n 段与 2n 段的绝对误差。 */
import { mk } from '../../../lib/board.js';
import { GroupedChapterBoard } from '../../grouped-chapter-board.js';

const f = x => 1 / (1 + x * x);
const TRUE = Math.PI / 4;
const MODES = ['矩形（左端）', '矩形（中点）', '梯形', '辛普森'];

export function createBoard(root) {
  const W = 550, H = 325;
  const B = new GroupedChapterBoard(root, W, H, { proof: true });
  B.proof.classList.add('quadrature-notes');
  const st = { mode: 2, n: 4 };
  const cN = B.readout('分段数'), cH = B.readout('步长'), cJ = B.chipM('判读');

  B.sideFormula('积分真值')('$\\displaystyle I=\\int_0^1\\frac{dx}{1+x^2}=\\frac{\\pi}{4}$，$I\\approx 0.785398$');
  const cI = B.sideFormula('本次近似'), compare = B.sideFormula('段数翻倍');

  const m = B.mapFit(-0.05, 1.05, -0.05, 1.1, [52, 22, 465, 261], 18);

  const est = (mode, n) => {
    const h = 1 / n;
    if (mode === 0) { let s = 0; for (let i = 0; i < n; i++) s += f(i * h); return s * h; }
    if (mode === 1) { let s = 0; for (let i = 0; i < n; i++) s += f((i + .5) * h); return s * h; }
    if (mode === 2) { let s = (f(0) + f(1)) / 2; for (let i = 1; i < n; i++) s += f(i * h); return s * h; }
    let s = f(0) + f(1);
    for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(i * h);
    return s * h / 3;
  };

  B.renderFn = () => {
    const nu = st.mode === 3 ? Math.max(2, st.n - (st.n % 2)) : st.n;
    const h = 1 / nu, I = est(st.mode, nu), err = Math.abs(I - TRUE);
    B.setLegend([['blue', '被积函数'], st.mode === 3 ? ['green', '插值抛物线'] : ['gold', st.mode === 2 ? '梯形' : '矩形']]);
    B.grid({ ...m, sx: .25, sy: .25, lx: .25, ly: .25 });

    // 近似图形的填色
    const barFill = { fill: '#ffd166', 'fill-opacity': .2, stroke: '#ffd166', 'stroke-width': 1.2 };
    for (let i = 0; i < nu; i++) {
      const a = i * h, b = a + h;
      if (st.mode === 0 || st.mode === 1) {
        const xv = st.mode === 0 ? a : a + h / 2, yv = f(xv);
        const xe = b;
        B.dyn.appendChild(mk('rect', { x: m.px(a), y: m.py(yv), width: m.px(xe) - m.px(a), height: m.py(0) - m.py(yv), ...barFill }, B.dyn));
      } else if (st.mode === 2) {
        const pts = `${m.px(a)},${m.py(0)} ${m.px(a)},${m.py(f(a))} ${m.px(b)},${m.py(f(b))} ${m.px(b)},${m.py(0)}`;
        B.dyn.appendChild(mk('polygon', { points: pts, ...barFill, 'fill-opacity': .18 }, B.dyn));
      }
    }

    // 辛普森：每两段配一条抛物线，画出它与坐标轴围成的区域
    if (st.mode === 3) {
      for (let i = 0; i < nu; i += 2) {
        const x0 = i * h, x1 = x0 + h, x2 = x0 + 2 * h;
        const y0 = f(x0), y1 = f(x1), y2 = f(x2);
        const q = x => y0 * (x - x1) * (x - x2) / ((x0 - x1) * (x0 - x2))
          + y1 * (x - x0) * (x - x2) / ((x1 - x0) * (x1 - x2))
          + y2 * (x - x0) * (x - x1) / ((x2 - x0) * (x2 - x1));
        let d = `M ${m.px(x0).toFixed(1)} ${m.py(0).toFixed(1)} `;
        for (let k = 0; k <= 16; k++) {
          const x = x0 + (x2 - x0) * k / 16;
          d += `L ${m.px(x).toFixed(1)} ${m.py(q(x)).toFixed(1)} `;
        }
        d += `L ${m.px(x2).toFixed(1)} ${m.py(0).toFixed(1)} Z`;
        B.dyn.appendChild(mk('path', { d, fill: '#4ade80', 'fill-opacity': .16, stroke: '#4ade80', 'stroke-width': 1.2, 'stroke-opacity': .8 }, B.dyn));
      }
    }

    // 分段竖线
    for (let i = 0; i <= nu; i++) {
      const x = i * h;
      B.dyn.appendChild(mk('line', { x1: m.px(x), y1: m.py(0), x2: m.px(x), y2: m.py(f(x)), stroke: '#8fa3bd', 'stroke-width': .9, 'stroke-opacity': .55 }, B.dyn));
    }

    B.plot(f, m, { stroke: '#5cadff', 'stroke-width': 2.4, dom: x => x >= 0 && x <= 1, anchors: [0, 1] });
    const finerError = Math.abs(est(st.mode, 2 * nu) - TRUE);
    const [mantissa, exponent] = err.toExponential(2).split('e');
    const errorTex = err === 0 ? '0' : `${mantissa}\\times 10^{${Number(exponent)}}`;
    cI(`${MODES[st.mode]}，$I_{${nu}}\\approx ${I.toFixed(6)}$。绝对误差约为 $${errorTex}$。`);
    const reduction = finerError < Number.EPSILON ? '加倍后的误差已接近浮点精度。'
      : `$${nu}\\to ${2 * nu}$ 段，实测误差约为原来的 $1/${(err / finerError).toFixed(2)}$。`;
    compare(reduction + `该公式通常为${['一', '二', '二', '四'][st.mode]}阶。`);
    cN(nu === st.n ? `$${nu}$` : `选 $${st.n}$ 段，实际用 $${nu}$ 段（须为偶数）`);
    cH(`$h=${nu === 1 ? '1' : `\\tfrac{1}{${nu}}`}$`);
    cJ([
      '函数在积分区间上递减，左端点矩形的面积和高于真值。',
      '每段取中点函数值作为矩形的高。',
      '相邻端点用直线连接，梯形面积之和给出近似值。',
      '每两段用一条经过三个节点的抛物线近似。',
    ][st.mode]);
  };

  const pre = [];
  const mark = () => pre.forEach((b, i) => b.classList.toggle('on', st.mode === i));
  MODES.forEach((t, i) => pre.push(B.btn(t, () => { st.mode = i; mark(); B.render(); })));
  mark();

  B.slider('分段数 n', 1, 12, 1, st.n, v => { st.n = v; B.render(); }, 'n');

  B.hint('切换求积方法，比较相同分段数下的面积与绝对误差。');
  B.render();
  return B;
}
