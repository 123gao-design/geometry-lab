import { GeometryBoard, line, mark, screen } from '../geometry-board.js';

export function createBoard(root) {
  const B = new GeometryBoard(root), m = B.plane(-2.2, 2.2, -2.2, 2.2);
  B.values.classList.add('vertical-readings');
  let a = 1.6, b = 1.1;
  const coord = B.readout('极点 $P$', 'orange'), rule = B.sideFormula('极线方程'), pos = B.chipM('位置');
  B.setLegend([['mint', '单位圆'], ['orange', '极点 $P$', 'point'], ['gold', '极线'], ['violet', '切线', 'dashed']]);
  B.renderFn = () => {
    const r2 = a * a + b * b, col = B.diagramColors;
    B.grid({ ...m, labs: false });
    B.dot(screen(m, [0, 0]), m.s, { fill: 'none', stroke: col.mint, 'stroke-width': 2 });
    line(B, m, [a, b, -1], 'gold', 2.2);
    if (r2 > 1 + 1e-9) {
      const s = Math.sqrt(r2 - 1);
      for (const sign of [-1, 1]) {
        const t = [(a - sign * b * s) / r2, (b + sign * a * s) / r2];
        B.seg(screen(m, [a, b]), screen(m, t), { stroke: col.violet, 'stroke-dasharray': '5 4' });
        mark(B, m, t, '', 'violet');
      }
    }
    mark(B, m, [a, b], 'P', 'orange');
    coord(`$(${a.toFixed(1)},${b.toFixed(1)})$`);
    rule(r2 ? `$${a.toFixed(1)}x${b >= 0 ? '+' : ''}${b.toFixed(1)}y=1$` : '$z=0$');
    pos(r2 === 0 ? '圆心的极线是无穷远线' : Math.abs(r2 - 1) < 1e-9 ? '圆上 · 极线在此相切' : r2 > 1 ? '圆外 · 两切点确定极线' : '圆内 · 极线与圆相离');
  };
  const sx = B.slider('横坐标', -2, 2, .1, a, v => { a = v; B.render(); }, 'a');
  const sy = B.slider('纵坐标', -2, 2, .1, b, v => { b = v; B.render(); }, 'b');
  const snap = v => Math.max(-2, Math.min(2, Math.round(v * 10) / 10));
  B.handle({ get: () => screen(m, [a, b]), set: pt => {
    a = snap((pt.x - m.px(0)) / m.s);
    b = snap((m.py(0) - pt.y) / m.s);
    sx.sync(a);
    sy.sync(b);
  }, color: '#ff9e4a' });
  B.hintM('拖动极点穿过单位圆，再把它移到圆心，观察极线的位置。');
  B.render();
  return B;
}
