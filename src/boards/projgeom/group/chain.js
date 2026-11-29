import { GeometryBoard, line, mark, screen } from '../geometry-board.js';

export function createBoard(root) {
  const B = new GeometryBoard(root);
  B.values.classList.add('vertical-readings');
  let h = 1.35;
  const m = B.plane(-1.6, 1.6, -1.55, 1.65);
  const height = B.readout('高度 $h$', 'red'), count = B.readout('实交点数', 'gold');
  const rule = B.sideFormula('代入单位圆'), verdict = B.chipM('仿射类型');
  B.setLegend([['mint', '固定圆锥曲线'], ['red', '选作无穷远线'], ['gold', '实交点', 'point']]);
  B.renderFn = () => {
    B.grid({ ...m, labs: false });
    B.dot(screen(m, [0, 0]), m.s, { fill: 'none', stroke: B.diagramColors.mint, 'stroke-width': 2.1 });
    line(B, m, [0, 1, -h], 'red', 2);
    const disc = 1 - h * h, n = Math.abs(disc) < 1e-9 ? 1 : disc > 0 ? 2 : 0;
    if (n === 2) for (const sign of [-1, 1]) mark(B, m, [sign * Math.sqrt(disc), h], '', 'gold');
    if (n === 1) mark(B, m, [0, h], 'T', 'gold');
    height(`$${h.toFixed(2)}$`);
    count(`$${n}$`);
    rule(`$x^2=1-h^2$ $=${Number(disc.toFixed(3))}$`);
    verdict(['椭圆 · 相离', '抛物线 · 相切', '双曲线 · 相交'][n]);
  };
  B.slider('高度 h', -1.4, 1.5, .05, h, v => { h = v; B.render(); });
  B.hintM('移动直线，在 $h=1$ 或 $h=-1$ 处观察两个交点如何合成一个切点。');
  B.render();
  return B;
}
