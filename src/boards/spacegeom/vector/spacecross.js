/* 图 向3 · 空间向量的向量积机
   a 沿 x 轴、b 由夹角 θ 与方位 φ 给出，c = a×b 垂直于 a、b 张成的平面，模等于平行四边形的面积。
   板内画平行四边形（半透明）、两条直角标记（c⊥a、c⊥b）与一条从 b 到 a 的高线，
   右栏给出面积公式，下方显示面积和向量积坐标。
 */
import { fmt } from '../../../lib/board.js';
import { SpaceBoard, SpaceScene } from '../space-board.js';
import { v3, add3, mul3, unit3, len3, arc3, rightMark3, orbit } from '../../../lib/solid3d.js';

const L = 3.0;

export function createBoard(root) {
  const B = new SpaceBoard(root);
  const cam = B.camera;
  const st = { la: 2.2, lb: 1.9, th: 62, ph: 0 };
  const fz = v => (Math.round(v * 100) / 100).toFixed(2);
  const cS = B.readout('面积'), cC = B.readout('向量积 c'), cT = B.readout('夹角'), cJ = B.chipM('判读');
  B.sideFormula('底与高')('$S=|\\vec a|\\,|\\vec b|\\sin\\theta$');
  B.sideFormula('法向量')('$\\vec c=\\vec a\\times\\vec b$。紫色箭头标方向，面积给出它的模。');
  B.setLegend([['gold', '向量 a'], ['blue', '向量 b'], ['green', '底面'], ['violet', '法向量 c']]);

  B.renderFn = () => {
    const cs = new SpaceScene(B, cam);
    const th = st.th * Math.PI / 180, ph = st.ph * Math.PI / 180;
    const a = v3(st.la, 0, 0);
    const b = v3(st.lb * Math.cos(th), st.lb * Math.sin(th) * Math.cos(ph), st.lb * Math.sin(th) * Math.sin(ph));
    const c = v3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
    const area = len3(c);

    cs.axes(L);

    // 平行四边形 O, a, a+b, b
    cs.poly([v3(0, 0, 0), a, add3(a, b), b], { fill: '#4ade80', op: 0.14, stroke: '#4ade80', w: 1.4, lineOp: 0.65, dash: '5 4' });
    const da = cs.arrow(v3(0, 0, 0), a, { stroke: '#ffd166', w: 2.4 });
    const db = cs.arrow(v3(0, 0, 0), b, { stroke: '#5cadff', w: 2.4 });
    cs.label(a, 'a', { dx: da.ux * 19, dy: da.uy * 19 + 5, size: 15, fill: '#ffd166' });
    cs.label(b, 'b', { dx: db.ux * 19, dy: db.uy * 19 + 5, size: 15, fill: '#5cadff' });

    // c：方向给单位向量，长度画成 1.7 便于观察，真实模写在徽章里
    const tip = mul3(unit3(c), 1.75);
    if (area > 1e-6) {
      const dc = cs.arrow(v3(0, 0, 0), tip, { stroke: '#c084fc', w: 2.6 });
      cs.label(tip, 'c', { dx: dc.ux * 19, dy: dc.uy * 19 + 5, size: 15, fill: '#c084fc' });
      rightMark3(cs, v3(0, 0, 0), a, tip, 0.2, { stroke: '#c084fc' });
      rightMark3(cs, v3(0, 0, 0), b, tip, 0.2, { stroke: '#c084fc' });
      // 从 b 的末端向 a 所在直线作高（平行四边形的高的长度 = |b|sinθ）
      const foot = mul3(unit3(a), st.lb * Math.cos(th));
      cs.line(b, foot, { stroke: '#ff9e4a', w: 1.2, op: 0.9, dash: '4 4' });
      rightMark3(cs, foot, v3(0, 0, 0), b, 0.15, { stroke: '#ff9e4a' });
    }
    arc3(cs, v3(0, 0, 0), a, b, 0.55, { stroke: '#ff9e4a', w: 1.6 });

    cS(`$${fz(area)}$`);
    cC(`$(${fz(c.x)},\\ ${fz(c.y)},\\ ${fz(c.z)})$`);
    cT(`$${fmt(st.th, 0)}^{\\circ}$`);
    const h = st.lb * Math.sin(th);
    if (area < 1e-9) cJ('两向量共线：平行四边形压成一条线，向量积为零向量', 'warn');
    else cJ(`高 $|\\vec b|\\sin\\theta=${fz(h)}$，底乘高等于向量积的模。`, 'ok');
    cs.flush();
  };

  const presets = [
    { la: 2.2, lb: 1.9, th: 62, ph: 0, nm: '① 一般位置' },
    { la: 2.2, lb: 1.9, th: 90, ph: 0, nm: '② 直角' },
    { la: 2.2, lb: 1.9, th: 0, ph: 0, nm: '③ 共线' },
  ];
  let sA, sB, sT, sP;
  const btns = presets.map((p, i) => B.btn(p.nm, () => apply(p, i), { on: i === 0 }));
  const apply = (p, i) => {
    Object.assign(st, { la: p.la, lb: p.lb, th: p.th, ph: p.ph });
    if (sA) sA.sync(p.la);
    if (sB) sB.sync(p.lb);
    if (sT) sT.sync(p.th);
    if (sP) sP.sync(p.ph);
    btns.forEach((x, j) => x.classList.toggle('on', j === i));
    B.render();
  };
  sA = B.slider('|a|', 0.8, 2.8, 0.05, st.la, v => { st.la = v; B.render(); }, 'la');
  sB = B.slider('|b|', 0.8, 2.8, 0.05, st.lb, v => { st.lb = v; B.render(); }, 'lb');
  sT = B.slider('夹角 θ°', 0, 180, 1, st.th, v => { st.th = v; B.render(); }, 'th');
  sP = B.slider('方位 φ°', 0, 330, 5, st.ph, v => { st.ph = v; B.render(); }, 'ph');

  B.resetView();
  orbit(B, cam, () => B.render());
  B.hint('拖动画面：紫色 c 与 a、b 各成直角，模就是绿色平行四边形的面积');
  apply(presets[0], 0);
  return B;
}
