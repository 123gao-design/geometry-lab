/* 图 微2 · 偏导数与全微分机
   曲面 z=f(x,y) 上取一点 P₀(x₀,y₀)，过它作两张竖直截面 y=y₀ 与 x=x₀，
   截面曲线在 P₀ 处的切线斜率就是两个偏导数；两条切线张成的平面是切平面，
   全微分 dz=f_x·Δx+f_y·Δy 是切平面在 (Δx,Δy) 处的高度，紫点是真实曲面的高度，红线是两者的差。
   两个预设分别比较开口向下的抛物面、鞍面与其切平面的有向高度差。 */
import { SidebarChapterBoard } from '../../grouped-chapter-board.js';
import { V, fmt } from '../../../lib/board.js';
import { SpaceScene } from '../../spacegeom/space-board.js';
import { v3, view, makeCam, orbit } from '../../../lib/solid3d.js';

const P = [
  { n: '① $f=4-x^2-y^2$', f: (x, y) => 4 - x * x - y * y, fx: x => -2 * x, fy: y => -2 * y, cz: 1.5 },
  { n: '② $f=x^2-y^2$', f: (x, y) => x * x - y * y, fx: x => 2 * x, fy: y => -2 * y, cz: 0 },
];

const CAM0 = { yaw: -0.97, pitch: 0.48, cz: 1.5 };

export function createBoard(root) {
  const W = 645, H = 383;
  const B = new SidebarChapterBoard(root, W, H);
  B.proof.classList.add('compact-calculus-notes');
  B.values.classList.add('short-calculus-readings');
  B.sideFormula("切平面上的增量")("$dz=f_x\\,\\Delta x+f_y\\,\\Delta y$");
  const remainder = B.sideFormula('有向高度差');
  B.setLegend([['green', '$x$ 方向截线'], ['orange', '$y$ 方向截线'], ['gold', '切平面'],
    ['mint', '线性预测 $T$', 'point'], ['violet', '曲面取值 $Q$', 'point'], ['red', '高度差']]);
  const st = { k: 0, x0: 0.25, y0: 0.15, dx: 0.7, dy: 0.35 };
  const cam = makeCam({ ...CAM0 });
  const cFx = B.readout('$f_x$', 'green'), cFy = B.readout('$f_y$', 'orange'), cDz = B.readout('全微分 $dz$', 'mint'), cAz = B.readout('实际增量', 'violet'), cEr = B.readout('有向误差', 'red');

  B.switchGroup.appendChild(B.btn('重置视角', () => { Object.assign(cam, CAM0, { cz: P[st.k].cz }); B.render(); }, { preset: false }));
  orbit(B, cam, () => B.render());

  B.renderFn = () => {
    const S = P[st.k];
    const { x0, y0, dx, dy } = st;
    const cs = new SpaceScene(B, cam);
    const f0 = S.f(x0, y0), fx0 = S.fx(x0), fy0 = S.fy(y0);

    const xq = x0 + dx, yq = y0 + dy;
    const dz = fx0 * dx + fy0 * dy;
    const surface = (x, y) => v3(x, y, S.f(x, y));
    const plane = (x, y) => v3(x, y, f0 + fx0 * (x - x0) + fy0 * (y - y0));
    const p0 = surface(x0, y0), q = surface(xq, yq), t = plane(xq, yq);
    const error = q.z - t.z;
    const coincident = Math.abs(error) < 1e-9;

    // 截线、网格和切平面都覆盖当前取样点，包括滑块两端。
    const xmin = x0 - .95, xmax = x0 + Math.max(.95, dx + .25);
    const ymin = y0 - .95, ymax = y0 + Math.max(.95, dy + .25);
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const x = xmin + (xmax - xmin) * i / steps, y = ymin + (ymax - ymin) * i / steps;
      const row = [], column = [];
      for (let j = 0; j <= steps; j++) {
        const u = xmin + (xmax - xmin) * j / steps, v = ymin + (ymax - ymin) * j / steps;
        row.push(surface(u, y));
        column.push(surface(x, v));
        if (i < steps && j < steps) {
          const x1 = x + (xmax - xmin) / steps, v1 = v + (ymax - ymin) / steps;
          cs.poly([surface(x, v), surface(x1, v), surface(x1, v1), surface(x, v1)],
            { fill: '#5cadff', op: .12 });
        }
      }
      cs.path(row, { stroke: '#5cadff', w: 1, op: .42 });
      cs.path(column, { stroke: '#5cadff', w: 1, op: .42 });
    }

    const cx = [], cy = [];
    for (let j = 0; j <= 48; j++) {
      cx.push(surface(xmin + (xmax - xmin) * j / 48, y0));
      cy.push(surface(x0, ymin + (ymax - ymin) * j / 48));
    }
    cs.path(cx, { stroke: '#4ade80', w: 3 });
    cs.path(cy, { stroke: '#ff9e4a', w: 3 });

    const left = x0 - .55, right = x0 + Math.max(.55, dx + .12);
    const bottom = y0 - .55, top = y0 + Math.max(.55, dy + .12);
    cs.poly([plane(left, bottom), plane(right, bottom), plane(right, top), plane(left, top)],
      { fill: '#ffd166', op: .21, stroke: '#ffd166', w: 1.7, lineOp: .9 });
    cs.line(plane(left, y0), plane(right, y0), { stroke: '#4ade80', w: 1.8, dash: '5 4' });
    cs.line(plane(x0, bottom), plane(x0, top), { stroke: '#ff9e4a', w: 1.8, dash: '5 4' });
    cs.line(p0, t, { stroke: '#67e8f9', w: 2.2 });
    cs.dot(p0, 5, { fill: '#ffd166', bias: 5 });
    if (!coincident) {
      cs.line(t, q, { stroke: '#ff7b8a', w: 3.6 });
      cs.dot(t, 5, { fill: '#67e8f9', bias: 5 });
      cs.label(t, 'T', { size: 14, fill: '#67e8f9', dx: 12, dy: error < 0 ? -8 : 16 });
    }
    cs.dot(q, 5, { fill: '#c084fc', bias: 5 });
    cs.label(q, coincident ? 'Q=T' : 'Q', { size: 14, fill: '#c084fc', dx: 16, dy: error < 0 ? 14 : -8 });

    cs.label(p0, 'P₀', { size: 12, fill: '#ffd166', dx: -14, dy: -8 });
    cs.flush();

    // 方向标随曲面同步转动，取景只由切点附近的曲面决定。
    const origin = V(52, H - 43);
    const compass = { ...cam, cx: origin.x, cy: origin.y, cz: 0, s: 24 };
    for (const [name, unit] of [['x', v3(1, 0, 0)], ['y', v3(0, 1, 0)], ['z', v3(0, 0, 1)]]) {
      const tip = view(unit, compass);
      const vx = tip.x - origin.x, vy = tip.y - origin.y;
      if (Math.hypot(vx, vy) < 5) continue;
      B.arrow(origin, tip, { stroke: '#8fa3bd', 'stroke-width': 1.3, head: 5, wide: 2.5 });
      B.text(V(tip.x + vx * .35, tip.y + vy * .35 + 4), name, { fill: '#8fa3bd', 'font-size': 12 });
    }

    remainder(st.k === 0
      ? '$\\Delta z-dz=-(\\Delta x)^2-(\\Delta y)^2$'
      : '$\\Delta z-dz=(\\Delta x)^2-(\\Delta y)^2$');
    cFx(`$${fmt(fx0, 2)}$`);
    cFy(`$${fmt(fy0, 2)}$`);
    cDz(`$${fmt(dz, 3)}$`);
    cAz(`$${fmt(S.f(xq, yq) - f0, 3)}$`);
    cEr(`$${fmt(coincident ? 0 : error, 3)}$`);
  };

  const bts = P.map((S, i) => B.btnM(S.n, () => {
    st.k = i; bts.forEach((b, j) => b.classList.toggle('on', j === i));
    cam.cz = S.cz; B.render();
  }, { on: i === 0 }));
  B.slider('x₀', -1.1, 1.1, 0.05, st.x0, v => { st.x0 = v; B.render(); }, 'x0');
  B.slider('y₀', -1.1, 1.1, 0.05, st.y0, v => { st.y0 = v; B.render(); }, 'y0');
  B.slider('Δx', 0.1, 0.8, 0.05, st.dx, v => { st.dx = v; B.render(); }, 'dx');
  B.slider('Δy', 0.1, 0.8, 0.05, st.dy, v => { st.dy = v; B.render(); }, 'dy');
  B.hintM('实线是曲面截线，同色虚线是切线。拖动 $\\Delta x$、$\\Delta y$，比较同一位置上 $Q$ 与 $T$ 的高度；拖动画面可旋转观察。');
  B.render();
  return B;
}
