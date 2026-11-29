/* 图 连2 · 道路连通与正弦曲线
   模式一：两只哑铃盘加一条弯走廊，两块圆盘上的任意两点都有一条道路连着，
   拖「路径进度」把这条道路一段段画出来。
   模式二：拓扑学家的正弦曲线——y=sin(1/x)（x>0）再加竖直线段 x=0。
   整块集合连通，可原点附近那一段抖得没有极限，从原点出发走不到曲线上。 */
import { TopologyBoard } from '../topology-board.js';
import { V, fmt, mk } from '../../../lib/board.js';

export function createBoard(root) {
  const W = 512, H = 270;
  const B = new TopologyBoard(root, W, H);
  const st = { t: 1, sine: false, p: V(85, 157), q: V(425, 105) };
  const P0 = V(85, 136), Q0 = V(427, 136);

  const cT = B.readout('路径进度', 'mint'), cJ = B.chipM('判读');

  const pathCount = B.readout('道路分支数', 'gold'), space = B.sideFormula('空间');
  const mSin = B.mapFit(-.08, 1.04, -1.24, 1.24, [28, 16, 456, 234], 10);

  // 盘是凸的。先到左盘中心，穿过走廊，再从右盘中心走到终点。
  function trace(t) {
    const vertices = [st.p, P0, Q0, st.q];
    const lengths = vertices.slice(1).map((p, i) => Math.hypot(p.x - vertices[i].x, p.y - vertices[i].y));
    let remaining = t * lengths.reduce((a, b) => a + b, 0);
    const points = [st.p];
    for (let i = 0; i < lengths.length; i++) {
      const a = vertices[i], b = vertices[i + 1];
      if (remaining < lengths[i]) {
        const u = remaining / lengths[i];
        points.push(V(a.x + u * (b.x - a.x), a.y + u * (b.y - a.y)));
        break;
      }
      remaining -= lengths[i];
      points.push(b);
    }
    return points;
  }

  B.renderFn = () => {
    if (!st.sine) {
      // 哑铃：两盘 + 走廊
      B.seg(P0, Q0, { stroke: '#ffd166', 'stroke-width': 26, 'stroke-opacity': .16, 'stroke-linecap': 'round' });
      B.seg(P0, Q0, { stroke: '#ffd166', 'stroke-width': 1.6, 'stroke-opacity': .5 });
      mk('circle', { cx: P0.x, cy: P0.y, r: 72, fill: '#5cadff', 'fill-opacity': .1, stroke: '#5cadff', 'stroke-width': 1.8 }, B.dyn);
      mk('circle', { cx: Q0.x, cy: Q0.y, r: 72, fill: '#5cadff', 'fill-opacity': .1, stroke: '#5cadff', 'stroke-width': 1.8 }, B.dyn);
      B.tex(V(85, 225), '$X$', { size: 15, color: '#5cadff', anchor: 'mid', w: 40 });

      const points = trace(st.t);
      mk('polyline', { points: points.map(p => `${p.x},${p.y}`).join(' '),
        fill: 'none', stroke: '#4ade80', 'stroke-width': 3, 'stroke-linecap': 'round' }, B.dyn);
      B.dot(points.at(-1), 5, { fill: '#4ade80' });
      B.tex(V(st.p.x - 4, st.p.y - 14), '$A$', { size: 13, color: '#ff9e4a', anchor: 'mid', w: 30 });
      B.tex(V(st.q.x + 4, st.q.y - 14), '$B$', { size: 13, color: '#ff9e4a', anchor: 'mid', w: 30 });

      space('两圆盘由一条走廊连接');
      pathCount('$1$');
      B.setLegend([['blue', '圆盘'], ['gold', '走廊'], ['green', '已走过的道路']]);
      cT(`$${fmt(st.t * 100, 0)}\\%$`, st.t > .995 ? 'ok' : '');
      cJ(st.t > .995 ? '两点间有道路' : '道路画到这里', st.t > .995 ? 'ok' : '');
    } else {
      B.grid({ ...mSin, sx: .2, sy: .5, lx: .5, ly: .5 });
      // 竖直线段 x=0
      B.seg(V(mSin.px(0), mSin.py(-1)), V(mSin.px(0), mSin.py(1)), { stroke: '#ff9e4a', 'stroke-width': 3, 'stroke-linecap': 'round' });
      // y=sin(1/x)
      B.plot(x => Math.sin(1 / x), mSin, { x0: .0006, x1: 1, n: 2800, stroke: '#5cadff', 'stroke-width': 1.8 });
      B.tex(V(mSin.px(.62), mSin.py(-1.06)), '$y=\\sin\\dfrac1x$', { size: 13, color: '#5cadff', w: 100 });
      B.dot(V(mSin.px(0), mSin.py(0)), 5.5, { fill: '#ff7b8a' });
      space('$X=\\overline{\\{(x,\\sin(1/x)):0<x\\le1\\}}$');
      pathCount('$2$');
      B.setLegend([['blue', '振荡曲线'], ['orange', '极限线段'], ['red', '原点', 'point']]);
      cT('—');
      cJ('连通但不道路连通', 'warn');
    }
  };

  const hA = B.handle({
    get: () => st.p, set: q => { st.p = q; }, color: '#ff9e4a', r: 7,
    clamp: q => { const dx = q.x - P0.x, dy = q.y - P0.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, 54 / d); return V(P0.x + dx * k, P0.y + dy * k); },
  });
  const hB = B.handle({
    get: () => st.q, set: q => { st.q = q; }, color: '#ff9e4a', r: 7,
    clamp: q => { const dx = q.x - Q0.x, dy = q.y - Q0.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, 54 / d); return V(Q0.x + dx * k, Q0.y + dy * k); },
  });
  const progress = B.slider('路径进度', 0, 1, .01, st.t, v => { st.t = v; B.render(); });
  B.toggleBtn('正弦曲线', false, v => {
    st.sine = v;
    hA.style.display = v ? 'none' : '';
    hB.style.display = v ? 'none' : '';
    progress.parentElement.style.display = v ? 'none' : '';
    B.render();
  });
  B.hintM('先拖 $A$、$B$ 看道路一直存在；再切到正弦曲线——集合整体连通，可道路走不到原点');
  B.render();
  return B;
}
