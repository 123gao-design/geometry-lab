/* 图 P4 · 极坐标机：以焦点为极点的圆锥曲线统一方程
   局部坐标：极点=焦点 F（画布坐标），极轴水平向右（u 右为正），准线是竖直直线 u=−d。
   带符号极径满足 ρ(1−e cosθ)=ed；实际距离仍取绝对值。
   带符号 ρ 采样（双曲线第二支自动齐活）；θ 扫描动画 + 实时验证 |PF|/d(P,l)=e。 */
import { mk, V, add, mul, fmt } from '../../../lib/board.js';
import { createConicLab, plotInk } from '../../../lib/conic-diagram.js';

export function createBoard(root) {
  const W = 710, H = 418;
  const B = createConicLab(root, W, H);
  let closeUp = false;
  const st = { e: 0.65, d: 120, th: 35 };

  const cE = B.readout('实际距离比'), cV = B.readout('顶点与半轴'), cL = B.readout('有符号极径');
  const relation = B.readout('焦点直线'), reciprocal = B.readout('倒数和');

  B.slider('离心率 e', 0.15, 2.4, 0.01, 0.65, v => { st.e = v; B.render(); });
  B.slider('焦准距 d', 60, 170, 2, 120, v => { st.d = v; B.render(); });
  const sTh = B.slider('极角 θ°', 0, 180, 1, 35, v => { sweep.set(false); st.th = v; B.render(); });
  function setAngle(value) { sweep.set(false); st.th = value; sTh.sync(value); B.render(); }
  B.btn('沿极轴', () => setAngle(0));
  B.btn('通径方向', () => setAngle(90));
  B.toggleBtn('焦点近景', false, value => { closeUp = value; B.render(); });
  const infinity = B.btn('对准无穷远方向', () => { if (st.e >= 1) setAngle(Math.acos(1 / st.e) * 180 / Math.PI); });
  const sweep = B.toggleBtn('θ 扫描', false, active => {
    B.cancelRaf();
    if (!active) return;
    let last;
    const tick = now => {
      if (last != null) st.th = (st.th + Math.min(now - last, 40) * .05) % 180;
      last = now;
      sTh.sync(st.th); B.render(); B.raf(tick);
    };
    B.raf(tick);
  });

  B.renderFn = () => {
    const { e, d: distance } = st, th = st.th * Math.PI / 180, ed = e * distance;
    const gap = 1 - e * e;
    const a = gap ? ed / Math.abs(gap) : 0, b = gap ? ed / Math.sqrt(Math.abs(gap)) : 0;
    const centerX = gap ? e * ed / gap : 0;
    let left = -1.18 * distance, right = 2.6 * distance, halfHeight = 1.45 * distance;
    if (!closeUp && gap !== 0) {
      const span = (gap > 0 ? 1.1 : 1.55) * a;
      left = Math.min(left, centerX - span);
      right = Math.max(.16 * distance, centerX + span);
      halfHeight = Math.max(.2 * distance, b * (gap > 0 ? 1.12 : 1.4));
    }
    const m = B.isoFit(left, right, -halfHeight, halfHeight, [22, 23, W - 44, H - 46], 10);
    const F = V(m.px(0), m.py(0)), d = distance * m.s;
    infinity.disabled = e < 1;
    // 极轴与准线
    B.arrow(V(20, F.y), V(W - 20, F.y), { stroke: plotInk.axis, 'stroke-width': 1.2, head: 7, wide: 3 });
    B.seg(V(F.x - d, 16), V(F.x - d, H - 16), { stroke: plotInk.guide, 'stroke-width': 1.6, 'stroke-dasharray': '6 6' });
    B.text(V(Math.max(50, F.x - d), 30), '准线 x=−d', { fill: plotInk.guide, 'font-size': 12 });
    B.seg(F, V(F.x - d, F.y), { stroke: plotInk.guide, 'stroke-width': 1.2, 'stroke-dasharray': '3 4' });
    if (d > 42) B.text(V(F.x - d / 2 - 4, F.y - 8), 'd', { fill: plotInk.guide, 'font-size': 12 });
    // 中心与第二焦点（e→1 时中心跑向无穷远）
    if (gap && Math.abs(centerX * m.s) > 36) {
      for (const [x, label, color, dy] of [[centerX, '中心', plotInk.amber, -13], [2 * centerX, 'F₂', plotInk.rose, 18]]) {
        if (m.px(x) < 32 || m.px(x) > W - 32) continue;
        B.dot(V(m.px(x), F.y), 3.5, { fill: color });
        B.text(V(m.px(x), F.y + dy), label, { fill: color });
      }
    }
    B.dot(F, 5, { fill: plotInk.rose, stroke: plotInk.ink, 'stroke-width': 1.5 });
    B.text(V(F.x + 6, F.y + 18), 'F', { fill: plotInk.rose, 'font-size': 12, 'font-weight': 700 });
    // 隐式方程 x²+y²=e²(x+d)²。按高度分别绘制双曲线两支，避开极径的无穷间断。
    if (gap > 0) {
      mk('ellipse', { cx: m.px(centerX), cy: F.y, rx: a * m.s, ry: b * m.s, fill: 'none', stroke: plotInk.teal, 'stroke-width': 2.5 }, B.dyn);
    } else {
      for (const sign of (gap === 0 ? [1] : [1, -1])) {
        const points = [];
        for (let py = 14; py <= H - 14; py += 2) {
          const y = (F.y - py) / m.s;
          const x = gap === 0 ? (y * y - distance ** 2) / (2 * distance)
            : centerX + sign * a * Math.hypot(1, y / b);
          points.push(m.px(x).toFixed(2) + ',' + py);
        }
        mk('polyline', { points: points.join(' '), fill: 'none', stroke: plotInk.teal, 'stroke-width': 2.5 }, B.dyn);
      }
    }
    const dir = V(Math.cos(th), -Math.sin(th));
    const denominators = [1 - e * dir.x, 1 + e * dir.x];
    const radii = denominators.map(q => Math.abs(q) < 1e-10 ? null : ed / q);
    const drawEndpoint = (r, side, label, color) => {
      if (r == null) return null;
      const p = add(F, mul(dir, side * r * m.s));
      const screenLength = Math.min(W * 2, Math.abs(r * m.s)) * Math.sign(r);
      B.seg(F, add(F, mul(dir, side * screenLength)), { stroke: color,
        'stroke-width': side > 0 ? 2.4 : 1.65, 'stroke-dasharray': side > 0 ? '' : '5 5' });
      if (p.x > 12 && p.x < W - 12 && p.y > 12 && p.y < H - 12) {
        B.dot(p, 5, { fill: color, stroke: plotInk.ink });
        B.text(V(p.x + 9, p.y - 12), label, { 'text-anchor': 'start' });
      }
      return p;
    };
    B.inf(F, add(F, dir), { stroke: plotInk.rule, 'stroke-width': 1.25, 'stroke-dasharray': '3 6' });
    B.arrow(add(F, mul(dir, 27)), add(F, mul(dir, 47)), { stroke: plotInk.guide, head: 8, wide: 3 });
    const P = drawEndpoint(radii[0], 1, radii[0] < 0 ? 'P（反向）' : 'P', plotInk.blue);
    drawEndpoint(radii[1], -1, radii[1] < 0 ? 'Q（反向）' : 'Q', plotInk.green);
    if (P && P.x > 18 && P.x < W - 18 && P.y > 18 && P.y < H - 18) {
      B.seg(P, V(F.x - d, P.y), { stroke: plotInk.copper, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' });
      B.text(V((F.x - d + P.x) / 2, P.y + 15), 'd(P,ℓ)');
    }
    if (P) {
      const ratio = Math.abs(radii[0]) / Math.abs(distance + radii[0] * dir.x);
      cE('|PF|/d(P,ℓ) = ' + fmt(ratio, 3) + ' · e = ' + fmt(e, 2), 'ok');
    } else cE('P 在无穷远处，当前只读 Q');
    cV(e === 1 ? '顶点在距 F 向左 d/2，通径 2ed = ' + fmt(2 * ed, 0)
      : 'a = ' + fmt(ed / Math.abs(gap), 0) + ' · b = ' + fmt(ed / Math.sqrt(Math.abs(gap)), 0));
    cL(radii.map((r, i) => 'ρ' + '₁₂'[i] + ' = ' + (r == null ? '无穷远' : fmt(r, 1))).join(' · '));
    const finite = radii.every(r => r != null);
    relation(!finite ? '一个端点在无穷远处' : radii.some(r => r < 0) ? '端点分属双曲线两支' : '焦点在两个端点之间',
      finite ? 'ok' : 'warn');
    reciprocal(finite ? '1/ρ₁ + 1/ρ₂ = ' + fmt(denominators.reduce((a, b) => a + b, 0) / ed, 4) + ' = 2/(ed)'
      : '取极限时，无穷远端的倒数为 0');
  };

  B.render();
  return B;
}
