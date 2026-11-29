import { V, mk } from '../../../lib/board.js';
import { AlgebraBoard, edge, label, math, ring, tones } from '../algebra-board.js';

export function createBoard(root) {
  const B = new AlgebraBoard(root);
  let n = 5;
  const vertices = B.readout('顶点数 $V$', 'blue'), edges = B.readout('边数 $E$', 'violet'), faces = B.readout('面数 $F$', 'gold');
  const check = B.chipM('欧拉公式');
  B.setLegend([['blue', '多边形边界'], ['violet', '剖分对角线', 'dashed'], ['gold', '外部面 $F_0$']]);
  B.renderFn = () => {
    const pts = ring(n, 133);
    for (let i = 1; i < n - 1; i++) {
      const tri = [pts[0], pts[i], pts[i + 1]];
      mk('polygon', { points: tri.map(p => p.x + ',' + p.y).join(' '), fill: B.wash(tones[i % tones.length], .12) }, B.dyn);
      label(B, V(tri.reduce((s, p) => s + p.x, 0) / 3, tri.reduce((s, p) => s + p.y, 0) / 3), 'F_' + i, 'ink', 14);
      if (i > 1) edge(B, pts[0], pts[i], 'violet', 1.6, true);
    }
    pts.forEach((p, i) => edge(B, p, pts[(i + 1) % n]));
    const outside = ring(n, 149);
    pts.forEach((p, i) => {
      B.dot(p, i === 0 ? 5 : 3, { fill: B.diagramColors.blue });
      label(B, outside[i], i + 1, 'blue', 13);
    });
    label(B, V(419, 253), 'F_0', 'gold', 17);
    vertices(math(n));
    edges(math(2 * n - 3));
    faces(math(n - 1));
    check(`$V-E+F=${n}-${2 * n - 3}+${n - 1}=2$。内部有 $${n - 2}$ 个三角面，外部另算一面`);
  };
  B.slider('边数 n', 4, 8, 1, n, v => { n = v; B.render(); });
  B.hintM('从同一顶点引出全部对角线。边数每增加一条，面数也增加一个。');
  B.render();
  return B;
}
