/* 图 型2 · 转轴化标准形
   交叉项 bxy 的存在意味着两条轴不在坐标轴上。转过一个角度 θ 之后，交叉项消失，
   方程变成 λ₁x'² + λ₂y'² = 1，半轴由 1/√λ 给出。
   这个角度就是二次型矩阵的特征方向与 x 轴的夹角——对角化在坐标层面上的样子。 */
import { V, mk, fmt, marchSegs } from '../../../lib/board.js';
import { SidebarChapterBoard } from '../../grouped-chapter-board.js';

export function createBoard(root) {
  const W = 528, H = 410;
  const B = new SidebarChapterBoard(root, W, H);
  B.setLegend([['blue', '二次曲线'], ["gold", "新轴$x'$"], ["mint", "新轴$y'$"]]);
  const st = { a: 1, b: 1.2, c: 1.4 };
  const PRE = [
    { nm: '① 斜椭圆', v: [1, 1.2, 1.4] },
    { nm: '② 斜双曲线', v: [1, 1, -1] },
    { nm: '③ 轴已对齐', v: [2, 0, .5] },
    { nm: '④ 圆', v: [1, 0, 1] },
  ];
  const m = B.isoFit(-3.1, 3.1, -2.6, 2.6, [25, 18, 478, 374], 0);
  const cQ = B.readout('转轴角'), cA = B.readout('半轴'), cJ = B.chipM('判读');
  const rotation = B.sideFormula('如何选轴'), spectrum = B.sideFormula('特征值'), standard = B.sideFormula('转轴后的标准形');
  const SP = (x, y) => V(m.px(x), m.py(y));

  const form = (x, y) => st.a * x * x + st.b * x * y + st.c * y * y - 1;

  const eig = () => {
    const tr = st.a + st.c;
    const disc = (st.a - st.c) * (st.a - st.c) + st.b * st.b;
    const sq = Math.sqrt(disc);
    const l1 = (tr + sq) / 2, l2 = (tr - sq) / 2;
    const v = l => {
      let x = st.b / 2, y = l - st.a;
      if (Math.hypot(x, y) < 1e-9) { x = l - st.c; y = st.b / 2; }
      if (Math.hypot(x, y) < 1e-9) return Math.abs(l - st.a) < 1e-9 ? [1, 0] : [0, 1];
      const n = Math.hypot(x, y); return [x / n, y / n];
    };
    let v1 = v(l1);
    if (v1[0] < -1e-9 || (Math.abs(v1[0]) < 1e-9 && v1[1] < 0)) v1 = [-v1[0], -v1[1]];
    const v2 = [-v1[1], v1[0]];
    return { tr, l1, l2, v1, v2, th: Math.atan2(v1[1], v1[0]) };
  };

  B.renderFn = () => {
    B.grid({ ...m, sx: 1, sy: 1, grid: true, labs: true });
    const E = eig();
    const circum = Math.abs(st.a - st.c) < 1e-6 && Math.abs(st.b) < 1e-6;

    // 曲线
    const segs = marchSegs(form, -3.1, -2.6, 3.1, 2.6, 132, 110);
    let d = '';
    segs.forEach(([p, q]) => {
      d += `M${m.px(p.x).toFixed(1)},${m.py(p.y).toFixed(1)}L${m.px(q.x).toFixed(1)},${m.py(q.y).toFixed(1)}`;
    });
    if (d) B.dyn.appendChild(mk('path', { d, fill: 'none', stroke: '#5cadff', 'stroke-width': 2.3, 'stroke-linecap': 'round' }, B.dyn));

    // 新坐标轴：x' 沿特征方向 v1，y' 沿 v2
    const O = SP(0, 0);
    const off = (v, L) => SP(v[0] * L, v[1] * L);
    B.arrow(O, off(E.v1, 2.23), { stroke: '#ffd166', 'stroke-width': 1.9, head: 10, wide: 5 });
    B.arrow(O, off(E.v2, 2.23), { stroke: '#67e8f9', 'stroke-width': 1.9, head: 10, wide: 5 });
    B.tex(off(E.v1, 2.43), `$x'$`, { size: 13, anchor: 'mid', color: '#ffd166' });
    B.tex(off(E.v2, 2.43), `$y'$`, { size: 13, anchor: 'mid', color: '#67e8f9' });

    // 半轴端点
    if (E.l1 > 1e-6 && 1 / Math.sqrt(E.l1) <= Math.min(m.X1 / Math.abs(E.v1[0]), m.Y1 / Math.abs(E.v1[1]))) {
      const t = 1 / Math.sqrt(E.l1);
      B.dot(SP(E.v1[0] * t, E.v1[1] * t), 5, { fill: '#ffd166' });
      B.dot(SP(-E.v1[0] * t, -E.v1[1] * t), 5, { fill: '#ffd166' });
    }
    if (E.l2 > 1e-6 && 1 / Math.sqrt(E.l2) <= Math.min(m.X1 / Math.abs(E.v2[0]), m.Y1 / Math.abs(E.v2[1]))) {
      const t = 1 / Math.sqrt(E.l2);
      B.dot(SP(E.v2[0] * t, E.v2[1] * t), 5, { fill: '#67e8f9' });
      B.dot(SP(-E.v2[0] * t, -E.v2[1] * t), 5, { fill: '#67e8f9' });
    }
    B.dot(O, 3.2, { fill: '#aebdd2' });

    // 转轴角弧
    const rr = 46;
    let arc = '';
    const th = E.th;
    for (let i = 0; i <= 24; i++) {
      const t = th * i / 24;
      const p = V(O.x + rr * Math.cos(t), O.y - rr * Math.sin(t));
      arc += `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    }
    if (Math.abs(th) > .02) B.dyn.appendChild(mk('path', { d: arc, fill: 'none', stroke: '#ff9e4a', 'stroke-width': 1.6, 'stroke-opacity': .9 }, B.dyn));

    const deg = th * 180 / Math.PI;
    rotation(circum ? '两个特征值相等，任意正交坐标轴都可用。图中沿用原坐标轴。'
      : Math.abs(st.a - st.c) < 1e-9 ? `$a=c$ 且 $b\\ne 0$，取 $\\theta=${fmt(deg, 1)}^\\circ$ 后交叉项消失。`
        : `$\\tan(2\\theta)=b/(a-c)$，图中取 $\\theta=${fmt(deg, 1)}^\\circ$。`);
    spectrum(`$\\lambda_1=${fmt(E.l1, 3)}$，$\\lambda_2=${fmt(E.l2, 3)}$。两条新轴分别沿对应的特征方向。`);
    const a = 1 / Math.sqrt(E.l1), b = 1 / Math.sqrt(Math.abs(E.l2));
    const elliptic = E.l2 > 1e-6, hyperbolic = E.l1 > 1e-6 && E.l2 < -1e-6;
    if (elliptic || hyperbolic) {
      standard(`$\\dfrac{x'^2}{${fmt(a * a, 3)}}${elliptic ? '+' : '-'}\\dfrac{y'^2}{${fmt(b * b, 3)}}\\approx 1$`);
      cA(elliptic ? `$${fmt(a, 3)}$，$${fmt(b, 3)}$` : `实 $${fmt(a, 3)}$，虚 $${fmt(b, 3)}$`);
    } else {
      standard(E.l1 > 1e-6 ? `$x'=\\pm 1/\\sqrt{\\lambda_1}\\approx\\pm ${fmt(a, 3)}$，$y'$ 为自由变量。` : '二次型恒小于或等于零，方程没有实点。');
      cA('—');
    }
    cQ(circum ? '任意角' : `$${fmt(deg, 1)}^\\circ$`);
    cJ(E.l1 <= 1e-6 ? '两个特征值都不大于零，曲线为空集。'
      : circum ? '两条半轴等长，得到圆。转动坐标轴仍得到相同的方程。'
        : elliptic ? '两个特征值都为正，标准形是椭圆。'
          : hyperbolic ? '两个特征值异号，标准形是双曲线，开口沿正特征值对应的新轴。'
            : '一个特征值为零，标准形表示两条平行直线。');
  };

  const pre = PRE.map((p, i) => B.btnM(p.nm, () => {
    [st.a, st.b, st.c] = p.v;
    pre.forEach((b, j) => b.classList.toggle('on', j === i));
    sliders.forEach((s, j) => s.sync(p.v[j]));
    B.render();
  }));

  const sliders = [
    B.slider('a', -2, 2, .1, st.a, v => { st.a = v; B.render(); }, 'a'),
    B.slider('b', -2, 2, .1, st.b, v => { st.b = v; B.render(); }, 'b'),
    B.slider('c', -2, 2, .1, st.c, v => { st.c = v; B.render(); }, 'c'),
  ];

  B.hint('金色 x′ 轴就是 λ₁ 的特征方向：转过去，交叉项消失');
  B.render();
  return B;
}
