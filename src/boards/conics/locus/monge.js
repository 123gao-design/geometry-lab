/* 蒙日圆：固定极角参数确定 M，以切点的参数方程求两条切线。 */
import { mk, V, sub, norm, dot, fmt } from '../../../lib/board.js';
import { createConicLab, plotInk } from '../../../lib/conic-diagram.js';

export function createBoard(root) {
  const W = 860, H = 470;
  const B = createConicLab(root, W, H);
  const C = V(430, 245);
  const st = { a: 175, b: 110, phi: -0.9 };

  const point = () => {
    const radius = Math.hypot(st.a, st.b);
    return V(C.x + radius * Math.cos(st.phi), C.y + radius * Math.sin(st.phi));
  };
  B.chipRow.classList.add('paired-notes');
  const cK = B.readout('切线夹角'), cR = B.chip('半径判定'), cP = B.chip('M 的位置');

  B.slider('半长轴 a', 130, 180, 1, 175, v => { st.a = +v; B.render(); });
  B.slider('半短轴 b', 80, 120, 1, 110, v => { st.b = +v; B.render(); });
  const tour = B.toggleBtn('沿蒙日圆巡游', false, active => {
    B.cancelRaf();
    if (!active) return;
    const tick = () => { st.phi += .014; B.render(); B.raf(tick); };
    B.raf(tick);
  });

  B.renderFn = () => {
    const a = st.a, b = st.b;
    // 轴与椭圆
    B.arrow(V(20, C.y), V(W - 20, C.y), { stroke: plotInk.axis, 'stroke-width': 1.2, head: 7, wide: 3 });
    B.arrow(V(C.x, H - 16), V(C.x, 16), { stroke: plotInk.axis, 'stroke-width': 1.2, head: 7, wide: 3 });
    const pts = [];
    for (let t = -Math.PI; t <= Math.PI + 1e-9; t += 0.03)
      pts.push(`${(C.x + a * Math.cos(t)).toFixed(1)},${(C.y + b * Math.sin(t)).toFixed(1)}`);
    mk('polyline', { points: pts.join(' '), fill: 'none', stroke: plotInk.teal, 'stroke-width': 2.2 }, B.dyn);
    // 蒙日圆
    const R = Math.hypot(a, b);
    mk('circle', { cx: C.x, cy: C.y, r: R, fill: 'none', stroke: plotInk.amber, 'stroke-width': 1.6, 'stroke-dasharray': '7 6' }, B.dyn);
    B.textM(V(C.x + R * 0.72, C.y - R * 0.72), '蒙日圆 $x^2+y^2=a^2+b^2$', { fill: plotInk.amber, 'font-size': 12, 'text-anchor': 'end' });
    B.dot(C, 3.5, { fill: plotInk.guide });
    // M 的位置与切线
    const m = point(), u = (m.x - C.x) / a, v = (m.y - C.y) / b;
    // 椭圆上参数为 t 的切点满足 u cos(t) + v sin(t) = 1。
    const direction = Math.atan2(v, u), offset = Math.acos(1 / Math.hypot(u, v));
    const [t1, t2] = [direction - offset, direction + offset].map(t => V(C.x + a * Math.cos(t), C.y + b * Math.sin(t)));
    B.seg(t1, t2, { stroke: plotInk.green, 'stroke-width': 1.7, 'stroke-dasharray': '5 5' });
    for (const t of [t1, t2]) {
      B.inf(m, t, { stroke: plotInk.copper, 'stroke-width': 1.9 });
      B.dot(t, 5, { fill: plotInk.teal });
    }
    const e1 = norm(sub(t1, m)), e2 = norm(sub(t2, m));
    const q = V(m.x + 11 * e1.x, m.y + 11 * e1.y), r = V(m.x + 11 * e2.x, m.y + 11 * e2.y);
    mk('polyline', { points: `${q.x},${q.y} ${q.x + 11*e2.x},${q.y + 11*e2.y} ${r.x},${r.y}`,
      fill: 'none', stroke: plotInk.green, 'stroke-width': 1.8 }, B.dyn);
    cK('$' + fmt(Math.acos(Math.min(1, Math.abs(dot(e1, e2)))) * 180 / Math.PI, 1) + '^\\circ$');
    cR('$|OM|^2=' + fmt((m.x-C.x)**2 + (m.y-C.y)**2, 0) + '=a^2+b^2$', 'ok');
    cP('$M$ 在蒙日圆上、椭圆外');
  };
  B.hint('拖动 $M$ 沿金色圆移动，观察切点弦和直角标记。');
  B.handle({ get: point, set: q => {
    tour.set(false);
    if (Math.hypot(q.y - C.y, q.x - C.x) > 1) st.phi = Math.atan2(q.y - C.y, q.x - C.x);
  }, color: plotInk.rose, label: 'M', lo: [9, -10] });

  B.render();
  return B;
}
