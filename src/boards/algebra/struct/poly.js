import { V } from '../../../lib/board.js';
import { AlgebraBoard, presets } from '../algebra-board.js';

const f = x => (x + 2) * (x - 1) ** 2;
export function createBoard(root) {
  const B = new AlgebraBoard(root);
  let a = .4;
  const rem = B.readout('余式 $p(a)$', 'gold'), quotient = B.sideFormula('商多项式'), verdict = B.chipM('整除判定');
  B.setLegend([['blue', '$p(x)$'], ['gold', '当前函数值', 'point'], ['violet', '实根', 'point']]);
  B.renderFn = () => {
    const r = f(a), c = a * a - 3;
    const m = B.mapFit(-2.95, 2.85, Math.min(-2, r - 1), Math.max(5, r + 1), [22, 15, 460, 284], 12);
    B.grid({ ...m, sx: 1, sy: 1, lx: 1, ly: 2 });
    B.plot(f, m, { anchors: [-2, 1, a], stroke: B.diagramColors.blue, 'stroke-width': 2.4 });
    B.seg(V(m.px(a), m.py(0)), V(m.px(a), m.py(r)), { stroke: B.diagramColors.gold, 'stroke-dasharray': '4 4' });
    for (const root of [-2, 1]) if (Math.abs(a - root) > 1e-9) B.dot(V(m.px(root), m.py(0)), 5, { fill: B.diagramColors.violet });
    B.dot(V(m.px(a), m.py(r)), 5, { fill: B.diagramColors.gold });
    select([-2, 1].findIndex(x => Math.abs(a - x) < 1e-9));
    rem(`$${Number(r.toFixed(3))}$`);
    quotient(`$x^2${a < 0 ? '-' : '+'}${Math.abs(a).toFixed(1)}x${c < 0 ? '-' : '+'}${Math.abs(c).toFixed(2)}$`);
    verdict(Math.abs(r) < 1e-10 ? '$p(a)=0$，除式整除多项式' : '$p(a)\\ne0$，除式不能整除多项式');
  };
  const slider = B.slider('除数参数 a', -2.6, 2.4, .1, a, v => { a = v; B.render(); }, 'a');
  const select = presets(B, ['单根 $-2$', '二重根 $1$'], i => {
    a = [-2, 1][i];
    slider.sync(a);
  });
  B.hintM('在 $-2$ 附近曲线穿过横轴，在二重根 $1$ 处曲线与横轴相切。');
  B.render();
  return B;
}
