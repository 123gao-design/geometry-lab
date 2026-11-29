/* 图 特1 · 特征方向与特征值
   单位圆被 2×2 矩阵映成椭圆。椭圆上有点的位置与原来的方向重合——
   那些方向就是特征方向：只被伸长或缩短 λ 倍，不被转向。
   拖动 a b c d 改矩阵；当矩阵是旋转时，椭圆与圆同心同形，一个实特征方向也没有。 */
import { V, fmt, mk } from '../../../lib/board.js';
import { SidebarChapterBoard } from '../../grouped-chapter-board.js';

export function createBoard(root) {
  const W = 528, H = 408;
  const B = new SidebarChapterBoard(root, W, H);
  B.chipRow.classList.add('paired-notes');
  const st = { a: 1.4, b: .6, c: .6, d: .8 };
  const PRE = [
    { nm: '① 对角伸缩', m: [1.7, 0, 0, .6] },
    { nm: '② 一般矩阵', m: [1.2, .75, .75, .8] },
    { nm: '③ 剪切', m: [1, 1, 0, 1] },
    { nm: '④ 旋转 $90^\\circ$', m: [0, -1, 1, 0] },
  ];
  let m;
  const cM = B.readout('矩阵'), cV = B.readout('迹与行列式'), cL = B.readout('特征值');

  const polynomial = B.sideFormula('特征方程'), directions = B.sideFormula('实特征方向'), action = B.formula('向量怎样变化');
  const cJ = B.chipM('判读');

  const ap = (x, y) => [st.a * x + st.b * y, st.c * x + st.d * y];
  const SP = (x, y) => V(m.px(x), m.py(y));

  const eigen = () => {
    const tr = st.a + st.d, det = st.a * st.d - st.b * st.c;
    const disc = tr * tr - 4 * det;
    if (disc < -1e-9) return { tr, det, disc, none: true };
    const sq = Math.sqrt(Math.max(0, disc));
    const l1 = (tr + sq) / 2, l2 = (tr - sq) / 2;
    const vec = l => {
      let x = st.b, y = l - st.a;
      if (Math.hypot(x, y) < 1e-9) { x = l - st.d; y = st.c; }
      if (Math.hypot(x, y) < 1e-9) return Math.abs(l - st.a) < 1e-9 ? [1, 0] : [0, 1];
      const n = Math.hypot(x, y);
      return [x / n, y / n];
    };
    return { tr, det, disc, l1, l2, v1: vec(l1), v2: vec(l2) };
  };

  B.renderFn = () => {
    const zoom = Math.max(1, Math.hypot(st.a, st.b) / 3.1, Math.hypot(st.c, st.d) / 2.45);
    m = B.isoFit(-3.4 * zoom, 3.4 * zoom, -2.7 * zoom, 2.7 * zoom, [24, 16, 480, 376], 0);
    B.grid({ ...m, sx: 1, sy: 1, grid: true, labs: true });
    const E = eigen();

    // 单位圆（原像）
    let d1 = '';
    for (let i = 0; i <= 120; i++) {
      const t = i / 120 * Math.PI * 2;
      const p = SP(Math.cos(t), Math.sin(t));
      d1 += `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    }
    B.dyn.appendChild(mk('path', { d: d1, fill: 'none', stroke: '#5c6a80', 'stroke-width': 1.2, 'stroke-dasharray': '5 4', 'stroke-opacity': .7 }, B.dyn));

    // 单位圆的像：椭圆
    let d2 = '';
    for (let i = 0; i <= 160; i++) {
      const t = i / 160 * Math.PI * 2;
      const [x, y] = ap(Math.cos(t), Math.sin(t));
      const p = SP(x, y);
      d2 += `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    }
    B.dyn.appendChild(mk('path', { d: d2 + 'Z', fill: '#5cadff', 'fill-opacity': .09, stroke: '#5cadff', 'stroke-width': 2.1 }, B.dyn));

    // 特征方向：整条直线 + 单位向量与其像的箭头
    const lineThrough = (vx, vy, col) => {
      let t = Infinity;
      if (Math.abs(vx) > 1e-9) t = Math.min(t, (m.X1 - .12) / Math.abs(vx));
      if (Math.abs(vy) > 1e-9) t = Math.min(t, (m.Y1 - .12) / Math.abs(vy));
      const P1 = SP(vx * t, vy * t), P2 = SP(-vx * t, -vy * t);
      B.seg(P1, P2, { stroke: col, 'stroke-width': 1.5, 'stroke-dasharray': '7 5', 'stroke-opacity': .8 });
    };

    const scalar = Math.abs(st.a - st.d) < 1e-9 && Math.abs(st.b) + Math.abs(st.c) < 1e-9;
    const lines = E.none ? [] : [[E.v1, E.l1, 'gold']];
    if (E.disc > 1e-9 || scalar) lines.push([scalar ? [0, 1] : E.v2, E.l2, 'violet']);
    B.setLegend([['guide', '单位圆', 'dashed'], ['blue', '单位圆的像'],
      ...lines.map(([, , tone], k) => [tone, `特征方向 $v_{${k + 1}}$`, 'dashed'])]);
    for (const [[x, y], lambda, tone] of lines) {
      const color = B.diagramColors[tone];
      lineThrough(x, y, color);
      const source = SP(x, y), image = SP(lambda * x, lambda * y);
      B.arrow(SP(0, 0), image, { stroke: color, 'stroke-width': 2.4, head: 10, wide: 5 });
      B.dot(source, 3, { fill: 'none', stroke: color, 'stroke-width': 1.5 });
      B.dot(image, 5, { fill: color });
    }
    B.dot(SP(0, 0), 3.2, { fill: '#aebdd2' });

    polynomial(`$\\lambda^2-(\\operatorname{tr} A)\\lambda+\\det A=0$。本例的判别式 $\\Delta=${fmt(E.disc, 3)}$。`);
    directions(E.none ? '判别式为负，没有实特征方向。' : scalar ? '每条过原点的直线都是特征方向，图中选取两条坐标轴。'
      : lines.map(([[x, y]], k) => `$v_{${k + 1}}=(${fmt(x, 2)},${fmt(y, 2)})^T$`).join('，'));
    action(E.none ? '单位圆仍有像，但每个非零向量都转离了它原来的直线。'
      : '$Av=\\lambda v$。空心点表示单位向量，实心点表示它的像。负特征值使箭头反向，零特征值将它送到原点。');

    cM(`$\\begin{bmatrix}${fmt(st.a, 2)}&${fmt(st.b, 2)}\\\\${fmt(st.c, 2)}&${fmt(st.d, 2)}\\end{bmatrix}$`);
    cV(`$\\mathrm{tr}=${fmt(E.tr, 2)},\\ \\det=${fmt(E.det, 2)}$`);
    cL(E.none ? '无实特征值' : `$\\lambda=(${fmt(E.l1, 2)},\\ ${fmt(E.l2, 2)})$`, E.none ? 'warn' : '');
    cJ(E.none ? '判别式小于零：矩阵把每个方向都转了一个角，找不到不动方向'
      : scalar ? '纯量矩阵在所有方向上使用同一个倍数。' : E.disc < 1e-9 ? `二重特征值 ${fmt(E.l1, 2)}：只有一条不动线，其余方向仍被转向`
        : '金紫两条虚线是特征方向：向量与其像共线，长度乘以特征值的绝对值');
  };

  const pre = PRE.map((p, i) => B.btnM(p.nm, () => {
    [st.a, st.b, st.c, st.d] = p.m;
    pre.forEach((b, j) => b.classList.toggle('on', j === i));
    sliders.forEach((s, j) => s.sync(p.m[j]));
    B.render();
  }));

  const sliders = [
    B.slider('a', -1.5, 2, .05, st.a, v => { st.a = v; B.render(); }, 'a'),
    B.slider('b', -1.5, 2, .05, st.b, v => { st.b = v; B.render(); }, 'b'),
    B.slider('c', -1.5, 2, .05, st.c, v => { st.c = v; B.render(); }, 'c'),
    B.slider('d', -1.5, 2, .05, st.d, v => { st.d = v; B.render(); }, 'd'),
  ];

  B.hint('切换剪切与旋转预设，对照单位圆的像和保持共线的方向。');
  B.render();
  return B;
}
