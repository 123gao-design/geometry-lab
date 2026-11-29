/* 图 型3 · 用特征值给圆锥曲线分类
   左栏是 (λ₁, λ₂) 平面：两个特征值各自取正取负，把平面分成四块。
   右栏是对应那条曲线 λ₁x'² + λ₂y'² = 1 的样子。拖动左栏的点，
   曲线在椭圆、双曲线、空集之间切换；点落到坐标轴上时，二次型退化。
   分类只依赖两个数的符号，这就是「二次型标准形」的全部内容。 */
import { V, mk, fmt, marchSegs } from '../../../lib/board.js';
import { SidebarChapterBoard } from '../../grouped-chapter-board.js';

export function createBoard(root) {
  const W = 548, H = 284;
  const B = new SidebarChapterBoard(root, W, H);
  B.chipRow.classList.add('paired-notes');
  const st = { l1: 1.6, l2: .7 };
  const m1 = B.isoFit(-2.3, 2.3, -2.3, 2.3, [14, 39, 246, 232], 0);
  const m2 = B.isoFit(-2.7, 2.7, -2.7, 2.7, [288, 39, 246, 232], 0);
  const cE = B.readout('特征值'), cD = B.readout('行列式与迹'), cT = B.chipM('曲线类型'), cJ = B.chipM('判读');
  const equation = B.sideFormula('当前主轴方程'), decision = B.sideFormula('怎样判断');
  const th = 25 * Math.PI / 180;
  const v1 = [Math.cos(th), Math.sin(th)], v2 = [-Math.sin(th), Math.cos(th)];
  const sp2 = (x, y) => V(m2.px(x), m2.py(y));

  const kindOf = () => {
    const eps = 1e-6;
    if (Math.abs(st.l1 * st.l2) < eps) return st.l1 + st.l2 > eps ? 'degen2' : 'empty';
    if (st.l1 * st.l2 > 0) return st.l1 + st.l2 > 0 ? 'ellipse' : 'empty';
    return 'hyperbola';
  };

  B.renderFn = () => {
    const colors = B.diagramColors;
    for (const [left, title] of [[2, '特征值平面'], [276, '对应的等值线']]) {
      mk('rect', { x: left, y: 5, width: 270, height: H - 10, rx: 10,
        fill: B.wash('blue', .03), stroke: colors.rule, 'stroke-opacity': .45 }, B.dyn);
      B.tex(V(left + 135, 21), title, { size: 15, anchor: 'mid', w: 140, color: colors.ink });
    }
    // 左栏的色块铺在刻度和坐标轴下面。

    const region = (x0, y0, x1, y1, col, op) => {
      const pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
        .map(([x, y]) => `${m1.px(x).toFixed(1)},${m1.py(y).toFixed(1)}`).join(' ');
      B.dyn.appendChild(mk('polygon', { points: pts, fill: col, 'fill-opacity': op, stroke: 'none' }, B.dyn));
    };
    region(.06, .06, 2.25, 2.25, '#5cadff', .09);
    region(-2.25, .06, -.06, 2.25, '#4ade80', .075);
    region(.06, -2.25, 2.25, -.06, '#4ade80', .075);
    region(-2.25, -2.25, -.06, -.06, '#ff7b8a', .085);
    B.grid({ ...m1, sx: 1, sy: 1, lx: 2, ly: 2, axLab: 'λ₁', ayLab: 'λ₂' });
    B.text(V(m1.px(1.25), m1.py(1.35)), '椭圆', { fill: '#5cadff', 'font-size': 12.5, 'text-anchor': 'middle' });
    B.text(V(m1.px(-1.2), m1.py(1.35)), '双曲线', { fill: '#4ade80', 'font-size': 12.5, 'text-anchor': 'middle' });
    B.text(V(m1.px(1.2), m1.py(-1.35)), '双曲线', { fill: '#4ade80', 'font-size': 12.5, 'text-anchor': 'middle' });
    B.text(V(m1.px(-1.2), m1.py(-1.35)), '空集', { fill: '#ff7b8a', 'font-size': 12.5, 'text-anchor': 'middle' });

    // 当前点
    const P = V(m1.px(st.l1), m1.py(st.l2));
    const nearRight = st.l1 > 1.6;
    B.tex(V(P.x + (nearRight ? -8 : 8), P.y + (st.l2 > 1.75 ? 12 : -10)), '$P$', {
      size: 13, anchor: nearRight ? 'end' : 'start', w: 25, color: colors.gold,
    });

    // 右栏：对应曲线
    B.grid({ ...m2, sx: 1, sy: 1, grid: true, labs: true });
    const kind = kindOf();
    const f = (x, y) => {
      const c1 = x * v1[0] + y * v1[1], c2 = x * v2[0] + y * v2[1];
      return st.l1 * c1 * c1 + st.l2 * c2 * c2 - 1;
    };
    const segs = marchSegs(f, -2.7, -2.7, 2.7, 2.7, 120, 120);
    let d = '';
    segs.forEach(([p, q]) => {
      d += `M${m2.px(p.x).toFixed(1)},${m2.py(p.y).toFixed(1)}L${m2.px(q.x).toFixed(1)},${m2.py(q.y).toFixed(1)}`;
    });
    if (d) B.dyn.appendChild(mk('path', { d, fill: 'none', stroke: '#5cadff', 'stroke-width': 2.3, 'stroke-linecap': 'round' }, B.dyn));

    // 两条轴
    [[v1, '#ffd166'], [v2, '#c084fc']].forEach(([v, col]) => {
      B.seg(sp2(v[0] * 2.6, v[1] * 2.6), sp2(-v[0] * 2.6, -v[1] * 2.6), { stroke: col, 'stroke-width': 1.2, 'stroke-dasharray': '6 5', 'stroke-opacity': .55 });
    });
    B.dot(sp2(0, 0), 3.2, { fill: '#aebdd2' });
    if (kind === 'empty') B.tex(sp2(1.2, 1.45), '无实点', { size: 14, w: 70, anchor: 'mid', color: colors.red });

    const circle = kind === 'ellipse' && Math.abs(st.l1 - st.l2) < 1e-10;
    const name = circle ? '圆' : { ellipse: '椭圆', hyperbola: '双曲线', degen2: '两条平行直线', empty: '空集' }[kind];
    const det = st.l1 * st.l2, trace = st.l1 + st.l2;
    const positiveAxis = st.l1 > 0 ? "x'" : "y'";
    const terms = [[st.l1, "x'^2"], [st.l2, "y'^2"]].filter(([value]) => value !== 0);
    const lhs = terms.map(([value, variable], index) => {
      const sign = value < 0 ? '-' : index ? '+' : '';
      return sign + (Math.abs(value) === 1 ? '' : Number(Math.abs(value).toFixed(2))) + variable;
    }).join('') || '0';
    const rounded = terms.some(([value]) => Math.abs(value - Number(value.toFixed(2))) > 1e-10);
    equation(`$${lhs}${rounded ? '\\approx' : '='}1$`);
    decision(det < 0 ? '行列式为负，两个特征值异号，可直接判为双曲线。'
      : det > 0 ? '行列式为正，两个特征值同号。再用迹的正负区分椭圆与空集。'
        : '行列式为零。迹为正时得到两条平行直线，迹为零或负时为空集。');
    B.setLegend([['gold', '参数点 $P$', 'point'], ['gold', "主轴 $x'$", 'dashed'], ['violet', "主轴 $y'$", 'dashed']]);
    cE(`$(${fmt(st.l1, 2)},\\,${fmt(st.l2, 2)})$`);
    cD(`$\\det A=${fmt(det, 3)}$，$\\operatorname{tr} A=${fmt(trace, 2)}$`);
    cT(name, kind === 'ellipse' || kind === 'hyperbola' ? 'ok' : 'warn');
    cJ(circle ? '两正特征值相等，两条半轴等长。' : kind === 'ellipse' ? '两个特征值均为正，等值线闭合。'
      : kind === 'hyperbola' ? `沿正特征值对应的 $${positiveAxis}$ 轴张开。`
        : kind === 'degen2' ? `$${positiveAxis}$ 有两个取值，另一坐标可任取。` : '二次型始终不大于零，无法取到 $1$。');
  };

  B.handle({
    color: '#ffd166', r: 7,
    get: () => V(m1.px(st.l1), m1.py(st.l2)),
    set: p => {
      let x = (p.x - m1.px(0)) / m1.s, y = (m1.py(0) - p.y) / m1.s;
      x = Math.max(-2.15, Math.min(2.15, x));
      y = Math.max(-2.15, Math.min(2.15, y));
      st.l1 = Math.abs(x) < .18 ? 0 : x;
      st.l2 = Math.abs(y) < .18 ? 0 : y;
      pre.forEach((button, i) => button.classList.toggle('on', st.l1 === PRE[i].v[0] && st.l2 === PRE[i].v[1]));
    },
  });

  const PRE = [
    { nm: '① 椭圆', v: [1.6, .7] },
    { nm: '② 双曲线', v: [1.4, -.9] },
    { nm: '③ 空集', v: [-1.2, -1.5] },
    { nm: '④ 退化', v: [1.5, 0] },
  ];
  const pre = PRE.map((p, i) => B.btnM(p.nm, () => {
    st.l1 = p.v[0]; st.l2 = p.v[1];
    pre.forEach((b, j) => b.classList.toggle('on', j === i));
    B.render();
  }));

  pre[0].classList.add('on');
  B.hint('拖动特征值平面的金色点，观察相邻等值线图；靠近坐标轴时，点会吸附到轴上。');
  B.render();
  return B;
}
