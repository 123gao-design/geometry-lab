/* 图 用2 · 数列最值机
   a_n=n²/cⁿ（c>1）。作比 a_{n+1}/a_n=((n+1)/n)²/c：比大于 1 就增，小于 1 就减。
   上栏画各项，下栏把比值画成点、以 y=1 为界，越过 1 的地方就是最大项的位置。
   局部坐标：上栏 rect=[70,56,560,232]，下栏 rect=[70,330,560,80]。 */
import { ChapterBoard } from '../../chapter-board.js';
import { mk, V, fmt } from '../../../lib/board.js';

export function createBoard(root) {
  const W = 674, H = 460;
  const B = new ChapterBoard(root, W, H, { side: true });
  B.setLegend([['gold', '最大项'], ['green', '项比大于 $1$', 'point'], ['red', '项比小于 $1$', 'point'], ['gold', '项比等于 $1$', 'dashed']]);
  const st = { c: 2 };
  const PRE = [{ nm: '① c=2', c: 2 }, { nm: '② c=3', c: 3 }, { nm: '③ c=4', c: 4 }];
  const a = n => n * n / st.c ** n;
  const ratio = n => (n + 1) ** 2 / (st.c * n * n);
  const cR = B.readout('比值'), cM = B.readout('最大项'), cJ = B.chipM('判读');

  const step = B.sideFormula('比较相邻项');
  B.renderFn = () => {
    const vals = Array.from({ length: 10 }, (_, i) => a(i + 1));
    const top = Math.max(...vals);
    const peak = vals.indexOf(top) + 1;
    const tied = peak < vals.length && vals[peak] === top;
    // 上栏：各项
    const m = B.mapFit(0, 11, 0, top * 1.12, [70, 56, 560, 232], 0);
    B.grid({ ...m, sx: 1, sy: top / 4, lx: 1, ly: top / 4, xt: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      axLab: 'n', ayLab: 'a', grid: true, labs: true });
    for (let k = 1; k <= 10; k++) {
      const x = m.px(k), h = m.py(0) - m.py(vals[k - 1]);
      mk('rect', { x: x - 7, y: m.py(vals[k - 1]), width: 14, height: h,
        fill: vals[k - 1] === top ? '#ffd166' : '#5cadff', 'fill-opacity': vals[k - 1] === top ? .55 : .3,
        stroke: vals[k - 1] === top ? '#ffd166' : '#5cadff', 'stroke-width': vals[k - 1] === top ? 2 : 1 }, B.dyn);
    }
    B.tex(V(m.px(peak), m.py(top) - 16), `$a_{${peak}}=${fmt(top, 3)}$`, { size: 12, anchor: 'mid', color: '#ffd166', w: 120 });
    // 下栏：相邻项的比
    B.tex(V(70, 316), '相邻项之比 $a_{k+1}/a_k$：高于 1 的段在增，低于 1 的段在减', { size: 12.5, anchor: 'start', color: '#93a1b5', w: 620 });
    const m2 = B.mapFit(0.5, 10.5, 0, 2.1, [70, 330, 560, 80], 0);
    B.grid({ ...m2, sx: 1, sy: .5, lx: 1, ly: .5, xt: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      axLab: 'k', ayLab: '', grid: true, labs: true });
    B.seg(V(m2.px(.5), m2.py(1)), V(m2.px(10.5), m2.py(1)), { stroke: '#ffd166', 'stroke-width': 1.4, 'stroke-dasharray': '6 5' });
    for (let k = 1; k <= 9; k++) {
      const r = ratio(k);
      B.dot(V(m2.px(k), m2.py(r)), 4, { fill: r === 1 ? '#ffd166' : r > 1 ? '#4ade80' : '#ff7b8a', stroke: '#0a0d14', 'stroke-width': 1 });
    }
    step('$\\dfrac{a_{n+1}}{a_n}>1$ 当且仅当 $n<\\dfrac1{\\sqrt c-1}$。');
    // 徽章
    cR('$a_{' + (peak + 1) + '}/a_{' + peak + '}=' + fmt(ratio(peak), 2) + '$');
    cM('$a_{' + peak + '}' + (tied ? '=a_{' + (peak + 1) + '}' : '') + '=' + fmt(top, 3) + '$');
    cJ(tied ? '相邻项之比恰为 $1$，两项并列最大。' : '项比从大于 $1$ 降到小于 $1$，分界处的项最大。');
  };

  const slC = B.slider('底数 c', 2, 4, 0.5, 2, v => { st.c = v; B.render(); });
  const btns = PRE.map((p, i) => B.btn(p.nm, () => {
    st.c = p.c;
    slC.sync(st.c);
    btns.forEach((b, j) => b.classList.toggle('on', j === i));
    B.render();
  }, { on: i === 0 }));

  B.hint('比值点穿过 y=1 的地方，就是数列由增转减、取得最大项的位置');
  B.render();
  return B;
}
