import { V } from '../../../lib/board.js';
import { projectiveCrossRatio } from '../../../lib/projective/homogeneous.js';
import { GeometryBoard, presets } from '../geometry-board.js';

const transforms = [
  { name: '平移', tex: 'x+2', map: x => [x + 2, 1], range: [2, 3] },
  { name: '倒数', tex: '1/x', map: x => [1, x], range: [.8, 6] },
  { name: '分式', tex: '\\frac{2x+1}{x+2}', map: x => [2 * x + 1, x + 2], range: [.5, 1] },
];

export function createBoard(root) {
  const B = new GeometryBoard(root, 224);
  B.values.classList.add('vertical-readings');
  let mode = 0;
  const xs = [.12, .38, .62, .88], names = 'ABCD', tones = ['blue', 'mint', 'violet', 'gold'];
  const select = presets(B, transforms.map(t => t.name), i => { mode = i; });
  const u = B.readout('原像交比', 'blue'), v = B.readout('像的交比', 'gold');
  const rule = B.sideFormula('当前变换'), note = B.chipM('判读');
  B.setLegend(tones.map((tone, i) => [tone, '$' + names[i] + '$ 与其像', 'point']));
  B.renderFn = () => {
    select(mode);
    const tr = transforms[mode], p = xs.map(x => [x, 1]), q = xs.map(tr.map);
    const pos = (row, x) => {
      const [lo, hi] = row ? tr.range : [0, 1];
      return 34 + (Math.min(hi, x) - lo) / (hi - lo) * 423;
    };
    for (let i = 0; i < 4; i++) {
      B.seg(V(pos(0, xs[i]), 52), V(pos(1, q[i][0] / q[i][1]), 168), {
        stroke: B.diagramColors[tones[i]], 'stroke-opacity': .32, 'stroke-dasharray': '4 5' });
    }
    [p, q].forEach((points, row) => {
      const y = row ? 168 : 52;
      B.arrow(V(17, y), V(491, y), { stroke: B.diagramColors.guide, 'stroke-width': 1.3 });
      points.forEach(([n, w], i) => {
        const value = n / w, x = pos(row, value), outside = row && value > tr.range[1];
        const col = B.diagramColors[tones[i]], name = names[i] + (row ? "'" : '');
        if (outside) B.arrow(V(x - 6, y), V(x + 17, y), { stroke: col, 'stroke-width': 2 });
        else B.dot(V(x, y), 5, { fill: col });
        const label = w === 0 ? '\\infty' : value.toFixed(2);
        const offset = (i % 2 ? 17 : -17);
        B.tex(V(Math.max(40, Math.min(459, x)), y + offset), `$${name}=${label}$`, { size: 13, w: 90, anchor: 'mid', color: col });
      });
    });
    u(`$${projectiveCrossRatio(...p).toFixed(4)}$`);
    v(`$${projectiveCrossRatio(...q).toFixed(4)}$`);
    rule(`$x'=${tr.tex}$`);
    note(mode === 1 && xs[0] === 0 ? '原点映到无穷远，交比仍相等' : mode === 1 && 1 / xs[0] > tr.range[1] ? '右箭头表示像点在视窗外' : '同色虚线连接原像与像，两排交比相等');
  };
  const bounds = [[0, .2], [.25, .45], [.55, .75], [.8, 1]];
  xs.forEach((x, i) => B.slider(names[i] + ' 的坐标', ...bounds[i], .01, x, n => { xs[i] = n; B.render(); }));
  B.hintM('上排为原像，下排为像，各排使用线性刻度。试把 $A$ 移到原点后选择倒数。');
  B.render();
  return B;
}
