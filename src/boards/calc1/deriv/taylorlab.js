/* 图 微6 · 泰勒公式机：多项式逐阶对齐导数
   P_n 是 f 在 0 处的 n 阶泰勒多项式，系数由 f 及其各阶导数在该点的值定出。
   蓝线是 f，金线是 P_n；拖 n 看拟合区间变宽，拖 x 看点处的余项 R_n=f(x)-P_n(x)。
 */
import { GroupedChapterBoard } from '../../grouped-chapter-board.js';
import { V, fmt } from '../../../lib/board.js';
import { probeView } from '../probe-view.js';

const fact = n => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };

const F = [
  {
    t: '① $\\sin x$', name: 'sin x', f: Math.sin,
    pn: (x, n) => { let s = 0; for (let j = 0; 2 * j + 1 <= n; j++) s += (j % 2 ? -1 : 1) * Math.pow(x, 2 * j + 1) / fact(2 * j + 1); return s; },
    xr: [-3.4, 3.4], yr: [-2.4, 2.4], xt: [-3, -2, -1, 1, 2, 3], yt: [-2, -1, 1, 2], xp: 2.4,
  },
  {
    t: '② $\\mathrm{e}^x$', name: 'eˣ', f: Math.exp,
    pn: (x, n) => { let s = 0; for (let j = 0; j <= n; j++) s += Math.pow(x, j) / fact(j); return s; },
    xr: [-1.9, 1.35], yr: [-0.6, 4.2], xt: [-1, 1], yt: [1, 2, 3, 4], xp: 1.0,
  },
  {
    t: '③ $\\ln(1+x)$', name: 'ln(1+x)', f: x => Math.log(1 + x),
    pn: (x, n) => { let s = 0; for (let j = 1; j <= n; j++) s += (j % 2 ? 1 : -1) * Math.pow(x, j) / j; return s; },
    xr: [-0.85, 1.12], yr: [-2.8, 1.4], xt: [1], yt: [-2, -1, 1], xp: 0.9,
  },
];

export function createBoard(root) {
  const W = 645, H = 383;
  const B = new GroupedChapterBoard(root, W, H, { proof: true });
  B.proof.classList.add('compact-calculus-notes');
  const expansionPoint = B.sideFormula('展开中心');
  const polynomial = B.sideFormula('泰勒多项式');
  const remainder = B.sideFormula('拉格朗日余项');
  const st = { k: 0, n: 3, xp: 2.4 };
  const cF = B.readout('f(x)'), cP = B.readout('Pₙ(x)'), cR = B.readout('余项'), cJ = B.chipM('判读');

  B.setLegend([['blue', '原函数'], ['gold', '泰勒多项式'], ['green', '余项'], ['violet', '展开点', 'point']]);

  B.renderFn = () => {
    const S = F[st.k], n = Math.round(st.n);
    const xp = Math.min(Math.max(st.xp, S.xr[0] + 0.12), S.xr[1] - 0.12);
    const yf = S.f(xp), yp = S.pn(xp, n), R = yf - yp;
    const m = probeView(B, S.xr, S.yr, xp, [yf, yp], { xt: S.xt, yt: S.yt });

    const dom = x => st.k !== 2 || x > -0.98;
    B.plot(S.f, m, { stroke: '#5cadff', 'stroke-width': 2.2, x0: S.xr[0], x1: S.xr[1], anchors: [0, xp], dom });
    // 展开点和取样点都参与采样，零阶和一阶同样适用。
    B.plot(x => S.pn(x, n), m, { stroke: '#ffd166', 'stroke-width': 2, x0: S.xr[0], x1: S.xr[1], anchors: [0, xp] });

    const P = V(m.px(xp), m.py(yf)), Q = V(m.px(xp), m.py(yp));
    B.seg(P, Q, { stroke: '#4ade80', 'stroke-width': 3 });
    B.seg(P, V(P.x, m.py(0)), { stroke: '#93a1b5', 'stroke-width': 1, 'stroke-dasharray': '3 4', 'stroke-opacity': .65 });
    B.dot(P, 5, { fill: '#5cadff' });
    B.dot(Q, 5, { fill: '#ffd166' });
    B.tex(V(P.x + 10, (P.y + Q.y) / 2), `$R_{${n}}$`, { size: 11.5, anchor: 'start', color: '#4ade80' });
    B.dot(V(m.px(0), m.py(S.f(0))), 5, { fill: '#c084fc' });

    // 右栏
    expansionPoint(`在 $0$ 处展开，在 $x=${fmt(xp,2)}$ 处比较。`);
    polynomial('$P_n(x)=\\sum_{k=0}^{n}\\dfrac{f^{(k)}(0)}{k!}x^k$');
    remainder(`$R_n(x)=\\dfrac{f^{(n+1)}(\\xi)}{(n+1)!}x^{n+1}$`);

    cF(`$=${fmt(yf, 4)}$`);
    cP(`$=${fmt(yp, 4)}$`);
    cR(`$=${fmt(R, 4)}$`);
    if (n === 0) cJ('零阶近似 $P_0(x)=f(0)$ 是过展开点的水平线。');
    else if (n === 1) cJ("一阶近似 $P_1(x)=f(0)+f'(0)x$ 是原函数在展开点的切线。");
    else if (Math.abs(R) < 0.02) cJ('金线在这里几乎压住蓝线：阶数够高时，多项式在这一点附近可以代替原函数', 'ok');
    else cJ(`把 $n$ 调大或把 $x$ 移近 0：金线会贴上来，余项按 $x^{n+1}$ 的量级缩小`);
  };

  const bts = F.map((S, i) => B.btnM(S.t, () => {
    st.k = i; st.xp = S.xp; B.render();
    slp.min = S.xr[0] + 0.12; slp.max = S.xr[1] - 0.12; slp.sync(st.xp);
    bts.forEach((b, j) => b.classList.toggle('on', j === i));
  }, { on: i === 0 }));
  B.slider('n =', 0, 9, 1, st.n, v => { st.n = v; B.render(); }, 'n');
  const slp = B.slider('x =', F[0].xr[0] + 0.12, F[0].xr[1] - 0.12, 0.01, st.xp, v => { st.xp = v; B.render(); }, 'xp');
  B.hintM('拖 $n$：每加一阶，金线在 $0$ 附近多贴合一段；误差按 $x$ 的 $n+1$ 次方缩');
  B.render();
  return B;
}
