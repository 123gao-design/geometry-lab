import { observationPaper, stackedPanels, plotLegend, strokePath, probe } from './motion-display.js';
/* 电15 交流电的产生与有效值。
   矩形线圈在匀强磁场中绕垂直于磁场的轴匀速转动（俯视看是一根线段在转）。
   设线圈面法线与磁场方向的夹角为 θ = ωt，穿过线圈的磁通量 Φ = BS cos θ，
   于是 e = −N dΦ/dt = NBSω sin θ：电动势按正弦规律变化。
   峰值 E₀ = NBSω 由匝数、磁场、面积与角速度共同决定；
   有效值 E = E₀/√2，是同样时间里发热相同的直流电压。
   右栏画两个周期的 e–t 曲线，橙点是此刻的电动势，
   紫色虚线标峰值 ±E₀，青色虚线标有效值 ±E₀/√2。 */
import { label, clamp, fmt, arrow } from '../gfx.js';
import { panel, poly } from './axes.js';
import { makeOrbit } from './orbit.js';

function drawPlan(ctx, w, h, pal, th, e, E0) {
  /* ── 左栏：磁场中的线圈（俯视） ───────────────── */
  const cx = w * 0.27;
  const cy = h * 0.44;
  const Rr = Math.min(w * 0.16, h * 0.30);

  // 磁场：水平向右的箭头
  for (let yy = Math.max(34, cy-Rr-12); yy <= Math.min(h-50, cy+Rr+18); yy += 34) {
    ctx.save();
    ctx.strokeStyle = pal.cyan;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - Rr - 34, yy);
    ctx.lineTo(cx + Rr + 26, yy);
    ctx.stroke();
    ctx.restore();
    arrow(ctx, cx + Rr + 12, yy, cx + Rr + 26, yy, pal.cyan, 1.6);
  }
  label(ctx, '匀强磁场 B', cx, Math.max(13, cy-Rr-20), pal.cyan, 'center', 15);

  // 俯视时，转轴正对读者。
  probe(ctx,cx,cy,pal.graphite || pal.mut,2.6);

  // θ 是面法线与磁场的夹角。零相位时线圈平面与水平磁场垂直。
  const ux = -Math.sin(th);
  const uy = Math.cos(th);
  const ax = cx - Rr * ux, ay = cy - Rr * uy;
  const bx = cx + Rr * ux, by = cy + Rr * uy;
  ctx.save();
  ctx.strokeStyle = pal.blue;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.stroke();
  ctx.restore();

  const normalX = cx + .68 * Rr * Math.cos(th);
  const normalY = cy + .68 * Rr * Math.sin(th);
  arrow(ctx, cx, cy, normalX, normalY, pal.purple, 2);
  label(ctx, 'n', normalX + 6, normalY - 7, pal.purple, 'left', 15);

  // The two active sides are parallel to the rotation axis, perpendicular to the page.
  if (Math.abs(e) > E0 * 1e-10) {
    for (const [x, y, outward] of [[ax, ay, e > 0], [bx, by, e < 0]]) {
      ctx.save();
      ctx.fillStyle = pal.paper;
      ctx.strokeStyle = pal.green;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(x,y,6.5,0,2*Math.PI);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      if (outward) {
        ctx.fillStyle = pal.green;
        ctx.arc(x,y,2.5,0,2*Math.PI);
        ctx.fill();
      } else {
        ctx.moveTo(x-3,y-3); ctx.lineTo(x+3,y+3);
        ctx.moveTo(x+3,y-3); ctx.lineTo(x-3,y+3);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  label(ctx, 'θ = ' + fmt(th, 2) + ' rad', cx, cy + Rr + 13, pal.purple, 'center', 15);
  label(ctx, Math.abs(e) < E0 * 1e-10 ? '电动势过零，电流为零' : '电流　⊙ 向外　⊗ 向里',
    cx, cy + Rr + 33, pal.faint, 'center', 15);
}

// 匀强磁场沿 +x；每条磁感线由横截面上固定的 (y,z) 决定。
const fieldHalfLength = 1.19;
const fieldHeights = [-.68, -.34, 0, .34, .68];
const fieldDepths = [-.72, 0, .72];

function drawField(ctx, project, orbit, pal) {
  const depthDirection = Math.cos(orbit.yaw()) * Math.cos(orbit.pitch());
  const towardViewer = Math.sin(orbit.yaw()) * Math.cos(orbit.pitch()) > 0;
  const start = project(-fieldHalfLength,0,0), end = project(fieldHalfLength,0,0);
  const dx = end[0]-start[0], dy = end[1]-start[1];
  const length = Math.hypot(dx,dy);
  const axisX = length ? dx/length : 0, axisY = length ? dy/length : 0;
  let labelTip;

  ctx.save();
  ctx.strokeStyle = pal.cyan;
  ctx.fillStyle = pal.cyan;
  for (const z of fieldDepths) {
    for (const y of fieldHeights) {
      const from = project(-fieldHalfLength,y,z), to = project(fieldHalfLength,y,z);
      ctx.globalAlpha = .48 + .20 * z * depthDirection;
      if (length < 9) {
        // 沿场方向观察时，圆点表示朝向观察者，叉号表示背向。
        const [x,py] = project(0,y,z);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x,py,3.8,0,2*Math.PI);
        ctx.stroke();
        ctx.beginPath();
        if (towardViewer) {
          ctx.arc(x,py,1.35,0,2*Math.PI);
          ctx.fill();
        } else {
          ctx.moveTo(x-1.9,py-1.9); ctx.lineTo(x+1.9,py+1.9);
          ctx.moveTo(x+1.9,py-1.9); ctx.lineTo(x-1.9,py+1.9);
          ctx.stroke();
        }
      } else {
        strokePath(ctx,[from,to],pal.cyan,1.15);
        const head = Math.min(6,length*.25);
        const x = to[0]-axisX*head, py = to[1]-axisY*head;
        strokePath(ctx,[[x-axisY*head*.43,py+axisX*head*.43],to,
          [x+axisY*head*.43,py-axisX*head*.43]],pal.cyan,1.35);
      }
      if (!labelTip || to[1] < labelTip[1]) labelTip = to;
    }
  }
  ctx.restore();
  label(ctx,'B',labelTip[0]+(dx<0?-4:4),labelTip[1]-8,pal.cyan,dx<0?'right':'left',16);
}

// 世界 y 轴是转轴，磁场沿 +x。俯视时 +z 向下，与平面图的转角一致。
function drawSpace(ctx, width, height, pal, orbit, theta) {
  // Fit the winding's full swept volume, the shaft and the field arrows once per view.
  // Keeping the envelope independent of theta prevents the camera from pulsing as the coil turns.
  const halfHeight = .64 * Math.abs(Math.cos(orbit.pitch())) + .82 * Math.abs(Math.sin(orbit.pitch()));
  const bounds = [[-.82,-halfHeight],[.82,halfHeight],orbit.proj(0,-1.06,0),orbit.proj(0,1.06,0)];
  for (const x of [-fieldHalfLength,fieldHalfLength]) {
    for (const y of [fieldHeights[0],fieldHeights.at(-1)]) {
      for (const z of [fieldDepths[0],fieldDepths.at(-1)]) bounds.push(orbit.proj(x,y,z));
    }
  }
  const xs = bounds.map(p => p[0]), ys = bounds.map(p => p[1]);
  const xmin = Math.min(...xs), xmax = Math.max(...xs);
  const ymin = Math.min(...ys), ymax = Math.max(...ys);
  const scale = Math.min((width-45)/(xmax-xmin), (height-61)/(ymax-ymin));
  const project = (x,y,z) => {
    const [u,v] = orbit.proj(x,y,z);
    return [width/2-4 + (u-(xmin+xmax)/2)*scale, height/2-3 - (v-(ymin+ymax)/2)*scale];
  };
  const sin = Math.sin(theta), cos = Math.cos(theta);
  const corner = (side, y) => project(-side * sin, y, side * cos);
  const axisBottom = project(0, -1.06, 0), axisTop = project(0, 1.06, 0);
  drawField(ctx, project, orbit, pal);
  strokePath(ctx, [axisBottom, axisTop], pal.graphite, 1.3, [4,3]);

  // 短轴伸出线圈，在轴端画出垂直于轴的圆形轴套。
  for (const end of [-1,1]) {
    strokePath(ctx,[project(0,end*.64,0),project(0,end*.99,0)],pal.graphite,3);
    const rim = Array.from({length: 25}, (_, i) => {
      const a = i * Math.PI / 12;
      return project(.085*Math.cos(a), end*.94, .085*Math.sin(a));
    });
    strokePath(ctx,rim,pal.graphite,1.7);
  }
  const face = [corner(-.80,-.63),corner(.80,-.63),corner(.80,.63),corner(-.80,.63)];
  ctx.save();
  ctx.beginPath();
  face.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.closePath();
  ctx.fillStyle = pal.blue;
  ctx.globalAlpha = .12;
  ctx.fill();
  ctx.restore();
  // Draw three turns to suggest the winding. The physical turn count is read below the board.
  for (const inset of [0,.04,.08]) {
    const r = .8-inset, y = .63-inset;
    strokePath(ctx,[corner(-r,-y),corner(r,-y),corner(r,y),corner(-r,y),corner(-r,-y)],pal.blue,inset ? 1.25 : 2.5);
  }
  if (Math.abs(sin) > 1e-9) {
    for (const side of [-1,1]) {
      const dir = -side * Math.sign(sin);
      arrow(ctx,...corner(side*.8,-dir*.23),...corner(side*.8,dir*.23),pal.green,2.8);
    }
  }
  const center = project(0,0,0), normal = project(.82*cos,0,.82*sin);
  arrow(ctx,...center,...normal,pal.purple,2.4);
  label(ctx,'n',normal[0]+5,normal[1]-7,pal.purple,'left',16);
  probe(ctx,...center,pal.graphite,2.8);
  label(ctx,'转轴',axisTop[0]-5,axisTop[1]-6,pal.graphite,'right',14);
  // 将角度读数贴在整个磁场范围下方，旋转视角时也避开最下层场线。
  const bottom = height/2-3 + (ymax-ymin)*scale/2;
  label(ctx,'θ = '+fmt(theta,2)+' rad',width/2,Math.min(height-11,bottom+16),pal.purple,'center',15);
}

export function create(st) {
  const orbit = makeOrbit({yaw: .82, pitch: .42, fullRotation: true});
  orbit.active = () => st.params.camera === 'space';
  let T = 0;
  let last = '';

  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx, pal } = st;
    const panels = stackedPanels(st, 0.53, '转动的线圈', '感应电动势');
    const { w, h } = panels;
    const q = st.params;
    const fn = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const N = Math.round(clamp(fn(q.N, 100), 10, 200));
    const B = clamp(fn(q.B, 1), 0.2, 2);
    const S = clamp(fn(q.S, 0.05), 0.01, 0.2);
    const fq = clamp(fn(q.f, 2), 0.5, 5);          // 转速 转/秒
    const Rl = clamp(fn(q.R, 10), 2, 50);
    const key = [N, B, S, fq, Rl].join('|');
    if (key !== last) { last = key; T = 0; }
    if (dt > 0) T += dt / 8;

    const om = 2 * Math.PI * fq;
    const per = 1 / fq;
    const E0 = N * B * S * om;
    const Er = E0 / Math.SQRT2;
    const th = ((om * T) % (2 * Math.PI));
    const e = E0 * Math.sin(th);
    const I = e / Rl;
    const P = (e * e) / Rl;

    ctx.clearRect(0, 0, st.w, st.h);
    observationPaper(ctx, st.w, st.h, pal, true, skyTime);
    panels.scene();

    if (orbit.active()) {
      drawSpace(ctx, w * .53, h, pal, orbit, th);
    } else {
      drawPlan(ctx, w, h, pal, th, e, E0);
    }

    panels.chart();
    /* ── 右栏：e–t 曲线 ──────────────────────────── */
    const rc = { x: w * 0.60, y: h * 0.16, w: w * 0.34, h: h * 0.62 };
    const phaseView = q.view === 'phase';
    const amplitude = phaseView ? 1 : E0;
    const g = panel(ctx, rc, [0, 2*per], [-1.15*amplitude, 1.15*amplitude], pal, {
      outsideLabels: true, xUnitAtTip: true, xlab: 't/s', ylab: phaseView ? '相对峰值' : 'e/V', sx: per/2, ny: 4,
    });
    const emfCurve = [], fluxCurve = [];
    for (let i=0; i<=160; i++) {
      const t = 2*per*i/160;
      emfCurve.push([t, amplitude*Math.sin(om*t)]);
      if (phaseView) fluxCurve.push([t, Math.cos(om*t)]);
    }
    poly(ctx,g.X,g.Y,emfCurve,pal.blue,2.3);
    const now = g.X(T % (2*per));
    if (phaseView) {
      poly(ctx,g.X,g.Y,fluxCurve,pal.orange,1.8,[5,3]);
      strokePath(ctx,[[now,rc.y],[now,rc.y+rc.h]],pal.faint,1,[3,3]);
      probe(ctx,now,g.Y(Math.cos(th)),pal.orange,3.8);
      plotLegend(ctx,rc.x,rc.w,Math.min(h-13,rc.y+rc.h+34),[['e/E₀',pal.blue],['Φ/(BS)',pal.orange,true]],14);
    } else {
      for (const [value,ink] of [[E0,pal.purple],[Er,pal.cyan],[-E0,pal.purple],[-Er,pal.cyan]]) {
        strokePath(ctx,[[rc.x,g.Y(value)],[rc.x+rc.w,g.Y(value)]],ink,1.2,[5,4]);
      }
      plotLegend(ctx,rc.x,rc.w,Math.min(h-13,rc.y+rc.h+34),[['峰值',pal.purple,true],['有效值线',pal.cyan,true]],14);
    }
    probe(ctx,now,g.Y(amplitude*Math.sin(th)),pal.blue,4.2);

    panels.close();
    st.readout([
      ['匝数 N', String(N)],
      ['磁感应强度 B', fmt(B, 2), '', "T", 'indigo'],
      ['线圈面积 S', fmt(S, 3), '', "m^{2}", 'orange'],
      ['转速 f', fmt(fq, 2), '', "Hz", 'green'],
      ['周期 T = 1/f', fmt(per, 2), '', "s", 'purple'],
      ['角速度 ω = 2πf', fmt(om, 2), '', "rad/s", 'indigo'],
      ['峰值 E₀ = NBSω', fmt(E0, 2), '', "V", 'orange'],
      ['有效值 E₀/√2', fmt(Er, 2), '', "V", 'green'],
      ['此刻电动势 e', fmt(e, 2), '', "V", 'purple'],
      ['负载电阻 R', fmt(Rl, 1), '', "\\Omega", 'indigo'],
      ['此刻电流 i = e/R', fmt(I, 2), '', "A", 'orange'],
      ['瞬时功率 e²/R', fmt(P, 2), '', "W", 'green'],
      ['稳态平均功率 E₀²/(2R)', fmt((E0 * E0) / (2 * Rl), 2), '', "W", 'purple'],
      ['图像判读', '磁通量变化最快时感应电动势的绝对值最大。'],
    ]);
  }

  return { frame, orbit, reset() { last = ''; } };
}
