import { V, mk, fmt } from '../../../lib/board.js';
import { createConicLab } from '../../../lib/conic-diagram.js';
import { drawLine } from '../../../lib/projective/diagram.js';
import { cross3, projectiveCrossRatio } from '../../../lib/projective/homogeneous.js';

const models = [
  {
    name: '椭圆', equation: '\\frac{x^2}{9}+\\frac{y^2}{4}=1',
    point: t => [3 * Math.cos(t), 2 * Math.sin(t), 1],
    polar: ([x, y]) => [x / 9, y / 4, -1],
    // 这个弧段跨过 π，用连续的参数分支反求角度。
    parameter: (x, y) => (Math.atan2(y / 2, x / 3) + 2 * Math.PI) % (2 * Math.PI),
    fixed: [-1.39, -.27, .76], start: 3.06, range: [2.82, 3.28], view: [-5.1, 10.6, -5.6, 4.25],
  },
  {
    name: '双曲线', equation: '\\frac{x^2}{9}-\\frac{y^2}{4}=1',
    point: t => [3 / Math.cos(t), 2 * Math.tan(t), 1],
    polar: ([x, y]) => [x / 9, -y / 4, -1],
    parameter: (_x, y) => Math.PI + Math.atan(y / 2),
    fixed: [3.47, -1.1, .6], start: 2.41, range: [2.23, 2.53], view: [-20, 7.7, -4.8, 10.5],
  },
  {
    name: '抛物线', equation: 'x^2=4y',
    polar: ([x, y]) => [x, -2, -2 * y],
    point: t => [2 * t, t * t, 1], parameter: x => x / 2,
    fixed: [-2, -1.6, .9], start: 1.9, range: [1.68, 2.12], view: [-10.5, 6.45, -3.45, 5.3],
  },
];

// 同一组内的两条直线相交于一个对角点。预设弧段避开平行和重合，保持视野固定。
const pairs = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
const affine = ([x, y, w]) => [x / w, y / w];

// D 运动时，P、Q、R 分别留在 AB、AC、BC 上。
const tracks = [
  { ends: [0, 1], other: 2, line: 'AB', polar: 'QR', tone: 'green' },
  { ends: [0, 2], other: 1, line: 'AC', polar: 'PR', tone: 'pink' },
  { ends: [1, 2], other: 0, line: 'BC', polar: 'PQ', tone: 'violet' },
];

export function createBoard(root) {
  const W = 720, H = 424;
  const B = createConicLab(root, W, H, '坐标系中的完全四边形与自配极三角形');
  let mode = 0, t = models[0].start, selected = 1;
  let dragPoint, dragPoles = [], paths = [];
  const frame = model => B.isoFit(...model.view, [16, 12, W - 32, H - 24], 15);
  const buttons = models.map((model, i) => B.btn(model.name, () => {
    mode = i; t = model.start; selected = 1; B.render();
  }));
  B.btn('核对下一条极线', () => { selected = (selected + 1) % 3; B.render(); });
  const curve = B.readout('固定曲线'), ratio = B.readout('数值核验');
  const position = B.chipM('动点坐标'), invariant = B.chipM('配极关系');
  B.chipRow.classList.add('paired-notes');

  B.renderFn = () => {
    const model = models[mode], m = frame(model), ink = B.diagramColors;
    buttons.forEach((btn, i) => {
      btn.classList.toggle('on', mode === i);
      btn.setAttribute('aria-pressed', String(mode === i));
    });
    const track = tracks[selected], name = 'PQR'[selected];
    B.setLegend([['mint', '固定曲线'], ['blue', '边线'], ['orange', '对角线', 'dashed'],
      ['gold', '动点 $D$', 'point'], ...tracks.map(({tone, polar, line}, i) =>
        [tone, '$' + 'PQR'[i] + '$ 的极线 $' + polar + '$ 过 $T_{' + line + '}$']),
      ['guide', '当前组的两条参考极线', 'dashed']]);
    B.grid({ ...m, sx: 2, sy: 2, lx: 4, ly: 2 });
    const screen = ([x, y]) => V(m.px(x), m.py(y));
    const points = [...model.fixed, t].map(model.point);
    const lines = pairs.map(pair => pair.map(([a, b]) => cross3(points[a], points[b])));
    const poles = lines.map(([l, n]) => cross3(l, n));
    const corners = points.map(screen), triangle = poles.map(p => screen(affine(p)));
    dragPoles = triangle;
    const fill = triangle.map(p => p.x + ',' + p.y).join(' ');
    mk('polygon', { points: fill, fill: ink.violet, 'fill-opacity': .10, stroke: 'none' }, B.dyn);

    const style = { fill: 'none', stroke: ink.mint, 'stroke-width': 2.1 };
    if (mode === 0) {
      mk('ellipse', { cx: m.px(0), cy: m.py(0), rx: 3 * m.s, ry: 2 * m.s, ...style }, B.dyn);
    } else if (mode === 1) {
      for (const sign of [-1, 1]) {
        const samples = [];
        for (let py = 14; py <= H - 14; py += 2) {
          const y = (m.py(0) - py) / m.s;
          samples.push(m.px(sign * 3 * Math.hypot(1, y / 2)) + ',' + py);
        }
        mk('polyline', { points: samples.join(' '), ...style }, B.dyn);
      }
    } else {
      B.plot(x => x * x / 4, m, { stroke: ink.mint, 'stroke-width': 2.1 });
    }

    curve('$' + model.equation + '$');
    const side = cross3(poles[1], poles[2]);
    paths = tracks.map(({ends, other}) => {
      const [a, b] = ends.map(i => points[i]);
      const chord = cross3(a, b);
      const pivot = affine(cross3(model.polar(a), model.polar(b)));
      const poleAt = u => affine(cross3(chord, cross3(points[other], model.point(u))));
      return { chord, pivot, poleAt, limits: model.range.map(poleAt) };
    });
    const current = paths[selected];
    const axes = { cx: m.px(0), cy: m.py(0), a: m.s, b: m.s };
    drawLine(B, axes, current.chord, { stroke: ink.guide, 'stroke-width': 1, opacity: .58 });
    for (const pole of current.limits) {
      drawLine(B, axes, model.polar(pole), { stroke: ink.guide, 'stroke-width': 1.25, 'stroke-dasharray': '4 6', opacity: .65 });
    }
    // Draw complete polars: a fixed pole can lie beyond the opposite side segment.
    poles.forEach((pole, i) => drawLine(B, axes, model.polar(affine(pole)), {
      stroke: ink[tracks[i].tone], 'stroke-width': i === selected ? 1.9 : 1.4, opacity: i === selected ? 1 : .8,
    }));
    dragPoint = corners[3];
    const S = cross3(side, lines[0][0]);
    // 连接曲线上四点，延长每条边到它真正的交点。四条边线与两条对角线分色。
    pairs.forEach((pair, i) => {
      const diagonal = i === 1, color = diagonal ? ink.orange : ink.blue;
      for (const [a, b] of pair) {
        const u = corners[a], v = corners[b], pole = triangle[i];
        const near = Math.hypot(pole.x - u.x, pole.y - u.y) < Math.hypot(pole.x - v.x, pole.y - v.y) ? u : v;
        B.seg(near, pole, { stroke: color, 'stroke-width': 1.25, 'stroke-dasharray': '4 4' });
        B.seg(u, v, { stroke: color, 'stroke-width': diagonal ? 1.8 : 2, 'stroke-dasharray': diagonal ? '7 3' : 'none' });
      }
    });
    for (let i = 0; i < 3; i++) {
      B.seg(triangle[(i + 1) % 3], triangle[(i + 2) % 3], {
        stroke: ink[tracks[i].tone], 'stroke-width': i === selected ? 3.6 : 2.3,
      });
    }
    const notes = [];
    const dot = (p, name, color, dx, dy, radius) => {
      B.dot(p, radius, { fill: color });
      notes.push({p, name, color, dx, dy});
    };
    tracks.forEach(({line, tone}, i) => {
      const p = screen(paths[i].pivot), color = ink[tone];
      B.dot(p, 7.2, { fill: 'none', stroke: color, 'stroke-width': 1.2 });
      dot(p, 'T_{' + line + '}', color, i === 2 ? -22 : 22, i === 2 ? 13 : -12, 5);
    });
    const cornerOffsets = [[-12, 13], [15, mode === 1 ? -10 : 13], [15, mode === 2 ? 10 : -12]];
    corners.slice(0, 3).forEach((p, i) => dot(p, 'ABC'[i], ink.blue, ...cornerOffsets[i], 3.6));
    const poleOffsets = [mode === 2 ? [-17, 1] : [13, -11], mode === 1 ? [10, 17] : [-15, 12], [13, -11]];
    triangle.forEach((p, i) => dot(p, 'PQR'[i], ink[tracks[i].tone], ...poleOffsets[i], i === selected ? 5.5 : 4.4));
    dot(screen(affine(S)), 'S', ink.green, mode === 1 ? -12 : 0, mode === 1 ? -12 : 16, 3.3);
    notes.push({ p:dragPoint, name:'D', color:ink.gold, dx:-12, dy:-11 });
    const placed = [];
    for (const {p, name, color, dx, dy} of notes) {
      const candidates = [[dx,dy],[-dx,-dy],[dx,-dy],[-dx,dy],[0,22],[0,-22],[26,0],[-26,0],[26,20],[-26,-20]];
      const options = candidates.map(([x,y]) => V(Math.max(21, Math.min(W-21,p.x+x)), Math.max(14,Math.min(H-14,p.y+y))));
      const spot = options.find(q =>
        notes.every(n => Math.abs(n.p.x-q.x)>16 || Math.abs(n.p.y-q.y)>10) &&
        placed.every(n => Math.abs(n.x-q.x)>32 || Math.abs(n.y-q.y)>17)) ?? options[0];
      placed.push(spot);
      B.tex(spot, '$' + name + '$', { anchor:'mid', size:15, w:40, color, bold:true });
    }

    const dim = Math.abs(points[1][0] - points[0][0]) > Math.abs(points[1][1] - points[0][1]) ? 0 : 1;
    const cr = projectiveCrossRatio(...[points[0], points[1], poles[0], S].map(p => [p[dim], p[2]]));
    ratio('$(A,B;P,S)=' + fmt(cr, 3) + '$');
    const [x, y] = affine(poles[selected]);
    position('$' + name + '=(' + fmt(x, 2) + ',' + fmt(y, 2) + ')$，沿 $' + track.line + '$ 移动');
    invariant('极线 $' + track.polar + '$ 恒过 $T_{' + track.line + '}=(' + fmt(current.pivot[0], 2) + ',' + fmt(current.pivot[1], 2) + ')$');
  };
  B.handle({
    get: () => dragPoint ?? V(W / 2, H / 2),
    set: p => {
      const model = models[mode], m = frame(model);
      const angle = model.parameter((p.x - m.px(0)) / m.s, (m.py(0) - p.y) / m.s);
      t = Math.min(model.range[1], Math.max(model.range[0], angle));
    },
    label: 'D', showLabel: false, color: 'var(--pj-gold)',
  });
  tracks.forEach((track, i) => B.handle({
    get: () => dragPoles[i] ?? V(W / 2, H / 2),
    set: p => {
      // 直接拖极点时，反求弧段上的 D。三个预设中极点在这段直线上的有向位置均单调。
      const model = models[mode], m = frame(model);
      selected = i;
      const { limits, poleAt } = paths[i];
      const [start, end] = limits, dx = end[0] - start[0], dy = end[1] - start[1];
      const along = ([x, y]) => (x - start[0]) * dx + (y - start[1]) * dy;
      const target = along([(p.x - m.px(0)) / m.s, (m.py(0) - p.y) / m.s]);
      let [lo, hi] = model.range;
      for (let i = 0; i < 32; i++) {
        const mid = (lo + hi) / 2;
        if (along(poleAt(mid)) < target) lo = mid; else hi = mid;
      }
      t = (lo + hi) / 2;
    },
    label: '沿 ' + track.line + ' 移动极点 ' + 'PQR'[i], showLabel: false, color: 'var(--pj-' + track.tone + ')',
  }));
  B.render();
  return B;
}
