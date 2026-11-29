import { mk } from '../../../lib/board.js';
import { GeometryBoard, line, mark, presets } from '../geometry-board.js';

export function createBoard(root) {
  const B = new GeometryBoard(root), m = B.plane(-2.8, 2.8, -1.85, 1.85);
  B.values.classList.remove('short-calculus-readings');
  let kind = 0, a = 1.4;
  const names = ['椭圆', '双曲线', '抛物线'];
  const select = presets(B, names, i => { kind = i; });
  const equation = B.sideFormula('仿射方程'), ideal = B.sideFormula('令 $z=0$'), count = B.readout('实无穷远点数', 'gold');
  B.renderFn = () => {
    const col = B.diagramColors, val = a.toFixed(1);
    B.grid({ ...m, labs: false });
    select(kind);
    B.setLegend([['blue', names[kind]], ['gold', '顶点', 'point'], ...(kind === 1 ? [['violet', '渐近线', 'dashed']] : [])]);
    if (kind === 0) {
      mk('ellipse', { cx: m.px(0), cy: m.py(0), rx: m.s * a, ry: 1.1 * m.s,
        fill: B.wash('blue', .07), stroke: col.blue, 'stroke-width': 2.2 }, B.dyn);
      for (const s of [-1, 1]) {
        mark(B, m, [s * a, 0], '', 'gold', 0, 0, 4);
        mark(B, m, [0, s * 1.1], '', 'gold', 0, 0, 4);
      }
      equation(`$x^2/${val}^2+y^2/1.1^2=1$`);
      ideal('$x^2/a^2+y^2/b^2=0$');
    } else {
      for (const s of [-1, 1]) {
        if (kind === 1) {
          line(B, m, [1, s * a, 0], 'violet', 1.25, true);
          mark(B, m, [s * a, 0], '', 'gold');
        }
        const start = kind === 1 ? a : 0;
        const fn = x => kind === 1 ? s * Math.sqrt(Math.max(0, (x / a) ** 2 - 1)) : s * Math.sqrt(2 * a * x);
        const attrs = { stroke: col.blue, 'stroke-width': 2.1, anchors: [start] };
        B.plot(fn, m, { ...attrs, x0: start, x1: m.X1 });
        if (kind === 1) B.plot(x => fn(-x), m, { ...attrs, x0: m.X0, x1: -a, anchors: [-a] });
      }
      if (kind === 2) mark(B, m, [0, 0], '', 'gold');
      equation(kind === 1 ? `$x^2/${val}^2-y^2=1$` : `$y^2=${(2 * a).toFixed(1)}x$`);
      ideal(kind === 1 ? '$[a:1:0],\\;[-a:1:0]$' : '$y^2=0\\;\\Rightarrow\\;[1:0:0]$');
    }
    count(['$0$', '$2$', '$1$（二重）'][kind]);
  };
  B.slider('开口参数', .8, 2.2, .1, a, v => { a = v; B.render(); });
  B.hintM('固定无穷远线后，把曲线方程齐次化并令 $z=0$，即可读出它的仿射类型。');
  B.render();
  return B;
}
