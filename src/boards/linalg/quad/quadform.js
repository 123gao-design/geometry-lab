/* 图 型1 · 二次型与它的曲线
   ax² + bxy + cy² = 1 是一个二次型取值为 1 的等高线。把它写成 xᵀAx（A 对称，交叉项系数减半），
   曲线的形状只由 A 的两个特征值的符号决定：都正 → 椭圆，一正一负 → 双曲线，
   都负 → 空集，有一个为零 → 两条平行直线（或空集）。 */
import { V, mk, fmt, marchSegs } from '../../../lib/board.js';
import { SidebarChapterBoard } from '../../grouped-chapter-board.js';

export function createBoard(root) {
  const W = 532, H = 470;
  const B = new SidebarChapterBoard(root, W, H);
  B.values.classList.add('quad-form-readings');
  B.chipRow.classList.add('paired-notes');
  const curveKey = ['blue', '$x^\\mathsf{T}Ax=1$'];
  const axes = [['gold', '第一特征方向', 'dashed'], ['violet', '第二特征方向', 'dashed']];
  const st = { a: 1, b: 1.2, c: 1.4 };
  const PRE = [
    { nm: '① 斜椭圆', v: [1, 1.2, 1.4] },
    { nm: '② 圆', v: [1, 0, 1] },
    { nm: '③ 双曲线', v: [1, 0, -1] },
    { nm: '④ 两条平行线', v: [1, 2, 1] },
    { nm: '⑤ 空集', v: [-1, 0, -1] },
  ];
  const m = B.isoFit(-3.1, 3.1, -2.6, 2.6, [36, 40, 460, 386], 0);
  const cM = B.readout('二次型矩阵'), cD = B.readout('行列式 $\\det A$'), cT = B.chipM('曲线类型'), cJ = B.chipM('判读');
  const eigenvalues = B.readout('特征值'), trace = B.readout('迹');
  const standard = B.sideFormula('主轴坐标下的方程');
  const SP = (x, y) => V(m.px(x), m.py(y));

  const form = (x, y) => st.a * x * x + st.b * x * y + st.c * y * y - 1;

  const eig = () => {
    const tr = st.a + st.c, det = st.a * st.c - st.b * st.b / 4;
    const disc = (st.a - st.c) * (st.a - st.c) + st.b * st.b;
    const sq = Math.sqrt(disc);
    const l1 = (tr + sq) / 2, l2 = (tr - sq) / 2;
    const angle = Math.atan2(st.b, st.a - st.c) / 2;
    const x = Math.cos(angle), y = Math.sin(angle);
    return { tr, det, l1, l2, v1: [x, y], v2: [-y, x] };
  };

  const kindOf = E => {
    const eps = 1e-6;
    if (Math.abs(E.det) < eps) return E.tr > eps ? 'degen2' : 'empty';
    if (E.det > 0) return E.tr > 0 ? 'ellipse' : 'empty';
    return 'hyperbola';
  };

  B.renderFn = () => {
    B.grid({ ...m, sx: 1, sy: 1, grid: true, labs: true });
    const E = eig();
    const kind = kindOf(E);

    // 曲线：隐函数零等值线
    const segs = marchSegs(form, -3.1, -2.6, 3.1, 2.6, 132, 110);
    let d = '';
    segs.forEach(([p, q]) => {
      d += `M${m.px(p.x).toFixed(1)},${m.py(p.y).toFixed(1)}L${m.px(q.x).toFixed(1)},${m.py(q.y).toFixed(1)}`;
    });
    if (d) B.dyn.appendChild(mk('path', { d, fill: 'none', stroke: '#5cadff', 'stroke-width': 2.3, 'stroke-linecap': 'round' }, B.dyn));

    // 特征方向与半轴
    const axis = (v, l, col) => {
      const t = Math.abs(l) > 1e-6 ? 1 / Math.sqrt(Math.abs(l)) : 2.6;
      const limit = Math.min(3.1 / Math.abs(v[0]), 2.6 / Math.abs(v[1]));
      const tt = Math.min(t, limit);
      B.seg(SP(v[0] * tt, v[1] * tt), SP(-v[0] * tt, -v[1] * tt), { stroke: col, 'stroke-width': 1.5, 'stroke-dasharray': '7 5', 'stroke-opacity': .85 });
      if (l > 1e-6 && t <= limit) {
        B.dot(SP(v[0] * t, v[1] * t), 5, { fill: col });
        B.dot(SP(-v[0] * t, -v[1] * t), 5, { fill: col });
      }
    };
    if (kind === 'ellipse' || kind === 'hyperbola') {
      axis(E.v1, E.l1, '#ffd166');
      axis(E.v2, E.l2, '#c084fc');
    } else if (kind === 'degen2') {
      axis(E.v1, E.l1, '#ffd166');
    }
    B.dot(SP(0, 0), 3.2, { fill: '#aebdd2' });

    const circle = kind === 'ellipse' && Math.abs(E.l1 - E.l2) < 1e-6;
    const name = circle ? '圆' : { ellipse: '椭圆', hyperbola: '双曲线', degen2: '两条平行直线', empty: '空集' }[kind];
    B.setLegend(kind === 'empty' ? [['guide', '原点', 'point']] : kind === 'degen2' ? [curveKey, axes[0]] : [curveKey, ...axes]);
    eigenvalues(`$(${fmt(E.l1, 2)},\\,${fmt(E.l2, 2)})$`);
    trace(`$\\operatorname{tr}A=${fmt(E.tr, 2)}$`);
    if (kind === 'ellipse') {
      standard(`$\\lambda_1u^2+\\lambda_2v^2=1$，两条半轴长为 $1/\\sqrt{\\lambda_1}\\approx ${fmt(1 / Math.sqrt(E.l1), 2)}$、$1/\\sqrt{\\lambda_2}\\approx ${fmt(1 / Math.sqrt(E.l2), 2)}$。`);
    } else if (kind === 'hyperbola') {
      standard(`$u^2/a^2-v^2/b^2=1$，$a^2=1/\\lambda_1\\approx ${fmt(1 / E.l1, 2)}$，$b^2=-1/\\lambda_2\\approx ${fmt(-1 / E.l2, 2)}$。`);
    } else {
      standard(kind === 'degen2' ? `$u=\\pm 1/\\sqrt{\\lambda_1}\\approx\\pm ${fmt(1 / Math.sqrt(E.l1), 2)}$，$v$ 可取任意实数。` : '$\\lambda_1u^2+\\lambda_2v^2\\le 0$，无法取到 $1$。');
    }
    cM(`$\\begin{bmatrix}${fmt(st.a, 1)}&${fmt(st.b / 2, 2)}\\\\${fmt(st.b / 2, 2)}&${fmt(st.c, 1)}\\end{bmatrix}$`);
    cD(`$${Number(E.det.toFixed(4))}$`);
    cT(name, kind === 'ellipse' ? 'ok' : kind === 'hyperbola' ? 'ok' : 'warn');
    cJ(circle ? '两个正特征值相等，任意一对正交方向都可以作为主轴。' : kind === 'ellipse' ? '两个特征值都为正，沿两条主轴均有顶点。'
      : kind === 'hyperbola' ? '两个特征值异号，双曲线沿正特征值对应的主轴张开。'
        : kind === 'degen2' ? '一个特征值为正、另一个为零，一个坐标固定为两个值，另一个可自由变化。'
          : '两个特征值都不大于零，二次型取不到正值。');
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

  B.hint('交叉项系数取一半进矩阵：曲线的类型只看两个特征值的符号');
  // 出口：把当前 a b c 带到自由画板，隐式方程与矩阵一起给出
  // 特征向量不送过去：Eigenvectors / Eigenvalues 在 GeoGebra 里只有 CAS 视图能用，图形计算器会弹错误框
  B.ggbOutlet(() => [
    `a=${fmt(st.a, 2)}`, `b=${fmt(st.b, 2)}`, `c=${fmt(st.c, 2)}`,
    'eq:a x^2+b x y+c y^2=1',
    `M={{${fmt(st.a, 2)},${fmt(st.b / 2, 2)}},{${fmt(st.b / 2, 2)},${fmt(st.c, 2)}}}`,
  ]);
  B.render();
  return B;
}
