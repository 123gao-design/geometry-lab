/* 图 连3 · 紧致：开覆盖与有限子覆盖
   同一条数轴上的两块空间：闭区间 [0,1] 与开区间 (0,1)。
   闭区间这边，无论切出多少段开区间去盖，总能只用其中有限个；
   开区间这边用 (1/(k+1), 1/(k−1)) 一族去盖，尾巴越贴 0 越盖不住——
   任取有限个，靠近 0 的一段永远空着。 */
import { TopologyBoard } from '../topology-board.js';
import { V, mk } from '../../../lib/board.js';

export function createBoard(root) {
  const W = 510, H = 240;
  const B = new TopologyBoard(root, W, H);
  const st = { closed: true, n: 4, m: 5 };

  const cN = B.readout('已取开区间数', 'blue'), cC = B.chipM('判读');

  const X0 = 42, X1 = W - 42, yL = H - 36;
  const px = x => X0 + x * (X1 - X0);

  const rule = B.sideFormula('覆盖区间'), gapSize = B.readout('缺口长度', 'red');
  B.renderFn = () => {
    closedSlider.parentElement.style.display = st.closed ? '' : 'none';
    openSlider.parentElement.style.display = st.closed ? 'none' : '';
    B.setLegend([['blue', '开覆盖中的区间'], ['ink', st.closed ? '$[0,1]$' : '$(0,1)$'], ['red', '未覆盖部分']]);
    // 数轴与空间
    B.seg(V(X0 - 26, yL), V(X1 + 26, yL), { stroke: '#2b3b53', 'stroke-width': 2 });
    B.seg(V(X0, yL), V(X1, yL), { stroke: '#e8eef7', 'stroke-width': 4, 'stroke-linecap': 'round' });
    if (st.closed) {
      B.dot(V(px(0), yL), 5.5, { fill: '#e8eef7' });
      B.dot(V(px(1), yL), 5.5, { fill: '#e8eef7' });
    } else {
      mk('circle', { cx: px(0), cy: yL, r: 5.5, fill: '#12161f', stroke: '#ff7b8a', 'stroke-width': 2 }, B.dyn);
      mk('circle', { cx: px(1), cy: yL, r: 5.5, fill: '#12161f', stroke: '#e8eef7', 'stroke-width': 2 }, B.dyn);
    }
    B.tex(V(px(0), yL - 20), '0', { size: 11.5, color: '#5c6a80', anchor: 'mid', w: 30 });
    B.tex(V(px(1), yL - 20), '1', { size: 11.5, color: '#5c6a80', anchor: 'mid', w: 30 });
    B.tex(V(px(.5), yL + 18), st.closed ? '$X=[0,1]$' : '$X=(0,1)$', { size: 14, color: '#e8eef7', anchor: 'mid', w: 120 });

    if (st.closed) {
      const n = st.n, hw = .62 / Math.max(1, n - 1);
      for (let i = 0; i < n; i++) {
        const c = n === 1 ? .5 : i / (n - 1);
        const a = Math.max(-.06, c - hw), b = Math.min(1.06, c + hw);
        const y = 14 + i * (yL - 72) / (n - 1);
        const col = i % 2 ? '#67e8f9' : '#5cadff';
        mk('rect', { x: px(a), y, width: px(b) - px(a), height: 16, rx: 8, fill: col, 'fill-opacity': .17, stroke: col, 'stroke-width': 1.3 }, B.dyn);
      }
      rule('$U_i=(a_i,b_i)$，相邻两段重叠，两端分别越过 $0$ 和 $1$');
      gapSize('$0$');
      cN(`$${n}$`, 'ok');
      cC('有限个盖满 $[0,1]$', 'ok');
    } else {
      const m = st.m;
      for (let k = 2; k <= m + 1; k++) {
        const a = 1 / (k + 1), b = 1 / (k - 1);
        const y = 14 + (k - 2) * (yL - 72) / (m - 1);
        const col = k % 2 ? '#67e8f9' : '#5cadff';
        mk('rect', { x: px(a), y, width: Math.max(2, px(b) - px(a)), height: 18, rx: 9, fill: col, 'fill-opacity': .17, stroke: col, 'stroke-width': 1.3 }, B.dyn);
      }
      const gap = 1 / (m + 2);
      mk('rect', { x: px(0), y: yL - 26, width: Math.max(2, px(gap) - px(0)), height: 52, fill: '#ff7b8a', 'fill-opacity': .2 }, B.dyn);
      rule('$U_k=(1/(k+1),1/(k-1))$，$k\\ge2$');
      gapSize(`$1/${m + 2}$`);
      cN(`$${m}$ 段`, 'warn');
      cC(`仍有 $(0,\\tfrac{1}{${m + 2}}]$ 未被覆盖`, 'warn');
    }
  };

  const closedSlider = B.slider('覆盖段数', 2, 8, 1, st.n, v => { st.n = v; B.render(); });
  const openSlider = B.slider('无限族取前几段', 2, 8, 1, st.m, v => { st.m = v; B.render(); });
  B.toggleBtnM('开区间 $(0,1)$', false, v => { st.closed = !v; B.render(); });
  B.hintM('闭区间这边段数一加就盖满；切到开区间，段数再加，红色缺口永远贴着 0');
  B.render();
  return B;
}
