/* 图 拓1 · 开集与开球机
   平面上给一块圆盘 A = {|CP| < R}，P 可拖、球的半径 r 可调。
   「开集」的判据就一条：A 里每一点都能塞进一颗完全落在 A 内的球。
   画板上另标一枚边界点 Q：它属于 A 的边界，任何小球都会跨出去，
   所以边界点不在 A 里，A 也就不是闭集。 */
import { TopologyBoard } from '../topology-board.js';
import { V, fmt, mk } from '../../../lib/board.js';

export function createBoard(root) {
  const W = 520, H = 390;
  const B = new TopologyBoard(root, W, H);
  const C = V(250, 192), R = 152;
  const st = { p: V(185, 224), r: 58 };

  const cD = B.readout('$|CP|$', 'blue'), cR = B.readout('球半径 $r$', 'gold'), cJ = B.chipM('判读');

  const condition = B.sideFormula('开球包含条件');
  condition(`$|CP|+r\\le R$，$R=${R}$`);
  B.setLegend([['blue', '开圆盘 $A$'], ['gold', '探针 $P$', 'point'], ['red', '边界点 $Q$', 'point']]);
  const insideBall = () => Math.hypot(st.p.x - C.x, st.p.y - C.y) + st.r <= R + 1e-9;

  B.renderFn = () => {
    // 淡网格：给平面一点尺度感
    for (let x = 30; x < W; x += 42) B.seg(V(x, 26), V(x, H - 20), { stroke: '#2b3b53', 'stroke-width': .7, 'stroke-opacity': .4 });
    for (let y = 26; y < H - 20; y += 42) B.seg(V(30, y), V(W - 30, y), { stroke: '#2b3b53', 'stroke-width': .7, 'stroke-opacity': .4 });

    // A 的色块与边界
    mk('circle', { cx: C.x, cy: C.y, r: R, fill: '#5cadff', 'fill-opacity': .1, stroke: '#5cadff', 'stroke-width': 1.8 }, B.dyn);
    B.tex(V(C.x, C.y - R - 18), '$A$', { size: 16, color: '#5cadff', w: 40, anchor: 'mid' });
    B.tex(V(C.x + R * Math.cos(-0.6) + 12, C.y + R * Math.sin(-0.6) - 12), '$\\partial A$', { size: 13, color: '#8fa3bd', w: 42 });

    // P 处的球
    const ok = insideBall();
    const col = ok ? '#ffd166' : '#ff7b8a';
    mk('circle', { cx: st.p.x, cy: st.p.y, r: st.r, fill: col, 'fill-opacity': .13, stroke: col, 'stroke-width': 1.9 }, B.dyn);
    B.tex(V(st.p.x, st.p.y - 15), '$P$', { size: 13, color: col, w: 26, anchor: 'mid' });

    // 边界点 Q：任何球都跨出去
    const ang = 0.55;
    const Q = V(C.x + R * Math.cos(ang), C.y + R * Math.sin(ang));
    const qr = 30;
    mk('circle', { cx: Q.x, cy: Q.y, r: qr, fill: 'none', stroke: '#ff7b8a', 'stroke-width': 1.4, 'stroke-dasharray': '5 5' }, B.dyn);
    B.dot(Q, 5, { fill: '#ff7b8a' });
    B.tex(V(Q.x + 12, Q.y - 12), '$Q$', { size: 14, color: '#ff7b8a', w: 28 });
    B.dot(C, 3, { fill: '#5cadff' });
    B.tex(V(C.x - 16, C.y + 14), '$C$', { size: 13, color: '#5cadff', w: 24 });

    // 判读
    const d = Math.hypot(st.p.x - C.x, st.p.y - C.y);
    cD(`$${fmt(d, 1)}$`, d + st.r <= R + 1e-9 ? 'ok' : 'warn');
    cR(`$${fmt(st.r, 0)}$`, '');
    cJ(ok ? '这颗开球完全包含在圆盘内' : d < R ? '球心是内点，缩小半径即可使球落入圆盘' : '球心已在圆盘边界或外部', ok ? 'ok' : 'warn');
  };

  B.handle({
    get: () => st.p,
    set: q => { st.p = q; },
    color: '#ffd166', label: 'P', showLabel: false,
    clamp: q => V(Math.max(36, Math.min(W - 36, q.x)), Math.max(36, Math.min(H - 20, q.y))),
  });
  B.slider('球半径 r', 12, 118, 1, st.r, v => { st.r = v; B.render(); });
  B.hintM('把 $P$ 拖到圆周附近：只要 $P$ 在内部，球小一点就整颗落在 $A$ 里；拖到边界上，再小的球也会跨出去');
  B.render();
  return B;
}
