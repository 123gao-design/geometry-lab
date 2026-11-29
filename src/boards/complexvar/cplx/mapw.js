/* 图 复2 · 复变函数与映射机
   左图 z 平面上铺一张方格网，右图是同一张网在 w=f(z) 下的像：竖直族（蓝）与水平族（绿）各走各的。
   拖左图的点 z，右图的像 w 同步走，两图用同一条比例尺，可以直接看出哪里被拉伸、哪里被压扁。
   三个预设：① w=iz+1（整体旋转 90° 再平移 —— 方格还是方格）；
             ② w=z²（第一象限折成半平面，直线族弯成抛物线）；
             ③ w=1/z（方格弯成过原点的圆族，原点附近被翻到无穷远）。 */
import { PairedPlotBoard } from '../../grouped-chapter-board.js';
import { V, fmt, mk } from '../../../lib/board.js';

const P = [
  { n: '① $w=iz+1$', f: (x, y) => [-y + 1, x], v: '旋转 $90^\\circ$ 再平移：方格网整体转过去，形状与大小都没变' },
  { n: '② $w=z^2$', f: (x, y) => [x * x - y * y, 2 * x * y], v: '两条直线族都弯成抛物线；实轴上 $z$ 与 $-z$ 落到同一点，映射因此不是一一的' },
  { n: '③ $w=\\dfrac1z$', f: (x, y) => { const r2 = x * x + y * y; return [x / r2, -y / r2]; }, v: '竖线与横线各自映成过原点的圆族；$z$ 越大，$w$ 离原点越近' },
];

const cn = (a, b, n = 3) => {
  const A = Math.abs(a) < 5e-4 ? 0 : a, B = Math.abs(b) < 5e-4 ? 0 : b;
  const bs = Math.abs(B) === 1 ? '' : fmt(Math.abs(B), n);
  if (B === 0) return fmt(A, n);
  if (A === 0) return (B < 0 ? '-' : '') + bs + 'i';
  return fmt(A, n) + (B < 0 ? '-' : '+') + bs + 'i';
};

export function createBoard(root) {
  const B = new PairedPlotBoard(root);
  B.values.classList.add('complex-readings');
  const mapping = B.sideFormula('当前映射');
  B.setLegend([["blue", "竖线族"], ["green", "横线族"], ["gold", "对应点", "point"]]);
  const st = { k: 0, z: V(1.2, 0.8) };
  const mL = B.isoFit(-2.4, 2.4, -2.05, 2.05, B.leftPlot, 24);
  const mR = B.isoFit(-2.4, 2.4, -2.05, 2.05, B.rightPlot, 24);
  const cZ = B.readout('$z$', 'gold'), cW = B.readout('$w$', 'gold'), cMod = B.readout('$|w|$', 'mint'), cArg = B.readout('$\\arg w$', 'orange');

  const GX = '#5cadff', GY = '#4ade80';   // 竖线族蓝、横线族绿

  // 一张网格在映射下的像：按 0.08 采样，靠近奇点时抬笔
  function grid(m, f, fade) {
    for (let c = -2; c <= 2 + 1e-9; c += 0.5) {
      const at = { stroke: GX, 'stroke-width': 1.5, 'stroke-opacity': fade, fill: 'none' };
      let d = '', pen = false;
      for (let t = -2; t <= 2 + 1e-9; t += 0.06) {
        const [u, v] = f(c, t);
        if (!isFinite(u) || !isFinite(v) || u < m.X0 || u > m.X1 || v < m.Y0 || v > m.Y1) { pen = false; continue; }
        d += (pen ? 'L' : 'M') + m.px(u).toFixed(1) + ' ' + m.py(v).toFixed(1) + ' ';
        pen = true;
      }
      mk('path', { d, ...at }, B.dyn);
    }
    for (let c = -2; c <= 2 + 1e-9; c += 0.5) {
      const at = { stroke: GY, 'stroke-width': 1.5, 'stroke-opacity': fade, fill: 'none' };
      let d = '', pen = false;
      for (let t = -2; t <= 2 + 1e-9; t += 0.06) {
        const [u, v] = f(t, c);
        if (!isFinite(u) || !isFinite(v) || u < m.X0 || u > m.X1 || v < m.Y0 || v > m.Y1) { pen = false; continue; }
        d += (pen ? 'L' : 'M') + m.px(u).toFixed(1) + ' ' + m.py(v).toFixed(1) + ' ';
        pen = true;
      }
      mk('path', { d, ...at }, B.dyn);
    }
  }
  B.renderFn = () => {
    B.plotTitles("原像 $z$", "像 $w=f(z)$");
    const S = P[st.k], z = st.z;
    mapping(S.n.slice(2));
    const [u, v] = S.f(z.x, z.y);
    B.grid({ ...mL, sx: 0.5, sy: 0.5, lx: 1, ly: 1, axLab: 'x', ayLab: 'y' });
    B.grid({ ...mR, sx: 0.5, sy: 0.5, lx: 1, ly: 1, axLab: 'u', ayLab: 'v' });
    grid(mL, (x, y) => [x, y], .65);
    grid(mR, S.f, .8);

    // 两图的点与对应虚线
    const Z = V(mL.px(z.x), mL.py(z.y));
    B.dot(Z, 6, { fill: '#ffd166', stroke: 'none', 'stroke-width': 1.6 });
    B.tex(V(Z.x + 18, Z.y - 12), '$z$', { size: 13, color: '#ffd166', w: 28 });
    const Wp = V(mR.px(u), mR.py(v));
    const inView = u > mR.X0 && u < mR.X1 && v > mR.Y0 && v < mR.Y1;
    if (inView) {
      B.dot(Wp, 6, { fill: '#ffd166', stroke: 'none', 'stroke-width': 1.6 });
      B.tex(V(Wp.x + 18, Wp.y - 12), '$w$', { size: 13, color: '#ffd166', w: 28 });
    }

    cZ(`$${cn(z.x, z.y)}$`, '');
    if (!Number.isFinite(u) || !Number.isFinite(v)) {
      cW('未定义'); cMod('—'); cArg('—');
      B.hintM('倒数映射在原点没有定义。拖离原点可查看像点。');
      return;
    }
    cW(`$${cn(u, v)}$`, '');
    cMod(`$${fmt(Math.hypot(u, v), 3)}$`, '');
    cArg(Math.hypot(u, v) < 1e-12 ? '未定义' : `$${fmt(Math.atan2(v, u) * 180 / Math.PI, 1)}^\\circ$`, '');
    B.hintM(inView ? S.v : '像点超出右图范围，可在下方读取其复坐标。');
  };

  B.handle({
    get: () => V(mL.px(st.z.x), mL.py(st.z.y)),
    set: p => { st.z = V((p.x - mL.px(0)) / mL.s, (mL.py(0) - p.y) / mL.s); },
    clamp: p => V(Math.max(mL.px(mL.X0) + 8, Math.min(mL.px(mL.X1) - 8, p.x)),
      Math.max(mL.py(mL.Y1) + 8, Math.min(mL.py(mL.Y0) - 8, p.y))),
    color: '#ffd166', r: 8,
    drag: () => B.render(),
  });

  const bts = P.map((p, i) => B.btnM(p.n, () => {
    st.k = i;
    bts.forEach((b, j) => b.classList.toggle('on', j === i));
    B.render();
  }, { on: i === 0 }));

  B.render();
  return B;
}
