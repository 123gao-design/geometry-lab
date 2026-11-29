import { V } from '../../lib/board.js';
import { SidebarChapterBoard } from '../grouped-chapter-board.js';

export class GeometryBoard extends SidebarChapterBoard {
  constructor(root, height = 330) {
    super(root, 510, height);
    this.proof.classList.add('compact-calculus-notes');
    this.values.classList.add('short-calculus-readings');
  }

  plane(x0, x1, y0, y1) {
    return this.isoFit(x0, x1, y0, y1, [20, 15, this.w - 44, this.h - 40], 8);
  }
}

export { presets } from '../grouped-chapter-board.js';

export const screen = (m, p) => V(m.px(p[0]), m.py(p[1]));
export const finite = p => p && Math.abs(p[2]) > 1e-10 ? [p[0] / p[2], p[1] / p[2]] : null;
export const inside = (m, p) => p && p[0] >= m.X0 && p[0] <= m.X1 && p[1] >= m.Y0 && p[1] <= m.Y1;

// 在本幅坐标图的边界截断齐次直线，平行线的交点可以保留在无穷远处。
export function line(board, m, l, tone, width = 1.5, dashed = false) {
  if (!l) return;
  const [a, b, c] = l, ends = [];
  function add(x, y) {
    if (Number.isFinite(x + y) && x >= m.X0 - 1e-8 && x <= m.X1 + 1e-8 &&
      y >= m.Y0 - 1e-8 && y <= m.Y1 + 1e-8 &&
      ends.every(p => Math.hypot(p[0] - x, p[1] - y) > 1e-8)) ends.push([x, y]);
  }
  if (Math.abs(b) > 1e-10) for (const x of [m.X0, m.X1]) add(x, -(a * x + c) / b);
  if (Math.abs(a) > 1e-10) for (const y of [m.Y0, m.Y1]) add(-(b * y + c) / a, y);
  if (ends.length === 2) board.seg(screen(m, ends[0]), screen(m, ends[1]), {
    stroke: board.diagramColors[tone], 'stroke-width': width,
    ...(dashed && { 'stroke-dasharray': '4 5', opacity: .65 }),
  });
}

export function mark(board, m, p, name, tone, dx = 10, dy = -9, radius = 5) {
  if (!inside(m, p)) return;
  const pt = screen(m, p), color = board.diagramColors[tone];
  board.dot(pt, radius, { fill: color });
  if (name) {
    const x = Math.max(m.px(m.X0) + 10, Math.min(m.px(m.X1) - 10, pt.x + dx));
    const y = Math.max(m.py(m.Y1) + 9, Math.min(m.py(m.Y0) - 7, pt.y + dy));
    board.tex(V(x, y), '$' + name + '$', { color, size: 14, anchor: 'mid', w: 38 });
  }
}
