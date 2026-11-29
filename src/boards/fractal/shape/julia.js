import { PairedPlotBoard } from '../../grouped-chapter-board.js';
import { V, mk } from '../../../lib/board.js';

const LIMIT = 80, RES = 246;
// z0 的模一旦超过 2，在本板的参数范围 |c|<2 内就会逃逸。
function escape(cr, ci, x, y) {
  for (let n = 0; n <= LIMIT; n++) {
    if (x * x + y * y > 4) return n;
    const nx = x * x - y * y + cr;
    y = 2 * x * y + ci;
    x = nx;
  }
  return -1;
}
// 各色合并成横向连续的小条。缓存几何轮廓，换纸色时只需重新着色。
function texture(mandel, cr, ci) {
  const groups = Array.from({ length: 7 }, () => []), span = mandel ? 2.95 : 3.8, center = mandel ? -.7 : 0;
  for (let j = 0; j < RES; j++) {
    const y = (.5 - (j + .5) / RES) * span;
    let prev = -1, start = 0;
    for (let i = 0; i <= RES; i++) {
      let band = -1;
      if (i < RES) {
        const x = center + ((i + .5) / RES - .5) * span;
        const n = mandel ? escape(x, y, 0, 0) : escape(cr, ci, x, y);
        band = n < 0 ? 6 : Math.min(5, Math.floor(Math.log2(1 + n)));
      }
      if (band !== prev) {
        if (prev >= 0) groups[prev].push(`M${start} ${j}h${i - start}v1H${start}Z`);
        start = i;
        prev = band;
      }
    }
  }
  return groups.map(g => g.join(''));
}

export function createBoard(root) {
  const B = new PairedPlotBoard(root), st = { mandel: false, re: -.4, im: .6 };
  B.values.classList.add('complex-readings');
  const param = B.readout('参数 $c$', 'gold'), limit = B.readout('迭代上限', 'blue'), escaped = B.readout('临界轨道逃逸步', 'mint');
  const map = B.sideFormula('两种平面'), judge = B.chipM('连通性');
  const size = 288, top = 22, mandelMesh = texture(true, 0, 0);
  let juliaMesh, lastRe, lastIm;
  const leftOf = mandel => mandel === st.mandel ? 44 : 408;
  const marker = () => V(leftOf(true) + (.5 + (st.re + .7) / 2.95) * size, top + (.5 - st.im / 2.95) * size);
  B.renderFn = () => {
    if (lastRe !== st.re || lastIm !== st.im) {
      juliaMesh = texture(false, st.re, st.im);
      lastRe = st.re;
      lastIm = st.im;
    }
    for (const mandel of [true, false]) {
      const left = leftOf(mandel), mesh = mandel ? mandelMesh : juliaMesh;
      const group = mk('g', { transform: `translate(${left} ${top}) scale(${size / RES})`, 'shape-rendering': 'crispEdges' }, B.dyn);
      const tones = ['guide', 'blue', 'blue', 'mint', 'gold', 'orange', 'violet'], opacity = [.10, .14, .30, .50, .68, .83, .94];
      mesh.forEach((d, i) => { if (d)mk('path', { d, fill: B.diagramColors[tones[i]], 'fill-opacity': opacity[i] }, group); });
      mk('rect', { x: left, y: top, width: size, height: size, fill: 'none', stroke: '#93a1b5', 'stroke-opacity': .48 }, B.dyn);
    }
    const p = marker();
    B.tex(V(p.x + (st.re > .20 ? -10 : 10), p.y - 12), '$c$', { size: 15, w: 25, color: '#ffd166', anchor: st.re > .20 ? 'end' : 'start' });
    const titles = ['动力平面：固定 $c$，改变 $z_0$', '参数平面：固定 $z_0=0$，改变 $c$'];
    B.plotTitles(titles[+st.mandel], titles[+!st.mandel]);
    const { re, im } = st, step = escape(re, im, 0, 0);
    const q = (re - .25) ** 2 + im * im;
    const known = q * (q + re - .25) <= im * im / 4 || (re + 1) ** 2 + im * im <= 1 / 16;
    param(`$${re.toFixed(2)}${im < 0 ? '-' : '+'}${Math.abs(im).toFixed(2)}i$`);
    limit(`$${LIMIT}$`);
    escaped(step < 0 ? '未观察到' : `$${step}$`);
    map('$z_{n+1}=z_n^2+c$；填充朱利亚集的边界是朱利亚集');
    judge(step >= 0 ? '临界轨道已逃逸，朱利亚集完全不连通' : known ? '参数位于主心形或二周期圆盘（含边界），朱利亚集连通' : '在迭代上限内尚未逃逸，连通性待定', step >= 0 ? 'warn' : known ? 'ok' : '');
  };
  B.setLegend([['mint', '已逃逸'], ['violet', '限步内未逃逸'], ['gold', '所选参数', 'point']]);
  B.toggleBtn('曼德博图在左', false, v => { st.mandel = v; B.render(); });
  const reS = B.slider('c 实部', -1.5, .5, .01, st.re, v => { st.re = v; B.render(); });
  const imS = B.slider('c 虚部', -1, 1, .01, st.im, v => { st.im = v; B.render(); });
  B.handle({ get: marker, label: 'c', showLabel: false, color: '#ffd166', set: p => {
    const re = -.7 + ((p.x - leftOf(true)) / size - .5) * 2.95, im = (.5 - (p.y - top) / size) * 2.95;
    st.re = +Math.max(-1.5, Math.min(.5, re)).toFixed(2);
    st.im = +Math.max(-1, Math.min(1, im)).toFixed(2);
    reS.sync(st.re);
    imS.sync(st.im);
  } });
  B.hintM('拖动参数平面的金点，同时观察另一幅图。越晚逃逸的点越靠近暖色带。');
  B.render();
  return B;
}
