/* 图 拓2 · 基与子空间
   左半：一块 L 形的开集 A，网格点处铺满半径可调的基球。
   整颗落在 A 内的球涂蓝，跨到边界的球只留虚边——
   A 里任一点都落在某颗蓝球里，这就是「基生成拓扑」的可视版。
   再按「子空间」一张：取一条直线 Y，球与 Y 的交是一段区间，
   Y 中的相对开集正由这些交生成。 */
import { TopologyBoard } from '../topology-board.js';
import { V, mk } from '../../../lib/board.js';

const POLY = [[68, 38], [384, 38], [384, 172], [248, 172], [248, 334], [68, 334]];

export function createBoard(root) {
  const W = 456, H = 378;
  const B = new TopologyBoard(root, W, H);
  const st = { r: 26, sub: false };

  const cN = B.readout('图中计数', 'mint'), cJ = B.chipM('判读');

  const rule = B.sideFormula('构造'), radius = B.readout('球半径', 'gold');
  function inPoly(x, y) {
    let ins = false;
    for (let i = 0, j = POLY.length - 1; i < POLY.length; j = i++) {
      const xi = POLY[i][0], yi = POLY[i][1], xj = POLY[j][0], yj = POLY[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  // 开球与多边形相切时，切点不属于球。
  function ballIn(x, y, r) {
    return POLY.every(([ax, ay], i) => {
      const [bx, by] = POLY[(i + 1) % POLY.length];
      const dx = bx - ax, dy = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
      return Math.hypot(x - ax - t * dx, y - ay - t * dy) >= r;
    });
  }

  B.renderFn = () => {
    radius(`$${st.r}$`);
    rule(st.sub ? '$U_Y=U\\cap Y$' : '$A=\\bigcup_{B\\subseteq A}B$（取全部基球）');
    B.setLegend(st.sub ? [['blue', '开球 $U$'], ['gold', '子空间 $Y$'], ['green', '相对开区间']]
      : [['blue', '开集 $A$'], ['mint', '完全包含的球'], ['guide', '跨界的球', 'dashed']]);
    if (!st.sub) {
      // A 的轮廓
      mk('polygon', {
        points: POLY.map(p => p.join(',')).join(' '),
        fill: '#5cadff', 'fill-opacity': .09, stroke: '#5cadff', 'stroke-width': 1.8,
      }, B.dyn);
      B.tex(V(74, 20), '$A$', { size: 16, color: '#5cadff', w: 30 });

      // 网格点上的基球
      let full = 0, tot = 0;
      for (let x = 78; x <= 378; x += 44) {
        for (let y = 52; y <= 332; y += 44) {
          if (!inPoly(x, y)) continue;
          tot++;
          const ok = ballIn(x, y, st.r);
          if (ok) full++;
          mk('circle', {
            cx: x, cy: y, r: st.r,
            fill: ok ? '#67e8f9' : 'none', 'fill-opacity': .1,
            stroke: ok ? '#67e8f9' : '#8fa3bd',
            'stroke-width': ok ? 1.3 : 1, 'stroke-opacity': ok ? .85 : .45,
            'stroke-dasharray': ok ? '' : '3 4',
          }, B.dyn);
          if (ok) B.dot(V(x, y), 2.4, { fill: '#67e8f9' });
        }
      }
      cN(`$${full}/${tot}$`, full > 0 ? 'ok' : 'warn');
      cJ('计数给出样本中完全包含于 $A$ 的球数与候选球数', 'ok');
    } else {
      // 子空间视角：Y 是一条直线，球与它的交是开区间
      const y0 = H / 2 + 18;
      B.seg(V(16, y0), V(W - 16, y0), { stroke: '#ffd166', 'stroke-width': 2.2 });
      B.tex(V(W - 26, y0 - 15), '$Y$', { size: 14, color: '#ffd166', w: 30 });
      const heights = [14, 34, 52];
      let cnt = 0;
      for (const [i, distance] of heights.entries()) {
        const x = 82 + 146 * i, cy = y0 - distance;
        mk('circle', { cx: x, cy, r: st.r, fill: '#5cadff', 'fill-opacity': .09, stroke: '#5cadff', 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }, B.dyn);
        B.tex(V(x, cy - 4), `$U_{${i+1}}$`, { size: 14, color: '#5cadff', w: 30, anchor: 'mid' });
        if (st.r > distance) {
          const h = Math.sqrt(st.r * st.r - distance * distance);
          B.seg(V(x - h, y0), V(x + h, y0), { stroke: '#4ade80', 'stroke-width': 6, 'stroke-opacity': .7, 'stroke-linecap': 'round' });
          for (const cx of [x - h, x + h]) mk('circle', {
            cx, cy: y0, r: 4, fill: '#12161f', stroke: '#4ade80', 'stroke-width': 1.5
          }, B.dyn);
          cnt++;
        }
      }
      cN(`$${cnt}$ 段`, cnt ? 'ok' : 'warn');
      cJ(cnt ? '开球与直线相交，两个端点均不属于交集' : '当前交集为空集，它在子空间中也是开集', 'ok');
    }
  };

  B.slider('基球半径', 12, 60, 1, st.r, v => { st.r = v; B.render(); });
  B.toggleBtn('子空间视角', false, v => { st.sub = v; B.render(); });
  B.hintM('先把半径调小，看蓝球一颗颗贴回 $A$ 的内部；再切到子空间视角，球与 $Y$ 的交就是 $Y$ 里的开集');
  B.render();
  return B;
}
