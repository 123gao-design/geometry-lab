import { FractalBoard } from '../fractal-board.js';
import { V, mk } from '../../../lib/board.js';

export function createBoard(root) {
  const B = new FractalBoard(root), st = { sq: true, k: 3, n: 2 };
  const rule = B.sideFormula('逐层缩放'), count = B.readout('本层副本数', 'blue');
  const size = B.readout('副本边长', 'mint'), dim = B.readout('维数', 'gold');
  const judge = B.chipM('判读');
  B.renderFn = () => {
    const { k, n, sq } = st, parts = k ** n, N = sq ? k * k : k;
    const first = n ? parts / k : 1;
    if (sq) {
      const s = 280, x = (B.w - s) / 2, y = (B.h - s) / 2;
      mk('rect', { x, y, width: s, height: s, fill: '#5cadff', 'fill-opacity': .12, stroke: '#5cadff' }, B.dyn);
      mk('rect', { x, y, width: s * first / parts, height: s * first / parts, fill: '#ffd166', 'fill-opacity': .28 }, B.dyn);
      for (let i = 1; i < parts; i++) {
        const d = i * s / parts, major = i % first === 0;
        const pen = { stroke: '#5cadff', 'stroke-width': major ? 1.8 : .7, 'stroke-opacity': major ? .85 : .43 };
        B.seg(V(x + d, y), V(x + d, y + s), pen);
        B.seg(V(x, y + d), V(x + s, y + d), pen);
      }
    } else {
      const x = 62, width = B.w - 90;
      for (let j = 0; j <= n; j++) {
        const y = B.h / 2 + (j - n / 2) * 60, cells = k ** j;
        B.tex(V(20, y), `$n=${j}$`, { size: 13, w: 36 });
        for (let i = 0; i < cells; i++) {
          const left = x + width * i / cells;
          B.seg(V(left, y), V(left + width / cells, y), { stroke: i < Math.max(1, cells / k) ? '#ffd166' : '#5cadff', 'stroke-width': 4 });
          B.seg(V(left, y - 5), V(left, y + 5), { stroke: '#93a1b5' });
        }
        B.seg(V(x + width, y - 5), V(x + width, y + 5), { stroke: '#93a1b5' });
      }
    }
    B.setLegend([['gold', n ? '一个首层副本' : '初始整体'], ['blue', '等分网格']]);
    rule(`$r=1/${k}$，每步得到 $N=${N}$ 个副本`);
    count(`$${N ** n}$`);
    size(`$1/${parts}$`);
    dim(sq ? '$2$' : '$1$');
    judge(`第 $${n}$ 层由 $N^{${n}}$ 个等大的${sq ? '正方形' : '线段'}拼成`);
  };
  B.toggleBtn('画正方形', true, v => { st.sq = v; B.render(); });
  B.slider('每边份数 k', 2, 4, 1, st.k, v => { st.k = v; B.render(); });
  B.slider('层数 n', 0, 3, 1, st.n, v => { st.n = v; B.render(); });
  B.hintM('固定每边份数，增加一层，比较本层副本数和每个副本的边长。');
  B.render();
  return B;
}
