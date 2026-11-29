/* 图 排1 · 每个无序子集展开成它的全部有序排列。 */
import { V, mk } from '../../../lib/board.js';
import { GroupedChapterBoard } from '../../grouped-chapter-board.js';

function selections(pool, count, ordered) {
  if (count === 0) return [[]];
  return pool.flatMap((value, i) => {
    // 组合按递增顺序生成一次；排列的下一位可选任何尚未用过的元素。
    const remaining = ordered ? pool.filter(x => x !== value) : pool.slice(i + 1);
    return selections(remaining, count - 1, ordered).map(tail => [value, ...tail]);
  });
}

export function createBoard(root) {
  const W = 700, H = 244;
  const B = new GroupedChapterBoard(root, W, H);
  const st = { n: 5, m: 2, index: 1 };
  const countC = B.readout('组合数'), countA = B.readout('排列数'), judgment = B.chipM('判读');
  B.setLegend([['gold', '选中的组合'], ['blue', '该组合的全部排列']]);

  function card(x, y, width, tex, tone, stroke) {
    mk('rect', {
      x: x - width / 2, y: y - 12, width, height: 24, rx: 6,
      fill: B.wash(tone, tone === 'guide' ? .04 : .13),
      stroke, 'stroke-width': tone === 'guide' ? .7 : 1.4,
    }, B.dyn);
    B.tex(V(x, y), tex, { anchor: 'mid', size: 14, w: width, color: stroke });
  }

  B.renderFn = () => {
    const { n, m } = st;
    const groups = selections(Array.from({ length: n }, (_, i) => i + 1), m, false);
    st.index = Math.min(st.index, groups.length);
    selector.max = groups.length;
    selector.sync(st.index);
    const chosen = groups[st.index - 1];
    const orders = selections(chosen, m, true);

    const drawList = (items, left, right, columns, draw) => {
      const rows = Math.ceil(items.length / columns);
      const dx = (right - left) / columns, dy = Math.min(40, 150 / rows);
      items.forEach((item, i) => {
        const row = Math.floor(i / columns);
        const rowSize = Math.min(columns, items.length - row * columns);
        const x = (left + right) / 2 + (i % columns - (rowSize - 1) / 2) * dx;
        draw(item, i, x, 119 + (row - (rows - 1) / 2) * dy, Math.min(dx - 5, 87));
      });
    };
    B.tex(V(204, 24), `从 $${n}$ 个元素中选 $${m}$ 个`, { anchor: 'mid', size: 15 });
    B.tex(V(560, 24), '所选元素的全部顺序', { anchor: 'mid', size: 15 });
    drawList(groups, 18, 390, Math.min(4, Math.ceil(groups.length / 2)), (group, i, x, y, width) => {
      const active = i === st.index - 1;
      card(x, y, width, `$\\{${group.join(',')}\\}$`, active ? 'gold' : 'guide', active ? '#ffd166' : '#8fa3bd');
    });
    B.arrow(V(402, 119), V(449, 119), { stroke: '#ffd166', 'stroke-width': 1.5, head: 7, wide: 4 });
    B.tex(V(425, 100), `$${m}!$`, { anchor: 'mid', size: 13, w: 50, color: '#ffd166' });
    drawList(orders, 459, 681, orders.length > 2 ? 2 : 1, (order, i, x, y, width) => {
      card(x, y, width, `$(${order.join(',')})$`, 'blue', '#5cadff');
    });
    const total = groups.length * orders.length;
    B.tex(V(W / 2, 221), `$${groups.length}$ 个组合 $\\times$ 每组 $${orders.length}$ 种顺序 $=$ 共 $${total}$ 个排列`, { anchor: 'mid', size: 14, w: W - 30 });
    countC(`$\\mathrm C_{${n}}^{${m}}=\\dfrac{${total}}{${orders.length}}=${groups.length}$`);
    countA(`$\\mathrm A_{${n}}^{${m}}=${groups.length}\\times${orders.length}=${total}$`);
    judgment(m === 1 ? '每组只有一个元素，只有一种顺序，排列数等于组合数。'
      : `每组选出的 $${m}$ 个元素都有 $${m}!=${orders.length}$ 种顺序。把这些排列合为一组，得到一个组合。`);
  };

  B.slider('取出个数 m', 1, 3, 1, st.m, v => { st.m = v; B.render(); }, 'm');
  B.slider('元素个数 n', 4, 6, 1, st.n, v => { st.n = v; B.render(); }, 'n');
  const selector = B.slider('查看第几组', 1, 20, 1, st.index, v => { st.index = v; B.render(); }, 'group');
  B.hint('移动“查看第几组”滑块，比较同一组元素的不同排列。');
  B.render();
  return B;
}
