/* 图 复3 · 初等复变函数机
   左图 z 平面，右图 w 平面，同一张网格过一遍初等函数：
   ① w=e^z：横带 −π<Im z<π 映到割开的 w 平面。竖线 x=c 映成半径 e^c 的圆（蓝），
     横线 y=c 映成从原点出发、张角 c 的射线（橙）。带的宽度是 2π，所以 e^z 的周期是 2πi。
   ② w=Log z：反过来把 z 平面卷成宽度 2π 的横带，对数因此多值 —— k 滑块换一个分支，
     像整体沿虚轴挪 2π，形状不变。 */
import { PairedPlotBoard } from '../../grouped-chapter-board.js';
import { V, fmt, mk } from '../../../lib/board.js';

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
  const relation = B.sideFormula("指数与对数");
  const st = { k: 0, z: V(0.5, 0.5), br: 0 };
  const mL = B.isoFit(-1.9, 1.9, -3.45, 3.45, B.leftPlot, 18);
  const mR = B.isoFit(-4.6, 4.6, -4.6, 4.6, B.rightPlot, 20);
  const mL2 = B.isoFit(-3.4, 3.4, -3.4, 3.4, B.leftPlot, 18);
  const cZ = B.readout('$z$', 'gold'), cW = B.readout('$w$', 'gold'), cR = B.readout('模长', 'blue'), cT = B.readout('相位（弧度）', 'orange');

  const BL = '#5cadff', GR = '#4ade80', OR = '#ff9e4a';

  const path = (d, at) => {
    const p = mk('path', { d, fill: 'none', ...at }, B.dyn);
    return p;
  };

  // ① w=e^z：带的竖线 → 圆，带的横线 → 射线
  function expMap() {
    B.grid({ ...mL, sx: 0.5, sy: Math.PI / 4, lx: 1, ly: 1, yt: [], axLab: 'x', ayLab: 'y' });
    B.grid({ ...mR, sx: 1, sy: 1, lx: 1, ly: 1, axLab: 'u', ayLab: 'v' });
    // y 轴的刻度按 π 写，grid 只会印十进制，这里手写
    for (const [v, s] of [[Math.PI / 2, '$\\frac{\\pi}{2}$'], [Math.PI, '$\\pi$'], [-Math.PI / 2, '$-\\frac{\\pi}{2}$'], [-Math.PI, '$-\\pi$']])
      B.tex(V(mL.px(0) - 18, mL.py(v) + 4), s, { size: 11, color: '#5c6a80', w: 40, anchor: 'end' });
    // 竖线 x=c：圆
    for (let c = -1.5; c <= 1.5 + 1e-9; c += 0.5) {
      B.seg(V(mL.px(c), mL.py(-3.14)), V(mL.px(c), mL.py(3.14)), { stroke: BL, 'stroke-width': 1.6, 'stroke-opacity': .75 });
      const R = Math.exp(c), d = [];
      for (let t = 0; t <= 6.2832; t += 0.05) d.push(`${mR.px(R * Math.cos(t)).toFixed(1)} ${mR.py(R * Math.sin(t)).toFixed(1)}`);
      path('M' + d.join('L') + 'Z', { stroke: BL, 'stroke-width': 1.6, 'stroke-opacity': .8 });
      if (c === 0 || c === 1 || c === 1.5) B.tex(V(mR.px(R * Math.cos(0.6)) + 3, mR.py(R * Math.sin(0.6))), `$${fmt(R, 2)}$`, { size: 10.5, color: BL, w: 34 });
    }
    // 横线 y=c：射线
    for (let t = -3.14; t <= 3.14 + 1e-9; t += Math.PI / 4) {
      B.seg(V(mL.px(-1.9), mL.py(t)), V(mL.px(1.9), mL.py(t)), { stroke: OR, 'stroke-width': 1.6, 'stroke-opacity': .7 });
      const L = Math.exp(1.55);
      B.seg(V(mR.px(0), mR.py(0)), V(mR.px(L * Math.cos(t)), mR.py(L * Math.sin(t))), { stroke: OR, 'stroke-width': 1.5, 'stroke-opacity': .75 });
    }
  }

  // ② w=Log z：z 平面过一遍对数，卷成带宽 2π 的横带
  function logMap(mR2) {
    const shift = 2 * Math.PI * st.br;
    B.grid({ ...mL2, grid: false, sx: 1, sy: 1, lx: 1, ly: 1, axLab: 'x', ayLab: 'y' });
    B.grid({ ...mR2, grid: false, xt: [], yt: [], labs: false });
    const f = (x, y) => {
      const r = Math.hypot(x, y);
      return r === 0 ? null : [Math.log(r), Math.atan2(y, x) + shift];
    };

    // 左侧一条直线和右侧的像使用同一颜色。负实轴两侧分别采样，以保留分支跳跃。
    function gridLine(vertical, c, limit, selected = false) {
      const at = { stroke: vertical ? BL : GR, 'stroke-width': selected ? 2.4 : 1.15,
        'stroke-opacity': selected ? .98 : .55 };
      const start = vertical ? V(mL2.px(c), mL2.py(-limit)) : V(mL2.px(-limit), mL2.py(c));
      const end = vertical ? V(mL2.px(c), mL2.py(limit)) : V(mL2.px(limit), mL2.py(c));
      B.seg(start, end, at);
      if (c === 0) {
        // 坐标半轴的像是水平射线，向左一直延伸到当前视窗边缘。
        for (const angle of vertical ? [-Math.PI / 2, Math.PI / 2] : [0, Math.PI]) {
          const y = mR2.py(shift + angle);
          B.seg(V(mR2.px(mR2.X0), y), V(mR2.px(Math.log(limit)), y), at);
        }
        return;
      }
      let d = '';
      for (const sign of [-1, 1]) {
        let pen = false;
        for (let i = 0; i <= 90; i++) {
          // 原点附近多取样，让靠近割线的弯曲段依然平滑。
          const t = sign * limit * (i / 90) ** 2;
          const [u, v] = vertical ? f(c, t) : f(t, c);
          if (u < mR2.X0 || u > mR2.X1) { pen = false; continue; }
          d += (pen ? 'L' : 'M') + mR2.px(u).toFixed(1) + ' ' + mR2.py(v).toFixed(1) + ' ';
          pen = true;
        }
      }
      path(d, at);
    }
    for (const c of [-3, -2.5, -2, -1.5, -1, -.5, -.25, -.125, 0, .125, .25, .5, 1, 1.5, 2, 2.5, 3]) {
      if (Math.abs(c - st.z.x) > 1e-8) gridLine(true, c, 3.4);
      if (Math.abs(c - st.z.y) > 1e-8) gridLine(false, c, 3.4);
    }
    // 局部细分原点附近的小方格，使其放大后的像也能在横带左侧辨认。
    for (const c of [-1 / 16, -1 / 32, 1 / 32, 1 / 16]) {
      const reach = 4 * Math.abs(c);
      if (Math.abs(c - st.z.x) > 1e-8) gridLine(true, c, reach);
      if (Math.abs(c - st.z.y) > 1e-8) gridLine(false, c, reach);
    }
    gridLine(true, st.z.x, Math.max(3.4, Math.abs(st.z.y)), true);
    gridLine(false, st.z.y, Math.max(3.4, Math.abs(st.z.x)), true);

    // 把实部刻度放在横带下方，给网格交点留出空间。
    const bottom = mR2.py(shift - Math.PI);
    for (const u of [-3, -1, 1]) {
      const x = mR2.px(u);
      B.seg(V(x, bottom), V(x, bottom + 3), { stroke: '#93a1b5' });
      B.tex(V(x, bottom + 11), '$' + u + '$', { size: 11, color: '#93a1b5', w: 24, anchor: 'mid' });
    }
    B.tex(V(mR2.px(mR2.X1) - 4, bottom + 11), '$u$', { size: 12, color: '#93a1b5', w: 18, anchor: 'end' });
    // 尺度保持固定，将虚部读数贴在当前分支的两条边界上。
    for (const multiple of [2 * st.br - 1, 2 * st.br + 1]) {
      const y = mR2.py(multiple * Math.PI);
      const left = mR2.px(mR2.X0), right = mR2.px(mR2.X1);
      B.seg(V(left, y), V(right, y), { stroke: '#c084fc', 'stroke-width': 1.4, 'stroke-dasharray': '6 5' });
      const coefficient = multiple === 1 ? '' : multiple === -1 ? '-' : String(multiple);
      B.tex(V(left + 8, y - 9), '$' + coefficient + '\\pi$', { size: 12, color: '#c084fc', w: 42 });
    }
    return f(st.z.x, st.z.y);
  }

  B.renderFn = () => {
    B.plotTitles('原像 $z$', st.k === 0 ? '像 $w$' : '像 $w$（分支 $k=' + st.br + '$）');
    const z = st.z;
    relation(st.k === 0 ? '$|w|=e^x$，相位取 $y$。' : '输入模长为 $|z|$，$\\operatorname{Im}w=\\arg z+2k\\pi$。');
    B.setLegend([['blue', '竖线族'], [st.k === 0 ? 'orange' : 'green', '横线族'],
      ['gold', '对应点', 'point'], ...(st.k === 1 ? [['violet', '分支边界', 'dashed']] : [])]);
    const m = st.k === 0 ? mL : mL2;
    const shift = 2 * Math.PI * st.br;
    const mr = st.k === 0 ? mR : B.isoFit(-3.4, 1.7, shift - Math.PI, shift + Math.PI, B.rightPlot, 19);
    let q;
    if (st.k === 0) {
      expMap();
      q = [Math.exp(z.x) * Math.cos(z.y), Math.exp(z.x) * Math.sin(z.y)];
    } else {
      q = logMap(mr);
    }

    const Z = V(m.px(z.x), m.py(z.y));
    B.dot(Z, 6, { fill: '#ffd166', stroke: 'none', 'stroke-width': 1.6 });
    B.tex(V(Z.x + 16, Z.y - 10), '$z$', { size: 13, color: '#ffd166', w: 26 });
    if (!q) {
      cZ('$0$'); cW('未定义'); cR('$0$'); cT('未定义'); return;
    }
    const Wp = V(mr.px(q[0]), mr.py(q[1]));
    if (q[0] > mr.X0 && q[0] < mr.X1 && q[1] > mr.Y0 && q[1] < mr.Y1) {
      B.dot(Wp, 6, { fill: '#ffd166', stroke: 'none', 'stroke-width': 1.6 });
      B.tex(V(Wp.x + 16, Wp.y - 10), '$w$', { size: 13, color: '#ffd166', w: 26 });
    }

    cZ(`$${cn(z.x, z.y)}$`, '');
    cW(`$${cn(q[0], q[1])}$`, '');
    cR(st.k === 0 ? `$${fmt(Math.exp(z.x), 3)}$` : `$${fmt(Math.hypot(z.x, z.y), 3)}$`, '');
    cT(st.k === 0 ? `$${fmt(z.y, 3)}$` : `$${fmt(Math.atan2(z.y, z.x) + 2 * Math.PI * st.br, 3)}$`, '');
    B.hintM(st.k === 0
      ? '拖 $z$：向右走 $|e^z|$ 变大，向上走辐角变大；$y$ 每加 $2\\pi$ 回到同一点 —— 周期 $2\\pi i$'
      : '拖动 $z$，两条加粗网格线的交点映到 $w$。切换 $k$ 时视窗跟随横带，虚部每次变化 $2\\pi$。');
  };

  B.handle({
    get: () => { const m = st.k === 0 ? mL : mL2; return V(m.px(st.z.x), m.py(st.z.y)); },
    set: p => { const m = st.k === 0 ? mL : mL2; st.z = V((p.x - m.px(0)) / m.s, (m.py(0) - p.y) / m.s); },
    clamp: p => {
      const m = st.k === 0 ? mL : mL2;
      let q = V(Math.max(m.px(m.X0) + 8, Math.min(m.px(m.X1) - 8, p.x)), Math.max(m.py(m.Y1) + 8, Math.min(m.py(m.Y0) - 8, p.y)));
      if (st.k === 1) { // 对数在原点无定义：绕开
        const c = V(m.px(0), m.py(0)), dx = q.x - c.x, dy = q.y - c.y, L = Math.hypot(dx, dy), r0 = 0.3 * m.s;
        if (L < r0) q = V(c.x + (L ? dx / L : 1) * r0, c.y + dy / (L || 1) * r0);
      }
      return q;
    },
    color: '#ffd166', r: 8,
    drag: () => B.render(),
  });

  const bts = ['① $w=e^z$', '② $w=\\operatorname{Log}z$'].map((lab, i) => B.btnM(lab, () => {
    st.k = i;
    st.z = i === 0 ? V(0.5, 0.5) : V(1, 1);
    bts.forEach((b, j) => b.classList.toggle('on', j === i));
    if (sK) (sK.parentNode || sK.parent).style.display = i === 0 ? 'none' : '';
    B.sync(); B.render();
  }, { on: i === 0 }));
  const sK = B.slider('分支 k', -1, 1, 1, st.br, v => { st.br = v; B.render(); }, 'k');
  (sK.parentNode || sK.parent).style.display = 'none';

  B.render();
  return B;
}
