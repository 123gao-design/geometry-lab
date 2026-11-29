import { V, mk } from '../../../lib/board.js';
import { GeometryBoard, presets, mark } from '../geometry-board.js';

/* 爱尔兰根纲领：群越大，能说的越少。
   欧氏变换保长度，相似变换保角度，仿射变换只保平行，射影变换只保交比。
   同一个正方形在四级变换下依次变成旋转正方形、放大正方形、平行四边形、一般四边形。 */
const SQ = [[-.45, -.45], [.45, -.45], [.45, .45], [-.45, .45]];
const names = ['欧氏变换', '相似变换', '仿射变换', '射影变换'];
const properties = ['长度、角度、平行与交比', '角度、平行与交比', '平行与交比', '共线与交比'];

export function createBoard(root) {
  const B = new GeometryBoard(root);
  B.values.classList.add('vertical-readings');
  const st = { lv: 0 };
  const select = presets(B, names, i => { st.lv = i; });
  const length = B.readout('边长比', 'blue'), angle = B.readout('像的内角', 'gold');
  const cI = B.chipM('该群保持的性质');
  B.setLegend([['guide', '原正方形', 'dashed'], ['blue', '变换后的像'], ['gold', '测量内角']]);

  const image = p => {
    const [x, y] = p;
    if (st.lv === 0) {
      const t = 25 * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
      const X = x * c - y * s + .35, Y = x * s + y * c + .12;
      return V(X, Y);
    }
    if (st.lv === 1) {
      const t = 15 * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
      return V(1.25 * (x * c - y * s) + .12, 1.25 * (x * s + y * c));
    }
    if (st.lv === 2) return V(x + .72 * y, y);
    const d = 1 + .6 * x;
    return V(1.35 * (x / d), 1.35 * (y / d));
  };

  B.renderFn = () => {
    const m = B.plane(-1.05, 1.1, -.96, .96);
    B.grid({ ...m, sx: 1, sy: 1, lx: 1, ly: 1, labs: false });
    mk('polygon', { points: SQ.map(p => `${m.px(p[0])},${m.py(p[1])}`).join(' '), fill: B.wash('guide', .07), stroke: B.diagramColors.guide, 'stroke-dasharray': '5 4', 'stroke-width': 1.2 }, B.dyn);
    const Q = SQ.map(image);
    mk('polygon', { points: Q.map(p => `${m.px(p.x)},${m.py(p.y)}`).join(' '), fill: B.wash('blue', .20), stroke: B.diagramColors.blue, 'stroke-width': 2.2 }, B.dyn);
    const u = V(Q[1].x - Q[0].x, Q[1].y - Q[0].y);
    const v = V(Q[3].x - Q[0].x, Q[3].y - Q[0].y);
    const dot = (u.x * v.x + u.y * v.y) / (Math.hypot(u.x, u.y) * Math.hypot(v.x, v.y));
    const vertex = V(m.px(Q[0].x), m.py(Q[0].y));
    const direction = v => Math.atan2(-v.y, v.x);
    const arcEnd = v => V(vertex.x + 18 * Math.cos(direction(v)), vertex.y + 18 * Math.sin(direction(v)));
    const start = arcEnd(u), end = arcEnd(v);
    B.seg(vertex, V(m.px(Q[1].x), m.py(Q[1].y)), { stroke: B.diagramColors.blue, 'stroke-width': 3 });
    mk('path', { d: `M${start.x},${start.y} A18,18 0 0 0 ${end.x},${end.y}`,
      stroke: B.diagramColors.gold, fill: 'none', 'stroke-width': 1.5 }, B.dyn);
    mark(B, m, [Q[1].x, Q[1].y], "B'", 'blue', 11, 10, 3);
    mark(B, m, [Q[0].x, Q[0].y], "A'", 'gold', -12, 12);
    length(`$${(Math.hypot(u.x, u.y) / .9).toFixed(2)}$`);
    angle(`$${(Math.acos(Math.max(-1, Math.min(1, dot))) * 180 / Math.PI).toFixed(1)}^\\circ$`);
    cI(properties[st.lv]);
    select(st.lv);
  };

  B.hintM('射影 ⊃ 仿射 ⊃ 相似 ⊃ 欧氏：从射影出发，逐层加上平行、角度、长度');
  B.render();
  return B;
}
