/* 图 递1 · 累加累乘机
   一阶递推 a_{n+1} = a_n + f(n) 把每步的增量竖着叠起来：左图的绿色竖段就是各步的 f(k)，
   上下相接正好凑成 a_{n+1}−a_1；取和即得通项。累乘同理，把加换成乘，各步的倍率连乘。 */
import { ChapterBoard } from '../../chapter-board.js';
import { V, fmt } from '../../../lib/board.js';

export function createBoard(root) {
  const W = 572, H = 370;
  const B = new ChapterBoard(root, W, H, { proof: true });
  B.setLegend([['blue', '数列项', 'point'], ['gold', '相邻两项', 'dashed'], ['green', '高度变化']]);
  const st = { mode: 0, a1: 1, n: 6, grid: true, labs: true };
  const MODES = [
    {
      nm: '① 差为 k', kind: 'add',
      term: k => st.a1 + (k - 1) * k / 2,
      step: k => k,
      rate: k => `f(${k})=${k}`,
      sumTxt: n => `$1+2+\\dots+${n}=\\dfrac{${n}\\times${n + 1}}{2}=${n * (n + 1) / 2}$`,
      gen: '$a_n=a_1+\\dfrac{(n-1)n}{2}$',
    },
    {
      nm: '② 差为 2k−1', kind: 'add',
      term: k => st.a1 + (k - 1) ** 2,
      step: k => 2 * k - 1,
      rate: k => `f(${k})=${2 * k - 1}`,
      sumTxt: n => `$1+3+\\dots+${2 * n - 1}=${n}^2=${n * n}$`,
      gen: '$a_n=a_1+(n-1)^2$',
    },
    {
      nm: '③ 比为 (k+1)/k', kind: 'mul',
      term: k => st.a1 * k,
      step: k => (k + 1) / k,
      rate: k => `g(${k})=\\dfrac{${k + 1}}{${k}}`,
      sumTxt: n => `$\\dfrac{2}{1}\\cdot\\dfrac{3}{2}\\cdots\\dfrac{${n + 1}}{${n}}=${n + 1}$`,
      gen: '$a_n=a_1\\cdot n$',
    },
  ];
  const M = () => MODES[st.mode];
  const nice = v => { const p = 10 ** Math.floor(Math.log10(v)); const r = v / p; return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 5 ? 5 : 10) * p; };
  const cRec = B.readout('递推式'), cSum = B.readout('累计结果'), cGen = B.readout('通项');

  const expand = B.sideFormula('逐项展开'), cancel = B.sideFormula('观察中间项'), result = B.sideFormula('得到递推结果');
  B.renderFn = () => {
    const md = M(), n = st.n;
    const pts = Array.from({ length: 9 }, (_, i) => md.term(i + 1));
    const lo = Math.min(0, Math.min(...pts)), hi = Math.max(...pts);
    const m = B.mapFit(0.4, 9.6, lo - (hi - lo) * .1 - .5, hi + (hi - lo) * .1 + .5, [54, 36, 458, 270], 0);
    B.grid({ ...m, sx: 1, sy: nice((hi - lo || 1) / 5), lx: 1, ly: nice((hi - lo || 1) / 5),
      xt: [1, 2, 3, 4, 5, 6, 7, 8, 9], axLab: 'k', ayLab: 'a', grid: st.grid, labs: st.labs });
    // 各步的增量（绿竖段）或比值
    for (let k = 1; k <= 8; k++) {
      B.seg(V(m.px(k + 1), m.py(md.term(k))), V(m.px(k + 1), m.py(md.term(k + 1))),
        { stroke: '#4ade80', 'stroke-width': 2, 'stroke-opacity': .85 });
    }
    // 折线与点
    for (let k = 1; k <= 8; k++)
      B.seg(V(m.px(k), m.py(pts[k - 1])), V(m.px(k + 1), m.py(pts[k])), { stroke: '#ffd166', 'stroke-width': 1.2, 'stroke-dasharray': '5 5', 'stroke-opacity': .8 });
    for (let k = 1; k <= 9; k++) B.dot(V(m.px(k), m.py(pts[k - 1])), k === n + 1 ? 5 : 3.8, { fill: '#5cadff', stroke: '#0a0d14', 'stroke-width': 1 });
    // 首项与第 n+1 项的高度差
    if (n + 1 <= 9) {
      B.seg(V(m.px(1), m.py(pts[0])), V(m.px(n + 1), m.py(pts[0])), { stroke: '#93a1b5', 'stroke-width': 1, 'stroke-dasharray': '3 4' });
      B.tex(V(m.px(n + 1) + 6, m.py((pts[0] + pts[n]) / 2)), `$${fmt(pts[n] - pts[0], 2)}$`,
        { size: 11.5, anchor: 'start', color: '#ffd166', w: 80 });
    }
    const add = md.kind === 'add';
    const zero = !add && st.a1 === 0;
    expand(add ? '$a_2-a_1=f(1)$，直到 $a_{n+1}-a_n=f(n)$'
      : '$a_2=g(1)a_1$，直到 $a_{n+1}=g(n)a_n$');
    cancel(add ? '把各式相加，中间项一正一负，左边只剩 $a_{n+1}-a_1$。'
      : zero ? '首项为零，每次乘以因子后仍为零。' : '把相邻项的比连乘，中间项约去，只剩 $a_{n+1}/a_1$。');
    result(add ? '$a_{n+1}=a_1+\\sum_{k=1}^{n}f(k)$'
      : '$a_{n+1}=a_1\\prod_{k=1}^{n}g(k)$');
    B.tex(V(W / 2, 343), add ? '绿色竖段的有向高度是每一步的增量' : '从第 $k$ 项到下一项，高度乘以 $(k+1)/k$',
      { size: 13, anchor: 'mid', w: 490 });
    // 徽章
    cRec(md.kind === 'add' ? `$a_{n+1}-a_n=${st.mode === 0 ? 'n' : '2n-1'}$` : '$a_{n+1}=\\dfrac{n+1}{n}a_n$');
    if (n < 3) {
      const steps = Array.from({ length: n }, (_, i) => st.mode === 2 ? `\\frac{${i + 2}}{${i + 1}}` : String(md.step(i + 1)));
      cSum(`$${steps.join(add ? '+' : '\\cdot ')}=${add ? md.term(n + 1) - st.a1 : n + 1}$`);
    } else cSum(md.sumTxt(n));
    cGen(md.gen);
  };

  const slA = B.slider('首项 a₁', -3, 6, 1, 1, v => { st.a1 = v; B.render(); });
  B.slider('n =', 1, 8, 1, 6, v => { st.n = v; B.render(); });
  const btns = MODES.map((mo, i) => B.btn(mo.nm, () => {
    st.mode = i;
    btns.forEach((b, j) => b.classList.toggle('on', j === i));
    B.render();
  }, { on: i === 0 }));
  B.graphToggles(st, ['grid', 'labs']);

  B.hint('换三种递推式：中间项相加（乘）都相消，只剩下首末两端');
  B.render();
  return B;
}
