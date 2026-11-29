/* 图 级4b · 泰勒逼近机：把函数展开成幂级数，截到第 n 项看它离原函数多远
   四档：sin x、e^x、ln(1+x)、1/(1−x)。蓝线是原函数，橙虚线是 n 项多项式，
   金点与竖直虚线段给出当前 x 处的偏差。
 */
import { SidebarChapterBoard } from '../../grouped-chapter-board.js';
import { V, fmt } from '../../../lib/board.js';

const fact = n => { let s = 1; for (let i = 2; i <= n; i++) s *= i; return s; };

const F = [
  {
    t: '$\\sin x$', f: Math.sin, xr: [-6.6, 6.6], yr: [-2, 2], xt: [-6, -3, 3, 6], yt: [-1, 1], win: 6.6,
    P: (x, n) => { let s = 0; for (let k = 0; k < n; k++) s += Math.pow(-1, k) * Math.pow(x, 2 * k + 1) / fact(2 * k + 1); return s; },
    form: '$\\sin x=x-\\dfrac{x^3}{3!}+\\dfrac{x^5}{5!}-\\cdots$', read: '对所有实数 $x$ 收敛。离原点越远，通常需要越多项。',
  },
  {
    t: '$\\mathrm{e}^x$', f: Math.exp, xr: [-2.4, 2.4], yr: [-1, 11], xt: [-2, -1, 1, 2], yt: [2, 4, 6, 8],
    P: (x, n) => { let s = 0; for (let k = 0; k < n; k++) s += Math.pow(x, k) / fact(k); return s; },
    form: '$\\mathrm{e}^x=1+x+\\dfrac{x^2}{2!}+\\dfrac{x^3}{3!}+\\cdots$', read: '对所有实数 $x$ 收敛。固定 $x$ 后增大项数，误差趋于零。',
  },
  {
    t: '$\\ln(1+x)$', f: x => Math.log(1 + x), xr: [-0.92, 2.6], yr: [-3, 1.4], xt: [-0.5, 1, 2], yt: [-2, -1, 1],
    P: (x, n) => { let s = 0; for (let k = 1; k <= n; k++) s += Math.pow(-1, k + 1) * Math.pow(x, k) / k; return s; },
    form: '$\\ln(1+x)=x-\\dfrac{x^2}{2}+\\dfrac{x^3}{3}-\\cdots$', read: '在 $(-1,1]$ 上收敛到原函数。',
  },
  {
    t: '$\\dfrac{1}{1-x}$', f: x => 1 / (1 - x), xr: [-2.2, 2.2], yr: [-5, 5], xt: [-2, -1, 1, 2], yt: [-4, -2, 2, 4],
    P: (x, n) => { let s = 0; for (let k = 0; k < n; k++) s += Math.pow(x, k); return s; },
    form: '$\\dfrac{1}{1-x}=1+x+x^2+x^3+\\cdots$', read: '在 $|x|<1$ 时收敛，两个端点都发散。',
  },
];

export function createBoard(root) {
  const W = 645, H = 383;
  const B = new SidebarChapterBoard(root, W, H);
  B.proof.classList.add('compact-calculus-notes');
  const expansion = B.sideFormula('展开式');
  const convergenceRange = B.sideFormula('适用范围');
  const st = { k: 0, n: 3, x: 1.2 };
  const cN = B.readout('取用项数'), cE = B.readout('截断误差'), cJ = B.chipM('判读');

  B.setLegend([['blue', '原函数'], ['orange', '截断多项式', 'dashed'], ['gold', '偏差', 'dashed']]);

  B.renderFn = () => {
    const S = F[st.k];
    const m = B.mapFit(S.xr[0], S.xr[1], S.yr[0], S.yr[1], [40, 28, 572, 326], 14);
    B.grid({ ...m, sx: 1, sy: 1, lx: 1, ly: 1, xt: S.xt, yt: S.yt });
    B.plot(S.f, m, { stroke: '#5cadff', 'stroke-width': 2.4, dom: x => Math.abs(x - 1) > 0.06 || st.k !== 3 });
    B.plot(x => S.P(x, st.n), m, { stroke: '#ff9e4a', 'stroke-width': 1.8, 'stroke-dasharray': '6 5' });
    const x0 = st.x;
    const yf = S.f(x0), yp = S.P(x0, st.n);
    if (isFinite(yf) && isFinite(yp)) {
      const clip = y => Math.max(m.Y0, Math.min(m.Y1, y));
      B.seg(V(m.px(x0), m.py(clip(yf))), V(m.px(x0), m.py(clip(yp))), { stroke: '#ffd166', 'stroke-width': 1.4, 'stroke-dasharray': '3 4' });
      if (yf === clip(yf)) B.dot(V(m.px(x0), m.py(yf)), 5, { fill: '#5cadff' });
      if (yp === clip(yp)) B.dot(V(m.px(x0), m.py(yp)), 5, { fill: '#ff9e4a' });
    }

    expansion(S.form);
    convergenceRange(S.read);

    const err = Math.abs(yf - yp);
    cN(`$n=${st.n}$`);
    cE(Number.isFinite(err) ? `$=${err < 0.0005 ? '0.000' : fmt(err, 4)}$` : '无定义');
    if (!Number.isFinite(yf)) cJ('这一点已经在函数的定义域之外，展开式无从比较');
    else if (yp < m.Y0 || yp > m.Y1 || yf < m.Y0 || yf > m.Y1) cJ('探针处有函数值超出纵轴范围，截断误差仍按两者的实际值计算。');
    else if (err < 0.0005) cJ('这一点的偏差已经小到读不出来，多项式与原函数在图上重合', 'ok');
    else cJ('橙线在这一点偏离蓝线：项数不够，或者这一点已在收敛区间之外');
  };

  const bts = F.map((S, i) => B.btnM('①②③④'[i] + ' ' + S.t, () => {
    st.k = i; bts.forEach((b, j) => b.classList.toggle('on', j === i));
    probe.min = Math.max(-2.2, S.xr[0]);
    st.x = Math.max(Number(probe.min), st.x);
    probe.sync(st.x); B.render();
  }, { on: i === 0 }));
  B.slider('项数 n =', 1, 12, 1, st.n, v => { st.n = v; B.render(); }, 'n');
  const probe = B.slider('x =', -2.2, 2.2, 0.02, st.x, v => { st.x = v; B.render(); }, 'x');
  B.hintM('拖 $n$：橙线一段段贴上蓝线；拖 $x$：看这一点还要几项才贴得住');
  B.render();
  return B;
}
