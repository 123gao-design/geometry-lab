/* 图 特3 · 反复作用与主特征方向
   同一个矩阵连乘 n 次，就是同一个变换连做 n 次。把每个向量按长度归一后画在单位圆上，
   当初始向量含主方向分量时，归一化向量逐渐接近主特征线——两个特征值的比值决定了拉拢的快慢。
   长度序列 |x_k| 逐项比值趋近主特征值的绝对值，这是幂迭代求特征值方法的几何来源。 */
import { V, fmt, mk } from '../../../lib/board.js';
import { SidebarChapterBoard } from '../../grouped-chapter-board.js';

const PRE = [
  { nm: '① 拉向主方向', A: [[1.6, .6], [.6, 1.2]] },
  { nm: '② 两个都在收缩', A: [[.75, .3], [.3, .5]] },
  { nm: '③ 主特征值为负', A: [[-1.2, .3], [.3, -.7]] },
];

export function createBoard(root) {
  const W = 500, H = 370;
  const B = new SidebarChapterBoard(root, W, H);
  const st = { k: 0, steps: 9, x: { x: .6, y: 1 } };
  const m = B.isoFit(-1.9, 1.9, -1.43, 1.43, [24, 16, 452, 338], 0);
  const cE = B.readout('特征值'), cV = B.readout('主方向'), cG = B.readout('当前夹角'), cJ = B.chipM('判读');
  const matrix = B.sideFormula('迭代矩阵'), ratio = B.sideFormula('两个方向的竞争'), length = B.sideFormula('向量长度');
  const SP = (x, y) => V(m.px(x), m.py(y));

  const eig = A => {
    const tr = A[0][0] + A[1][1], det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
    const disc = tr * tr - 4 * det;
    if (disc < 0) return { none: true, tr, det };
    const sq = Math.sqrt(disc);
    const l1 = (tr + sq) / 2, l2 = (tr - sq) / 2;
    const v = l => {
      let x = A[0][1], y = l - A[0][0];
      if (Math.hypot(x, y) < 1e-9) { x = l - A[1][1]; y = A[1][0]; }
      if (Math.hypot(x, y) < 1e-9) return Math.abs(l - A[0][0]) < 1e-9 ? [1, 0] : [0, 1];
      const n = Math.hypot(x, y); return [x / n, y / n];
    };
    const [main, other] = Math.abs(l1) >= Math.abs(l2) ? [l1, l2] : [l2, l1];
    return { tr, det, l1: main, l2: other, v1: v(main), v2: v(other) };
  };

  B.renderFn = () => {
    B.grid({ ...m, sx: 1, sy: 1, grid: true, labs: true });
    const A = PRE[st.k].A;
    const E = eig(A);
    const ap = (p) => [A[0][0] * p.x + A[0][1] * p.y, A[1][0] * p.x + A[1][1] * p.y];

    // 单位圆
    let d = '';
    for (let i = 0; i <= 120; i++) {
      const t = i / 120 * Math.PI * 2;
      const q = SP(Math.cos(t), Math.sin(t));
      d += `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
    }
    B.dyn.appendChild(mk('path', { d, fill: 'none', stroke: '#5c6a80', 'stroke-width': 1.1, 'stroke-dasharray': '5 4', 'stroke-opacity': .6 }, B.dyn));

    if (!E.none) {
      [[E.v1, '#ffd166'], [E.v2, '#c084fc']].forEach(([v, col]) => {
        const k = Math.min((m.X1 - .09) / Math.abs(v[0]), (m.Y1 - .09) / Math.abs(v[1]));
        B.seg(SP(v[0] * k, v[1] * k), SP(-v[0] * k, -v[1] * k), { stroke: col, 'stroke-width': 1.5, 'stroke-dasharray': '7 5', 'stroke-opacity': .8 });
      });
    }

    // 迭代：归一后落在单位圆上
    const N = st.steps;
    const legend = [['gold', '主特征线', 'dashed'], ['violet', '次特征线', 'dashed'], ['orange', '初始方向']];
    if (N > 1) legend.push(['mint', '中间方向', 'point']);
    if (N > 0) legend.push(['green', '当前方向', 'point']);
    B.setLegend(legend);
    let p = { x: st.x.x, y: st.x.y };
    const pts = [];
    for (let k = 0; k <= N; k++) {
      const n = Math.hypot(p.x, p.y);
      pts.push({ k, u: n < 1e-12 ? null : { x: p.x / n, y: p.y / n }, len: n });
      const [nx, ny] = ap(p);
      p = { x: nx, y: ny };
    }

    const O = SP(0, 0);
    // 相邻两步之间的圆弧连线：把方向的变化画成弧
    for (let k = 1; k <= N; k++) {
      const a = pts[k - 1].u, b = pts[k].u;
      if (!a || !b) continue;
      let s = '';
      const start = Math.atan2(a.y, a.x);
      const turn = Math.atan2(a.x * b.y - a.y * b.x, a.x * b.x + a.y * b.y);
      for (let i = 0; i <= 20; i++) {
        const tt = i / 20;
        const q = SP(Math.cos(start + turn * tt), Math.sin(start + turn * tt));
        s += `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
      }
      B.dyn.appendChild(mk('path', { d: s, fill: 'none', stroke: '#67e8f9', 'stroke-width': 1.3, 'stroke-opacity': .5 }, B.dyn));
    }
    const last = pts[N].u;
    const first = pts[0].u;
    B.arrow(O, SP(first.x, first.y), { stroke: '#ff9e4a', 'stroke-width': 2, head: 10, wide: 5 });
    if (N > 0) B.arrow(O, SP(last.x, last.y), { stroke: '#4ade80', 'stroke-width': 2, head: 10, wide: 5 });
    for (const { u } of pts.slice(1, -1)) B.dot(SP(u.x, u.y), 2.8, { fill: '#67e8f9', 'fill-opacity': .75 });
    B.dot(SP(first.x, first.y), 5, { fill: '#ff9e4a' });
    if (N > 0) B.dot(SP(last.x, last.y), 5, { fill: '#4ade80' });
    B.dot(O, 3, { fill: '#aebdd2' });

    // 主特征方向上的参照长度
    if (!E.none) {
      B.tex(SP(1.2 * E.v1[0], 1.2 * E.v1[1]), '$v_1$', { size: 12.5, anchor: 'mid', color: '#ffd166' });
      B.tex(SP(1.2 * E.v2[0], 1.2 * E.v2[1]), '$v_2$', { size: 12.5, anchor: 'mid', color: '#c084fc' });
    }

    const gap = (() => {
      if (E.none || !last) return NaN;
      const co = Math.abs(last.x * E.v1[0] + last.y * E.v1[1]);
      return Math.acos(Math.min(1, co)) * 180 / Math.PI;
    })();

    matrix(`$A=\\begin{bmatrix}${fmt(A[0][0], 2)}&${fmt(A[0][1], 2)}\\\\${fmt(A[1][0], 2)}&${fmt(A[1][1], 2)}\\end{bmatrix}$`);
    ratio(`$|\\lambda_2/\\lambda_1|\\approx ${fmt(Math.abs(E.l2 / E.l1), 3)}$。每步之后，次方向分量相对主方向分量再缩小这一倍。`);
    length(`$\\|x_{${N}}\\|\\approx ${fmt(pts[N].len, 4)}$。` + (N === 0 ? '这是初始向量的长度。'
      : `与上一步的长度比为 $${fmt(pts[N].len / pts[N - 1].len, 4)}$。`));

    cE(E.none ? '无实特征值' : `$(${fmt(E.l1, 2)},\\ ${fmt(E.l2, 2)})$`, E.none ? 'warn' : '');
    cV(E.none ? '—' : `$(${fmt(E.v1[0], 2)},\\ ${fmt(E.v1[1], 2)})$`);
    cG(E.none ? '—' : `$${fmt(gap, 1)}^\\circ$`);
    const mainComponent = st.x.x * E.v1[0] + st.x.y * E.v1[1];
    cJ(Math.abs(mainComponent) < 1e-10 ? '初始向量位于次特征线上，所有迭代都留在这条线上。'
      : E.l1 < 0 ? '主特征值为负，主分量每步反向。夹角按直线计算，趋近同一条主特征线。'
        : Math.abs(E.l1) < 1 ? '两个方向都在收缩，次方向收缩得更快，归一化后的方向趋近主特征线。'
          : '初始向量含有主方向分量，迭代使这一分量占比增大。');
  };

  B.handle({
    color: '#ff9e4a', r: 7,
    get: () => V(m.px(st.x.x), m.py(st.x.y)),
    set: p => {
      const x = Math.max(m.X0 + .06, Math.min(m.X1 - .06, (p.x - m.px(0)) / m.s));
      const y = Math.max(m.Y0 + .06, Math.min(m.Y1 - .06, (m.py(0) - p.y) / m.s));
      const n = Math.hypot(x, y);
      if (n < .12) return;
      st.x = { x, y };
    },
  });

  const btns = PRE.map((p, i) => B.btn(p.nm, () => {
    st.k = i;
    btns.forEach((b, j) => b.classList.toggle('on', j === i));
    B.render();
  }, { on: i === 0 }));

  B.slider('迭代步数', 0, 9, 1, st.steps, v => { st.steps = v; B.render(); }, 'n');
  B.hint('拖动橙色起点改变初始向量，移动步数滑块，比较方向和长度怎样变化。');
  B.render();
  return B;
}
