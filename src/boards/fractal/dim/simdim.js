import { FractalBoard, buildKoch, polyline, presets } from '../fractal-board.js';
import { V, mk } from '../../../lib/board.js';

export function createBoard(root) {
  const B = new FractalBoard(root, 460, 282), st = { m: 2, N: 4 };
  const examples = [[2, 4], [3, 2], [3, 4], [2, 3]];
  const names = ['正方形', '三分康托集', '科赫曲线', '谢尔宾斯基三角'];
  const rule = B.sideFormula('尺度方程'), count = B.readout('副本数 $N$', 'blue');
  const ratio = B.readout('缩放比 $r$', 'mint'), dim = B.readout('相似维数', 'gold'), check = B.readout('$Nr^D$', 'violet');
  const judge = B.chipM('判读');
  const mS = B.slider('每边份数 m', 2, 6, 1, st.m, v => {
    st.m = v;
    st.N = Math.min(st.N, v * v);
    nS.sync(st.N);
    B.render();
  });
  const nS = B.slider('保留格数 N', 2, 36, 1, st.N, v => { st.N = Math.min(v, st.m ** 2); nS.sync(st.N); B.render(); });
  const mark = presets(B, names, i => {
    [st.m, st.N] = examples[i];
    mS.sync(st.m);
    nS.max = st.m ** 2;
    nS.sync(st.N);
  });
  B.renderFn = () => {
    const { m, N } = st, D = Math.log(N) / Math.log(m);
    nS.max = m * m;
    nS.sync(N);
    const mode = examples.findIndex(([x, y]) => x === m && y === N);
    mark(mode);
    const tones = ['#ffd166', '#5cadff', '#67e8f9', '#c084fc'];
    if (mode === 1 || mode === 2) {
      const pts = buildKoch([V(0, 0), V(1, 0)], 1);
      const map = { px: x => 30 + 400 * x, py: y => 164 - 400 * y };
      B.seg(V(30, 164), V(430, 164), { stroke: '#93a1b5', 'stroke-dasharray': '4 5' });
      if (mode === 1) {
        for (const i of [0, 2]) B.seg(V(map.px(i / 3), 164), V(map.px((i + 1) / 3), 164), { stroke: tones[i], 'stroke-width': 5 });
      } else {
        for (let i = 0; i < 4; i++) polyline(B, pts.slice(i, i + 2), map, { stroke: tones[i], 'stroke-width': 4 });
      }
    } else if (mode === 3) {
      const h = 118, w = 2 * h / Math.sqrt(3);
      for (const [i, [x, y]] of [[230, 24], [230 - w / 2, 24 + h], [230 + w / 2, 24 + h]].entries()) {
        mk('polygon', { points: `${x},${y} ${x + w / 2},${y + h} ${x - w / 2},${y + h}`, fill: tones[i], 'fill-opacity': .26, stroke: tones[i] }, B.dyn);
      }
    } else {
      const side = 244, cell = side / m;
      for (let i = 0; i < m * m; i++) {
        const keep = i < N, col = keep ? tones[i % 4] : '#93a1b5';
        mk('rect', { x: (B.w - side) / 2 + i % m * cell + 1, y: 19 + Math.floor(i / m) * cell + 1, width: cell - 2, height: cell - 2,
          fill: keep ? col : 'none', 'fill-opacity': .22, stroke: col, 'stroke-opacity': keep ? .85 : .36, 'stroke-dasharray': keep ? 'none' : '3 4' }, B.dyn);
      }
    }
    B.setLegend([['gold', '首个保留副本'], ['blue', mode >= 0 ? names[mode] + '的生成规则' : '方格生成规则']]);
    rule(`$D=\\ln ${N}/\\ln ${m}$`);
    count(`$${N}$`);
    ratio(`$1/${m}$`);
    dim(`$${D.toFixed(3)}$`);
    check(`$${(N * (1 / m) ** D).toFixed(3)}$`);
    judge(`每个副本缩到原来的 $1/${m}$，保留 $${N}$ 个副本时满足 $Nr^D=1$`);
  };
  B.hintM('四个预设展示一次替换；调节滑块可比较其他副本数和缩放比。');
  B.render();
  return B;
}
