/* 图 方1 · 方向场机：每一点画一小段切线，解就是顺着这些短段走出来的曲线
   三组预设：y'=y（解是指数）、y'=−x/y（解是圆）、y'=x−y（解全部汇向一条直线 y=x−1）。
   起点由两个滑块给出，蓝线取穿过该点的解析解。
 */
import { SidebarChapterBoard } from '../../grouped-chapter-board.js';
import { V, fmt } from '../../../lib/board.js';

const F = [
  { t: "① $y'=y$", g: (x, y) => y, xr: [-2.4, 2.4], yr: [-2.4, 3.4], xt: [-2, 2], yt: [-2, 2] },
  { t: "② $y'=-x/y$", g: (x, y) => (y === 0 ? NaN : -x / y), xr: [-3, 3], yr: [-3, 3], xt: [-2, 2], yt: [-2, 2] },
  { t: "③ $y'=x-y$", g: (x, y) => x - y, xr: [-2.4, 3.4], yr: [-2.4, 3.4], xt: [-2, 0, 2], yt: [-2, 2] },
];

export function createBoard(root) {
  const W = 645, H = 383;
  const B = new SidebarChapterBoard(root, W, H);
  B.proof.classList.add('compact-calculus-notes');
  const fieldRule = B.sideFormula('方向场');
  const solutionCurve = B.sideFormula('解曲线');
  const st = { k: 0, x0: -0.6, y0: 1.4 };
  const cS = B.readout('方向'), cC = B.readout('过点'), cJ = B.chipM('判读');

  B.setLegend([['guide', '局部方向'], ['blue', '解曲线'], ['gold', '初始点', 'point']]);

  B.renderFn = () => {
    const S = F[st.k], g = S.g;
    const m = B.mapFit(S.xr[0], S.xr[1], S.yr[0], S.yr[1], [40, 25, 572, 330], 14);
    B.grid({ ...m, sx: 1, sy: 1, lx: 1, ly: 1, xt: S.xt, yt: S.yt });
    const aspect = (m.py(0) - m.py(1)) / (m.px(1) - m.px(0));
    // 方向场：每个格点一小段，斜率按 y' 画
    for (let x = Math.ceil(S.xr[0]); x <= S.xr[1]; x += 0.5) {
      for (let y = Math.ceil(S.yr[0]); y <= S.yr[1]; y += 0.5) {
        const k = g(x, y) * aspect;
        if (!isFinite(k)) continue;
        const L = 12, dx = L / Math.sqrt(1 + k * k), dy = k * dx;
        B.seg(V(m.px(x) - dx, m.py(y) + dy), V(m.px(x) + dx, m.py(y) - dy), { stroke: '#8fa3bd', 'stroke-width': 1.1 });
      }
    }
    const { x0, y0 } = st;
    const radius = Math.hypot(x0, y0);
    const curves = [
      x => y0 * Math.exp(x - x0),
      x => Math.sign(y0) * Math.sqrt(radius * radius - x * x),
      x => x - 1 + (y0 - x0 + 1) * Math.exp(x0 - x),
    ];
    if (st.k !== 1 || y0 !== 0) {
      B.plot(curves[st.k], m, { stroke: '#5cadff', 'stroke-width': 2.2, anchors: [x0],
        dom: x => st.k !== 1 || Math.abs(x) < radius });
    }
    B.dot(V(m.px(st.x0), m.py(st.y0)), 5.4, { fill: '#ffd166' });
    const labelLeft = m.px(x0) > W - 110;
    B.tex(V(m.px(x0) + (labelLeft ? -8 : 8), m.py(y0) - 12), `$(${fmt(x0, 2)},${fmt(y0, 2)})$`,
      { size: 11, anchor: labelLeft ? 'end' : 'start', color: '#ffd166' });

    const k = g(st.x0, st.y0);
    fieldRule(`$${S.t.split('$')[1]}$`);
    solutionCurve('解曲线在每一点都与该处的方向短线相切。');

    cS(Number.isFinite(k) ? `$=${fmt(k, 3)}$` : '未定义');
    cC(`$(${fmt(st.x0, 2)},${fmt(st.y0, 2)})$`);
    cJ(!Number.isFinite(k) ? '在 $y=0$ 上方程的右端无定义，无法从此点给出初值解。' : '拖动起点：曲线换一条，但它仍然处处与方向场的短段相切 —— 通解就是这一整族曲线');
  };

  const bts = F.map((S, i) => B.btnM(S.t, () => {
    st.k = i; bts.forEach((b, j) => b.classList.toggle('on', j === i)); B.render();
  }, { on: i === 0 }));
  B.slider('x₀ =', -2, 2.4, 0.01, st.x0, v => { st.x0 = v; B.render(); }, 'x0');
  B.slider('y₀ =', -2, 3, 0.01, st.y0, v => { st.y0 = v; B.render(); }, 'y0');
  B.hintM('方向场给出每一点的走向，过起点顺着走出来的那条曲线就是特解');
  B.render();
  return B;
}
