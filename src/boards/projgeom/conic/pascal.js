import { mk } from '../../../lib/board.js';
import { atInfinity, contact, cross3, dot3, infinityLine, unitChord, unitPolar } from '../../../lib/projective/homogeneous.js';
import { GeometryBoard, line, mark, finite, inside, screen, presets } from '../geometry-board.js';

const initial = [200, 110, 145, 250, 325, 80];
const symmetric = [20, 80, 140, 200, 260, 320];

export function createBoard(root) {
  const B = new GeometryBoard(root);
  B.values.classList.add('vertical-readings');
  const world = B.plane(-2.6, 2.6, -1.55, 1.55);
  const m = { ...world, px: x => world.px(1.42 * x), X0: world.X0 / 1.42, X1: world.X1 / 1.42 };
  const angles = [...initial];
  let dual = false;
  const relation = B.sideFormula('关联构造'), status = B.chipM('判读'), visible = B.readout('视窗内的构造点', 'gold');
  B.renderFn = () => {
    select(configurations.findIndex(values => values.every((v, i) => v === angles[i])));
    const t = angles.map(a => a * Math.PI / 180), p = t.map(contact);
    const chords = t.map((a, i) => unitChord(a, t[(i + 1) % 6]));
    const vertices = chords.map(unitPolar);
    const joins = chords.slice(0, 3).map((e, i) => cross3(e, chords[i + 3]));
    const axis = cross3(joins[0], joins[1]) || cross3(joins[1], joins[2]) || cross3(joins[2], joins[0]);
    const valid = axis && joins.every(q => q && Math.abs(dot3(q, axis)) < 1e-8);
    const col = B.diagramColors;
    mk('ellipse', { cx: m.px(0), cy: m.py(0), rx: world.s * 1.42, ry: world.s,
      fill: B.wash('mint', .045), stroke: col.mint, 'stroke-width': 1.7 }, B.dyn);
    const colors = ['blue', 'violet', 'orange'];
    if (dual) {
      p.forEach(q => line(B, m, unitPolar(q), 'guide', 1.2));
      joins.forEach((q, i) => { if (q) line(B, m, unitPolar(q), colors[i], 2); });
      vertices.forEach((q, i) => mark(B, m, finite(q), 'A_' + (i + 1), 'guide', 10, i % 2 ? 12 : -10, 3));
      const center = axis && unitPolar(axis);
      mark(B, m, finite(center), 'S', 'gold');
      visible(`$${Number(!!inside(m, finite(center)))}/1$`);
      relation('$A_1A_4,$ $A_2A_5,$ $A_3A_6$');
      status(!valid ? '构造退化，调整六个切点' : atInfinity(center) ? '三线交于同一无穷远点' : inside(m, finite(center)) ? '三条对角线交于点 $S$' : '共点 $S$ 在视窗外');
    } else {
      chords.forEach((e, i) => {
        line(B, m, e, colors[i % 3], 1.1, true);
        B.seg(screen(m, p[i]), screen(m, p[(i + 1) % 6]), { stroke: col[colors[i % 3]], 'stroke-width': 2.1 });
      });
      line(B, m, axis, 'gold', 2.1);
      p.forEach((q, i) => mark(B, m, q, 'P_' + (i + 1), 'mint', q[0] < 0 ? -12 : 12, q[1] < 0 ? 11 : -11, 3));
      joins.forEach((q, i) => mark(B, m, finite(q), 'XYZ'[i], 'gold'));
      visible(`$${joins.filter(q => inside(m, finite(q))).length}/3$`);
      relation('$X,Y,Z\\in p$');
      const far = joins.filter(atInfinity).length;
      status(!valid ? '构造退化，调整六个顶点' : infinityLine(axis) ? '三组对边平行，帕斯卡线为无穷远线' :
        far ? '帕斯卡线上有无穷远交点' : '三个对边交点共线');
    }
    B.setLegend([['mint', '固定椭圆'], ...colors.map((tone, i) => [tone, dual ? '对角线 $' + (i + 1) + '$' : '对边组 $' + (i + 1) + '$']),
      ['gold', dual ? '布里安雄点' : '帕斯卡线与交点']]);
  };
  B.toggleBtn('布里安雄对偶', false, on => { dual = on; B.render(); });
  const sliders = angles.map((v, i) => B.slider('角 ' + (i + 1), 0, 355, 5, v, val => { angles[i] = val; B.render(); }));
  const configurations = [initial, symmetric];
  const select = presets(B, ['交叉六边形', '均匀排布'], index => {
    configurations[index].forEach((v, i) => {
      angles[i] = v;
      sliders[i].sync(v);
    });
  });
  B.hintM('两种构图共用六个参数。选择均匀排布，比较无穷远的帕斯卡线和位于椭圆中心的布里安雄点。');
  B.render();
  return B;
}
