import { FractalBoard, presets } from '../fractal-board.js';
import { V, mk } from '../../../lib/board.js';

/* 迭代函数系统：混沌游戏。随便取一个起点，每步按固定概率随机挑一个压缩映射，把点挪过去。
   康托尘用两条压缩映射，谢尔宾斯基三角用三条（朝三个顶点对折），巴恩斯利蕨用四条。
   随机序列用固定种子，重绘结果一致。 */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createBoard(root) {
  const W = 490, H = 320;
  const B = new FractalBoard(root, W, H);
  const st = { kind: 1, n: 3000 };
  const cK = B.readout('映射数 $k$', 'blue');
  const cP = B.readout('采样点数', 'mint');
  const cD = B.readout('相似维数', 'gold');
  const NAME = ['康托尘', '谢尔宾斯基三角', '巴恩斯利蕨'];

  const rule = B.sideFormula('生成方法'), judge = B.chipM('判读');
  function cloud() {
    const R = rng(20261113);
    const P = [];
    let x = 0, y = 0;
    const warm = 30;
    if (st.kind === 0) {
      for (let i = 0; i < st.n + warm; i++) {
        const group = R() < .5 ? 0 : 1;
        x = x / 3 + group * 2 / 3;
        if (i >= warm) P.push({ x, y: .5, group });
      }
    } else if (st.kind === 1) {
      const VX = [V(0, 0), V(1, 0), V(.5, Math.sqrt(3) / 2)];
      for (let i = 0; i < st.n + warm; i++) {
        const group = Math.floor(R() * 3), v = VX[group];
        x = (x + v.x) / 2;
        y = (y + v.y) / 2;
        if (i >= warm) P.push({ x, y, group });
      }
    } else {
      for (let i = 0; i < st.n + warm; i++) {
        const r = R(), group = r < .01 ? 0 : r < .86 ? 1 : r < .93 ? 2 : 3;
        if (r < .01) { x = 0; y = .16 * y; } else if (r < .86) { const nx = .85 * x + .04 * y, ny = -.04 * x + .85 * y + 1.6; x = nx; y = ny; } else if (r < .93) { const nx = .2 * x - .26 * y, ny = .23 * x + .22 * y + 1.6; x = nx; y = ny; } else { const nx = -.15 * x + .28 * y, ny = .26 * x + .24 * y + .44; x = nx; y = ny; }
        if (i >= warm) P.push({ x, y, group });
      }
    }
    return P;
  }

  B.renderFn = () => {
    const P = cloud();
    const bounds = [[-.02, 1.02, .46, .54], [-.04, 1.04, -.03, .90], [-2.22, 2.75, 0, 10.05]][st.kind];
    const m = B.isoFit(...bounds, [0, 0, W, H], 12);
    const tones = ['gold', 'mint', 'blue', 'violet'], groups = Array.from({ length: st.kind + 2 }, () => []);
    for (const p of P) groups[p.group].push(`M${m.px(p.x).toFixed(2)},${m.py(p.y).toFixed(2)}h.1`);
    groups.forEach((path, i) => mk('path', { d: path.join(''), fill: 'none', stroke: B.diagramColors[tones[i]],
      'stroke-width': st.kind === 0 ? 3 : 1.35, 'stroke-linecap': 'round', 'stroke-opacity': .84 }, B.dyn));
    B.setLegend(groups.map((_, i) => [tones[i], `映射 $f_{${i + 1}}$`, 'point']));
    mark(st.kind);
    rule(['取两端的三分之一副本', '向选中的顶点移动一半距离', '按固定概率选取四个仿射压缩映射'][st.kind]);
    judge(st.kind === 2 ? '蕨叶各部分的伸缩比例和方向不同，等比副本的维数公式不适用' : '颜色记录生成每个点时最后使用的映射');
    cK(`${st.kind === 2 ? 4 : st.kind === 1 ? 3 : 2}`);
    cP(`${st.n}`);
    cD(st.kind === 0 ? '$0.631$' : st.kind === 1 ? '$1.585$' : '—');
  };

  const nS = B.slider('点数', 500, 8000, 500, st.n, v => { st.n = v; B.render(); });
  const mark = presets(B, NAME, i => { st.kind = i; st.n = 3000; nS.sync(3000); });
  B.hintM('吸引子与起点无关 —— 随机走也能走出一模一样的分形');
  B.render();
  return B;
}
