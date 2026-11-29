/* 图 标1 · 空间直角坐标系与坐标平面机
   三条坐标轴带箭头，三个坐标平面各一种颜色、半透明，铺上淡网格。
   拖橙点 P 改高度，拖投影 P′ 改平面位置；虚线拆出三个坐标读数，徽章读坐标、模长与所在卦限。 */
import { mk } from '../../../lib/board.js';
import { ChapterScene } from '../../chapter-scene.js';
import { GroupedChapterBoard } from '../../grouped-chapter-board.js';
import { v3, makeCam, view, orbit } from '../../../lib/solid3d.js';

const L = 3.0;                       // 轴长
const GRID = [-3, -2, -1, 0, 1, 2, 3];

export function createBoard(root) {
  const W = 660, H = 558;
  const B = new GroupedChapterBoard(root, W, H, { side: true });
  B.chipRow.classList.add('paired-notes');
  B.setLegend([['blue', '$xOy$平面'], ['green', '$yOz$平面'], ['violet', '$zOx$平面']]);
  const cam = makeCam({ cx: W / 2, cy: H / 2, s: 50, cz: 0 });
  const st = { x: 1.6, y: 1.2, z: 1.5 };
  const fz = v => (Math.round(v * 100) / 100).toFixed(2);
  const cA = B.readout('点 P'), cB = B.readout('到原点'), cC = B.chipM('所在位置'), cD = B.chipM('判读');

  const P = () => v3(st.x, st.y, st.z);
  const xy = () => v3(st.x, st.y, 0);
  const bound = v => Math.max(-L, Math.min(L, v));
  const height = B.slider('高 z', -L, L, 0.1, st.z, v => { st.z = v; B.render(); }, 'z');

  function moveProjection(p) {
    // 在水平面内反解投影。正侧视时只能从屏幕上读出横向位移。
    const ca = Math.cos(cam.yaw), sa = Math.sin(cam.yaw), sb = Math.sin(cam.pitch);
    const across = (p.x - cam.cx) / cam.s;
    const depth = Math.abs(sb) < 1e-4 ? ca * st.x + sa * st.y : (p.y - cam.cy) / (cam.s * sb);
    st.x = bound(Math.round((ca * depth - sa * across) * 100) / 100);
    st.y = bound(Math.round((sa * depth + ca * across) * 100) / 100);
  }
  B.handle({
    color: '#67e8f9', label: '投影点 P′', showLabel: false,
    get: () => view(xy(), cam), set: moveProjection,
  });

  // 给一次拖动锁定方向，越过水平面或拖回起点时不会突然改成平移。
  let gesture = null;
  const pointHandle = B.handle({
    color: '#ff9e4a', label: '空间点 P', showLabel: false,
    get: () => view(P(), cam),
    set: p => {
      const start = gesture?.pointer ?? view(P(), cam);
      const dx = p.x - start.x, dy = p.y - start.y;
      if (gesture) p = { x: gesture.point.x + dx, y: gesture.point.y + dy };
      if (!gesture?.mode && Math.hypot(dx, dy) < 2) return;
      const mode = gesture?.mode || (Math.abs(dy) > 2 * Math.abs(dx) ? 'height' : 'plane');
      if (gesture) gesture.mode = mode;
      const scaleZ = cam.s * Math.cos(cam.pitch);
      if (mode === 'height') {
        st.z = bound(Math.round((view(xy(), cam).y - p.y) / scaleZ * 10) / 10);
        height.sync(st.z);
      } else {
        moveProjection({ x: p.x, y: p.y + scaleZ * st.z });
      }
    },
  });
  pointHandle.addEventListener('pointerdown', event => {
    gesture = { pointer: B.px(event), point: view(P(), cam) };
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    pointHandle.addEventListener(event, () => { gesture = null; });
  }

  /* 轴带箭头：箭身用三维线段，箭头在屏幕空间补三角 */
  const axis = (cs, to, name, col, lab) => {
    cs.line(v3(-to.x, -to.y, -to.z), to, { stroke: col, w: 2, op: 0.95 });
    const q0 = cs.P(v3(0, 0, 0)), q1 = cs.P(to);
    const dx = q1.x - q0.x, dy = q1.y - q0.y, len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    const at = (t, s) => `${(q1.x - ux * 14 * t + nx * 6 * s).toFixed(1)},${(q1.y - uy * 14 * t + ny * 6 * s).toFixed(1)}`;
    cs.push(q1.d + 0.6, () => mk('polygon',
      { points: `${q1.x.toFixed(1)},${q1.y.toFixed(1)} ${at(1, 1)} ${at(1, -1)}`, fill: col, stroke: 'none' }, B.dyn));
    cs.label(to, lab, { dx: ux * 18, dy: uy * 18 + 4, size: 14, fill: col });
    return name;
  };

  B.renderFn = () => {
    const cs = new ChapterScene(B, cam);
    // 三个坐标平面：先铺面与网格
    const plane = (e1, e2, col) => {
      const c = [v3(-3, -3, 0), v3(3, -3, 0), v3(3, 3, 0), v3(-3, 3, 0)];
      const pt = (u, w) => v3(e1.x * u + e2.x * w, e1.y * u + e2.y * w, e1.z * u + e2.z * w);
      cs.poly(c.map(q => pt(q.x, q.y)), { fill: col, op: 0.07 });
      for (const t of GRID) {
        cs.line(pt(t, -3), pt(t, 3), { stroke: col, w: 1, op: 0.16 });
        cs.line(pt(-3, t), pt(3, t), { stroke: col, w: 1, op: 0.16 });
      }
    };
    plane(v3(1, 0, 0), v3(0, 1, 0), '#5cadff');   // xOy
    plane(v3(0, 1, 0), v3(0, 0, 1), '#4ade80');   // yOz
    plane(v3(1, 0, 0), v3(0, 0, 1), '#c084fc');   // zOx

    axis(cs, v3(L, 0, 0), 'x', '#ff7b8a', 'x');
    axis(cs, v3(0, L, 0), 'y', '#67e8f9', 'y');
    axis(cs, v3(0, 0, L), 'z', '#ffd166', 'z');
    cs.label(v3(0, 0, 0), 'O', { dx: -12, dy: 12, size: 13, fill: '#8fa3bd' });

    // 点 P 与三条投影虚线
    const p = P(), pxy = v3(p.x, p.y, 0);
    cs.line(p, pxy, { stroke: '#ff9e4a', w: 1.5, op: 0.85, dash: '5 4' });
    cs.line(pxy, v3(p.x, 0, 0), { stroke: '#ff7b8a', w: 1.5, op: 0.85, dash: '5 4' });
    cs.line(pxy, v3(0, p.y, 0), { stroke: '#67e8f9', w: 1.5, op: 0.85, dash: '5 4' });
    cs.line(p, v3(0, 0, p.z), { stroke: '#ffd166', w: 1.2, op: 0.4, dash: '4 5' });
    const together = Math.abs(cs.P(p).y - cs.P(pxy).y) < 14;
    cs.label(p, together && st.z === 0 ? "P=P′" : 'P', { dx: 14, dy: -9, size: 13, fill: '#ff9e4a' });
    if (!together) cs.label(pxy, 'P′', { dx: 12, dy: 14, size: 12, fill: '#67e8f9' });
    cs.dot(v3(0, 0, p.z), 3.6, { fill: '#ffd166' });

    // 坐标读数
    const zx = (n) => (Math.abs(n - Math.round(n)) < 1e-6 ? String(Math.round(n)) : fz(n));
    cA(`$P(${zx(p.x)},\\ ${zx(p.y)},\\ ${zx(p.z)})$`);
    cB(`$${fz(Math.hypot(p.x, p.y, p.z))}$`);
    const sg = v => (v > 1e-6 ? 1 : v < -1e-6 ? -1 : 0);
    const s3 = [sg(p.x), sg(p.y), sg(p.z)];
    const OCTV = [[1, 1, 1], [-1, 1, 1], [-1, -1, 1], [1, -1, 1], [1, 1, -1], [-1, 1, -1], [-1, -1, -1], [1, -1, -1]];
    const zeroCount = s3.filter(v => v === 0).length;
    if (zeroCount === 3) {
      cC('原点 $O$');
      cD('三个坐标都为零，点在三条坐标轴的交点。');
    } else if (zeroCount === 2) {
      const axisName = ['x', 'y', 'z'][s3.findIndex(v => v !== 0)];
      cC(`$${axisName}$ 轴`);
      cD('两个坐标为零，点在余下那个坐标对应的轴上。');
    } else if (zeroCount === 1) {
      const planeName = ['yOz', 'zOx', 'xOy'][s3.indexOf(0)];
      cC(`$${planeName}$ 平面`);
      cD('一个坐标为零，点在对应的坐标平面上。');
    } else {
      const k = OCTV.findIndex(o => o[0] === s3[0] && o[1] === s3[1] && o[2] === s3[2]);
      cC(`第${'ⅠⅡⅢⅣⅤⅥⅦⅧ'[k]}卦限`);
      cD('三个坐标都非零，点落在某一个卦限的内部');
    }
    cs.flush();
  };

  B.switchGroup.appendChild(B.btn('重置视角', () => { cam.yaw = Math.PI / 4; cam.pitch = 0.36; B.render(); }, { preset: false }));
  orbit(B, cam, () => B.render());
  B.hint("上下拖橙点 $P$ 改变高度，拖青色投影 $P'$ 改变 $x,y$，拖空白处转动视角。");
  B.render();
  return B;
}
