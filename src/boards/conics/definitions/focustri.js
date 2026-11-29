/* 图 D6 · 焦点三角形：S = b²·tan(θ/2)（椭圆）/ S = b²·cot(θ/2)（双曲线），θ 为 P 处张角 */
import { mk, V, dist, fmt } from '../../../lib/board.js';
import { createConicLab, plotInk } from '../../../lib/conic-diagram.js';

export function createBoard(root) {
  const W = 800, H = 480;
  const B = createConicLab(root, W, H);
  const st = {
    mode: 'e', cx: 400, cy: 240,
    E: { a: 172, c: 98, t: 1.15 },   // 椭圆参数
    H: { a: 80, c: 150, t: 0.6, s: 1 }, // 双曲线参数
  };
  const isE = () => st.mode === 'e';
  const cur = () => isE() ? st.E : st.H;
  const bOf = () => isE() ? Math.sqrt(cur().a ** 2 - cur().c ** 2) : Math.sqrt(cur().c ** 2 - cur().a ** 2);
  const pt = () => {
    const { a, t } = cur(), b = bOf();
    return isE() ? V(st.cx + a * Math.cos(t), st.cy + b * Math.sin(t))
      : V(st.cx + cur().s * a / Math.cos(t), st.cy + b * Math.tan(t));
  };
  const F1 = () => V(st.cx - cur().c, st.cy), F2 = () => V(st.cx + cur().c, st.cy);

  const cTh = B.readout('$\\theta=\\angle F_1PF_2$'), cS = B.readout('S 实测'), cF = B.readout('公式值'), cErr = B.readout('相对误差');

  const clampCA = () => {
    const P = cur();
    if (isE()) { if (P.c > P.a - 20) P.c = P.a - 20; }
    else if (P.c < P.a + 25) P.c = P.a + 25;
  };
  const syncSliders = () => {
    if (+sA.value !== cur().a) { sA.value = cur().a; sA.dispatchEvent(new Event('input')); }
    if (+sC.value !== cur().c) { sC.value = cur().c; sC.dispatchEvent(new Event('input')); }
  };
  const sA = B.slider('a', 60, 200, 1, st.E.a, v => { cur().a = v; clampCA(); syncSliders(); B.render(); });
  const sC = B.slider('c', 40, 220, 1, st.E.c, v => { cur().c = v; clampCA(); syncSliders(); B.render(); });
  B.toggleBtn('双曲线模式', false, on => {
    st.mode = on ? 'h' : 'e';
    syncSliders(); B.render();
  });

  const drawCurve = at => {
    const { a } = cur(), b = bOf(), pts = [];
    if (isE()) {
      for (let t = -Math.PI; t <= Math.PI + 1e-9; t += 0.035)
        pts.push(`${(st.cx + a * Math.cos(t)).toFixed(1)},${(st.cy + b * Math.sin(t)).toFixed(1)}`);
      mk('polyline', { points: pts.join(' '), fill: 'none', ...at }, B.dyn);
    } else {
      for (const dir of [V(a, b), V(a, -b)])
        B.inf(V(st.cx, st.cy), V(st.cx + dir.x, st.cy + dir.y), { stroke: plotInk.rule, 'stroke-width': 1.2, 'stroke-dasharray': '6 6' });
      for (const s of [1, -1]) {
        const q = [];
        for (let t = -1.32; t <= 1.32 + 1e-9; t += 0.03)
          q.push(`${(st.cx + s * a / Math.cos(t)).toFixed(1)},${(st.cy + b * Math.tan(t)).toFixed(1)}`);
        mk('polyline', { points: q.join(' '), fill: 'none', ...at }, B.dyn);
      }
    }
  };

  // P 处的张角弧与 θ 标记
  const arcAt = (P, f1, f2) => {
    const a1 = Math.atan2(f1.y - P.y, f1.x - P.x), a2 = Math.atan2(f2.y - P.y, f2.x - P.x);
    let d = a2 - a1;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    const r = 24, pts = [];
    for (let i = 0; i <= 16; i++) { const a = a1 + d * i / 16; pts.push(`${P.x + r * Math.cos(a)},${P.y + r * Math.sin(a)}`); }
    mk('polyline', { points: pts.join(' '), fill: 'none', stroke: plotInk.amber, 'stroke-width': 1.8 }, B.dyn);
    const am = a1 + d / 2;
    B.text(V(P.x + (r + 17) * Math.cos(am), P.y + (r + 17) * Math.sin(am) + 4), 'θ', { fill: plotInk.amber, 'font-size': 14, 'font-weight': 700 });
  };

  B.renderFn = () => {
    const { c } = cur(), b = bOf(), f1 = F1(), f2 = F2(), P = pt();
    B.arrow(V(24, st.cy), V(W - 24, st.cy), { stroke: plotInk.axis, 'stroke-width': 1.5, head: 7, wide: 3 });
    B.arrow(V(st.cx, H - 18), V(st.cx, 18), { stroke: plotInk.axis, 'stroke-width': 1.5, head: 7, wide: 3 });
    drawCurve({ stroke: plotInk.teal, 'stroke-width': 2.4 });
    // 焦点三角形
    mk('polygon', { points: `${P.x},${P.y} ${f1.x},${f1.y} ${f2.x},${f2.y}`, fill: plotInk.soft, stroke: 'none' }, B.dyn);
    B.seg(f1, f2, { stroke: plotInk.guide, 'stroke-width': 2 });
    B.seg(f1, P, { stroke: plotInk.blue, 'stroke-width': 2.4 });
    B.seg(P, f2, { stroke: plotInk.copper, 'stroke-width': 2.4 });
    for (const [f, nm] of [[f1, 'F₁'], [f2, 'F₂']]) {
      B.dot(f, 6, { fill: plotInk.amber, stroke: plotInk.ink, 'stroke-width': 2 });
      B.text(V(f.x, f.y + 20), nm, { fill: plotInk.amber, 'font-size': 13, 'font-weight': 700 });
    }
    B.dot(P, 6.5, { fill: plotInk.teal, stroke: plotInk.ink, 'stroke-width': 2 });
    arcAt(P, f1, f2);
    // 测量与公式对照
    const r1 = dist(P, f1), r2 = dist(P, f2);
    const cosT = (r1 * r1 + r2 * r2 - 4 * c * c) / (2 * r1 * r2);
    const th = Math.acos(Math.max(-1, Math.min(1, cosT)));
    const S = 0.5 * r1 * r2 * Math.sin(th);
    const formula = isE() ? b * b * Math.tan(th / 2) : b * b / Math.tan(th / 2);
    cTh(`${fmt(th * 180 / Math.PI, 1)}°`);
    cS(`$\\dfrac{1}{2}r_1r_2\\sin\\theta = ${fmt(S, 1)}$`);
    cF(`b²·${isE() ? 'tan' : 'cot'}(θ/2) = ${fmt(formula, 1)}`);
    cErr(fmt(Math.abs(S - formula) / Math.max(S, 1e-9) * 100, 3) + '%', Math.abs(S - formula) / Math.max(S, 1e-9) < 0.005 ? 'ok' : 'warn');
    B.hint(isE()
      ? '拖动 P：三角形胖瘦在变，面积却永远等于 b²·tan(θ/2) —— 推导见下文余弦定理那两行'
      : '双曲线版本：S = b²·cot(θ/2)。把 P 拖向远处：θ → 渐近线夹角的一半关系，面积随之膨胀');
  };

  B.handle({
    get: pt,
    set: p => {
      const P = cur(), b = bOf();
      if (isE()) P.t = Math.atan2((p.y - st.cy) / b, (p.x - st.cx) / P.a);
      else {
        P.s = p.x >= st.cx ? 1 : -1;
        P.t = Math.max(-1.3, Math.min(1.3, Math.atan((p.y - st.cy) / b)));
      }
    },
    color: plotInk.teal, r: 9, label: 'P', lo: [10, -12],
  });

  B.render();
  return B;
}
