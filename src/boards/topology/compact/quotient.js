import { V, mk, TAU } from '../../../lib/board.js';
import { PairedPlotBoard } from '../../grouped-chapter-board.js';
import { modelButtons } from '../topology-board.js';

const models = [['torus', '① 环面'], ['klein', '② 克莱因瓶'], ['mob', '③ 莫比乌斯带']];

function surface(mode, u, v) {
  const c = Math.cos, s = Math.sin;
  let radius, z;
  if (mode === 'mob') {
    radius = 1.5 + .55 * v * c(u / 2);
    z = .55 * v * s(u / 2);
  } else if (mode === 'torus') {
    radius = 1.4 + .57 * c(v);
    z = .57 * s(v);
  } else {
    radius = 1.6 + .61 * (c(u / 2) * s(v) - s(u / 2) * s(2 * v));
    z = .61 * (s(u / 2) * s(v) + c(u / 2) * s(2 * v));
  }
  const x = radius * c(u), y = radius * s(u), scale = mode === 'klein' ? 55 : 68;
  return V(552 + scale * x, 164 + scale * (.50 * y - .87 * z));
}

export function createBoard(root) {
  const B = new PairedPlotBoard(root);
  let mode = 'torus';
  const pairs = B.readout('粘合边对数', 'blue'), boundary = B.readout('边界分支数', 'orange');
  const orient = B.readout('定向性', 'mint'), rule = B.sideFormula('边的识别'), judge = B.chipM('判读');
  B.renderFn = () => {
    const mob = mode === 'mob', klein = mode === 'klein', col = klein ? '#c084fc' : mob ? '#67e8f9' : '#5cadff';
    const side = 194, x = 91, y = 66;
    mk('rect', { x, y, width: side, height: side, fill: '#5cadff', 'fill-opacity': .07, stroke: 'none' }, B.dyn);
    const edge = (a, b, color) => B.arrow(a, b, { stroke: color, head: 11, wide: 5, 'stroke-width': 2.4 });
    edge(V(x, y), V(x + side, y), '#5cadff');
    edge(V(x + (mob ? side : 0), y + side), V(x + (mob ? 0 : side), y + side), '#5cadff');
    for (const xx of [x, x + side]) {
      if (mob) B.seg(V(xx, y), V(xx, y + side), { stroke: '#93a1b5', 'stroke-width': 2, 'stroke-dasharray': '4 5' });
      else {
        const reverse = klein && xx !== x;
        edge(V(xx, y + (reverse ? 0 : side)), V(xx, y + (reverse ? side : 0)), '#ff9e4a');
      }
    }
    const v0 = mob ? -1 : 0, v1 = mob ? 1 : TAU;
    function mesh(point, count, major) {
      const points = Array.from({ length: count + 1 }, (_, i) => {
        const p = point(i / count);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      });
      mk('polyline', { points: points.join(' '), fill: 'none', stroke: col, 'stroke-width': major ? 2.1 : 1,
        'stroke-opacity': major ? .95 : .44 }, B.dyn);
    }
    const levels = mob ? 4 : 12;
    for (let j = 0; j <= levels - Number(!mob); j++) {
      const v = v0 + (v1 - v0) * j / levels;
      mesh(t => surface(mode, TAU * t, v), 100, j === 0 || (mob && j === levels));
    }
    for (let i = 0; i < 20; i++) mesh(t => surface(mode, TAU * i / 20, v0 + t * (v1 - v0)), 38, false);
    B.plotTitles('正方形的粘边方向', models.find(([key]) => key === mode)[1].slice(2) + '的空间示意');
    B.setLegend(mob ? [['blue', '反向配对的边'], ['guide', '自由边', 'dashed']]
      : [['blue', '第一对边'], ['orange', '第二对边']]);
    pairs(mob ? '$1$' : '$2$'); boundary(mob ? '$1$' : '$0$');
    orient(mode === 'torus' ? '可定向' : '不可定向');
    rule(mob ? '上下边反向识别，两条自由边首尾接成一个边界圈' : klein ? '上下边同向识别，左右边反向识别' : '上下边同向识别，左右边也同向识别');
    judge(klein ? '三维示意中的自交处对应曲面上的不同点' : mob ? '沿带绕行一周，横向方向翻转' : '沿两个方向绕行，都能回到同一点并保持定向');
  };
  modelButtons(B, models, key => { mode = key; });
  B.hintM('配对同色边时，让箭头的起点对起点、终点对终点。');
  B.render();
  return B;
}
