/* 图 拓3 · 内部、边界与闭包
   A = 开圆盘 ∪ 一枚孤立点 Q。P 可拖，判读跟着换：
   圆盘里是内点，圆周上是边界点，圆外是外点；
   单独的 Q 也落在边界上——任何小球都同时碰到 A 与它的补集。
   开关切换「只看内部」与「加上闭包」，闭包 = A ∪ ∂A。 */
import { TopologyBoard } from '../topology-board.js';
import { V, fmt, mk } from '../../../lib/board.js';

export function createBoard(root) {
  const W = 490, H = 310;
  const B = new TopologyBoard(root, W, H);
  const C = V(180, 160), R = 118;
  const Q = V(390, 106);
  const st = { p: V(124, 182), interior: true, closure: true };

  const cD = B.readout('到 $A$ 的距离', 'mint'), cJ = B.chipM('判读'), cS = B.sideFormula('显示图层');

  const definition = B.sideFormula('集合');
  definition('$A=B(C,R)\\cup\\{Q\\}$');
  B.setLegend([['blue', '内部'], ['green', '闭包'], ['orange', '孤立点 $Q$', 'point']]);
  function distToA(p) {
    const d = Math.hypot(p.x - C.x, p.y - C.y);
    const toDisk = Math.max(0, d - R);
    const toQ = Math.hypot(p.x - Q.x, p.y - Q.y);
    return Math.min(toDisk, toQ);
  }
  function kindOf(p) {
    const d = Math.hypot(p.x - C.x, p.y - C.y);
    const toQ = Math.hypot(p.x - Q.x, p.y - Q.y);
    if (d < R - 1e-7) return 'int';
    if (Math.abs(d - R) <= 1e-7) return 'bdy';
    if (toQ <= 1e-7) return 'bdy';   // 孤立点也在边界上
    return 'out';
  }

  B.renderFn = () => {
    // 淡网格
    for (let x = 30; x < W; x += 46) B.seg(V(x, 26), V(x, H - 16), { stroke: '#2b3b53', 'stroke-width': .7, 'stroke-opacity': .35 });

    const withClosure = st.closure;
    const withInt = st.interior;

    // 闭包：整个闭圆盘
    if (withClosure) {
      mk('circle', { cx: C.x, cy: C.y, r: R, fill: '#4ade80', 'fill-opacity': .05, stroke: '#4ade80', 'stroke-width': 2.6, 'stroke-opacity': .55 }, B.dyn);
      B.tex(V(C.x - R * .72, C.y + R * .78), '闭包', { size: 12, color: '#4ade80', w: 50 });
    }
    // 内部：开圆盘
    if (withInt) {
      mk('circle', { cx: C.x, cy: C.y, r: R, fill: '#5cadff', 'fill-opacity': .12, stroke: 'none' }, B.dyn);
    }
    if (withInt && !withClosure) mk('circle', { cx: C.x, cy: C.y, r: R, fill: 'none', stroke: '#5cadff', 'stroke-width': 1.4, 'stroke-dasharray': '6 5' }, B.dyn);
    if (withInt || withClosure) B.tex(V(C.x, C.y - R - 16), withInt ? '$A$ 的开圆盘' : '$A$ 的闭圆盘', { size: 13, color: withInt ? '#5cadff' : '#4ade80', anchor: 'mid', w: 200 });

    // 孤立点 Q
    B.dot(Q, 6, { fill: '#ff9e4a' });
    B.tex(V(Q.x - 12, Q.y - 22), '$Q$（孤立点）', { size: 12.5, color: '#ff9e4a', w: 100, anchor: 'mid' });

    // P 与它的球
    const k = kindOf(st.p);
    const col = k === 'int' ? '#67e8f9' : k === 'bdy' ? '#ff7b8a' : '#8fa3bd';
    const rr = 26;
    mk('circle', { cx: st.p.x, cy: st.p.y, r: rr, fill: col, 'fill-opacity': .12, stroke: col, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, B.dyn);

    B.tex(V(st.p.x + 12, st.p.y + 20), '$P$', { size: 13, color: col, w: 26 });

    const label = k === 'int' ? '$P$ 是内点' : k === 'bdy' ? '$P$ 是边界点' : '$P$ 是外点';
    cD(`$${fmt(distToA(st.p), 1)}$`, distToA(st.p) < .5 ? 'ok' : '');
    cJ(label, k === 'int' ? 'ok' : k === 'bdy' ? 'warn' : '');
    cS(withInt && withClosure ? '内部与闭包' : withInt ? '内部' : withClosure ? '闭包' : '仅显示探针与参照点', '');
  };

  B.handle({
    get: () => st.p,
    set: q => { st.p = q; },
    color: '#ffd166', label: 'P', showLabel: false,
    clamp: q => {
      if (Math.hypot(q.x - Q.x, q.y - Q.y) < 9) return Q;
      const dx = q.x - C.x, dy = q.y - C.y, d = Math.hypot(dx, dy);
      if (Math.abs(d - R) < 4) return V(C.x + R * dx / d, C.y + R * dy / d);
      return V(Math.max(30, Math.min(W - 36, q.x)), Math.max(30, Math.min(H - 30, q.y)));
    },
  });
  B.toggleBtn('显示闭包', true, v => { st.closure = v; B.render(); });
  B.toggleBtn('显示内部', true, v => { st.interior = v; B.render(); });
  B.hintM('把 $P$ 拖过圆周：判定从内点跳到边界点再到外点。再拖到 $Q$ 上——孤立点属于 $A$，却仍算边界点');
  B.render();
  return B;
}
