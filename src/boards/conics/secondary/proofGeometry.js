import { V, add, sub, mul, norm, dot, dist } from '../../../lib/board.js';
import { plotInk as ink } from '../../../lib/conic-diagram.js';

// 同一位置合并点名，相邻点的标签优先选不遮住其他点或标签的一侧。
export function marks(g, items) {
  const points = [];
  for (const [at, name, color] of items) {
    const hit = points.find(p => dist(p.at, at) < 1e-7);
    if (hit) hit.names.push(name);
    else points.push({ at, screen: g.pos(at), names: [name], color });
  }
  const boxes = [];
  for (const { at, screen, names, color } of points) {
    const name = names.join('=');
    const half = 4 + names.reduce((sum, n) => sum + (n.length > 1 ? 8 : 5), 0) + 5 * (names.length - 1);
    const side = screen.x < g.B.w / 2 ? -1 : 1;
    const positions = [[side,-1],[-side,-1],[side,1],[-side,1],[0,2],[0,-2]];
    const candidates = positions.map(([dx,dy]) => {
      const x = Math.max(half + 2, Math.min(g.B.w - half - 2, screen.x + dx * (half + 4)));
      const y = Math.max(10, Math.min(g.B.h - 11, screen.y + dy * 12));
      const overlaps = boxes.filter(b => Math.abs(b.x-x) < b.half+half && Math.abs(b.y-y) < 16).length;
      const covered = points.filter(p => Math.abs(p.screen.x-x) < half+3 && Math.abs(p.screen.y-y) < 10).length;
      return {x, y, half, cost: overlaps + covered};
    });
    const label = candidates.reduce((best, next) => next.cost < best.cost ? next : best);
    boxes.push(label);
    g.point(at, name, color, label.x-screen.x, label.y-screen.y+4);
  }
}

// 垂足在整条切线上，可能落在 T 与切点所成线段的延长线上。
export function tangentImages(g, t, contacts, focus, otherFocus) {
  const items = [];
  for (const [i, p] of contacts.entries()) {
    const d = norm(sub(p, t));
    const j = add(t, mul(d, dot(sub(focus, t), d)));
    const image = sub(mul(j, 2), focus);
    g.through(t, p, ink.teal);
    g.seg(focus, image, ink.violet, '3 4');
    g.seg(t, image, ink.guide, '2 5').setAttribute('stroke-opacity', '.65');
    if (otherFocus) g.seg(otherFocus, image, ink.guide, '4 5');
    const sign = i === 0 ? '+' : '-';
    items.push([j, 'J_{'+sign+'}', ink.teal], [image, 'G_{'+sign+'}', ink.violet]);
  }
  return items;
}

// K 是原点到切线的垂足；取 s=1，X 便是单位切向量的终点。
export function tangentFrame(g, normal, constant) {
  const n = norm(normal), m = V(-n.y, n.x);
  const k = mul(normal, constant / dot(normal, normal));
  const x = add(k, m), tip = add(k, n);
  g.seg(V(0,0), k, ink.guide, '3 4');
  for (const end of [tip,x]) {
    g.B.arrow(g.pos(k), g.pos(end), {stroke: ink.guide, 'stroke-width': 1.4, head: 6, wide: 2.8});
  }
  g.B.text(g.pos(add(tip,mul(n,.2))), '$\\vec n$', {fill: ink.guide, 'font-size': 12});
  return [[k,'K',ink.guide], [x,'X',ink.teal]];
}
