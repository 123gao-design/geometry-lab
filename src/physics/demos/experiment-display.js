import { observationPaper, stackedPanels, plotLegend } from './motion-display.js';

// 装置沿用实验坐标。坐标图按当前栏的实际宽度取景，手机上可占满第二行。
export function experimentPanels(st, skyTime, split, apparatus, measurement) {
  const { ctx, pal } = st;
  ctx.clearRect(0, 0, st.w, st.h);
  observationPaper(ctx, st.w, st.h, pal, true, skyTime);
  const panels = stackedPanels(st, split, apparatus, measurement);
  panels.scene();
  return panels;
}

export function experimentPlot(ctx, height) {
  const [left, right] = ctx.panelEdges;
  const x = left + 40;
  return { x, y: 34, w: right - x - 20, h: height - 88 };
}

// 播放时间由外壳传入。末帧停留用播放秒，读数始终使用实验秒。
export function experimentClock() {
  let elapsed = 0;
  let condition;
  function reset() { elapsed = 0; }
  function time(dt, key, duration, rate = 1, hold = 1.3) {
    if (key !== condition) { condition = key; reset(); }
    elapsed = (elapsed + dt) % (duration / rate + hold);
    return Math.min(duration, elapsed * rate);
  }
  return { time, reset };
}

// 轴名占上沿，图例占刻度下方。二者均避开数据矩形。
export function experimentLegend(ctx, h, entries) {
  const [left, right] = ctx.panelEdges;
  plotLegend(ctx, left + 4, right-left-8, h-22, entries, 13);
}

// 同一纸色上的浅浮雕表盘，刻线和指针留在最上层。
export function dialFace(ctx, x, y, radius, start, end, pal) {
  const face = ctx.createRadialGradient(x,y,0,x,y,radius);
  face.addColorStop(0,pal.paper);
  face.addColorStop(.76,pal.card);
  face.addColorStop(1,pal.paper);
  ctx.save(); ctx.fillStyle=face;
  ctx.beginPath(); ctx.moveTo(x,y); ctx.arc(x,y,radius,start,end);
  ctx.closePath(); ctx.fill(); ctx.restore();
}
