import { V, mk } from '../../../lib/board.js';
import { GeometryBoard, presets, mark } from '../geometry-board.js';

/* 变换群机：正方形的对称群 D4 有 8 个元素 —— 4 个旋转、4 个反射。
   拿一个不对称的字母 F 做被试，逐个施加群元素，看它落到哪、转了多少、逆元是谁。 */
const F0 = [[0, 0], [.16, 0], [.16, .42], [.5, .42], [.5, .58], [.16, .58], [.16, .84], [.62, .84], [.62, 1], [0, 1]]
  .map(([x, y]) => V(1.65 * (x - .31), 1.65 * (y - .5)));
const NAMES = ['e', 'r', 'r^2', 'r^3', 's', 'sr', 'sr^2', 'sr^3'];

export function createBoard(root) {
  const B = new GeometryBoard(root);
  B.values.classList.add('vertical-readings');
  const st = { a: 0, k: 0 };
  const cE = B.readout('元素', 'blue');
  const cO = B.readout('阶', 'gold');
  const cI = B.readout('逆元', 'violet');

  const rule = B.sideFormula('作用次序');
  const select = presets(B, NAMES.map(n => '$' + n + '$'), i => {
    st.a = Number(i >= 4);
    st.k = i % 4;
  });
  B.setLegend([['guide', '原字形', 'dashed'], ['blue', '变换后的字形'], ['gold', '笔端的像', 'point']]);

  const apply = p => {
    let x = p.x, y = p.y;
    for (let i = 0; i < st.k; i++) { const t = x; x = -y; y = t; }
    if (st.a) y = -y;
    return V(x, y);
  };

  B.renderFn = () => {
    const m = B.plane(-1.07, 1.07, -1.07, 1.07);
    mk('rect', { x: m.px(-1), y: m.py(1), width: 2 * m.s, height: 2 * m.s, fill: 'none', stroke: B.diagramColors.guide, 'stroke-width': 1.4, 'stroke-dasharray': '6 5' }, B.dyn);
    mk('polygon', { points: F0.map(p => `${m.px(p.x)},${m.py(p.y)}`).join(' '), fill: B.wash('guide', .08), stroke: B.diagramColors.guide, 'stroke-dasharray': '5 4', 'stroke-width': 1.2 }, B.dyn);
    const Q = F0.map(apply);
    mk('polygon', { points: Q.map(p => `${m.px(p.x)},${m.py(p.y)}`).join(' '), fill: B.wash('blue', .22), stroke: B.diagramColors.blue, 'stroke-width': 2 }, B.dyn);
    const name = NAMES[st.a * 4 + st.k];
    const order = st.a ? 2 : (st.k === 0 ? 1 : st.k === 2 ? 2 : 4);
    const inv = st.a ? name : NAMES[(4 - st.k) % 4];
    mark(B, m, [Q[8].x, Q[8].y], '', 'gold');
    select(st.a * 4 + st.k);
    rule(st.a ? `先转 $${st.k * 90}^\\circ$，再沿水平轴反射` : `逆时针旋转 $${st.k * 90}^\\circ$`);
    cE(`$${name}$`);
    cO(`$${order}$`);
    cI(`$${inv}$`);
  };

  B.hintM('八个变换对复合封闭、有幺元与逆元 —— 这就是一个群');
  B.render();
  return B;
}
