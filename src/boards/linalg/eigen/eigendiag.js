/* 图 特2 · 对角化 A = P D P⁻¹
   以特征向量为列拼出 P，矩阵就被拆成三段：换到特征基（P⁻¹）、沿两轴缩放（D）、换回标准基（P）。
   在特征基里，任意点 x 的坐标就是它在两条特征方向上的投影长度 c₁ c₂，变换后同一对坐标乘上 λ₁ λ₂。
   对称矩阵的 P 是正交阵，换基不改变长度，所以椭圆的两条轴正好落在特征方向上。 */
import { V, fmt, mk } from '../../../lib/board.js';
import { SidebarChapterBoard } from '../../grouped-chapter-board.js';

export function createBoard(root) {
  const W = 528, H = 408;
  const B = new SidebarChapterBoard(root, W, H);
  B.setLegend([['orange', '向量$x$'], ['green', '像$Ax$']]);
  const st = { l1: 1.7, l2: .5, th: .35, x: { x: 1.5, y: 1.1 } };
  const PRE = [
    { nm: '① 一伸一缩', l1: 1.7, l2: .55, th: .35 },
    { nm: '② 一正一负', l1: 1.3, l2: -.6, th: .5 },
    { nm: '③ 二重根', l1: 1.1, l2: 1.1, th: 0 },
    { nm: '④ 一个为零', l1: 1.5, l2: 0, th: .8 },
  ];
  let m = B.isoFit(-3.4, 3.4, -2.7, 2.7, [24, 16, 480, 376], 0);
  const cM = B.readout('原矩阵 $A$'), cD = B.readout('对角阵 D'), cC = B.readout('特征基坐标'), cJ = B.chipM('判读');
  const basisCard = B.sideFormula('换到特征基'), scaleCard = B.sideFormula('沿两轴伸缩'), power = B.sideFormula('连续作用两次');
  const SP = (x, y) => V(m.px(x), m.py(y));

  const basis = () => {
    const c = Math.cos(st.th), s = Math.sin(st.th);
    return { v1: [c, s], v2: [-s, c], c, s };
  };
  const matA = () => {
    const { c, s } = basis();
    const a = st.l1 * c * c + st.l2 * s * s;
    const b = (st.l1 - st.l2) * c * s;
    const d = st.l1 * s * s + st.l2 * c * c;
    return [[a, b], [b, d]];
  };

  B.renderFn = () => {
    const { v1, v2, c, s } = basis();
    const A = matA();
    const ap = (x, y) => [A[0][0] * x + A[0][1] * y, A[1][0] * x + A[1][1] * y];

    const [imageX, imageY] = ap(st.x.x, st.x.y);
    const zoom = Math.max(1, Math.abs(imageX) / 3, Math.abs(imageY) / 2.3);
    m = B.isoFit(-3.4 * zoom, 3.4 * zoom, -2.7 * zoom, 2.7 * zoom, [24, 16, 480, 376], 0);
    B.grid({ ...m, sx: 1, sy: 1, grid: true, labs: true });

    // 单位圆与它的像
    let g = '', e2 = '';
    for (let i = 0; i <= 140; i++) {
      const t = i / 140 * Math.PI * 2;
      const q = SP(Math.cos(t), Math.sin(t));
      g += `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
      const [X, Y] = ap(Math.cos(t), Math.sin(t));
      const r = SP(X, Y);
      e2 += `${i ? 'L' : 'M'}${r.x.toFixed(1)} ${r.y.toFixed(1)}`;
    }
    B.dyn.appendChild(mk('path', { d: g, fill: 'none', stroke: '#5c6a80', 'stroke-width': 1.1, 'stroke-dasharray': '5 4', 'stroke-opacity': .6 }, B.dyn));
    B.dyn.appendChild(mk('path', { d: e2 + 'Z', fill: '#5cadff', 'fill-opacity': .08, stroke: '#5cadff', 'stroke-width': 1.9 }, B.dyn));

    // 特征方向
    const ray = (vx, vy, col) => {
      let t = 3.4;
      if (Math.abs(vx) > 1e-9) t = Math.min(t, 3.5 / Math.abs(vx));
      if (Math.abs(vy) > 1e-9) t = Math.min(t, 2.8 / Math.abs(vy));
      B.seg(SP(vx * t, vy * t), SP(-vx * t, -vy * t), { stroke: col, 'stroke-width': 1.4, 'stroke-dasharray': '7 5', 'stroke-opacity': .75 });
    };
    ray(v1[0], v1[1], '#ffd166');
    ray(v2[0], v2[1], '#c084fc');

    // 原像与像
    const X0 = st.x;
    const c1 = X0.x * v1[0] + X0.y * v1[1], c2 = X0.x * v2[0] + X0.y * v2[1];
    const Y1 = [c1 * st.l1 * v1[0] + c2 * st.l2 * v2[0], c1 * st.l1 * v1[1] + c2 * st.l2 * v2[1]];
    const O = SP(0, 0);

    // 沿两条特征方向的分解折线
    const P1 = SP(c1 * v1[0], c1 * v1[1]);
    B.seg(O, P1, { stroke: '#ffd166', 'stroke-width': 2.6, 'stroke-opacity': .9 });
    B.seg(P1, SP(X0.x, X0.y), { stroke: '#c084fc', 'stroke-width': 2.6, 'stroke-opacity': .9 });
    const Q1 = SP(c1 * st.l1 * v1[0], c1 * st.l1 * v1[1]);
    B.seg(O, Q1, { stroke: '#ffd166', 'stroke-width': 1.6, 'stroke-opacity': .45, 'stroke-dasharray': '5 4' });
    B.seg(Q1, SP(Y1[0], Y1[1]), { stroke: '#c084fc', 'stroke-width': 1.6, 'stroke-opacity': .45, 'stroke-dasharray': '5 4' });

    B.arrow(O, SP(X0.x, X0.y), { stroke: '#ff9e4a', 'stroke-width': 2.4, head: 11, wide: 5 });
    B.arrow(O, SP(Y1[0], Y1[1]), { stroke: '#4ade80', 'stroke-width': 2.4, head: 11, wide: 5 });
    B.dot(SP(Y1[0], Y1[1]), 5, { fill: '#4ade80' });
    B.tex(SP(X0.x + .12, X0.y - .22), '$x$', { size: 13, anchor: 'start', color: '#ff9e4a' });
    B.tex(SP(Y1[0] + .14, Y1[1] + .2), '$Ax$', { size: 13, anchor: 'start', color: '#4ade80' });
    B.dot(O, 3.2, { fill: '#aebdd2' });

    basisCard(`$P=\\begin{bmatrix}${fmt(c, 2)}&${fmt(-s, 2)}\\\\${fmt(s, 2)}&${fmt(c, 2)}\\end{bmatrix}$。两列正交，$P^{-1}=P^T$。`);
    scaleCard(`$A=PDP^T$。在特征基下，$Ax$ 的坐标是 $(\\lambda_1 c_1,\\lambda_2 c_2)$，本次为 $(${fmt(c1 * st.l1, 2)},${fmt(c2 * st.l2, 2)})$。`);
    power(`$A^n=PD^n P^T$。再作用一次，$A^2x$ 的特征基坐标为 $(${fmt(c1 * st.l1 ** 2, 2)},${fmt(c2 * st.l2 ** 2, 2)})$。`);
    cM(`$\\begin{bmatrix}${fmt(A[0][0], 2)}&${fmt(A[0][1], 2)}\\\\${fmt(A[1][0], 2)}&${fmt(A[1][1], 2)}\\end{bmatrix}$`);
    cD(`$\\mathrm{diag}(${fmt(st.l1, 2)},\\ ${fmt(st.l2, 2)})$`);
    cC(`$(${fmt(c1, 2)},\\ ${fmt(c2, 2)})$`);
    cJ(st.l1 === 0 && st.l2 === 0 ? '零矩阵将所有向量映到原点。' : Math.abs(st.l1 - st.l2) < 1e-6 ? '两轴倍数相同，单位圆的像也是圆，任意一组正交基都可以作为特征基'
      : Math.abs(st.l1 * st.l2) < 1e-6 ? '一个倍数取零：这一轴的像被压到原点，椭圆退成线段'
        : '金色段与紫色段是 x 沿两条特征方向的分量：换基后变换只是分别乘两个系数');
  };

  B.handle({
    color: '#ff9e4a', r: 7,
    get: () => V(m.px(st.x.x), m.py(st.x.y)),
    set: p => { st.x.x = Math.max(-3.2, Math.min(3.2, (p.x - m.px(0)) / m.s)); st.x.y = Math.max(-2.6, Math.min(2.6, (m.py(0) - p.y) / m.s)); },
  });

  const pre = PRE.map((p, i) => B.btnM(p.nm, () => {
    st.l1 = p.l1; st.l2 = p.l2; st.th = p.th;
    pre.forEach((b, j) => b.classList.toggle('on', j === i));
    sliders.forEach((s, j) => s.sync(j < 2 ? (j ? p.l2 : p.l1) : p.th * 180 / Math.PI));
    B.render();
  }));

  const sliders = [
    B.slider('λ₁', -1.5, 2, .05, st.l1, v => { st.l1 = v; B.render(); }, 'l1'),
    B.slider('λ₂', -1.5, 2, .05, st.l2, v => { st.l2 = v; B.render(); }, 'l2'),
    B.slider('特征基方向', 0, 90, 1, st.th * 180 / Math.PI, v => { st.th = v * Math.PI / 180; B.render(); }, 'th'),
  ];

  B.hint('金紫两条虚线是特征方向；x 沿它们分解，变换只是把两段分别乘 λ');
  B.render();
  return B;
}
