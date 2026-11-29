// World coordinates use cone half-angle 30° and unit distance from the apex to the plane.
import { mk, V } from '../../../lib/board.js';
import { orbit } from '../../../lib/solid3d.js';
import { createConicLab } from '../../../lib/conic-diagram.js';

const rad = Math.PI / 180;
const sinA = .5, cosA = Math.sqrt(3) / 2, slope = sinA / cosA;
const defaultView = { yaw: 26 * rad, pitch: 14 * rad };
const cutSpace = { cx: 201, cy: 185, width: 350, height: 287 };
const sphereSpace = { cx: 320, cy: 249, width: 590, height: 438 };
const cutFace = { cx: 598, cy: 185, halfWidth: 185, halfHeight: 144 };
const sphereFace = { cx: 320, cy: 654, halfWidth: 288, halfHeight: 140 };
const presets = [[30, '① 椭圆'], [60, '② 抛物线'], [90, '③ 双曲线']];
const curveName = angle => angle === 0 ? '圆' : angle < 60 ? '椭圆' : angle === 60 ? '抛物线' : '双曲线';
const length = (p, q) => Math.hypot(...p.map((v, i) => v - q[i]));
const num = value => value.toFixed(2);

function section(angle) {
  const s = Math.sin(angle * rad), c = Math.cos(angle * rad), e = s / cosA;
  const heights = [1 / (c + sinA)];
  if (angle !== 60) heights.push(1 / (c - sinA));
  // (u,v) are orthonormal coordinates in the cutting plane, with u directed uphill.
  const world = (u, v) => [s - u * c, v, c + u * s];
  const f = heights[0] * s;
  const sphere = heights.map(z => ({ z, radius: Math.abs(z) * sinA, focus: world(z * s, 0) }));
  return { angle, s, c, e, f, sphere, world };
}

// A signed focal radius also covers the second branch. Break the path at infinity and at the viewport.
function drawSection(B, model, project, visible) {
  let path = '', previousSign = 0;
  for (let i = 0; i <= 720; i++) {
    const t = i * Math.PI / 360, den = 1 - model.e * Math.cos(t);
    if (Math.abs(den) < 1e-8) { previousSign = 0; continue; }
    const radius = slope / den, u = model.f + radius * Math.cos(t), v = radius * Math.sin(t);
    if (!visible(u, v)) { previousSign = 0; continue; }
    const p = project(u, v), sign = Math.sign(den);
    path += (sign === previousSign ? 'L' : 'M') + p.x.toFixed(2) + ' ' + p.y.toFixed(2);
    previousSign = sign;
  }
  mk('path', { d: path, fill: 'none', stroke: B.diagramColors.mint, 'stroke-width': 2.7,
    'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, B.dyn);
}

function line(B, a, b, color, width = 1.5, dashed = false) {
  B.seg(a, b, { stroke: color, 'stroke-width': width, 'stroke-dasharray': dashed ? '5 4' : 'none' });
}
function shape(B, points, attrs) {
  mk('polygon', { points: points.map(p => p.x.toFixed(2) + ',' + p.y.toFixed(2)).join(' '), ...attrs }, B.dyn);
}
function label(B, p, text, color, dx = 0, dy = 0) {
  B.tex(V(p.x + dx, p.y + dy), text, { color, size: 15, w: 68, anchor: 'mid' }).setAttribute('pointer-events', 'auto');
}
function mark(B, p, color) {
  B.dot(p, 5, { fill: color });
}

// Project the sphere's axial great circle, which passes through its contact with the plane.
function contactMeridian(B, project, z, radius, color, camera) {
  const vx = Math.sin(camera.yaw) * Math.cos(camera.pitch), vz = Math.sin(camera.pitch);
  if (Math.hypot(vx, vz) < .015) return; // In the axial side view the silhouette itself is this circle.
  const start = Math.atan2(vz, vx) - Math.PI / 2;
  for (const back of [true, false]) {
    const points = [];
    for (let j = 0; j <= 64; j++) {
      const t = start + (back ? Math.PI : 0) + j * Math.PI / 64;
      const p = project([radius * Math.cos(t), 0, z + radius * Math.sin(t)]);
      points.push(p.x.toFixed(2) + ',' + p.y.toFixed(2));
    }
    mk('polyline', { points: points.join(' '), fill: 'none', stroke: color,
      'stroke-opacity': back ? .35 : .7, 'stroke-width': 1.1, 'stroke-dasharray': back ? '3 4' : 'none' }, B.dyn);
  }
}

// Keep point names distinct even when two different spatial points project onto each other.
function spaceLabels(B, items) {
  const placed = [];
  for (const {p, name, color, side} of items) {
    const offsets = [[side*16,-12],[side*16,12],[-side*16,-12],[-side*16,12],[0,-23],[0,23],[side*30,0],[-side*30,0]];
    const best = offsets.map(([dx,dy]) => {
      const x = p.x + dx, y = p.y + dy;
      const clearance = Math.min(
        ...placed.map(q => Math.max(Math.abs(x-q.x)/23, Math.abs(y-q.y)/17)),
        ...items.map(({p:q}) => Math.max(Math.abs(x-q.x)/15, Math.abs(y-q.y)/11))
      );
      return { x, y, score: Math.min(1,clearance) };
    }).reduce((a,b) => a.score >= b.score ? a : b);
    placed.push(best);
    label(B, best, name, color);
  }
}

function spaceView(B, m, balls, probe, camera = defaultView, frame = cutSpace) {
  const ink = B.diagramColors;
  let low = -3.15, high = 3.15;
  if (balls && m.angle !== 90) {
    low = -.4;
    high = m.angle === 30 ? 4.22 : 3.1;
  }
  const { pitch, yaw } = camera;
  const depth = Math.sin(pitch), upright = Math.cos(pitch);
  // Bound the plane patch in world coordinates before projecting it.
  const span = 1.8;
  let uMin = -3.2, uMax = 3.2;
  if (m.s > 1e-8) { uMin = Math.max(uMin, (low - m.c) / m.s); uMax = Math.min(uMax, (high - m.c) / m.s); }
  if (m.c > 1e-8) { uMin = Math.max(uMin, (m.s - span) / m.c); uMax = Math.min(uMax, (m.s + span) / m.c); }
  const patch = [[uMin,-span],[uMax,-span],[uMax,span],[uMin,span]].map(([u,v]) => m.world(u,v));
  const screen = ([x,y,z]) => V(Math.cos(yaw) * x + Math.sin(yaw) * y,
    -z * upright + depth * (Math.sin(yaw) * x - Math.cos(yaw) * y));
  const corners = patch.map(screen);
  for (const z of [low,high]) {
    const radius = Math.abs(z) * slope;
    corners.push(V(-radius, -z * upright - radius * depth), V(radius, -z * upright + radius * depth));
  }
  if (balls) for (const {z, radius} of m.sphere) {
    const center = screen([0,0,z]);
    corners.push(V(center.x-radius, center.y-radius), V(center.x+radius, center.y+radius));
  }
  const xs = corners.map(p => p.x), ys = corners.map(p => p.y);
  const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
  const scale = Math.min(frame.width/(right-left), frame.height/(bottom-top));
  const project = point => {
    const p = screen(point);
    return V(frame.cx + (p.x - (left+right)/2) * scale, frame.cy + (p.y - (top+bottom)/2) * scale);
  };
  const apex = project([0, 0, 0]);
  const rim = (z, radius) => Array.from({ length: 96 }, (_, i) => {
    const t = Math.PI * i / 48;
    return project([radius * Math.cos(t), radius * Math.sin(t), z]);
  });
  for (const z of (depth < 0 ? [high, low] : [low, high])) {
    const points = rim(z, Math.abs(z) * slope);
    // A silhouette generator exists only while the camera is outside the cone's opening.
    const tangent = Math.sign(z) * slope * Math.tan(pitch);
    if (Math.abs(tangent) < 1) {
      const offset = Math.asin(tangent), radius = Math.abs(z) * slope;
      const edges = [yaw-offset, yaw-Math.PI+offset].map(t => project([radius*Math.cos(t), radius*Math.sin(t), z]));
      shape(B, [apex, ...edges], { fill: ink.blue, 'fill-opacity': .085 });
      for (const p of edges) line(B, apex, p, ink.blue);
    }
    shape(B, points, { fill: ink.blue, 'fill-opacity': .055, stroke: ink.blue, 'stroke-opacity': .58 });
    for (const i of [16, 48, 80]) line(B, apex, points[i], ink.axis, .8, true);
  }
  const sectionPoint = (u,v) => project(m.world(u,v));
  shape(B, patch.map(project), { fill: ink.violet, 'fill-opacity': .095, stroke: ink.violet,
    'stroke-opacity': .66, 'stroke-width': 1.1 });

  if (balls) [...m.sphere.keys()].sort((i,j) => depth * (m.sphere[i].z-m.sphere[j].z)).forEach(i => {
    const {z, radius} = m.sphere[i];
    const color = i ? ink.blue : ink.gold, center = project([0,0,z]);
    const id = B.uid + '-sphere-' + i;
    const grad = mk('radialGradient', { id, cx: .35, cy: .29, r: .77 }, B.dyn);
    for (const [offset, opacity] of [[0,.43],[.63,.23],[1,.07]])
      mk('stop', { offset, 'stop-color': color, 'stop-opacity': opacity }, grad);
    mk('circle', { cx: center.x, cy: center.y, r: scale * radius, fill: 'url(#' + id + ')',
      stroke: color, 'stroke-width': 1.6 }, B.dyn);
    contactMeridian(B, project, z, radius, color, camera);
    shape(B, rim(z * cosA ** 2, radius * cosA), { fill: 'none', stroke: color, 'stroke-dasharray': '4 3', 'stroke-width': 1.2 });
  });
  drawSection(B, m, sectionPoint, (u, v) => {
    const z = m.world(u, v)[2];
    return z >= low && z <= high;
  });
  if (!probe) return;
  const P = project(probe.P);
  const labels = [];
  let H;
  if (m.angle === 60) {
    const u = m.f - slope, z = m.sphere[0].z * cosA ** 2;
    const x = m.world(u, 0)[0];
    shape(B, [[-.68,-1.5,z],[x,-1.5,z],[x,1.5,z],[-.68,1.5,z]].map(project),
      { fill: ink.violet, 'fill-opacity': .06, stroke: ink.violet, 'stroke-opacity': .38, 'stroke-dasharray': '3 4' });
    line(B, sectionPoint(u,-1.5), sectionPoint(u,1.5), ink.violet, 1.6, true);
    H = sectionPoint(u, probe.v);
    line(B, P, H, ink.violet, 1.5, true);
    // The perpendicular foot keeps P's transverse coordinate in the cutting plane.
    const step = Math.min(.1, 9 / scale);
    const v = probe.v + (probe.v > 0 ? -step : step);
    const corner = sectionPoint(u + step, v);
    line(B, sectionPoint(u, v), corner, ink.violet, 1.2);
    line(B, corner, sectionPoint(u + step, probe.v), ink.violet, 1.2);
    labels.push({p:H, name:'$H$', color:ink.violet, side:-1});
  }
  // Scaling P about the apex keeps it on ray OP. Each contact circle fixes the height of T.
  const onGenerator = z => project(probe.P.map(coord => coord * z / probe.P[2]));
  const contactHeights = m.sphere.map(ball => ball.z * cosA ** 2);
  const taps = contactHeights.map(onGenerator);
  if (m.angle === 60) {
    line(B, apex, onGenerator(high), ink.pink, 1.5);
    line(B, taps[0], P, ink.pink, 3.6);
    mark(B, apex, ink.pink);
    labels.push({p:apex, name:'$O$', color:ink.pink, side:-1});
  } else {
    const levels = [probe.P[2], ...contactHeights];
    line(B, onGenerator(Math.min(...levels)), onGenerator(Math.max(...levels)), ink.guide, 1.6, true);
  }
  m.sphere.forEach(({z, radius, focus}, i) => {
    const color = i ? ink.blue : ink.gold, center = project([0,0,z]), F = project(focus);
    const suffix = m.sphere.length === 1 ? '' : '_' + (i+1);
    // In the axial section, (-cos β,0,sin β) lies in the cutting plane.
    // Construct the square in world space so it foreshortens with the model.
    const f = z * m.s, tangentSign = f < (uMin + uMax)/2 ? 1 : -1;
    const step = Math.min(radius * .26, 12 / scale);
    const tangent = m.world(f + tangentSign * step, 0);
    const towardCenter = [-focus[0]/radius, 0, (z-focus[2])/radius];
    const lift = point => point.map((coord,k) => coord + step * towardCenter[k]);
    line(B, sectionPoint(f - step*1.7,0), sectionPoint(f + step*1.7,0), ink.violet, 1.7);
    line(B, center, F, color, 1.65, true);
    line(B, project(lift(focus)), project(lift(tangent)), color, 1.35);
    line(B, project(lift(tangent)), project(tangent), color, 1.35);
    line(B, P, F, color, 1.6);
    mark(B, center, color);
    mark(B, taps[i], color);
    const side = F.x >= center.x ? 1 : -1;
    labels.push({p:F,name:'$F'+suffix+'$',color,side}, {p:center,name:'$S'+suffix+'$',color,side:-side},
      {p:taps[i],name:'$T'+suffix+'$',color,side:-1});
  });
  mark(B, P, ink.mint);
  // A moving point can project onto a focus in the side view. Keep the point of tangency visible.
  m.sphere.forEach(({focus}, i) => mark(B, project(focus), i ? ink.blue : ink.gold));
  if (H) mark(B, H, ink.violet);
  labels.push({p:P, name:'$P$', color:ink.mint, side:1},
    {p:sectionPoint(uMin + .09*(uMax-uMin), -.92*span), name:'$\\Pi$', color:ink.violet, side:1});
  spaceLabels(B, labels);
}

function modelProbe(m, fraction, branch) {
  let u, v;
  if (m.angle === 60) {
    v = 1.38 * fraction;
    u = m.f - slope / 2 + v * v / (2 * slope);
  } else {
    const center = (m.f + m.sphere[1].z * m.s) / 2;
    const a = slope / Math.abs(1 - m.e ** 2), b = Math.sqrt(slope * a);
    if (m.angle === 30) {
      const t = Math.PI * fraction;
      u = center + a * Math.cos(t); v = b * Math.sin(t);
    } else {
      u = center + branch * a * Math.cosh(fraction); v = b * Math.sinh(fraction);
    }
  }
  return { u, v, P: m.world(u, v) };
}

function faceView(B, m, probe, frame = cutFace) {
  const ink = B.diagramColors;
  const mid = m.angle <= 60 ? m.f + .48 : (1 - (m.angle - 60) / 30) * (m.f + .48);
  const scale = m.angle <= 60 ? 99 : 99 - (m.angle - 60) * 1.32;
  const face = (u, v) => V(frame.cx + (u - mid) * scale, frame.cy - v * scale);
  const inside = (u,v) => {
    const p = face(u,v);
    return Math.abs(p.x - frame.cx) <= frame.halfWidth && Math.abs(p.y - frame.cy) <= frame.halfHeight;
  };
  line(B, V(frame.cx-frame.halfWidth,frame.cy), V(frame.cx+frame.halfWidth,frame.cy), ink.axis, .9, true);
  drawSection(B, m, face, inside);
  if (!probe) return;
  const P = face(probe.u, probe.v);
  if (m.angle === 60) {
    const directrix = m.f - slope, H = face(directrix, probe.v);
    line(B, face(directrix,1.4), face(directrix,-1.4), ink.violet, 1.4, true);
    label(B, face(directrix,1.35), '$\\ell$', ink.violet, -11, -2);
    line(B, P, H, ink.violet, 1.8, true);
    mark(B, H, ink.violet);
    label(B, H, '$H$', ink.violet, -13, 8);
  }
  m.sphere.forEach(({z},i) => {
    const color = i ? ink.blue : ink.gold, F = face(z*m.s,0);
    line(B, P, F, color, 2);
    mark(B, F, color);
    label(B, F, m.angle === 60 ? '$F$' : '$F_' + (i+1) + '$', color, 0, probe.v < 0 ? -15 : 15);
  });
  mark(B, P, ink.mint);
  label(B, P, '$P$', ink.mint, probe.u >= mid ? 13 : -13, probe.v < 0 ? 9 : -9);
}

function headings(B) {
  B.tex(V(201,18), '空间侧视', { anchor:'mid', w:120, size:15, bold:true });
  B.tex(V(598,18), '截面正视', { anchor:'mid', w:120, size:15, bold:true });
  line(B, V(401,35), V(401,330), B.diagramColors.axis, .9, true);
}
function active(buttons, selected) {
  buttons.forEach((button, i) => {
    const on = presets[i][0] === selected;
    button.classList.toggle('on', on);
    button.setAttribute('aria-pressed', String(on));
  });
}

export function createCutBoard(root) {
  const B = createConicLab(root, 800, 352, '改变截面倾角，对照空间截线与平面曲线');
  let angle = 30;
  const slider = B.slider('截面倾角', 0, 90, 1, angle, v => { angle = v; B.render(); },
    'beta', (_, v) => '截面倾角 $\\beta=' + v + '^\\circ$');
  const buttons = presets.map(([v, name]) => B.btn(name, () => { angle = v; slider.sync(v); B.render(); }));
  const tilt = B.readout('截面倾角','violet'), ecc = B.readout('离心率','mint'), type = B.chip('截线判读');
  B.setLegend([['blue','圆锥面'],['violet','截平面'],['mint','截线']]);
  B.renderFn = () => {
    const m = section(angle);
    headings(B); spaceView(B,m,false); faceView(B,m);
    active(buttons, angle);
    tilt('$\\beta=' + angle + '^\\circ$'); ecc('$e=' + num(m.e) + '$');
    type(curveName(angle) + '　' + (angle === 0 ? '截面垂直于锥轴' : angle < 60 ? '截线在同一锥面上闭合'
      : angle === 60 ? '截面平行于一条母线' : '截面同时穿过上下两个锥面'));
  };
  B.render(); return B;
}

export function createSphereBoard(root, onSelectionChange) {
  const B = createConicLab(root, 640, 816, '上方旋转丹德林球模型，下方对照截面焦点距离');
  const camera = { ...defaultView };
  const surface = mk('rect', { x: 0, y: 0, width: B.w, height: 480, fill: 'transparent' });
  B.svg.insertBefore(surface, B.dyn);
  orbit(B, camera, () => B.render(), { surface });
  let angle = 30, fraction = .55, branch = 1;
  B.slider('沿截线移动', -1, 1, .01, fraction, v => { fraction = v; B.render(); },
    'position', (_, v) => '沿截线移动 $t=' + num(v) + '$');
  B.btn('相切侧视', () => { B.camSet({ yaw: 0, pitch: 0 }); B._camChanged(); });
  B.btn('复位视角', () => { B.camSet(defaultView); B._camChanged(); });
  function showSelection() {
    onSelectionChange?.(curveName(angle), branch);
    B.render();
  }
  const swap = B.btn('切换双曲线分支', () => { branch *= -1; showSelection(); });
  const buttons = presets.map(([v,name]) => B.btn(name, () => { angle = v; showSelection(); }));
  const first = B.readout('第一段距离','gold'), second = B.readout('第二段距离','blue'), check = B.chip('距离核验');
  B.renderFn = () => {
    const m = section(angle), probe = modelProbe(m, fraction, branch), par = angle === 60;
    B.tex(V(320,15), '空间模型', { anchor:'mid', w:120, size:16, bold:true });
    const layer = B.dyn;
    // Send drags through the geometry to the persistent orbit surface; labels keep their own hit areas.
    B.dyn = mk('g', { 'pointer-events': 'none' }, layer);
    try { spaceView(B,m,true,probe,camera,sphereSpace); }
    finally { B.dyn = layer; }
    line(B, V(24,480), V(616,480), B.diagramColors.axis, .9, true);
    B.tex(V(320,500), '截面正视', { anchor:'mid', w:120, size:16, bold:true });
    faceView(B,m,probe,sphereFace);
    active(buttons, angle); swap.hidden = angle !== 90;
    const plane = ['violet','截平面 $\\Pi$'];
    B.setLegend(par ? [['pink','母线 $OP$（粗段 $PT$）'],['gold','球心 $S$、切点 $F$ 与切触圆'],plane,['violet','准线 $\\ell$ 与垂足 $H$','dashed'],['mint','截线与动点 $P$']]
      : [['gold','球心 $S_1$ 与切点 $F_1$'],['blue','球心 $S_2$ 与切点 $F_2$'],plane,['mint','截线与动点 $P$']]);
    const r1 = length(probe.P, m.sphere[0].focus);
    const r2 = par ? Math.abs(probe.u - (m.f - slope)) : length(probe.P, m.sphere[1].focus);
    first((par ? '$PF=' : '$PF_1=') + num(r1) + '$');
    second((par ? '$PH=' : '$PF_2=') + num(r2) + '$');
    if (par) check('焦点与准线等距　$PF/PH=' + num(r1/r2) + '$');
    else {
      const constant = Math.abs(m.sphere[1].z - m.sphere[0].z) * cosA;
      check((angle === 30 ? '$PF_1+PF_2=' + num(r1+r2) : '$|PF_1-PF_2|=' + num(Math.abs(r1-r2)))
        + '$　母线上 $T_1T_2=' + num(constant) + '$');
    }
  };
  showSelection(); return B;
}
