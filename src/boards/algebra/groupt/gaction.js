import { V, mk } from '../../../lib/board.js';
import { PairedPlotBoard, label, math, presets } from '../algebra-board.js';

const ELS = [
  { n: 'e', m: [0, 1, 2, 3] }, { n: 'r', m: [1, 2, 3, 0] }, { n: 'r^2', m: [2, 3, 0, 1] }, { n: 'r^3', m: [3, 0, 1, 2] },
  { n: 's', m: [1, 0, 3, 2] }, { n: 'sr', m: [0, 3, 2, 1] }, { n: 'sr^2', m: [3, 2, 1, 0] }, { n: 'sr^3', m: [2, 1, 0, 3] },
];
const bitsOf = k => [3, 2, 1, 0].map(i => (k >> i) & 1);
const IDX = c => c.reduce((a, b) => a * 2 + b, 0);
const apply = (c, m) => { const d = [0, 0, 0, 0]; for (let i = 0; i < 4; i++) d[m[i]] = c[i]; return d; };

export function createBoard(root) {
  const B = new PairedPlotBoard(root);
  let c = bitsOf(10), last = -1;
  const select = presets(B, ELS.map(e => math(e.n)), i => {
    last = i;
    c = apply(c, ELS[i].m);
    slider.sync(IDX(c));
  });
  const slider = B.slider('着色编号', 0, 15, 1, IDX(c), v => { c = bitsOf(v); last = -1; B.render(); }, 'c');
  const orbit = B.readout('轨道大小', 'gold'), stabilizer = B.readout('稳定子阶', 'mint'), number = B.readout('着色编号', 'blue');
  const rule = B.sideFormula('轨道与稳定子');
  B.setLegend([['mint', '取值 $1$', 'point'], ['guide', '取值 $0$', 'ring'], ['gold', '同一轨道'], ['blue', '当前着色']]);
  function square(cx, cy, r, bits, big) {
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    mk('rect', { x: cx - r, y: cy - r, width: 2 * r, height: 2 * r, fill: 'none', stroke: B.diagramColors.guide, 'stroke-width': big ? 2 : 1 }, B.dyn);
    corners.forEach(([dx, dy], i) => {
      const p = V(cx + dx * r, cy + dy * r);
      mk('circle', { cx: p.x, cy: p.y, r: big ? 7 : 3.4, fill: bits[i] ? B.diagramColors.mint : B.diagramColors.paper,
        stroke: bits[i] ? B.diagramColors.mint : B.diagramColors.guide, 'stroke-width': big ? 2 : 1.1 }, B.dyn);
      if (big) label(B, V(p.x + dx * 17, p.y + dy * 12), i, bits[i] ? 'mint' : 'guide');
    });
  }
  B.renderFn = () => {
    const k = IDX(c), images = ELS.map(e => IDX(apply(c, e.m)));
    const members = new Set(images), fixed = images.filter(v => v === k).length;
    square(188, 169, 97, c, true);
    for (let j = 0; j < 16; j++) {
      const x = 408 + j % 4 * 73, y = 24 + Math.floor(j / 4) * 73;
      const tone = j === k ? 'blue' : members.has(j) ? 'gold' : 'guide';
      mk('rect', { x, y, width: 65, height: 65, rx: 7, fill: B.wash(tone, members.has(j) ? .13 : .035),
        stroke: B.wash(tone, members.has(j) ? 1 : .30), 'stroke-width': members.has(j) ? 2 : 1 }, B.dyn);
      square(x + 32.5, y + 32.5, 14, bitsOf(j), false);
    }
    select(last);
    B.plotTitles('当前着色与顶点编号', '全部十六种着色');
    number(math(k));
    orbit(math(members.size));
    stabilizer(math(fixed));
    rule(`$|\\mathrm{Orb}(c)|\\,|\\mathrm{Stab}(c)|=${members.size}\\times ${fixed}=8$`);
  };
  B.hintM('点击群元素可连续作用于当前着色。改变着色编号，可比较不同轨道。');
  B.render();
  return B;
}
