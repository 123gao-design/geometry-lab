/* 图 方5 · 特征根机：二阶常系数齐次方程的形状全看两个根
   以 y''+py'+qy=0、y(0)=1、y'(0)=0 为例，随 p、q 拖动看三种情形：
   两个不等实根、二重实根或一对共轭复根。
 */
import { SidebarChapterBoard } from '../../grouped-chapter-board.js';
import { V, fmt } from '../../../lib/board.js';

export function createBoard(root) {
  const W = 645, H = 383;
  const B = new SidebarChapterBoard(root, W, H);
  B.proof.classList.add('compact-calculus-notes');
  const equation = B.sideFormula('特征方程');
  const discriminant = B.sideFormula('判别式');
  const st = { p: 1.0, q: 1.0 };
  const cR = B.readout('特征根'), cT = B.sideInfo('类型'), cJ = B.chipM('判读');

  const sol = (x, l1, l2, kind) => {
    if (kind === 0) return (l2 * Math.exp(l1 * x) - l1 * Math.exp(l2 * x)) / (l2 - l1);
    if (kind === 1) return (1 - l1 * x) * Math.exp(l1 * x);
    const a = l1, b = l2;
    return Math.exp(a * x) * (Math.cos(b * x) - (a / b) * Math.sin(b * x));
  };

  B.setLegend([['blue', '初值解']]);

  B.renderFn = () => {
    const p = st.p, q = st.q, D = p * p - 4 * q;
    const m = B.mapFit(-0.15, 9, -1.6, 1.6, [40, 28, 572, 326], 14);
    B.grid({ ...m, sx: 1, sy: 1, lx: 2, ly: 1, xt: [2, 4, 6, 8], yt: [-1, 1] });
    let kind, l1, l2, txt, tname;
    if (D > 1e-9) {
      kind = 0; l1 = (-p + Math.sqrt(D)) / 2; l2 = (-p - Math.sqrt(D)) / 2;
      txt = `$\\lambda_{1,2}=${fmt(l1, 2)},\\ ${fmt(l2, 2)}$`; tname = '两个不等实根';
    } else if (D > -1e-9) {
      kind = 1; l1 = l2 = -p / 2;
      txt = `$\\lambda_1=\\lambda_2=${fmt(l1, 2)}$`; tname = '二重实根';
    } else {
      kind = 2; l1 = -p / 2; l2 = Math.sqrt(-D) / 2;
      txt = `$\\lambda=${fmt(l1, 2)}\\pm${fmt(l2, 2)}\\mathrm{i}$`; tname = '一对共轭复根';
    }
    B.plot(x => sol(x, l1, l2, kind), m, { stroke: '#5cadff', 'stroke-width': 2.4 });
    equation('$\\lambda^2+p\\lambda+q=0$');
    discriminant(`$\\Delta=p^2-4q=${fmt(D, 2)}$`);

    cR(txt);
    cT(tname);
    if (q === 0) cJ('初始速度为零，当前解恒为 $y=1$。');
    else if (kind === 2) cJ(l1 < 0 ? '实部为负，振幅随时间衰减。' : l1 > 0 ? '实部为正，振幅随时间增长。' : '实部为零，解作等幅振荡。');
    else if (kind === 1) cJ(l1 < 0 ? '重根为负，当前解趋近于零。' : '重根为正，指数因子随时间增长。');
    else cJ(l1 < 0 ? '两个负实根给出两项衰减指数，当前解趋近于零。' : l2 < 0 ? '两个实根异号，增长的指数项最终占主导。' : '两个正实根对应的指数项都随时间增长。');
  };

  B.slider('p =', -1, 4, 0.02, st.p, v => { st.p = v; B.render(); }, 'p');
  B.slider('q =', -2, 5, 0.02, st.q, v => { st.q = v; B.render(); }, 'q');
  B.hintM('拖 $p$、$q$：判别式决定根的类型，根的实部决定指数因子增长还是衰减');
  B.render();
  return B;
}
