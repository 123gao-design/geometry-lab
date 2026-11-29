/* 图 拓5 · 度量球与序列机
   左图是 p-范数下的单位球：p=1 是菱形，p=2 是圆，p 越大越贴近正方形，最极端是最大范数的方框。
   右图把同一套范数搬到收敛上：点列 z_n = (1+1/n, sin(2.2n)/n) 趋于 (1,0)，
   绿点落在以极限为心、半径 ε 的球内，橙点还在球外；换 p 只换尺子，球变了形，进入球的项数跟着变。
   拖 p 与 ε 看两件事同时发生：球的形状随 p 变，补上的尾巴随 ε 收。 */
import { PairedPlotBoard } from '../../grouped-chapter-board.js';
import { V, fmt, mk, TAU } from '../../../lib/board.js';

const norm = (dx, dy, p) => p >= 99 ? Math.max(Math.abs(dx), Math.abs(dy))
  : Math.pow(Math.pow(Math.abs(dx), p) + Math.pow(Math.abs(dy), p), 1 / p);
const radAt = (a, p) => {
  const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  if (p >= 99) return 1 / Math.max(c, s);
  return Math.pow(Math.pow(c, p) + Math.pow(s, p), -1 / p);
};

export function createBoard(root) {
  const B = new PairedPlotBoard(root);
  B.values.classList.add('metric-readings');
  const st = { p: 2, eps: 0.4 };
  const zs = n => [1 + 1 / n, Math.sin(2.2 * n) / n];
  const NMAX = 30;
  const mL = B.isoFit(-1.17, 1.17, -1.17, 1.17, B.leftPlot, 21);
  const mR = B.isoFit(-.17, 2.17, -1.17, 1.17, B.rightPlot, 21);
  const cE = B.readout('半径 $\\varepsilon$', 'gold'), cN = B.readout('最小阈值 $n_0$', 'blue');
  const cK = B.readout('样本球内 / 总数', 'green'), cD = B.readout('样本尾项最大距离', 'orange');
  const cP = B.sideFormula('度量'), judge = B.chipM('判读');
  B.setLegend([['mint', '单位球'], ['gold', '极限与邻域'], ['green', '球内项', 'point'], ['orange', '其余项', 'point']]);

  B.renderFn = () => {
    const p = st.p, eps = st.eps;
    B.grid({ ...mL, sx: 0.5, sy: 0.5, lx: 1, ly: 1, axLab: 'x', ayLab: 'y' });
    B.grid({ ...mR, sx: 0.5, sy: 0.5, lx: 1, ly: 1, axLab: 'x', ayLab: 'y' });

    // 左：单位球边界
    const ball = (cx, cy, R, mm, col, w) => {
      let d = '';
      for (let i = 0; i <= 240; i++) {
        const a = i / 240 * TAU, r = R * radAt(a, p);
        const X = mm.px(cx + r * Math.cos(a)), Y = mm.py(cy + r * Math.sin(a));
        d += (i ? 'L' : 'M') + X.toFixed(1) + ' ' + Y.toFixed(1) + ' ';
      }
      mk('path', { d, fill: col, 'fill-opacity': .07, stroke: col, 'stroke-width': w || 2.2 }, B.dyn);
    };
    ball(0, 0, 1, mL, '#67e8f9');
    B.dot(V(mL.px(0), mL.py(0)), 3.5, { fill: '#93a1b5' });
    // 右：点列与 ε 球
    const z = [1, 0], dist = n => norm(1 / n, Math.sin(2.2 * n) / n, p);
    let n0 = 1, inside = 0, tailMax = 0;
    // d_p ≤ 2/n，越过这一上界后每一项都已进入开球。
    for (let n = 1; n <= Math.max(NMAX, Math.floor(2 / eps)); n++) {
      if (dist(n) >= eps) n0 = n + 1;
      else if (n <= NMAX) inside++;
    }
    for (let n = n0; n <= NMAX; n++) tailMax = Math.max(tailMax, dist(n));
    ball(z[0], z[1], eps, mR, '#ffd166', 2);
    B.dot(V(mR.px(z[0]), mR.py(z[1])), 5, { fill: '#ffd166' });
    B.tex(V(mR.px(z[0]) - 7, mR.py(z[1]) - 13), '$z^{*}=(1,0)$', { size: 11, color: '#ffd166', w: 80, anchor: 'end' });
    for (let n = NMAX; n >= 1; n--) {
      const [x, y] = zs(n), inB = dist(n) < eps;
      B.dot(V(mR.px(x), mR.py(y)), n > 12 ? 3 : 4.5, { fill: inB ? '#4ade80' : '#ff9e4a' });
      if (n <= 2) B.tex(V(mR.px(x) + 7, mR.py(y) - 8), `$z_{${n}}$`, { size: 12, color: inB ? '#4ade80' : '#ff9e4a', w: 26 });
    }
    B.plotTitles('原点处的单位球', '极限点处的 $\\varepsilon$ 邻域');
    judge(`从 $n=${n0}$ 起，各项到 $(1,0)$ 的距离都小于 $${fmt(eps, 2)}$`, 'ok');
    cE(`$${fmt(eps, 2)}$`, '');
    cN(`$${n0}$`);
    cK(`$${inside}/${NMAX}$`, '');
    cD(n0 <= NMAX ? `$${fmt(tailMax, 3)}$` : '无样本');
    cP(p >= 99 ? '$d_\\infty=\\max(|\\Delta x|,|\\Delta y|)$' : `$d_p=(|\\Delta x|^p+|\\Delta y|^p)^{1/p}$，$p=${fmt(p, 1)}$`);
    bts.forEach((btn, i) => btn.classList.toggle('on', p === [1, 2, 99][i]));
  };

  let SL;
  const bts = [
    [1, '① $p=1$'], [2, '② $p=2$'], [99, '③ $p=\\infty$'],
  ].map(([p, lab], i) => B.btnM(lab, () => {
    st.p = p;
    if (SL) SL.sync(p === 99 ? 6.1 : p);
    B.render();
  }, { on: i === 1 }));
  SL = B.slider('p 值', 1, 6.1, 0.1, st.p, v => { st.p = v > 6 ? 99 : v; B.render(); }, 'p', (value, v) => v > 6 ? '$p=\\infty$' : `$p=${value}$`);
  B.slider('ε', 0.05, 0.9, 0.01, st.eps, v => { st.eps = v; B.render(); }, 'eps');

  B.hintM('前 $30$ 项用点表示。由 $d_p(z_n,(1,0))\\le 2/n$ 可核对图外的后续项。');
  B.render();
  return B;
}
