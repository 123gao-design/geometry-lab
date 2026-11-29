// 图 T2 · 椭圆聚光：在切点比较两束光与切线的夹角，并核对总光程。
import { mk, V, dist, lerp, arcPts, acuteAng, fmt } from '../../../lib/board.js';
import { createConicLab } from '../../../lib/conic-diagram.js';

export function createBoard(root) {
  const W = 510, H = 386;
  const B = createConicLab(root, W, H, '沿椭圆反射的两段光路', { side: true });
  const a = 175, c = 100, b = Math.sqrt(a * a - c * c);
  const cx = W / 2, cy = H / 2;
  const f1 = V(cx - c, cy), f2 = V(cx + c, cy);
  let t = .75, travel = 0, running = true, movePulse;
  const point = () => V(cx + a * Math.cos(t), cy + b * Math.sin(t));

  const incoming = B.readout('入射光与切线', 'orange');
  const outgoing = B.readout('反射光与切线', 'green');
  const pathLength = B.chipM('光程');
  B.hint('拖动椭圆上的 $P$，比较两侧夹角，再观察两段路程怎样此长彼消。');

  B.renderFn = () => {
    const ink = B.diagramColors;
    const p = point(), r1 = dist(f1, p), r2 = dist(p, f2);
    B.arrow(V(18, cy), V(W - 18, cy), { stroke: ink.axis, 'stroke-width': 1.3, head: 7, wide: 3 });
    B.arrow(V(cx, H - 15), V(cx, 15), { stroke: ink.axis, 'stroke-width': 1.3, head: 7, wide: 3 });
    mk('ellipse', { cx, cy, rx: a, ry: b, fill: 'none', stroke: ink.mint, 'stroke-width': 2.4 }, B.dyn);

    const tangent = Math.atan2(b * Math.cos(t), -a * Math.sin(t));
    const dx = 65 * Math.cos(tangent), dy = 65 * Math.sin(tangent);
    B.seg(V(p.x - dx, p.y - dy), V(p.x + dx, p.y + dy), { stroke: ink.ink, 'stroke-width': 1.5 });
    for (const [from, to, color] of [[f1, p, ink.orange], [p, f2, ink.green]]) {
      B.seg(from, to, { stroke: color, 'stroke-width': 2.4 });
      B.arrow(from, lerp(from, to, .56), { stroke: color, head: 8, wide: 3.6, line: false });
    }

    // 两条相反的切线射线分别围出锐角；在长轴顶点，两弧各为直角。
    const inDir = Math.atan2(f1.y - p.y, f1.x - p.x);
    const outDir = Math.atan2(f2.y - p.y, f2.x - p.x);
    const near = Math.cos(inDir - tangent) >= 0 ? tangent : tangent + Math.PI;
    for (const [ray, end, color] of [[inDir, near, ink.orange], [outDir, near + Math.PI, ink.green]]) {
      mk('path', { d: arcPts(p, ray, end, 22), fill: 'none', stroke: color, 'stroke-width': 1.9 }, B.dyn);
    }
    for (const [focus, label] of [[f1, '$F_1$'], [f2, '$F_2$']]) {
      B.dot(focus, 5, { fill: ink.gold });
      B.tex(V(focus.x, focus.y + (p.y >= cy ? -15 : 15)), label, { anchor: 'mid', w: 40, size: 14, color: ink.gold });
    }

    incoming('$' + fmt(acuteAng(inDir, tangent) * 180 / Math.PI, 1) + '^\\circ$');
    outgoing('$' + fmt(acuteAng(outDir, tangent) * 180 / Math.PI, 1) + '^\\circ$');
    pathLength('$|F_1P|+|PF_2|=2a$　$' + fmt(r1, 2) + '+' + fmt(r2, 2) + '=' + fmt(2 * a, 2) + '$');

    if (running) {
      const pulse = mk('g', {}, B.dyn);
      mk('circle', { r: 7, fill: ink.gold, 'fill-opacity': .18 }, pulse);
      mk('circle', { r: 3.3, fill: ink.gold }, pulse);
      movePulse = () => {
        const q = travel < r1 ? lerp(f1, p, travel / r1) : lerp(p, f2, (travel - r1) / r2);
        pulse.setAttribute('transform', 'translate(' + q.x + ' ' + q.y + ')');
      };
      movePulse();
    }
  };

  const step = () => {
    travel = (travel + 2.6) % (2 * a);
    movePulse();
    B.raf(step);
  };
  B.toggleBtn('光脉冲', true, on => {
    running = on;
    B.cancelRaf();
    B.render();
    if (running) B.raf(step);
  });
  B.handle({
    get: point,
    set: q => { t = Math.atan2((q.y - cy) / b, (q.x - cx) / a); },
    color: 'var(--pj-mint)', label: 'P', lo: [9, -10],
  });
  B.render();
  B.raf(step);
  return B;
}
