import { instrumentPalette } from './electric-display.js';
import { observationPaper, stackedPanels, plotLegend, strokePath, probe } from './motion-display.js';
/* 电8 磁通量：Φ = BS cosθ。
   俯视图：匀强磁场沿纸面由左向右，一只正方形线圈绕竖直轴转过 θ，正对时它是一段
   竖直线，转过之后就斜过去——从磁场方向看过去「有效面积」缩成 S cosθ，穿过去的
   磁感线条数按同一比例减少。右栏画 Φ 随 θ 的余弦曲线，θ 过 90° 后 Φ 变负。 */
import { label, clamp, fmt, arrow } from '../gfx.js';
import { makeOrbit } from './orbit.js';
import { projector, drawAngle } from './magnetic-view.js';
import { panel, poly } from './axes.js';

function drawCoil(ctx,pal,width,h,orbit,S,th) {
  const P=projector(orbit,width,h,[1.48,1,1]);
  const a=.79*Math.sqrt(S/.05), c=Math.cos(th), s=Math.sin(th);
  const square=[[-1,-1],[1,-1],[1,1],[-1,1]];
  const coil=square.map(([u,v])=>P(-u*a*s,v*a,u*a*c));
  const shadow=square.map(([u,v])=>P(1.14,v*a,u*a*c));
  const normal=t=>P(.99*Math.cos(t),0,.99*Math.sin(t));
  for(const y of [-.58,0,.58]) for(const z of [-.68,-.34,0,.34,.68]) {
    const through=Math.abs(c)>1e-8 && Math.abs(z)<=a*Math.abs(c) && Math.abs(y)<=a;
    ctx.save();ctx.globalAlpha=through ? .68 : .25;
    arrow(ctx,...P(-1.46,y,z),...P(1.46,y,z),through?pal.cyan:pal.graphite,through?1.35:.9);
    ctx.restore();
  }
  strokePath(ctx,[...shadow,shadow[0]],pal.purple,1.3,[4,3]);
  ctx.save();ctx.beginPath();coil.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();ctx.globalAlpha=.15;ctx.fillStyle=pal.orange;ctx.fill();ctx.restore();
  strokePath(ctx,[...coil,coil[0]],pal.orange,2.6);
  const origin=P(0,0,0), n=normal(th), b=P(1.27,0,0);
  arrow(ctx,...origin,...b,pal.cyan,2);
  arrow(ctx,...origin,...n,pal.purple,2.2);
  drawAngle(ctx,t=>P(.37*Math.cos(t),0,.37*Math.sin(t)),th,pal.orange);
  label(ctx,'B',b[0],b[1]+12,pal.cyan,'center',13);
  label(ctx,'n',n[0],n[1]-12,pal.purple,'center',14);
  label(ctx,'θ = '+fmt(th*180/Math.PI,0)+'°',width/2,13,pal.ink,'center',14);
  plotLegend(ctx,0,width,h-13,[['线圈',pal.orange],['垂直投影',pal.purple,true]],13);
}

function drawCrossSection(ctx,pal,w,h,S,deg,th,cos) {
  /* ── 左栏：俯视图，线圈绕竖直轴转过 θ ───────────── */
  const fx0 = w * 0.06;
  const fx1 = w * 0.55 - 16;
  const fy0 = h * 0.16;
  const fy1 = h * 0.86;
  const cx = (fx0 + fx1) / 2;
  const cy = (fy0 + fy1) / 2;
  const Lw = Math.min(h * .52, (fx1-fx0)*.72)*Math.sqrt(S/.05);

  // 磁场：一排水平箭头由左向右
  const rows = 7;
  const halfSpan = (Lw / 2) * Math.abs(cos);
  ctx.save();
  for (let i = 0; i < rows; i++) {
    const y = fy0 + (fy1 - fy0) * (0.1 + (0.8 * i) / (rows - 1));
    const hit = halfSpan>1e-8 && Math.abs(y - cy) <= halfSpan;
    ctx.globalAlpha = hit ? 0.95 : 0.45;
    arrow(ctx, fx0 + 4, y, fx1 - 4, y, hit ? pal.green : pal.graphite, hit ? 1.8 : 1.3);
  }
  ctx.restore();
  label(ctx, '匀强磁场 B', fx0 + 4, fy0 - 6, pal.cyan, 'left', 14);
  label(ctx, '青色箭头穿过线圈', fx0 + 4, h-12, pal.green, 'left', 13);

  // 正对时的位置（虚线），与当前竖直线段对照
  ctx.save();
  ctx.strokeStyle = pal.faint;
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(cx, cy - Lw / 2);
  ctx.lineTo(cx, cy + Lw / 2);
  ctx.stroke();
  ctx.restore();

  // 线圈本体：俯视看是一条斜过去的窄条，竖直线时正对磁场
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(th);
  ctx.fillStyle = pal.blue;
  ctx.globalAlpha = 0.16;
  ctx.fillRect(-6, -Lw / 2, 12, Lw);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 3;
  ctx.strokeRect(-6, -Lw / 2, 12, Lw);
  ctx.restore();
  label(ctx, '线圈（俯视）', cx + 12, cy + Lw / 2 + 18, pal.ink, 'left', 14);

  // 有效跨度：线圈在垂直于磁场方向上的投影长度 L cosθ
  const bx = fx0+12;
  if (halfSpan > 7) {
    arrow(ctx, bx, cy, bx, cy - halfSpan, pal.purple, 1.4);
    arrow(ctx, bx, cy, bx, cy + halfSpan, pal.purple, 1.4);
    label(ctx, 'L |cosθ|', bx + 6, cy, pal.purple, 'left', 13);
  } else {
    label(ctx, 'L |cosθ| ≈ 0', bx + 6, cy, pal.purple, 'left', 13);
  }

  // 法线与磁场成 θ：法线垂直于线圈，屏幕上取 (cosθ, sinθ) 方向
  const nr = Lw * 0.4;
  const nx = cx + Math.cos(th) * nr;
  const ny = cy + Math.sin(th) * nr;
  arrow(ctx, cx, cy, nx, ny, pal.purple, 2.2);
  label(ctx, '法线 n', nx + (Math.cos(th) >= 0 ? 6 : -6), ny - 8, pal.purple, Math.cos(th) >= 0 ? 'left' : 'right', 13);
  ctx.save();
  ctx.strokeStyle = pal.orange;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, Lw * 0.2, 0, th, false);
  ctx.stroke();
  ctx.restore();
  label(ctx, `θ = ${fmt(deg, 0)}°`, cx + Lw * 0.2 + 2, cy + Lw * 0.1, pal.orange, 'left', 14);
}

export function create(st) {
  const orbit=makeOrbit({yaw:-.56,pitch:.43,ylim:Math.PI,pmin:.08,pmax:1.35});
  orbit.active=()=>st.params.view==='space';
  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx } = st;
    const pal=instrumentPalette(st.pal);
    const panels = stackedPanels(st, 0.55, '线圈与磁场', '磁通量与转角');
    const { w, h } = panels;
    const q = st.params;
    const fn = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const B = clamp(fn(q.B, 0.5), 0.1, 1.5);
    const S = clamp(fn(q.S, 0.02), 0.01, 0.05);
    const deg = clamp(fn(q.th, 60), 0, 180);
    const th = (deg * Math.PI) / 180;
    const cos = Math.cos(th);
    const phi = B * S * cos;

    ctx.clearRect(0, 0, st.w, st.h);
    observationPaper(ctx, st.w, st.h, pal, true, skyTime);
    panels.scene();

    if(orbit.active()) drawCoil(ctx,pal,w*.55,h,orbit,S,th);
    else drawCrossSection(ctx,pal,w,h,S,deg,th,cos);

    panels.chart();
    /* ── 右栏：Φ 随 θ 的余弦曲线 ─────────────────────── */
    const left = w * .55 + 36;
    const right = w - 42;
    const rc = { x: left, y: 34, w: right - left, h: h - 90 };
    const top = B * S * 1000;
    const g = panel(ctx, rc, [0, 180], [-1.15*top, 1.15*top], pal, {
      sx: rc.w >= 160 ? 45 : 90, sy: top/2, xTicksBelow: true,
    });
    const pts = [];
    for (let i = 0; i <= 180; i += 2) pts.push([i, B * S * 1000 * Math.cos((i * Math.PI) / 180)]);
    poly(ctx, g.X, g.Y, pts, pal.cyan, 2.2);
    probe(ctx, g.X(deg), g.Y(phi * 1000), pal.orange, 5.5);
    const fixed = { fixed: true };
    label(ctx, 'Φ / mWb', left, rc.y - 17, pal.graphite, 'left', 13, fixed);
    label(ctx, 'Φ = BS cosθ', right, rc.y - 17, pal.cyan, 'right', 14, fixed);
    label(ctx, 'θ / °', right + 6, g.ay, pal.graphite, 'left', 13, fixed);
    label(ctx, 'θ = 90° 时磁通量为零', (left + right)/2, h - 14, pal.mut, 'center', 13, fixed);

    panels.close();
    st.readout([
      ['磁感应强度 B', fmt(B, 2), '', "T", 'indigo'],
      ['线圈面积 S', fmt(S * 1e4, 0), '', "cm^{2}", 'orange'],
      ['法线与磁场夹角 θ', fmt(deg, 0), '', "{}^\\circ", 'green'],
      ['有向投影面积 S cosθ', fmt(S * 1e4 * cos, 0), '', "cm^{2}", 'purple'],
      ['磁通量 Φ = BS cosθ', fmt(phi * 1000, 2), '', "mWb", 'indigo'],
      ['Φ / (BS)', fmt(cos, 2), '', "", 'orange'],
      ['图像判读', deg === 90 ? '磁场平行于线圈平面，磁通量为零。' : '磁通量的正负由磁场与所取法线的夹角决定。'],
    ]);
  }

  return { frame, orbit };
}
