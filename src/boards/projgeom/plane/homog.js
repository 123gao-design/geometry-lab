import { GeometryBoard, line, mark, screen } from '../geometry-board.js';

export function createBoard(root) {
  const B = new GeometryBoard(root), m = B.plane(-2.8, 2.8, -2.35, 2.35);
  const st = { inf: false, x: 1.2, y: .9, lam: 1, th: 35 };
  const rule = B.sideFormula('同一射影点'), coords = B.readout('齐次代表', 'gold'), affine = B.readout('仿射坐标', 'blue');
  B.values.classList.add('vertical-readings');
  B.renderFn = () => {
    B.grid({ ...m, lx: 1, ly: 1 });
    const th = st.th * Math.PI / 180, u = Math.cos(th), v = Math.sin(th);
    if (st.inf) {
      for (const off of [-.72, .72]) line(B, m, [-v, u, off], 'blue', 2);
      B.arrow(screen(m, [-u, -v]), screen(m, [1.6 * u, 1.6 * v]), { stroke: B.diagramColors.gold, 'stroke-width': 2 });
      rule('$[u:v:0]\\sim[\\lambda u:\\lambda v:0]$');
      affine('无穷远点');
    } else {
      for (const p of [[st.x, 0], [0, st.y]]) B.seg(screen(m, [st.x, st.y]), screen(m, p),
        { stroke: B.diagramColors.guide, 'stroke-dasharray': '4 4' });
      mark(B, m, [st.x, st.y], 'P', 'gold');
      rule('$[x:y:1]\\sim[\\lambda x:\\lambda y:\\lambda]$');
      affine(`$(${st.x.toFixed(1)},${st.y.toFixed(1)})$`);
    }
    const rep = st.inf ? [u, v, 0] : [st.x, st.y, 1];
    coords('$[' + rep.map(n => Number((n * st.lam).toFixed(2))).join(':') + ']$');
    B.setLegend(st.inf ? [['blue', '平行线族'], ['gold', '公共方向']] :
      [['gold', '仿射点 $P$', 'point'], ['guide', '坐标投影', 'dashed']]);
  };
  B.toggleBtn('落到无穷远', false, on => { st.inf = on; B.render(); });
  for (const [key, label, lo, hi, step] of [['x', '横坐标', -2.5, 2.5, .1], ['y', '纵坐标', -2, 2, .1],
    ['lam', '倍数 λ', .5, 2, .1], ['th', '方向 θ', 5, 175, 5]]) {
    B.slider(label, lo, hi, step, st[key], n => { st[key] = n; B.render(); });
  }
  B.hintM('改变倍数，观察点的位置。切到无穷远后，转动箭头可改变平行线族的公共方向。');
  B.render();
  return B;
}
