import { FractalBoard, buildKoch, polyline } from '../fractal-board.js';
import { V } from '../../../lib/board.js';

export function createBoard(root) {
  const B = new FractalBoard(root, 490, 294), st = { n: 2, snow: false };
  const rule = B.sideFormula('长度递推'), count = B.readout('本层段数', 'blue');
  const length = B.readout('本层总长', 'mint'), dim = B.readout('极限曲线维数', 'gold');
  const judge = B.chipM('判读');
  B.renderFn = () => {
    const { n, snow } = st, initial = snow ? [V(-.5, 0), V(0, Math.sqrt(3) / 2), V(.5, 0), V(-.5, 0)] : [V(0, 0), V(1, 0)];
    const pts = buildKoch(initial, n);
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    const map = B.isoFit(Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys), [0, 0, B.w, B.h], 16);
    polyline(B, pts, map, { stroke: '#5cadff', 'stroke-width': n > 2 ? 1.4 : 2.3, fill: snow ? '#5cadff' : 'none', 'fill-opacity': .12 });
    if (n) {
      const parent = pts.slice(0, 5);
      polyline(B, [parent[0], parent[4]], map, { stroke: '#93a1b5', 'stroke-dasharray': '3 3' });
      polyline(B, parent, map, { stroke: '#ffd166', 'stroke-width': 2.6 });
    }
    B.setLegend(n ? [['blue', snow ? '雪花边界' : '科赫折线'], ['gold', '一次四段替换'], ['guide', '原线段', 'dashed']] : [['blue', '初始图形']]);
    const sides = snow ? 3 : 1;
    rule(`$L_n=${sides}(4/3)^n$`);
    count(`$${sides * 4 ** n}$`);
    length(`$${(sides * (4 / 3) ** n).toFixed(3)}$`);
    dim('$1.262$');
    judge('一段换成四段，每段长为原来的 $1/3$，总长每层乘以 $4/3$');
  };
  B.toggleBtn('闭合雪花', false, v => { st.snow = v; B.render(); });
  B.slider('层数 n', 0, 4, 1, st.n, v => { st.n = v; B.render(); });
  B.hintM('切到闭合雪花，观察同一条替换规则怎样作用在三条边上。');
  B.render();
  return B;
}
